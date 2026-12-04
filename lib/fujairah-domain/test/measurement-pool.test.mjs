import assert from "node:assert/strict";
import test from "node:test";
import { exportFujairah } from "../src/export.ts";
import { createFujairahHandler, createRuntime } from "../src/index.ts";
import { createMeasurementModule, measure } from "../src/measurement.ts";
import {
  fullDaysBetween,
  measurementWindow,
} from "../src/measurement-period.ts";
import { pilotModule } from "../src/pilot.ts";
import { poolModule } from "../src/pool.ts";

const hotel = "hotel-dune";
const otherHotel = "hotel-cove";
const earlyRepair = "2026-11-17T09:00:00.000Z";
const today = "2026-12-15T09:00:00.000Z";
const afterPreparation = "2026-12-15T09:01:00.000Z";
const afterCycle = "2027-05-29T09:00:00.000Z";

function fixture({ independentReviewEnabled = false, now = today } = {}) {
  const app = createRuntime({
    modules: [
      createMeasurementModule({ independentReviewEnabled }),
      pilotModule,
      poolModule,
    ],
  });
  let state = app.createSession();
  const actor = (role) => app.adapters.auth.resolve({ roleHint: role });
  function act(
    type,
    payload,
    { role = "operator", propertyId = hotel, at = now } = {},
  ) {
    state = app.applyAction(
      state,
      actor(role),
      {
        type,
        propertyId,
        payload,
        expectedVersion: state.version,
        idempotencyKey: `00000000-0000-4000-8000-${String(state.version + 1).padStart(12, "0")}`,
      },
      at,
    );
    return state.version;
  }
  const view = (role = "operator", propertyId) =>
    app.project(state, actor(role), propertyId);
  const worksheet = (role = "operator") =>
    view(role, hotel).properties[0].extensions.measurement;
  const enroll = (track = "service", propertyId = hotel) =>
    act("enrollment.select_track", { track }, { propertyId });
  function signPilot(propertyId = hotel, at = earlyRepair) {
    act("introduction.request", {}, { propertyId, at });
    act("introduction.record", {}, { propertyId, at, role: "department" });
    const offerRevision = act("pilot.offer", {}, { propertyId, at });
    act("pilot.sign", { offerRevision }, { propertyId, at, role: propertyId });
  }
  function retestRepair(
    propertyId = hotel,
    result = "clear",
    at = earlyRepair,
  ) {
    const options = { propertyId, at };
    const conditions = {
      checkIn: "2026-12-20",
      checkOut: "2026-12-22",
      occupancy: 2,
      room: "standard",
      terms: "refundable",
      taxes: "included",
      device: "mobile",
      channel: "direct",
    };
    const observation = { conditions, result: "problem" };
    const findingId = `demo-finding-${act("findings.observe", { ...observation, kind: "mobile_booking" }, options)}`;
    act("findings.repeat", { findingId, ...observation }, options);
    const scopeVersion = act(
      "findings.propose",
      {
        findingId,
        repair: "restore_mobile_booking_button",
        rollback: "restore_previous_setting",
      },
      options,
    );
    const scope = { findingId, scopeVersion };
    act("findings.approve", scope, { ...options, role: propertyId });
    act("findings.apply", scope, options);
    act("findings.retest", { ...scope, conditions, result }, options);
    return { scope, conditions };
  }
  function preparePilot(propertyId = hotel) {
    signPilot(propertyId);
    retestRepair(propertyId);
  }
  const record = (scenario = "comparable", propertyId = hotel, at = now) =>
    act("measurement.record", { scenario }, { propertyId, at });
  const sign = (worksheetRevision, role, at = now) =>
    act("worksheet.sign", { worksheetRevision }, { role, at });
  function refresh({ legacyWorksheet = false } = {}) {
    state = JSON.parse(JSON.stringify(state));
    if (legacyWorksheet)
      delete state.extensions.measurement[hotel].repairScopeVersions;
  }
  function amendMeasurement(edit) {
    refresh();
    edit(state.extensions.measurement[hotel].measurement);
  }
  function restoreEarlyWorksheet() {
    state = {
      ...state,
      extensions: {
        ...state.extensions,
        measurement: {
          [hotel]: {
            worksheetRevision: state.version,
            measurement: measure("comparable"),
            decisions: {},
            independentReview: null,
          },
        },
      },
    };
    return state.version;
  }
  return {
    act,
    view,
    worksheet,
    enroll,
    record,
    sign,
    refresh,
    signPilot,
    retestRepair,
    preparePilot,
    restoreEarlyWorksheet,
    amendMeasurement,
    snapshot: () => state,
  };
}

test("measurement normalizes selling costs without counting commission twice and reports room revenue separately", () => {
  const complete = measure("comparable");
  assert.equal(complete.comparison, "comparable");
  assert.equal(complete.evidenceStatus, "complete");
  assert.equal(complete.normalizedBaselineSellingCostMinor, 500_000);
  assert.equal(complete.netSellingCostSavingsMinor, 100_000);
  assert.equal(complete.roomRevenueChangeMinor, 250_000);
  assert.equal(complete.revenueCoverageBasisPoints, 9_000);
  assert.equal(complete.meetsCoverageTarget, true);
  assert.equal(complete.sellingCostIncludesCommission, true);
  const indicative = measure("indicative");
  assert.equal(indicative.comparison, "comparable");
  assert.equal(indicative.evidenceStatus, "indicative");
  assert.equal(indicative.netSellingCostSavingsMinor, -25_000);
  assert.equal(indicative.roomRevenueChangeMinor, 0);
  assert.equal(indicative.revenueCoverageBasisPoints, 8_500);
  assert.equal(indicative.meetsCoverageTarget, false);
  const postOnly = measure("verify_only");
  assert.equal(postOnly.comparison, "verify_only");
  assert.equal(postOnly.baseline, null);
  assert.equal(postOnly.normalizedBaselineSellingCostMinor, null);
  assert.equal(postOnly.netSellingCostSavingsMinor, null);
  assert.equal(postOnly.roomRevenueChangeMinor, null);
  assert.equal(postOnly.post.roomRevenueMinor, 2_250_000);
});

