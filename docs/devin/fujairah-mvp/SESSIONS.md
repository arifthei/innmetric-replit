# Devin session prompts

> Historical synthetic-demo prompts. They do not define or authorise the [current Fujairah proposal model](../../../plan.md#current-fujairah-proposal-model).

Use these prompts only after implementation is authorized. Give each session the exact base SHA for each repo it touches. Read [README.md](README.md) and [MVP.md](MVP.md) before starting. In the prompts, **demo** means `arifthei/innmetric-replit` on GitHub, not the Replit platform; **website** means `arifthei/innmetric`. Keep all output and user-facing copy in English, use synthetic data and do not deploy to production.

## 1 Domain, API and Department introductions

> **Base:** Approved demo handoff commit and current website `github/preview` commit. **Own:** demo `lib/fujairah-domain/` package setup, shared contracts, enrollment/meeting modules and tests; website `web/netlify/functions/collab-fujairah.mjs`, handler tests and the matching runtime-staging hook in `web/scripts/stage-collab.mjs`. Implement the separate Blobs store, action validation, session and property scoping, both participation tracks, Department introduction and senior-management meeting states. Stub replaceable auth, data, document, billing and notification adapters. Agree the action and projection extension points and assign disjoint modules to sessions 2 and 3. **Stop:** Linked draft PRs with exact SHAs, handler tests for a meeting journey and isolation, and the versioned contract for the next sessions.

## 2 Pilot, repairs and subscription

> **Base:** Accepted demo SHA from session 1. **Own:** pilot, findings/retest and subscription modules and tests under `lib/fujairah-domain/`. Build the free/AED 530 arms, 45-day clock from signing, versioned approval, repair and matching retest. Run the subscription auto-start, cancellation and both first-month options with simulated time and billing. Do not change session 3's modules. **Stop:** Draft PR with passing happy-path, rejection, retest and subscription-transition tests.

## 3 Measurement, reconciliation and pool

> **Base:** Same accepted demo SHA as session 2; work in parallel. **Own:** measurement, worksheet, pool and scoped export modules and tests under `lib/fujairah-domain/`. Build comparable, indicative and verify-only examples. Separate cost and revenue, require three-party sign-off on a version, and reset approvals on edits. Show the configurable future cycle in authorized synthetic views while holding the pilot pool at AED 0. Test that hotel and public exports exclude restricted pool data. **Stop:** Draft PR with deterministic worksheet tests and a scoped synthetic export.

## 4 UI and Netlify preview

> **Base:** Integrated demo SHA with sessions 2 and 3, plus the accepted website SHA from session 1. **Own:** demo `artifacts/innmetric-pitch/` screens, Fujairah API wiring and browser tests; website `web/collab.source.json` and any necessary Fujairah route integration. Preserve the shell and visual style. Open on **InnMetric x Fujairah**, trim surplus copy or move it to accessible tooltips, and keep **Obsolete** and both partner pages reachable without changing the old backend. Pin the accepted demo source and verify function, store and UI together in a Netlify deploy preview. **Stop:** Linked draft PRs and preview evidence at desktop and mobile widths, including direct load, refresh and one journey through each track.

## 5 Read-only QA

> **Base:** First draft PR heads from session 1; revisit the final pinned demo SHA and website preview SHA from session 4. **Own:** no files; report findings to the responsible session. Check the spec, synthetic-data boundaries, approval resets, comparison labels, both pilot arms, subscription options, pool redaction and isolation. Check tab and partner navigation, refresh and recovery from rejected actions so the demo has no dead ends. **Stop:** A severity-ranked report with exact refs, reproducible results, open blockers and a release recommendation. No edits or PR.

## Handoff

Integrate sessions 2 and 3 before session 4 pins the source; the lead owns any shared contract reconciliation. Keep session 1's website work on a draft branch and stage its matching demo checkout locally for handler tests. Stack session 4 on the reviewed website SHA so the new handler, staged runtime and source pin reach the integration preview together. Record exact refs, commands and actual results, preview links and remaining blockers. Keep production credentials and deploy access out of these sessions. Passing QA is not production authorization.
