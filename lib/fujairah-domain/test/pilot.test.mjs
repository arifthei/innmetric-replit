import assert from "node:assert/strict";
import test from "node:test";
import { createFujairahHandler, createRuntime } from "../src/index.ts";
import { createPilotModule, pilotModule } from "../src/pilot.ts";

const property = "hotel-dune";
const signedAt = "2026-12-01T09:00:00.000Z";
const due = "2027-01-15T09:00:00.000Z";
const lastMoment = "2027-01-15T08:59:59.999Z";
const later = "2027-01-16T09:00:00.000Z";
const conditions = {
  checkIn: "2026-12-10",
  checkOut: "2026-12-12",
  occupancy: 2,
  room: "standard",
  terms: "refundable",
  taxes: "included",
  device: "mobile",
  channel: "direct",
};

function fixture(module = pilotModule) {
  const app = createRuntime({ modules: [module] });
  let state = app.createSession();
  function action(
    type,
    payload = {},
    { role = "operator", at = signedAt, propertyId = property } = {},
  ) {
    const actor = app.adapters.auth.resolve({ roleHint: role });
    state = app.applyAction(
      state,
      actor,
      {
        type,
        propertyId,
        expectedVersion: state.version,
        idempotencyKey: `00000000-0000-4000-8000-${String(state.version + 1).padStart(12, "0")}`,
        payload,
      },
      at,
    );
    return state.version;
  }
  function view(propertyId = property) {
    const actor = app.adapters.auth.resolve({ roleHint: "operator" });
    return app.project(state, actor, propertyId).properties[0].extensions.pilot;
  }
  function enroll(track = "service", propertyId = property) {
    action("enrollment.select_track", { track }, { propertyId });
    action("introduction.request", {}, { propertyId });
    action("introduction.record", {}, { role: "department", propertyId });
  }
  function sign(
    arm = "paid",
    plan = "standard",
    propertyId = property,
    at = signedAt,
  ) {
    enroll("service", propertyId);
    const offerRevision = action("pilot.offer", { arm, plan }, { propertyId });
    action(
      "pilot.sign",
      { offerRevision },
      { role: propertyId, propertyId, at },
    );
  }
  return { action, view, sign, enroll, snapshot: () => structuredClone(state) };
}

test("discloses, versions and locks both flat pilot arms at per-hotel signing", () => {
  const { action, view, sign, enroll } = fixture();
  enroll();
  const first = action("pilot.offer", { arm: "free", plan: "standard" });
  const current = action("pilot.offer", { arm: "paid", plan: "premium" });
  assert.equal(view().offer.priceMinor, 53_000);
  assert.equal(view().offer.currency, "AED");
  assert.equal(view().offer.monthlyCurrency, "AED");
  assert.equal(view().offer.monthlyPriceMinor, 258_840);
  assert.equal(view().offer.autoStart, true);
  assert.deepEqual(view().offer.options, [
    "cancel",
    "discounted_month",
    "free_month",
  ]);
  assert.throws(() => action("pilot.sign", { offerRevision: current }), {
    code: "forbidden",
  });
  assert.throws(
    () => action("pilot.sign", { offerRevision: first }, { role: property }),
    { code: "offer_changed" },
  );
  action("pilot.sign", { offerRevision: current }, { role: property });
  assert.equal(view().participation.signedAt, signedAt);
  assert.equal(view().participation.endsAt, due);
  assert.equal(view().durationDays, 45);
  assert.throws(
    () => action("pilot.offer", { arm: "free", plan: "standard" }),
    { code: "terms_locked" },
  );
  sign("free", "standard", "hotel-cove", "2026-12-10T12:00:00.000Z");
  assert.equal(view("hotel-cove").offer.priceMinor, 0);
  assert.equal(
    view("hotel-cove").participation.endsAt,
    "2027-01-24T12:00:00.000Z",
  );
  const custom = fixture(createPilotModule({ paidPriceMinor: 61_000 }));
  custom.sign();
  assert.equal(custom.view().participation.offer.priceMinor, 61_000);
});

test("meeting-only hotels have no pilot projection and cannot enter billing", () => {
  const { action, view, enroll } = fixture();
  enroll("meeting");
  assert.equal(view(), undefined);
  assert.throws(
    () => action("pilot.offer", { arm: "paid", plan: "standard" }),
    { code: "service_track_required" },
  );
  assert.throws(() => action("subscription.advance", {}, { at: due }), {
    code: "service_track_required",
  });
});

test("track corrections are allowed before signing and cannot bypass signed pilot terms", () => {
  const { action, view, enroll } = fixture();
  enroll();
  action("enrollment.select_track", { track: "meeting" });
  assert.equal(view(), undefined);
  action("enrollment.select_track", { track: "service" });
  const offerRevision = action("pilot.offer", {
    arm: "free",
    plan: "standard",
  });
  action("pilot.sign", { offerRevision }, { role: property });
  assert.throws(() => action("enrollment.select_track", { track: "meeting" }), {
    code: "pilot_signed",
  });
  action("subscription.cancel", {}, { role: property, at: lastMoment });
  assert.equal(view().subscription.status, "cancelled");
});