test("saved worksheets prepared too early cannot be reconciled", () => {
  const { act, enroll, sign, restoreEarlyWorksheet } = fixture();
  enroll();
  const revision = restoreEarlyWorksheet();
  assert.throws(() => sign(revision, "operator"), {
    code: "introduction_required",
  });
  act("introduction.request", {});
  act("introduction.record", {}, { role: "department" });
  assert.throws(() => sign(revision, "operator"), {
    code: "signature_required",
  });
});

test("measurement cannot record post-period evidence before it is available", () => {
  const early = earlyRepair;
  const { enroll, preparePilot, record } = fixture({ now: early });
  enroll();
  preparePilot();
  const indicativeDate = "2026-11-21T09:00:00.000Z";
  for (const scenario of ["comparable", "indicative", "verify_only"]) {
    assert.throws(() => record(scenario), {
      code: "post_period_not_ready",
    });
  }
  assert.throws(() => record("comparable", hotel, indicativeDate), {
    code: "post_period_not_ready",
  });
  record("indicative", hotel, indicativeDate);
  record("comparable", hotel, today);
});

test("a day 20 repair has 25 observation days at service close and first qualifies on day 48", async () => {
  const signedAt = "2026-10-01T09:00:00.000Z";
  const appliedAt = "2026-10-21T09:00:00.000Z";
  const day45 = "2026-11-15T09:00:00.000Z";
  const day48 = "2026-11-18T09:00:00.000Z";
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    view,
    worksheet,
    snapshot,
  } = fixture({ now: signedAt });
  enroll();
  signPilot(hotel, signedAt);
  retestRepair(hotel, "clear", appliedAt);
  act("clock.day_45", {}, { at: day45 });
  assert.equal(
    view().properties[0].extensions.pilot.participation.endsAt,
    day45,
  );
  const { endsAt } = measurementWindow("comparable", [{ appliedAt }]);
  assert.equal(fullDaysBetween(appliedAt, day45), 25);
  assert.equal(fullDaysBetween(signedAt, endsAt), 48);
  assert.equal(endsAt, day48);
  assert.throws(() => record("comparable", hotel, day45), {
    code: "post_period_not_ready",
  });
  record("indicative", hotel, day45);
  assert.equal(worksheet().measurement.evidenceStatus, "indicative");
  assert.throws(() => record("comparable", hotel, "2026-11-18T08:59:59.999Z"), {
    code: "post_period_not_ready",
  });
  const base = "/api/fujairah";
  const handle = createFujairahHandler({
    base,
    now: () => day45,
    getStore: () => ({
      getWithMetadata: async () => ({ data: snapshot(), etag: "initial" }),
      setJSON: async () => ({ modified: true }),
    }),
  });
  const response = await handle(
    new Request(`https://demo.example${base}/actions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Fujairah-Session": "00000000-0000-4000-8000-000000000001",
        "X-Fujairah-Role": "operator",
        "X-Fujairah-Simulate": "due",
      },
      body: JSON.stringify({
        type: "measurement.record",
        propertyId: hotel,
        expectedVersion: snapshot().version,
        idempotencyKey: "00000000-0000-4000-8000-000000009001",
        payload: { scenario: "comparable" },
      }),
    }),
  );
  assert.equal(response.status, 200);
  const simulated = await response.json();
  assert.equal(simulated.now, day48);
  const { pilot, measurement } = simulated.properties.find(
    ({ id }) => id === hotel,
  ).extensions;
  assert.equal(pilot.participation.endsAt, day45);
  assert.equal(pilot.subscription.status, "not_offered");
  assert.equal(measurement.measurement.observationEndsAt, day48);
  const worksheetRevision = record("comparable", hotel, day48);
  for (const role of ["operator", hotel, "department"])
    sign(worksheetRevision, role, day48);
  assert.equal(worksheet().measurement.evidenceStatus, "complete");
  assert.deepEqual(exportFujairah(view("department")).worksheetReviews[0], {
    propertyId: hotel,
    worksheetRevision,
    baseline: {
      from: "2025-10-21",
      through: "2025-11-18",
      sourceRefs: [
        "demo-source-pms-2025-10-21-to-2025-11-18",
        "demo-source-commission-2025-10-21-to-2025-11-18",
      ],
    },
    post: {
      from: "2026-10-21",
      through: "2026-11-18",
      sourceRefs: [
        "demo-source-pms-2026-10-21-to-2026-11-18",
        "demo-source-cms-2026-10-21-to-2026-11-18",
      ],
    },
  });
  assert.equal(
    view().properties[0].extensions.pilot.participation.endsAt,
    day45,
  );
});

test("post-only evidence starts at the actual hotel signature when there is no qualifying repair", () => {
  const startsAt = "2027-02-02T09:00:00.000Z";
  const endsAt = "2027-03-19T09:00:00.000Z";
  const { enroll, signPilot, record, worksheet } = fixture({ now: startsAt });
  enroll();
  signPilot(hotel, startsAt);
  record("verify_only", hotel, endsAt);
  const { post } = worksheet().measurement;
  assert.equal(post.from, "2027-02-02");
  assert.equal(post.through, "2027-02-15");
});

test("ongoing service requires separate hotel acceptance of the current reviewed evidence", () => {
  const startsAt = "2027-02-02T09:00:00.000Z";
  const endsAt = "2027-03-19T09:00:00.000Z";
  const { act, enroll, signPilot, record, sign, view } = fixture({
    now: startsAt,
  });
  const later = { at: endsAt };
  const hotelActor = { ...later, role: hotel };
  const subscription = () =>
    view("operator", hotel).properties[0].extensions.pilot.subscription;
  enroll();
  signPilot(hotel, startsAt);
  act("clock.day_45", {}, later);
  assert.equal(subscription().status, "not_offered");
  const worksheetRevision = record("verify_only", hotel, endsAt);
  assert.throws(() => act("subscription.offer", {}, later), {
    code: "evidence_review_required",
  });
  for (const role of ["operator", hotel, "department"]) {
    act("worksheet.sign", { worksheetRevision }, { ...later, role });
  }
  const declinedRevision = act("subscription.offer", {}, later);
  act("subscription.decline", { quoteRevision: declinedRevision }, hotelActor);
  assert.equal(subscription().status, "declined");
  const current = act("subscription.offer", {}, later);
  assert.throws(
    () => act("subscription.accept", { quoteRevision: current }, later),
    { code: "forbidden" },
  );
  assert.throws(
    () =>
      act(
        "subscription.accept",
        { quoteRevision: declinedRevision },
        hotelActor,
      ),
    { code: "quote_changed" },
  );
  act("subscription.accept", { quoteRevision: current }, hotelActor);
  assert.equal(subscription().status, "active");
  assert.equal(subscription().acceptedAt, endsAt);
  assert.equal(subscription().quote.worksheetRevision, worksheetRevision);
  act("subscription.cancel", {}, hotelActor);
  assert.equal(subscription().status, "cancelled");
  assert.equal(subscription().conversion.startedAt, endsAt);
});

test("ongoing service requires a new worksheet after a later repair passes retest", () => {
  const { act, enroll, preparePilot, retestRepair, record, sign, worksheet } =
    fixture();
  enroll();
  preparePilot();
  const original = record();
  const roles = ["operator", hotel, "department"];
  for (const role of roles) sign(original, role);
  assert.equal(worksheet().status, "reconciled");

  retestRepair(hotel, "clear", afterPreparation);
  const closeout = "2027-01-01T09:00:00.000Z";
  assert.throws(() => act("subscription.offer", {}, { at: closeout }), {
    code: "evidence_review_required",
  });
  assert.equal(worksheet().status, "evidence_invalidated");
  assert.throws(() => sign(original, hotel, closeout), {
    code: "worksheet_repair_invalidated",
  });

  const at = "2027-01-12T09:01:00.000Z";
  const replacement = record("comparable", hotel, at);
  for (const role of roles) sign(replacement, role, at);
  const quoteRevision = act("subscription.offer", {}, { at });
  act("subscription.accept", { quoteRevision }, { role: hotel, at });
});

test("a previously saved worksheet cannot be signed before its post period is available", () => {
  const { enroll, preparePilot, sign, worksheet, restoreEarlyWorksheet } =
    fixture({ now: "2026-12-01T09:00:00.000Z" });
  enroll();
  preparePilot();
  const revision = restoreEarlyWorksheet();
  const roles = ["operator", hotel, "department"];
  for (const role of roles) {
    assert.throws(() => sign(revision, role, "2026-12-14T23:59:59.999Z"), {
      code: "post_period_not_ready",
    });
  }
  assert.deepEqual(worksheet().decisions, {});
  for (const role of roles) sign(revision, role, today);
  assert.equal(worksheet().status, "reconciled");
});

test("only three distinct parties can reconcile the same worksheet; exceptions and edits reopen it", () => {
  const {
    act,
    enroll,
    record,
    sign,
    view,
    worksheet,
    refresh,
    signPilot,
    retestRepair,
  } = fixture({
    independentReviewEnabled: true,
  });
  enroll("meeting");
  assert.throws(() => record(), { code: "service_track_required" });
  enroll();
  assert.throws(
    () =>
      act("measurement.record", { scenario: "comparable" }, { role: hotel }),
    { code: "forbidden" },
  );
  assert.throws(() => record(), { code: "pilot_required" });
  signPilot();
  assert.throws(() => record(), { code: "retest_required" });
  retestRepair();
  const first = record();
  const independentReview = { worksheetRevision: first, result: "reviewed" };
  assert.throws(
    () =>
      act("worksheet.record_independent_review", independentReview, {
        role: hotel,
      }),
    { code: "forbidden" },
  );
  act("worksheet.record_independent_review", independentReview, {
    role: "department",
  });
  sign(first, "operator");
  sign(first, "operator");
  sign(first, "department");
  assert.equal(worksheet().status, "awaiting_signoff");
  assert.equal(worksheet().savingsClaimEligible, false);
  assert.throws(() => sign(first, otherHotel), { code: "property_not_found" });
  act(
    "worksheet.record_exception",
    { worksheetRevision: first, exception: "source_mismatch" },
    { role: hotel },
  );
  assert.equal(worksheet(hotel).status, "exception");
  sign(first, hotel);
  assert.equal(worksheet(hotel).status, "reconciled");
  assert.equal(worksheet().savingsClaimEligible, true);
  const second = record("indicative");
  refresh();
  assert.deepEqual(worksheet().decisions, {});
  assert.equal(worksheet().independentReview, null);
  assert.equal(worksheet().status, "awaiting_signoff");
  assert.throws(() => sign(first, hotel), { code: "worksheet_changed" });
  for (const role of ["operator", hotel, "department"]) sign(second, role);
  assert.equal(worksheet().status, "reconciled");
  assert.equal(worksheet().savingsClaimEligible, false);
  assert.equal(
    exportFujairah(view(hotel)).properties[0].worksheet.measurement
      .evidenceStatus,
    "indicative",
  );
});

test("a retest does not qualify a replacement or rolled-back repair for measurement", () => {
  const { act, enroll, signPilot, retestRepair, record } = fixture();
  enroll();
  signPilot();
  const { scope, conditions } = retestRepair(hotel, "inconclusive");
  record();
  act("findings.rollback", scope);
  assert.throws(() => record(), { code: "retest_required" });
  const scopeVersion = act("findings.propose", {
    findingId: scope.findingId,
    repair: "restore_mobile_booking_button",
    rollback: "restore_previous_setting",
  });
  const replacement = { findingId: scope.findingId, scopeVersion };
  act("findings.approve", replacement, { role: hotel });
  act("findings.apply", replacement);
  assert.throws(() => record(), { code: "retest_required" });
  act("findings.retest", { ...replacement, conditions, result: "clear" });
  record("comparable", hotel, "2027-01-12T09:00:00.000Z");
});

test("rolling back the repair used for a worksheet blocks all three sign-offs", () => {
  const { act, enroll, signPilot, retestRepair, record, sign, view } =
    fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  const revision = record();
  act("findings.rollback", scope);
  const signoffs = ["operator", hotel, "department"].map((role) => {
    try {
      sign(revision, role);
      return "accepted";
    } catch (error) {
      return error.code;
    }
  });
  const { reconciledProperties, netSellingCostSavingsMinor } = exportFujairah(
    view("department"),
  ).summary;
  assert.deepEqual(
    { signoffs, reconciledProperties, netSellingCostSavingsMinor },
    {
      signoffs: Array(3).fill("worksheet_repair_invalidated"),
      reconciledProperties: 0,
      netSellingCostSavingsMinor: null,
    },
  );
});

test("a saved comparison without scope bindings cannot count rolled-back evidence", () => {
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    worksheet,
    refresh,
  } = fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  const revision = record();
  refresh({ legacyWorksheet: true });
  assert.equal(worksheet().status, "awaiting_signoff");
  act("findings.rollback", scope, { at: afterPreparation });
  assert.equal(worksheet().status, "evidence_invalidated");
  assert.throws(() => sign(revision, "operator"), {
    code: "worksheet_repair_invalidated",
  });
});

test("a saved comparison supported by a replacement retest before preparation stays eligible", () => {
  const { act, enroll, signPilot, retestRepair, record, sign, view, refresh } =
    fixture();
  enroll();
  signPilot();
  const { scope, conditions } = retestRepair(hotel, "inconclusive");
  act("findings.rollback", scope);
  const scopeVersion = act("findings.propose", {
    findingId: scope.findingId,
    repair: "restore_mobile_booking_button",
    rollback: "restore_previous_setting",
  });
  const replacement = { findingId: scope.findingId, scopeVersion };
  act("findings.approve", replacement, { role: hotel });
  act("findings.apply", replacement);
  act("findings.retest", { ...replacement, conditions, result: "clear" });
  const observedAt = "2027-01-12T09:00:00.000Z";
  const revision = record("comparable", hotel, observedAt);
  for (const role of ["operator", hotel, "department"])
    sign(revision, role, observedAt);
  refresh({ legacyWorksheet: true });
  assert.equal(
    exportFujairah(view("department")).summary.netSellingCostSavingsMinor,
    100_000,
  );
});

test("post-only verification prepared during the pilot loses its qualifying repair after rollback", () => {
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    view,
    worksheet,
    refresh,
  } = fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  const revision = record("verify_only");
  sign(revision, "operator");
  act("findings.rollback", scope, { at: afterPreparation });
  for (const legacyWorksheet of [false, true]) {
    refresh({ legacyWorksheet });
    assert.equal(worksheet().status, "evidence_invalidated");
    for (const role of ["operator", hotel, "department"]) {
      assert.throws(() => sign(revision, role), {
        code: "worksheet_repair_invalidated",
      });
    }
    assert.equal(
      exportFujairah(view("department")).summary.reconciledProperties,
      0,
    );
  }
});

test("a saved comparison loses eligibility after one of two retested repairs is rolled back", () => {
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    view,
    worksheet,
    refresh,
  } = fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  retestRepair();
  const revision = record();
  for (const role of ["operator", hotel, "department"]) sign(revision, role);
  refresh({ legacyWorksheet: true });
  assert.equal(
    exportFujairah(view("department")).summary.netSellingCostSavingsMinor,
    100_000,
  );
  act("findings.rollback", scope, { at: afterPreparation });
  assert.equal(worksheet().status, "evidence_invalidated");
  assert.throws(() => sign(revision, "department", afterPreparation), {
    code: "worksheet_repair_invalidated",
  });
  assert.equal(
    exportFujairah(view("department")).summary.netSellingCostSavingsMinor,
    null,
  );
});

test("a saved post-only closeout ignores rollbacks before preparation", () => {
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    view,
    worksheet,
    refresh,
  } = fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  act("findings.rollback", scope);
  const ended = "2027-01-29T09:00:00.000Z";
  act("clock.day_45", {}, { at: ended });
  const revision = record("verify_only", hotel, ended);
  refresh({ legacyWorksheet: true });
  for (const role of ["operator", hotel, "department"])
    sign(revision, role, ended);
  assert.equal(worksheet().status, "reconciled");
  assert.equal(
    exportFujairah(view("department")).summary.reconciledProperties,
    1,
  );
});

test("a reconciled comparison stays invalid after rollback and a replacement retest", () => {
  const {
    act,
    enroll,
    signPilot,
    retestRepair,
    record,
    sign,
    view,
    worksheet,
    refresh,
  } = fixture();
  enroll();
  signPilot();
  const { scope } = retestRepair(hotel, "inconclusive");
  const revision = record();
  const roles = ["operator", hotel, "department"];
  for (const role of roles) sign(revision, role);
  assert.equal(worksheet().savingsClaimEligible, true);

  act("findings.rollback", scope);
  retestRepair();
  refresh();
  const invalid = worksheet();
  assert.deepEqual(
    {
      status: invalid.status,
      eligible: invalid.savingsClaimEligible,
      reconciledComparisons: exportFujairah(view("department")).summary
        .completeReconciledComparisons,
    },
    {
      status: "evidence_invalidated",
      eligible: false,
      reconciledComparisons: 0,
    },
  );
  assert.throws(() => sign(revision, hotel), {
    code: "worksheet_repair_invalidated",
  });

  const replacement = record();
  assert.deepEqual(worksheet().decisions, {});
  for (const role of roles) sign(replacement, role);
  assert.equal(worksheet().savingsClaimEligible, true);
});

test("pilot closeout without a retest permits only post-period verification and no automatic billing", () => {
  const { act, enroll, signPilot, record, sign, worksheet, view } = fixture();
  enroll();
  signPilot();
  assert.throws(() => record("verify_only"), { code: "retest_required" });
  const ended = "2027-01-29T09:00:00.000Z";
  act("clock.day_45", {}, { at: ended });
  assert.equal(
    view().properties[0].extensions.pilot.subscription.status,
    "not_offered",
  );
  assert.throws(() => record("comparable", hotel, ended), {
    code: "retest_required",
  });
  const revision = record("verify_only", hotel, ended);
  for (const role of ["operator", hotel, "department"]) {
    sign(revision, role, ended);
  }
  assert.equal(worksheet().status, "reconciled");
  assert.equal(worksheet().savingsClaimEligible, false);
  assert.throws(() => record(), { code: "retest_required" });
});

test("independent review is off by default and a post-only worksheet exports without a delta", () => {
  const { act, enroll, record, sign, view, worksheet, refresh, preparePilot } =
    fixture();
  enroll();
  preparePilot();
  const revision = record("verify_only");
  assert.equal(worksheet().independentReviewEnabled, false);
  assert.throws(
    () =>
      act(
        "worksheet.record_independent_review",
        { worksheetRevision: revision, result: "reviewed" },
        { role: "department" },
      ),
    { code: "independent_review_disabled" },
  );
  for (const role of ["operator", hotel, "department"]) sign(revision, role);
  refresh();
  const exported = exportFujairah(view("department", hotel), {
    propertyId: hotel,
  }).properties[0].worksheet;
  assert.equal(exported.status, "reconciled");
  assert.equal(exported.measurement.comparison, "verify_only");
  assert.equal(exported.measurement.roomRevenueChangeMinor, null);
  assert.equal(exported.measurement.netSellingCostSavingsMinor, null);
  assert.equal(
    exported.results.roomRevenueNormalizedSavingsComparisonMinor,
    null,
  );
  assert.equal(exported.savingsClaimEligible, false);
});

test("worksheet and export keep room-night claims separate from the room-revenue comparison", () => {
  const scenarios = [
    { name: "unreviewed", expected: [100_000, 100_000, null] },
    {
      name: "simulated confirmation",
      review: "reviewed",
      expected: [100_000, 100_000, 100_000],
    },
    {
      name: "issues found",
      review: "issues_found",
      expected: [100_000, 100_000, null],
    },
    {
      name: "low coverage",
      review: "reviewed",
      edit: { meetsCoverageTarget: false, revenueCoverageBasisPoints: 8500 },
      expected: [100_000, null, null],
    },
    {
      name: "nonpositive",
      review: "reviewed",
      edit: { netSellingCostSavingsMinor: 0 },
      expected: [0, null, null],
    },
    {
      name: "no baseline room revenue",
      edit: { baselineRoomRevenueMinor: 0 },
      expected: [100_000, 100_000, null],
    },
    { name: "rolled back", review: "reviewed", expected: [null, null, null] },
    {
      name: "changed source after confirmation",
      review: "reviewed",
      expected: [100_000, 100_000, null],
    },
  ];
  for (const { name, review, edit, expected } of scenarios) {
    const {
      act,
      enroll,
      signPilot,
      retestRepair,
      record,
      sign,
      view,
      worksheet,
      amendMeasurement,
    } = fixture({ independentReviewEnabled: true });
    enroll();
    signPilot();
    const { scope } = retestRepair(hotel, "inconclusive");
    const revision = record();
    if (edit) {
      const { baselineRoomRevenueMinor, ...fields } = edit;
      amendMeasurement((measurement) => {
        Object.assign(measurement, fields);
        if (baselineRoomRevenueMinor !== undefined) {
          measurement.baseline.roomRevenueMinor = baselineRoomRevenueMinor;
        }
      });
    }
    for (const role of ["operator", hotel, "department"]) sign(revision, role);
    if (review) {
      act(
        "worksheet.record_independent_review",
        { worksheetRevision: revision, result: review },
        { role: "department" },
      );
    }
    if (name === "rolled back") act("findings.rollback", scope);
    if (name === "changed source after confirmation") {
      amendMeasurement((measurement) =>
        measurement.post.sourceRefs.push("demo-source-replacement"),
      );
    }
    const { results } = worksheet();
    const summary = exportFujairah(view("department")).summary;
    const roomRevenueComparison =
      name === "rolled back" || name === "no baseline room revenue"
        ? null
        : 50_000;
    assert.equal(results.savingsBasis, "room_nights", name);
    assert.equal(summary.savingsBasis, "room_nights", name);
    assert.equal(
      results.roomRevenueNormalizedSavingsComparisonMinor,
      roomRevenueComparison,
      name,
    );
    assert.equal(
      summary.roomRevenueNormalizedSavingsComparisonMinor,
      roomRevenueComparison,
      name,
    );
    assert.deepEqual(
      [
        results.reconciledSavingsMinor,
        results.claimEligibleSavingsMinor,
        results.simulatedReviewConfirmedSavingsMinor,
      ],
      expected,
      name,
    );
    assert.deepEqual(
      [
        summary.netSellingCostSavingsMinor,
        summary.claimEligibleSavingsMinor,
        summary.simulatedReviewConfirmedSavingsMinor,
      ],
      expected,
      name,
    );
    assert.equal(results.independentlyVerifiedSavingsMinor, null, name);
    assert.equal(summary.independentlyVerifiedSavingsMinor, null, name);
    assert.equal(summary.independentlyVerifiedProperties, 0, name);
    assert.equal(
      summary.simulatedReviewConfirmedProperties,
      expected[2] === null ? 0 : 1,
      name,
    );
  }
});

test("a legacy two-week comparison stays indicative after reconciliation and synthetic review", () => {
  const {
    act,
    enroll,
    record,
    sign,
    view,
    worksheet,
    amendMeasurement,
    preparePilot,
  } = fixture({ independentReviewEnabled: true });
  enroll();
  preparePilot();
  const revision = record();
  amendMeasurement((measurement) => {
    delete measurement.observationEndsAt;
    measurement.baseline.from = "2025-12-02";
    measurement.post.from = "2026-12-02";
  });
  for (const role of ["operator", hotel, "department"]) sign(revision, role);
  act(
    "worksheet.record_independent_review",
    { worksheetRevision: revision, result: "reviewed" },
    { role: "department" },
  );
  assert.equal(worksheet().status, "reconciled");
  assert.equal(worksheet().measurement.evidenceStatus, "indicative");
  const summary = exportFujairah(view("department")).summary;
  assert.equal(summary.indicativeProperties, 1);
  assert.equal(summary.completeReconciledComparisons, 0);
  assert.equal(summary.claimEligibleSavingsMinor, null);
  assert.equal(summary.independentlyVerifiedSavingsMinor, null);
});

const cycleSettings = {
  startsOn: "2027-03-01",
  endsOn: "2027-05-28",
  minimumClients: 4,
  minimumCollectedRevenueMinor: 1_000_000,
};
const collections = {
  billableClients: 4,
  collectedRevenueMinor: 1_200_000,
  collectedDeltaLinkedMinor: 300_000,
  collectedSubscriptionMinor: 900_000,
};
const programme = { propertyId: null };

for (const [basis, terms, proposed] of [
  ["revenue_delta_share", { revenueDeltaBasisPoints: 500 }, 15_000],
  ["subscription_share", { subscriptionBasisPoints: 1_000 }, 90_000],
  [
    "both",
    { revenueDeltaBasisPoints: 500, subscriptionBasisPoints: 1_000 },
    105_000,
  ],
  ["fixed_amount", { fixedAmountMinor: 112_233 }, 112_233],
]) {
  test(`evaluates the synthetic ${basis} basis from InnMetric collections without funding the pilot pool`, () => {
    const { act, view } = fixture();
    assert.equal(view().programme.pool.cycle, null);
    assert.equal(view().programme.pool.owner, "department");
    const cycleRevision = act(
      "pool.configure",
      { ...cycleSettings, basis, terms },
      { ...programme, role: "department" },
    );
    act("pool.evaluate", { ...collections, cycleRevision }, programme);
    const pool = view().programme.pool;
    assert.equal(pool.cycle.assessment.proposedMinor, proposed);
    assert.equal(pool.cycle.assessment.eligible, true);
    assert.equal(pool.cycle.receipt, null);
    assert.deepEqual(pool.pilot, {
      currency: "AED",
      transfersMinor: 0,
      balanceMinor: 0,
    });
  });
}

test("only an eligible current future installment can be recorded as a simulated receipt by the Department", () => {
  const { act, view, refresh } = fixture();
  const config = {
    ...cycleSettings,
    basis: "fixed_amount",
    terms: { fixedAmountMinor: 112_233 },
  };
  assert.throws(() => act("pool.configure", config, programme), {
    code: "forbidden",
  });
  assert.throws(
    () => act("pool.configure", config, { ...programme, role: hotel }),
    { code: "forbidden" },
  );
  const dept = { ...programme, role: "department" };
  const cycleRevision = act("pool.configure", config, dept);
  const low = act(
    "pool.evaluate",
    { ...collections, cycleRevision, billableClients: 3 },
    programme,
  );
  assert.equal(view().programme.pool.cycle.assessment.eligible, false);
  assert.throws(
    () =>
      act(
        "pool.record_receipt",
        { cycleRevision, assessmentRevision: low },
        { ...dept, at: afterCycle },
      ),
    { code: "installment_not_due" },
  );
  assert.throws(
    () =>
      act(
        "pool.evaluate",
        { ...collections, cycleRevision, collectedRevenueMinor: 1_100_000 },
        programme,
      ),
    { code: "invalid_payload" },
  );
  const assessmentRevision = act(
    "pool.evaluate",
    { ...collections, cycleRevision },
    programme,
  );
  const receipt = { cycleRevision, assessmentRevision };
  assert.throws(
    () =>
      act(
        "pool.record_receipt",
        { ...receipt, assessmentRevision: low },
        { ...dept, at: afterCycle },
      ),
    { code: "assessment_changed" },
  );
  assert.throws(() => act("pool.record_receipt", receipt, dept), {
    code: "installment_not_due",
  });
  assert.throws(
    () => act("pool.record_receipt", receipt, { ...programme, at: afterCycle }),
    { code: "forbidden" },
  );
  act("pool.record_receipt", receipt, { ...dept, at: afterCycle });
  refresh();
  assert.equal(view().programme.pool.cycle.receipt.status, "simulated_cleared");
  assert.equal(view().programme.pool.cycle.receipt.amountMinor, 112_233);
  assert.equal(view().programme.pool.pilot.balanceMinor, 0);
  assert.throws(
    () => act("pool.record_receipt", receipt, { ...dept, at: afterCycle }),
    { code: "cycle_closed" },
  );
  act(
    "pool.configure",
    { ...config, startsOn: "2027-07-01", endsOn: "2027-12-01" },
    { ...dept, at: afterCycle },
  );
  assert.equal(
    view().programme.pool.completedCycles[0].receipt.amountMinor,
    112_233,
  );
});

test("an ended installment stays receivable after a new cycle is configured", () => {
  const { act, view, refresh } = fixture();
  const config = {
    ...cycleSettings,
    basis: "fixed_amount",
    terms: { fixedAmountMinor: 112_233 },
  };
  const dept = { ...programme, role: "department" };
  const cycleRevision = act("pool.configure", config, dept);
  const assessmentRevision = act(
    "pool.evaluate",
    { ...collections, cycleRevision },
    programme,
  );
  const nextRevision = act(
    "pool.configure",
    { ...config, startsOn: "2027-07-01", endsOn: "2027-12-01" },
    { ...dept, at: afterCycle },
  );
  refresh();
  assert.equal(
    view().programme.pool.completedCycles[0].assessment.revision,
    assessmentRevision,
  );
  assert.equal(view().programme.pool.completedCycles[0].receipt, null);
  const receipt = { cycleRevision, assessmentRevision };
  act("pool.record_receipt", receipt, { ...dept, at: afterCycle });
  assert.equal(
    view().programme.pool.completedCycles[0].receipt.amountMinor,
    112_233,
  );
  assert.equal(view().programme.pool.cycle.revision, nextRevision);
  assert.equal(view().programme.pool.cycle.receipt, null);
  assert.throws(
    () => act("pool.record_receipt", receipt, { ...dept, at: afterCycle }),
    { code: "cycle_closed" },
  );
});

test("scheduling the next installment preserves the assessed active cycle", () => {
  const { act, view, refresh } = fixture();
  const config = {
    ...cycleSettings,
    basis: "fixed_amount",
    terms: { fixedAmountMinor: 112_233 },
  };
  const dept = { ...programme, role: "department" };
  const cycleRevision = act("pool.configure", config, dept);
  const assessmentRevision = act(
    "pool.evaluate",
    { ...collections, cycleRevision },
    programme,
  );
  refresh();
  const original = view().programme.pool.cycle;
  const during = { ...dept, at: "2027-04-01T09:00:00.000Z" };
  assert.throws(
    () =>
      act(
        "pool.configure",
        { ...config, startsOn: "2027-05-01", endsOn: "2027-07-01" },
        during,
      ),
    { code: "invalid_cycle" },
  );
  const nextRevision = act(
    "pool.configure",
    { ...config, startsOn: "2027-07-01", endsOn: "2027-12-01" },
    during,
  );
  refresh();
  assert.deepEqual(view().programme.pool.activeCycle, original);
  const receipt = { cycleRevision, assessmentRevision };
  assert.throws(() => act("pool.record_receipt", receipt, during), {
    code: "installment_not_due",
  });
  act("pool.record_receipt", receipt, { ...dept, at: afterCycle });
  assert.equal(view().programme.pool.activeCycle.receipt.amountMinor, 112_233);
  assert.equal(view().programme.pool.cycle.revision, nextRevision);
  assert.equal(view().programme.pool.cycle.receipt, null);
});

test("InnMetric can assess a started installment under its original terms after the next one is scheduled", () => {
  const { act, view, refresh } = fixture();
  const config = {
    ...cycleSettings,
    basis: "fixed_amount",
    terms: { fixedAmountMinor: 112_233 },
  };
  const dept = { ...programme, role: "department" };
  const cycleRevision = act("pool.configure", config, dept);
  refresh();
  const original = view().programme.pool.cycle;
  const at = `${config.startsOn}T00:00:00.000Z`;
  const nextRevision = act(
    "pool.configure",
    {
      ...config,
      startsOn: "2027-07-01",
      endsOn: "2027-12-01",
      terms: { fixedAmountMinor: 100_000 },
    },
    { ...dept, at },
  );
  refresh();
  assert.deepEqual(view().programme.pool.activeCycle, original);
  assert.equal(original.assessment, null);
  const assessmentRevision = act(
    "pool.evaluate",
    { ...collections, cycleRevision },
    { ...programme, at },
  );
  act(
    "pool.record_receipt",
    { cycleRevision, assessmentRevision },
    { ...dept, at: afterCycle },
  );
  const pool = view().programme.pool;
  assert.equal(pool.activeCycle.receipt.amountMinor, 112_233);
  assert.equal(pool.cycle.revision, nextRevision);
  assert.equal(pool.cycle.fixedAmountMinor, 100_000);
  assert.equal(pool.cycle.assessment, null);
});

test("a retained installment that ends before assessment stays assessable and receivable", () => {
  const { act, view, refresh } = fixture();
  const config = {
    ...cycleSettings,
    basis: "fixed_amount",
    terms: { fixedAmountMinor: 112_233 },
  };
  const dept = { ...programme, role: "department" };
  const cycleRevision = act("pool.configure", config, dept);
  const next = {
    ...config,
    startsOn: "2027-07-01",
    endsOn: "2027-12-01",
    terms: { fixedAmountMinor: 100_000 },
  };
  act("pool.configure", next, { ...dept, at: "2027-04-01T09:00:00.000Z" });
  const nextRevision = act("pool.configure", next, { ...dept, at: afterCycle });
  refresh();
  const original = view().programme.pool.completedCycles[0];
  assert.equal(original.revision, cycleRevision);
  assert.equal(original.assessment, null);
  assert.equal(original.endsOn, config.endsOn);
  const evaluation = { ...collections, cycleRevision };
  const assess = { ...programme, at: afterCycle };
  const assessmentRevision = act("pool.evaluate", evaluation, assess);
  assert.throws(() => act("pool.evaluate", evaluation, assess), {
    code: "cycle_changed",
  });
  act(
    "pool.record_receipt",
    { cycleRevision, assessmentRevision },
    { ...dept, at: afterCycle },
  );
  const pool = view().programme.pool;
  assert.equal(pool.cycle.revision, nextRevision);
  assert.equal(pool.cycle.assessment, null);
  assert.equal(pool.completedCycles[0].receipt.amountMinor, 112_233);
});

test("programme exports default to aggregates; hotel, property and public exports exclude pool terms and receipts", () => {
  const { act, enroll, record, sign, view, refresh, preparePilot } = fixture();
  enroll();
  preparePilot();
  const worksheetRevision = record();
  enroll("service", otherHotel);
  preparePilot(otherHotel);
  record("verify_only", otherHotel);
  assert.throws(
    () =>
      act(
        "findings.observe",
        {
          kind: "mobile_booking",
          result: "problem",
          conditions:
            view().properties[0].extensions.pilot.findings[0].conditions,
        },
        { at: "2027-01-29T09:00:00.000Z" },
      ),
    { code: "pilot_inactive" },
  );
  for (const role of ["operator", hotel, "department"])
    sign(worksheetRevision, role);
  const cycleRevision = act(
    "pool.configure",
    {
      ...cycleSettings,
      basis: "fixed_amount",
      terms: { fixedAmountMinor: 112_233 },
    },
    { ...programme, role: "department" },
  );
  const assessmentRevision = act(
    "pool.evaluate",
    { ...collections, cycleRevision },
    programme,
  );
  act(
    "pool.record_receipt",
    { cycleRevision, assessmentRevision },
    { ...programme, role: "department", at: afterCycle },
  );
  refresh();
  const departmentView = view("department");
  const authorized = exportFujairah(departmentView);
  assert.equal(authorized.pool.cycle.receipt.amountMinor, 112_233);
  assert.equal(authorized.properties, undefined);
  assert.deepEqual(authorized.worksheetReviews[0], {
    propertyId: hotel,
    worksheetRevision,
    baseline: {
      from: "2025-11-17",
      through: "2025-12-15",
      sourceRefs: [
        "demo-source-pms-2025-11-17-to-2025-12-15",
        "demo-source-commission-2025-11-17-to-2025-12-15",
      ],
    },
    post: {
      from: "2026-11-17",
      through: "2026-12-15",
      sourceRefs: [
        "demo-source-pms-2026-11-17-to-2026-12-15",
        "demo-source-cms-2026-11-17-to-2026-12-15",
      ],
    },
  });
  assert.equal(authorized.worksheetReviews[1].baseline, null);
  assert.equal(authorized.summary.reconciledProperties, 1);
  assert.equal(authorized.summary.verifyOnlyProperties, 1);
  assert.equal(authorized.summary.netSellingCostSavingsMinor, 100_000);
  assert.equal(authorized.summary.roomRevenueChangeMinor, 250_000);
  const hotelView = view(hotel);
  const hotelExport = exportFujairah(hotelView);
  const findings = hotelView.properties[0].extensions.pilot.findings;
  assert.equal(findings[0].proposals[0].retests[0].result, "clear");
  assert.deepEqual(hotelExport.properties[0].findings, findings);
  assert.deepEqual(authorized.bookingFindings[0], {
    propertyId: hotel,
    findings,
  });
  const propertyExport = exportFujairah(departmentView, { propertyId: hotel });
  const publicExport = exportFujairah(departmentView, {
    audience: "public",
    propertyId: hotel,
  });
  assert.equal(publicExport.bookingFindings, undefined);
  assert.deepEqual(hotelExport, propertyExport);
  assert.equal(
    hotelExport.properties[0].worksheet.measurement.comparison,
    "comparable",
  );
  assert.equal(
    hotelView.events.some(({ action }) => action.startsWith("pool.")),
    false,
  );
  assert.throws(() => exportFujairah(hotelView, { propertyId: otherHotel }), {
    code: "property_not_found",
  });
  for (const restricted of [
    hotelView,
    hotelExport,
    propertyExport,
    publicExport,
  ]) {
    assert.doesNotMatch(
      JSON.stringify(restricted),
      /pool|112233|fixed_amount|hotel-cove/,
    );
  }
  assert.equal(publicExport.properties, undefined);
});
