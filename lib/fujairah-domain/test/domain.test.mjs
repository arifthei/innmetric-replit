import assert from "node:assert/strict";
import test from "node:test";
import { createRuntime, fields, runtime } from "../src/index.ts";

const time = "2026-11-29T09:00:00.000Z";
const meeting = "hotel-cove";
const service = "hotel-dune";
const operator = runtime.adapters.auth.resolve({});
const department = runtime.adapters.auth.resolve({ roleHint: "department" });
const cove = runtime.adapters.auth.resolve({ roleHint: meeting });

function action(
  state,
  type,
  payload,
  propertyId = meeting,
  key = state.version + 1,
) {
  return {
    expectedVersion: state.version,
    idempotencyKey: `00000000-0000-4000-8000-${String(key).padStart(12, "0")}`,
    type,
    propertyId,
    payload,
  };
}

function step(state, actor, type, payload = {}, propertyId) {
  return runtime.applyAction(
    state,
    actor,
    action(state, type, payload, propertyId),
    time,
  );
}

test("both tracks coexist and a senior meeting records without signing or billing", () => {
  let state = step(
    runtime.createSession(),
    operator,
    "enrollment.select_track",
    { track: "meeting" },
  );
  state = step(
    state,
    operator,
    "enrollment.select_track",
    { track: "service" },
    service,
  );
  state = step(state, operator, "introduction.request");
  state = step(state, department, "introduction.record");
  state = step(state, operator, "meeting.schedule", { scheduledAt: time });
  state = step(state, operator, "meeting.record", {
    participantRoles: ["general_manager", "department_liaison"],
    topics: ["collaboration"],
    learnings: ["process_exchange"],
    followUp: "share_summary",
    outcome: "knowledge_exchange",
  });
  const result = runtime.project(state, cove);
  assert.equal(result.contractVersion, 2);
  assert.deepEqual(
    result.properties.map(({ id }) => id),
    [meeting],
  );
  assert.equal(result.properties[0].track, "meeting");
  assert.equal(result.properties[0].introduction.status, "held");
  assert.equal(
    result.properties[0].introduction.supportRef,
    "demo-support-hotel-cove",
  );
  assert.equal(result.properties[0].introduction.outcome, "knowledge_exchange");
  assert.deepEqual(result.properties[0].extensions, {});
  assert.deepEqual(
    result.events.map(({ sequence }) => sequence),
    [1, 3, 4, 5, 6],
  );
  assert.deepEqual(result.events[2].evidenceRefs, ["demo-support-hotel-cove"]);
  assert.equal(
    runtime.project(state, operator, service).properties[0].track,
    "service",
  );
  assert.equal(Object.hasOwn(result, "replay"), false);
});

test("can reschedule an introduced meeting until it is held", () => {
  let state = step(
    runtime.createSession(),
    operator,
    "enrollment.select_track",
    {
      track: "meeting",
    },
  );
  state = step(state, operator, "introduction.request");
  state = step(state, department, "introduction.record");
  state = step(state, operator, "meeting.schedule", { scheduledAt: time });
  const later = "2026-11-30T09:00:00.000Z";
  state = step(state, operator, "meeting.schedule", { scheduledAt: later });
  const view = runtime.project(state, cove);
  assert.equal(view.properties[0].introduction.scheduledAt, later);
  assert.equal(
    view.events.at(-1).reason,
    "Senior-management meeting rescheduled.",
  );
  const record = action(state, "meeting.record", {
    participantRoles: ["general_manager"],
    topics: ["collaboration"],
    learnings: [],
    followUp: "none",
    outcome: "knowledge_exchange",
  });
  assert.throws(() => runtime.applyAction(state, operator, record, time), {
    code: "meeting_not_due",
  });
  state = runtime.applyAction(state, operator, record, later);
  assert.equal(
    runtime.project(state, cove).properties[0].introduction.heldAt,
    later,
  );
  assert.throws(
    () => step(state, operator, "meeting.schedule", { scheduledAt: time }),
    { code: "invalid_transition" },
  );
});