for (const [option, amount] of [
  ["regular", 198_072],
  ["discounted_month", 99_036],
  ["free_month", 0],
]) {
  test(`auto-starts at day 45 with the ${option} first month and can fully cancel after start`, () => {
    const { action, view, sign } = fixture();
    sign();
    if (option !== "regular") {
      action(
        "subscription.select_option",
        { option },
        { role: property, at: lastMoment },
      );
    }
    assert.throws(
      () => action("subscription.advance", {}, { at: lastMoment }),
      { code: "conversion_not_due" },
    );
    assert.equal(view().subscription.status, "pending");
    assert.throws(
      () =>
        action(
          "subscription.select_option",
          { option: "free_month" },
          { role: property, at: due },
        ),
      { code: "option_closed" },
    );
    action("subscription.advance", {}, { role: "department", at: due });
    assert.deepEqual(view().subscription.firstMonth, {
      amountMinor: amount,
      currency: "AED",
      status: "simulated",
    });
    assert.equal(view().subscription.startedAt, due);
    assert.equal(view().subscription.option, option);
    assert.throws(() => action("subscription.advance", {}, { at: later }), {
      code: "conversion_not_due",
    });
    action("subscription.cancel", {}, { role: property, at: later });
    assert.equal(view().subscription.status, "cancelled");
    assert.equal(view().subscription.cancelledAt, later);
    assert.equal(view().subscription.conversion.startedAt, due);
  });
}

test("pre-close cancellation prevents conversion and a late tick cannot backdate cancellation", () => {
  const early = fixture();
  early.sign();
  early.action("subscription.cancel", {}, { role: property, at: lastMoment });
  assert.equal(early.view().subscription.conversion, null);
  assert.throws(() => early.action("subscription.advance", {}, { at: later }), {
    code: "conversion_not_due",
  });
  const late = fixture();
  late.sign();
  late.action("subscription.cancel", {}, { role: property, at: later });
  assert.equal(late.view().subscription.conversion.startedAt, due);
  assert.equal(late.view().subscription.cancelledAt, later);
});

test("resuming a stored USD offer requires a new session before projection or conversion", async () => {
  const { action, sign, snapshot } = fixture();
  sign();
  const pending = snapshot();
  action("subscription.advance", {}, { role: "department", at: due });
  const active = snapshot();
  const base = "/api/fujairah";
  for (const data of [pending, active]) {
    const pilot = data.extensions.pilot[property];
    Object.assign(pilot.offer, {
      monthlyCurrency: "USD",
      monthlyPriceMinor: 53_928,
    });
    Object.assign(pilot.participation.offer, pilot.offer);
    if (pilot.subscription.status === "active") {
      Object.assign(pilot.subscription.firstMonth, {
        currency: "USD",
        amountMinor: 53_928,
      });
    }
    const handle = createFujairahHandler({
      base,
      now: () => due,
      getStore: () => ({
        getWithMetadata: async () => ({ data, etag: "saved" }),
        setJSON: async () =>
          assert.fail("incompatible session must not be written"),
      }),
    });
    const response = await handle(
      new Request(`https://demo.example${base}/session`, {
        headers: {
          "X-Fujairah-Session": "00000000-0000-4000-8000-000000000001",
        },
      }),
    );
    assert.equal(response.status, 409, pilot.subscription.status);
    assert.equal((await response.json()).code, "session_incompatible");
  }
});

