# Fujairah MVP handoff for Devin

Start with [the first session prompt](SESSIONS.md#1-hotel-case-and-retest). Read the [MVP specification](MVP.md) before changing code. Use the Git ref containing this folder as the base for the first task. This pack describes an engineering proposal. Hotel participation, funding terms and government approvals are open.

## What to build first

Use one sample hotel to show a broken guest booking path, hotel approval, a repair and a repeat check. Add a cost worksheet and independent review after that path works. Repeat it for a second sample hotel. Treat the opening of `/collab/` as a short presentation about the hotel service, room-based prices and the proposed Fujairah programme. Keep operational controls in a separate preview.

After the free pilot, Standard costs USD 7.49 per room per month and Premium costs USD 9.79. A paid hotel agreement can also specify a performance fee on independently verified cost savings and incremental room revenue. A future supplier fund would receive one-way transfers from InnMetric’s own collected service income. The Department decides how the fund is held and used.

## Code that exists today

| Location | What you can reuse |
| --- | --- |
| [`HotelService.tsx`](../../../artifacts/innmetric-pitch/src/HotelService.tsx) | Hotel intake, like-for-like price checks, change approval, rollback, retest and handover. Reuse the useful labels and components. |
| [`ProgrammeApp.tsx`](../../../artifacts/innmetric-pitch/src/ProgrammeApp.tsx) and [`walkthrough.tsx`](../../../artifacts/innmetric-pitch/src/walkthrough.tsx) | Discovery, hotel case, supplier quote, allocation, accounts, reporting and the guided path. The current sample cash flow starts with a hotel contribution. |
| [`domain.ts`](../../../artifacts/api-server/src/demo/domain.ts), [`projection.ts`](../../../artifacts/api-server/src/demo/projection.ts) and [`domain.test.ts`](../../../artifacts/api-server/src/demo/domain.test.ts) | Integer money, versioned approvals and state transitions are patterns. The existing calculator compares sample costs and the role projections apply to the demo. |
| [`demo-api.ts`](../../../artifacts/innmetric-pitch/src/lib/demo-api.ts) and [`programme-demo.ts`](../../../artifacts/api-server/src/routes/programme-demo.ts) | Vite client and Express demo API. The `X-Demo-Session` identifier and role picker simulate roles. A pilot API needs server-verified identity and hotel membership. |
| [`innmetric` website](https://github.com/arifthei/innmetric) | `web/collab.source.json` pins the source commit. Its staging script builds the UI and copies the matching rules and fixtures to Netlify. The deployed demo API stores synthetic sessions in Netlify Blobs. |

Develop the pilot in an isolated preview with synthetic data. Use a distinct route and store before enabling access for real participants. Keep the old hotel-funded ledger and walkthrough out of the new public story. Any retained historical fixture belongs in a clearly marked development environment. When publishing a replacement, update the website’s production pin and retire its old public demo, action and export endpoints. Verify the public landing and direct partner URLs in the same release.

## Working setup

Use Linux, Node 22 and pnpm 10.34.9. Connect only this repo in Devin. Run these from the repo root for the checked-in baseline.

```sh
corepack enable
corepack prepare pnpm@10.34.9 --activate
pnpm install --frozen-lockfile
pnpm --filter @workspace/api-server run test
pnpm --filter @workspace/innmetric-pitch run typecheck
PORT=4173 BASE_PATH=/collab/ VITE_DEMO_API_BASE=/collab/api pnpm --filter @workspace/innmetric-pitch run build
```

For the existing API journey, use a disposable PostgreSQL database as described in the [root README](../../../README.md). Give `DEMO_API_BASE` the URL of the running local API. For the browser journeys use Chromium and the local same-origin frontend/API proxy described there. Point `DEMO_WEB_URL` at the local preview. Never run a schema push against a shared or production database. Keep real hotel records, private correspondence and keys out of this repository, fixtures, prompts and PR evidence.

## Starting and paying for sessions

Open one Devin Cloud session with prompt 1. Confirm it is using the intended Git ref. Ask it to open a draft PR and show a working preview and actual test output. When the PR passes, start the next session on the accepted commit. Start the read-only review in parallel with the second build task only once the first PR is available. Use the versioned [prompts](SESSIONS.md) for repeatable work. Each session gets one goal, one branch and a known stopping point.

Treat USD 200 as the total budget. As planning ceilings, assign up to USD 45 to session 1, USD 55 to session 2, USD 40 to session 3 and USD 25 to session 4. Keep USD 35 in reserve. Check what the gift covers and the available balance in the account. Set session spending limits if your plan supports them, leave auto-reload off, and stop after each checkpoint to review usage and output. These amounts are ceilings on actual spend, including any plan charges or taxes that come out of the same budget. They are not quotes or estimates of what a session will cost.

[Devin GitHub setup](https://docs.devin.ai/integrations/gh) · [Environment setup](https://docs.devin.ai/onboard-devin/environment) · [Usage guidance](https://docs.devin.ai/admin/billing/usage) · [Self-serve limits](https://docs.devin.ai/admin/billing/self-serve)