test("requires eligibility, the right role and the previous step", () => {
  const fresh = runtime.createSession();
  assert.throws(() => step(fresh, operator, "introduction.request"), {
    code: "track_required",
  });
  assert.throws(
    () => step(fresh, operator, "meeting.schedule", { scheduledAt: time }),
    { code: "invalid_transition" },
  );
  assert.throws(
    () =>
      step(
        fresh,
        operator,
        "enrollment.select_track",
        { track: "service" },
        "hotel-atlas",
      ),
    { code: "property_exempt" },
  );
  assert.throws(
    () =>
      step(
        fresh,
        cove,
        "enrollment.select_track",
        { track: "service" },
        service,
      ),
    { code: "property_not_found" },
  );
  assert.throws(
    () => step(fresh, cove, "enrollment.select_track", { track: "service" }),
    { code: "forbidden" },
  );
  const requested = step(
    step(fresh, operator, "enrollment.select_track", { track: "meeting" }),
    operator,
    "introduction.request",
  );
  assert.throws(() => step(requested, operator, "introduction.record"), {
    code: "forbidden",
  });
  assert.equal(
    step(requested, operator, "enrollment.select_track", {
      track: "service",
    }).properties.find(({ id }) => id === meeting).introduction.status,
    "requested",
  );
  assert.throws(() => runtime.project(requested, cove, service), {
    code: "property_not_found",
  });
});

test("track correction preserves the scheduled meeting and Department introduction", () => {
  let state = step(
    runtime.createSession(),
    operator,
    "enrollment.select_track",
    { track: "meeting" },
  );
  state = step(state, operator, "introduction.request");
  state = step(state, department, "introduction.record");
  state = step(state, operator, "meeting.schedule", { scheduledAt: time });
  const scheduled = runtime.project(state, cove).properties[0].introduction;
  state = step(state, operator, "enrollment.select_track", {
    track: "service",
  });
  assert.equal(runtime.project(state, cove).properties[0].track, "service");
  assert.deepEqual(
    runtime.project(state, cove).properties[0].introduction,
    scheduled,
  );
  assert.match(
    runtime.project(state, cove).events.at(-1).reason,
    /meeting to service/,
  );
  state = step(state, operator, "enrollment.select_track", {
    track: "meeting",
  });
  assert.throws(() => step(state, department, "enrollment.promote_service"), {
    code: "service_interest_required",
  });
  state = step(state, operator, "meeting.record", {
    participantRoles: ["general_manager"],
    topics: ["collaboration"],
    learnings: [],
    followUp: "discuss_service",
    outcome: "service_interest",
  });
  const held = runtime.project(state, cove).properties[0].introduction;
  assert.throws(
    () =>
      step(state, operator, "enrollment.select_track", { track: "service" }),
    { code: "invalid_transition" },
  );
  assert.throws(() => step(state, operator, "enrollment.promote_service"), {
    code: "forbidden",
  });
  state = step(state, department, "enrollment.promote_service");
  const view = runtime.project(state, cove).properties[0];
  assert.equal(view.track, "service");
  assert.deepEqual(view.introduction, held);
});

test("replays an identical action and rejects changed keys, stale versions and unstructured fields", () => {
  const fresh = runtime.createSession();
  const enrollment = action(fresh, "enrollment.select_track", {
    track: "meeting",
  });
  const state = runtime.applyAction(fresh, operator, enrollment, time);
  assert.equal(runtime.applyAction(state, operator, enrollment, time), state);
  assert.throws(
    () =>
      runtime.applyAction(
        state,
        operator,
        { ...enrollment, payload: { track: "service" } },
        time,
      ),
    { code: "idempotency_conflict" },
  );
  assert.throws(
    () =>
      runtime.applyAction(
        state,
        operator,
        action(fresh, "introduction.request", {}, meeting, 2),
        time,
      ),
    { code: "version_conflict" },
  );
  assert.throws(
    () =>
      step(fresh, operator, "enrollment.select_track", {
        track: "meeting",
        note: "extra",
      }),
    { code: "invalid_payload" },
  );
  assert.throws(
    () =>
      step(fresh, operator, "meeting.schedule", {
        scheduledAt: "2026-02-30T09:00:00.000Z",
      }),
    { code: "invalid_payload" },
  );
  assert.throws(
    () =>
      step(fresh, operator, "meeting.record", {
        participantRoles: ["department_liaison"],
        topics: ["collaboration"],
        learnings: [],
        followUp: "none",
        outcome: "knowledge_exchange",
      }),
    { code: "senior_role_required" },
  );
  assert.throws(() => step(fresh, operator, "pilot.start"), {
    code: "unknown_action",
  });
});

