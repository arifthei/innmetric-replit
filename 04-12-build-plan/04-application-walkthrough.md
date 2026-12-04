# Bot 4. Application and walkthrough

## Assignment

Identify what code must change once the commercial and measurement decisions are signed. Read the pinned proposal file and the walkthrough independently. Show how each pending file-level change affects the exact customer-facing state and JSON export.

| Surface | Files and behaviour to trace |
| --- | --- |
| Proposal and inputs | `artifacts/innmetric-pitch/src/proposal/content.ts`, `ProposalApp.tsx`, `PilotScenario.tsx`, `wave-plan.ts`, `calculator.ts`, `DeliveryExhibits.tsx`. Check defaults, wording and how settings affect the timeline or financial example. |
| Hotel walkthrough | `artifacts/innmetric-pitch/src/FujairahApp.tsx` and its entry metadata. Trace introduction, offers, signed scope, change, retest and delayed evidence. |
| Contracts and simulation | `lib/fujairah-domain/src/enrollment.ts`, `pilot.ts`, `subscription.ts`, `adapters.ts` and `http.ts`. Trace agreement, recurring acceptance, cancellation, quote versions and compatibility of stored synthetic sessions. |
| Claims and fund | `measurement.ts`, `measurement-period.ts`, `selling-cost.ts`, `worksheet.ts`, `export.ts` and `pool.ts`. Make the agreed eligibility rules reproducible in both UI and export. |

Prioritise one versioned commercial source or named fixture per genuinely shared concept. Domain rules and the contract event history must agree. Use defensive input and source validation. Preserve step URLs and role views. Keep incompatible past demo sessions explicitly restartable. Confirm that recurring service and fee eligibility are each enforced by the correct event. Separate the Department's simulated review from any proven external verification.

## Deliver

Return a dependency-ordered patch list, current/target state table and migration plan. Provide filenames, affected tests and expected behaviour for each entry. Exercise a meeting-only hotel, a fee-free service hotel, rejected or absent recurring acceptance, cancellation, unavailable baseline, late evidence, mismatched cost basis, signed worksheet and separate receipts. Include any retained optional offer only if approved. Provide the exact flags and fixtures used to demonstrate test results.

Bot 4 owns app behaviour and domain changes. Bot 5 owns presentation copy drafts. The integration owner resolves overlap in client files. Keep reviews and proposed patches isolated until sign-off.
