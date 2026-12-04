import assert from "node:assert/strict";
import test from "node:test";
import { createFujairahHandler, createRuntime } from "../src/index.ts";
import { pilotModule } from "../src/pilot.ts";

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
  function sign(propertyId = property, at = signedAt) {
    enroll("service", propertyId);
    const offerRevision = action("pilot.offer", {}, { propertyId });
    action(
      "pilot.sign",
      { offerRevision },
      { role: propertyId, propertyId, at },
    );
  }
  return { action, view, sign, enroll, snapshot: () => structuredClone(state) };
}

test("discloses, versions and locks the voluntary free pilot per hotel", () => {
  const { action, view, sign, enroll } = fixture();
  enroll();
  assert.throws(() => action("pilot.offer", { arm: "paid" }), {
    code: "invalid_payload",
  });
  const first = action("pilot.offer");
  const current = action("pilot.offer");
  assert.deepEqual(view().offer, {
    revision: current,
    priceMinor: 0,
    currency: "AED",
  });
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
  assert.throws(() => action("pilot.offer"), { code: "terms_locked" });
  sign("hotel-cove", "2026-12-10T12:00:00.000Z");
  assert.equal(view("hotel-cove").offer.priceMinor, 0);
  assert.equal(
    view("hotel-cove").participation.endsAt,
    "2027-01-24T12:00:00.000Z",
  );
});

test("meeting-only hotels have no pilot projection and cannot enter billing", () => {
  const { action, view, enroll } = fixture();
  enroll("meeting");
  assert.equal(view(), undefined);
  assert.throws(() => action("pilot.offer"), {
    code: "service_track_required",
  });
  assert.throws(() => action("subscription.offer", {}, { at: due }), {
    code: "service_track_required",
  });
});

test("track corrections before signing cannot bypass signed pilot terms", () => {
  const { action, view, enroll } = fixture();
  enroll();
  action("enrollment.select_track", { track: "meeting" });
  assert.equal(view(), undefined);
  action("enrollment.select_track", { track: "service" });
  action(
    "pilot.sign",
    { offerRevision: action("pilot.offer") },
    { role: property },
  );
  assert.throws(() => action("enrollment.select_track", { track: "meeting" }), {
    code: "pilot_signed",
  });
});

test("pilot close never starts ongoing service without acceptance", () => {
  const { action, sign, view } = fixture();
  sign();
  assert.throws(() => action("clock.day_45", {}, { at: lastMoment }), {
    code: "closeout_not_due",
  });
  action("clock.day_45", {}, { at: due });
  assert.deepEqual(view().subscription, { status: "not_offered" });
  assert.throws(() => action("subscription.offer", {}, { at: later }), {
    code: "evidence_review_required",
  });
  assert.throws(
    () => action("subscription.cancel", {}, { role: property, at: later }),
    { code: "subscription_inactive" },
  );
});

test("resuming a version-one session requires an explicit restart", async () => {
  const { sign, snapshot } = fixture();
  sign();
  const data = snapshot();
  data.contractVersion = 1;
  const base = "/api/fujairah";
  const handle = createFujairahHandler({
    base,
    now: () => due,
    getStore: () => ({
      getWithMetadata: async () => ({ data, etag: "saved" }),
      setJSON: async () =>
        assert.fail("incompatible session must not be written"),
    }),
  });
  for (const query of ["", "?export=public", "?export=viewer"]) {
    const response = await handle(
      new Request(`https://demo.example${base}/session${query}`, {
        headers: {
          "X-Fujairah-Session": "00000000-0000-4000-8000-000000000001",
        },
      }),
    );
    assert.equal(response.status, 409);
    assert.equal((await response.json()).code, "session_incompatible");
  }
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