test("registered modules get property-scoped storage and explicitly project by role", () => {
  const module = {
    id: "example",
    scope: "property",
    actions: {
      "example.record"(raw) {
        fields(raw, []);
        return {
          payload: {},
          apply: ({ version }) => ({
            data: { version },
            reason: "Example recorded.",
            evidenceRefs: ["demo-private-evidence"],
          }),
        };
      },
    },
    project: ({ actor, data }) =>
      actor.role === "department" ? data : undefined,
  };
  const extended = createRuntime({ modules: [module] });
  const initial = extended.createSession();
  const state = extended.applyAction(
    initial,
    operator,
    action(initial, "example.record", {}),
    time,
  );
  assert.deepEqual(extended.project(state, cove).properties[0].extensions, {});
  const hiddenView = extended.project(state, cove, meeting);
  assert.deepEqual(hiddenView.events, []);
  assert.doesNotMatch(
    JSON.stringify(hiddenView),
    /example\.record|demo-private-evidence|Example recorded/,
  );
  const departmentEvent = extended.project(state, department, meeting)
    .events[0];
  assert.equal(departmentEvent.reason, "Example recorded.");
  assert.deepEqual(departmentEvent.evidenceRefs, ["demo-private-evidence"]);
  const publicModule = { ...module, project: ({ data }) => data };
  const hotelEvent = createRuntime({ modules: [publicModule] }).project(
    state,
    cove,
    meeting,
  ).events[0];
  assert.equal(hotelEvent.action, "example.record");
  assert.equal(hotelEvent.reason, "Module action recorded.");
  assert.deepEqual(hotelEvent.evidenceRefs, []);
  assert.deepEqual(
    extended.project(state, department, meeting).properties[0].extensions,
    { example: { version: 1 } },
  );
  assert.deepEqual(
    extended.project(state, department, service).properties[0].extensions,
    { example: null },
  );
  assert.equal(initial.version, 0);
  assert.throws(
    () => createRuntime({ modules: [module, module] }),
    /Duplicate/,
  );
});

test("programme extensions and audit events never enter a hotel or property-only projection", () => {
  const pool = {
    id: "example_pool",
    scope: "programme",
    actions: {
      "example_pool.record"(raw) {
        fields(raw, []);
        return {
          payload: {},
          apply: () => ({
            data: { simulated: 0 },
            reason: "Programme action recorded.",
          }),
        };
      },
    },
    project: ({ data }) => data,
  };
  const extended = createRuntime({ modules: [pool] });
  const initial = extended.createSession();
  const envelope = action(initial, "example_pool.record", {}, null);
  assert.throws(() => extended.applyAction(initial, cove, envelope, time), {
    code: "forbidden",
  });
  assert.throws(
    () =>
      extended.applyAction(
        initial,
        operator,
        { ...envelope, propertyId: meeting },
        time,
      ),
    { code: "invalid_scope" },
  );
  const state = extended.applyAction(initial, department, envelope, time);
  assert.deepEqual(extended.project(state, department).programme, {
    example_pool: { simulated: 0 },
  });
  assert.equal(extended.project(state, department).events.length, 1);
  assert.deepEqual(extended.project(state, cove).programme, {});
  assert.deepEqual(extended.project(state, cove).events, []);
  assert.deepEqual(extended.project(state, department, meeting).programme, {});
});

test("default adapters resolve only known demo roles and cannot bill or send real notifications", () => {
  const { auth, billing, notifications, documents } = runtime.adapters;
  assert.equal(auth.resolve({ roleHint: "unlisted" }), null);
  assert.equal(documents.departmentSupport("hotel-atlas"), null);
  assert.deepEqual(billing.preview({ amountMinor: 53_000, currency: "AED" }), {
    amountMinor: 53_000,
    currency: "AED",
    status: "simulated",
  });
  assert.equal(
    notifications.send({ propertyId: service, template: "meeting" }),
    undefined,
  );
});
