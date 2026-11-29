# Fujairah demo domain · contract v1

Node 22. From the repository root:

```sh
pnpm --filter @workspace/fujairah-domain run typecheck
pnpm --filter @workspace/fujairah-domain run lint
pnpm --filter @workspace/fujairah-domain run test
```

The Netlify function stages this package from the same source SHA as the demo UI. The runtime only accepts synthetic data. `POST /collab/api/fujairah/sessions` opens a session; `GET /collab/api/fujairah/session` reads it and accepts an optional `propertyId` query. Send the returned UUID as `X-Fujairah-Session` on reads and actions; keep it in the current tab. `X-Fujairah-Role` switches between `operator` (default), `department`, `hotel-dune` and `hotel-cove`. These choices simulate permissions, not identity. Do not use them to protect real information. Each hotel role sees only its assigned property and events; the operator and Department see the synthetic cohort.

`POST /collab/api/fujairah/actions` accepts JSON `{ type, propertyId, expectedVersion, idempotencyKey, payload }`. Use the last projected version and a new UUID v4 for each new action. On network failure retry the identical envelope. A successful replay returns the current scoped snapshot without another event. For `version_conflict`, refresh before making a new action. Responses include `contractVersion`, `dataMode`, `version`, `viewer`, `properties`, `programme` and `events`; session creation adds `sessionId`. Errors include `code` and `error`.

| Action                    | Role       | Payload                                                                                                                     |
| ------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `enrollment.select_track` | operator   | `{ track: "service" \| "meeting" }`                                                                                         |
| `introduction.request`    | operator   | `{}`                                                                                                                        |
| `introduction.record`     | department | `{}`; resolved synthetic support reference                                                                                  |
| `meeting.schedule`        | operator   | `{ scheduledAt }`, UTC ISO with milliseconds                                                                                |
| `meeting.record`          | operator   | `{ participantRoles, topics, learnings, followUp, outcome }` with values from the corresponding types in `src/contracts.ts` |

Both tracks may go through introductions and meetings. A meeting-only property never enters a pilot or billing flow. The major-chain fixture is visible as exempt and cannot enroll. Meeting capture uses coded values, not guest, attendee or other free text.

An operator can correct the track or reschedule an unheld meeting without removing its Department introduction or meeting history. Once held, a meeting-only property that recorded `service_interest` can move to the service track only through the Department's explicit `enrollment.promote_service` action with `{}`. This does not create a pilot offer or subscription.

## Parallel extension points

- Session 2 owns `src/pilot.ts`, `src/findings.ts`, `src/subscription.ts` and corresponding tests. Use action namespaces `pilot.*`, `findings.*` and `subscription.*`; require the service track where applicable.
- Session 3 owns `src/measurement.ts`, `src/worksheet.ts`, `src/pool.ts`, `src/export.ts` and corresponding tests. Use action namespaces `measurement.*`, `worksheet.*` and `pool.*`. Start the export from the authorized projection, not the saved session.

Export `FujairahModule` objects from those files and use `createRuntime({ modules })` in isolated tests. The lead registers the combined modules in `src/index.ts` at integration; neither session edits shared dispatch. Use `scope: "property"` for property work and `scope: "programme"` with `propertyId: null` for Department-level work such as the pool. The runtime validates the envelope, scope and version. Each module parses and normalizes its payload, checks role and business rules in `apply` and returns serializable data. Use the supplied version and time; do not perform I/O from `apply`, as writes can be retried. Keep actions and audit reasons and references safe for viewers of that scope. Raw module data is never projected; `project` explicitly exposes approved values by role. The programme projection and events are not available to hotel roles. Do not put pool terms in shared events or unscoped exports.

`AuthAdapter`, `DataAdapter`, `DocumentAdapter`, `BillingAdapter` and `NotificationAdapter` are placeholders with read-only, simulated or no-op defaults. Auth, data access, document retrieval, billing and notifications remain non-production. Keep active transfers and real integrations out of this demo.

An extension absent from the viewer's projection contributes no audit events. In hotel views, visible extension events omit evidence references and use a generic reason. Use the same projection for exports; do not export saved events directly.