test("a later hotel's close-out settles every signed pilot now due", async () => {
  let now = signedAt;
  let saved;
  const sessionId = "00000000-0000-4000-8000-000000000001";
  const base = "/api/fujairah";
  const handle = createFujairahHandler({
    base,
    newId: () => sessionId,
    now: () => now,
    getStore: () => ({
      getWithMetadata: async () => saved,
      setJSON: async (_id, data) => {
        saved = { data, etag: String(data.version) };
        return { modified: true };
      },
    }),
  });
  async function send(path, method, role, body) {
    const response = await handle(
      new Request(`https://demo.example${base}/${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-Fujairah-Session": sessionId,
          "X-Fujairah-Role": role,
        },
        body: body && JSON.stringify(body),
      }),
    );
    const view = await response.json();
    assert.equal(
      response.status,
      path === "sessions" ? 201 : 200,
      JSON.stringify(view),
    );
    return view;
  }
  let view = await send("sessions", "POST", "operator");
  async function act(type, propertyId, role = "operator", payload = {}) {
    view = await send("actions", "POST", role, {
      type,
      propertyId,
      expectedVersion: view.version,
      idempotencyKey: `00000000-0000-4000-8000-${String(view.version + 1).padStart(12, "0")}`,
      payload,
    });
  }
  const laterHotel = "hotel-cove";
  for (const id of [property, laterHotel]) {
    await act("enrollment.select_track", id, "operator", { track: "service" });
    await act("introduction.request", id);
    await act("introduction.record", id, "department");
    await act("pilot.offer", id, "operator", { arm: "free", plan: "standard" });
    await act("pilot.sign", id, id, { offerRevision: view.version });
    now = "2026-12-02T09:00:00.000Z";
  }
  await act("subscription.select_option", property, property, {
    option: "free_month",
  });
  await act("clock.day_45", laterHotel);
  assert.equal(view.now, later);
  const stored = saved.data.extensions.pilot[property].subscription;
  assert.equal(stored.status, "active");
  assert.equal(stored.startedAt, due);
  assert.equal(stored.firstMonth.amountMinor, 0);
  const hotel = await send("session", "GET", property);
  assert.deepEqual(hotel.properties[0].extensions.pilot.subscription, stored);
  await act("subscription.cancel", property, property);
  assert.deepEqual(
    view.properties[0].extensions.pilot.subscription.conversion,
    stored,
  );
});

test("booking checks need repeat evidence and the exact hotel approval; only a matching clear retest resolves", () => {
  const { action, view, sign } = fixture();
  sign();
  const findingVersion = action("findings.observe", {
    kind: "mobile_booking",
    conditions,
    result: "problem",
  });
  const findingId = `demo-finding-${findingVersion}`;
  const observation = { findingId, conditions, result: "problem" };
  const proposal = {
    findingId,
    repair: "restore_mobile_booking_button",
    rollback: "restore_previous_setting",
  };
  assert.throws(() => action("findings.propose", proposal), {
    code: "invalid_transition",
  });
  action("findings.repeat", { ...observation, result: "inconclusive" });
  action("findings.repeat", observation);
  assert.equal(view().findings[0].status, "observed");
  action("findings.repeat", observation);

  const first = {
    findingId,
    scopeVersion: action("findings.propose", proposal),
  };
  assert.throws(() => action("findings.apply", first), {
    code: "approval_required",
  });
  action("findings.approve", first, { role: property });
  const revised = {
    findingId,
    scopeVersion: action("findings.propose", {
      ...proposal,
      repair: "correct_mobile_availability",
    }),
  };
  assert.throws(() => action("findings.apply", first), {
    code: "scope_changed",
  });
  assert.throws(() => action("findings.apply", revised), {
    code: "approval_required",
  });
  action("findings.approve", revised, { role: property });
  action("findings.apply", revised);
  const retest = { ...observation, scopeVersion: revised.scopeVersion };
  assert.equal(
    view().findings[0].proposals.at(-1).rollback,
    "restore_previous_setting",
  );
  assert.throws(
    () =>
      action("findings.retest", {
        ...retest,
        conditions: { ...conditions, occupancy: 3 },
      }),
    { code: "conditions_mismatch" },
  );
  action("findings.retest", retest);
  action("findings.retest", { ...retest, result: "inconclusive" });
  assert.equal(view().findings[0].status, "open");
  assert.throws(
    () =>
      action("findings.retest", { ...retest, result: "clear" }, { at: due }),
    { code: "pilot_inactive" },
  );
  action("findings.retest", { ...retest, result: "clear" }, { at: lastMoment });
  assert.equal(view().findings[0].status, "resolved");
  assert.equal(view().findings[0].proposals.at(-1).retests.length, 3);
});

test("an unresolved repair can roll back and accept a new proposal", () => {
  const { action, view, sign } = fixture();
  sign();
  const observation = { conditions, result: "problem" };
  const findingVersion = action("findings.observe", {
    ...observation,
    kind: "mobile_booking",
  });
  const findingId = `demo-finding-${findingVersion}`;
  action("findings.repeat", { findingId, ...observation });
  const proposal = {
    findingId,
    repair: "restore_mobile_booking_button",
    rollback: "restore_previous_setting",
  };
  const applied = {
    findingId,
    scopeVersion: action("findings.propose", proposal),
  };
  action("findings.approve", applied, { role: property });
  action("findings.apply", applied);
  action("findings.rollback", applied);
  assert.equal(view().findings[0].proposals[0].rolledBackAt, signedAt);
  const replacement = {
    findingId,
    scopeVersion: action("findings.propose", proposal),
  };
  assert.equal(view().findings[0].proposals.at(-1).approval, null);
  action("findings.approve", replacement, { role: property });
  action("findings.apply", replacement);
  assert.throws(
    () =>
      action("findings.retest", { ...applied, conditions, result: "clear" }),
    { code: "scope_changed" },
  );
  assert.equal(view().findings[0].status, "open");
  action("findings.retest", { ...replacement, conditions, result: "clear" });
  assert.equal(view().findings[0].status, "resolved");
});
