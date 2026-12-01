# InnMetric x Fujairah: MVP handoff

See the [Fujairah compliance review and Tunahan agent handoff](../../fujairah-review/README.md) for the cross-source review and acceptance checklist.

This pack records the agreed planning decisions, not a signed Department commitment or authorization to start coding. Read the [specification](MVP.md), then use the [five session prompts](SESSIONS.md) when implementation is authorized. The earlier proposal PDF and correspondence remain unchanged; the updated decisions here take precedence for the MVP.

## What /collab/ will do

Keep the existing visual design. Open on **InnMetric x Fujairah**, where a reviewer can follow Department introductions, senior-management meetings, the 45-day service pilot, findings and retests, and the measurement and reconciliation readout. Use short English labels and put supporting detail in accessible tooltips. Keep the existing demo reachable under **Obsolete** without developing its backend or presenting its historical ledger as part of the Fujairah model. Leave the two partner pages intact.

All eligible Fujairah hotels take part through the Department's formal support; taking the service is a separate decision. This is a working synthetic demo, not a live hotel, billing or fund system.

## Repositories and runtime

| Layer | Location and responsibility |
| --- | --- |
| UI | `arifthei/innmetric-replit`: `artifacts/innmetric-pitch`. Reuse [HotelService.tsx](../../../artifacts/innmetric-pitch/src/HotelService.tsx) and the existing demo shell where useful. |
| Domain | `arifthei/innmetric-replit`: proposed `lib/fujairah-domain/` for pure TypeScript rules, contracts and tests. Reuse the existing [demo domain](../../../artifacts/api-server/src/demo/domain.ts) as a pattern, not as shared state. |
| API and storage | [`arifthei/innmetric`](https://github.com/arifthei/innmetric): `web/netlify/functions/collab-fujairah.mjs` serves `/collab/api/fujairah/*`. Persist isolated synthetic sessions in a separate Netlify Blobs store. Keep the existing `collab-demo.mjs` function and routes intact for **Obsolete**. |
| Staging and release | `web/collab.source.json` pins a full source SHA. Extend `web/scripts/stage-collab.mjs` to stage the matching Fujairah rules and fixtures alongside the UI. Validate on the existing Netlify site via a deploy preview; production needs separate approval. No new site, deck edits or code written for or deployed to the Replit platform. |
| Replaceable adapters | Use synthetic demo roles, CSV/JSON data, document references, simulated billing and no-op notifications behind interfaces. Later connect real identity, CMS/PMS sources, document storage and billing without redesigning the workflow. Demo roles never authorize real data. |

## Working setup

Use Linux, Node 22 and pnpm 10.34.9 in this repo. The existing baseline checks are:

```sh
pnpm install --frozen-lockfile
pnpm --filter @workspace/api-server run test
pnpm --filter @workspace/innmetric-pitch run typecheck
PORT=4173 BASE_PATH=/collab/ VITE_DEMO_API_BASE=/collab/api pnpm --filter @workspace/innmetric-pitch run build
```

Test new rules in Node, the function with a handler harness and the integrated preview on the same origin. The new path needs neither Express nor Replit. Real hotel records, private correspondence, guest data and credentials stay out of fixtures, prompts, logs and preview evidence.

## Sessions and budget

Use **five Devin sessions: four implementation sessions and one read-only QA session**. Start 1 first; run 2 and 3 in parallel on its accepted commit. Start 5 when the first implementation PR opens. Start 4 after 2 and 3 are integrated, then have 5 recheck the integrated preview. Hand off exact Git SHAs, test output and remaining blockers at each checkpoint.

Keep the USD 200 total ceiling: session 1 USD 45, session 2 USD 35, session 3 USD 35, session 4 USD 35 and session 5 USD 15, with USD 35 in reserve. These are planning caps, not cost estimates. Confirm the available balance and what the gift covers, set limits if available, leave auto-reload off and review actual spend at each checkpoint.

[Devin setup](https://docs.devin.ai/integrations/gh) · [Usage guidance](https://docs.devin.ai/admin/billing/usage) · [Spending limits](https://docs.devin.ai/admin/billing/self-serve)
