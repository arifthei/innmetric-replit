# Devin session prompts

Paste one prompt per session. Replace the base ref with the approved commit that session should use. Bring the PR and actual test output to the next session.

## 1 Hotel case and retest

> Read docs/devin/fujairah-mvp/README.md and MVP.md in arifthei/innmetric-replit. Use the branch containing the handoff as your base. Build the smallest working preview for intake, manual evidence, hotel approval, recorded repair and matching retest for one fictional hotel. Reuse the existing hotel views and types where practical. Keep the current collab demo on its existing routes. Use a distinct pilot route and isolated local fixture data. In the draft PR show one successful path, one approval rejection and a failed or inconclusive retest. Show how to run it and document how real roles and evidence would be isolated before deployment. Finish at the draft PR checkpoint.

## 2 Cost worksheet and independent review

> Start from the accepted first PR and read MVP.md. Build the AED minor-unit cost worksheet, versioned hotel finance approval and separate independent reviewer disposition for the pilot case. Use two synthetic hotels and four comparable weeks on each side of the change. Cover the AED 1,000 sample, zero and negative differences, incomplete evidence, noncomparable cohorts and embedded OTA commission. Keep observed, indicative and verified amounts distinct. Record provenance and invalidation on edit. Use a draft PR with verification tests and a reproducible sample export. Keep real financial records and revenue-linked fee calculation out of the preview.

## 3 Department view and permissions

> Start from the accepted worksheet PR. Build the aggregate Department view, the operator case list and the optional quote-only flow scoped in MVP.md. Enforce server-side viewer and hotel access where a real auth provider exists. Otherwise keep the app running in an explicitly local synthetic mode and list the missing deployment gates. Show both successful and denied access tests. Preserve no-cash behavior. Create a draft PR with the run commands and a short screen recording or synthetic screenshots. Finish when the pilot can be reviewed as one end-to-end story.

## 4 Independent QA and demo mismatch

> Review the first approved preview branch against MVP.md. Start this review in read-only mode as soon as the first implementation PR is available. List issues by priority, with a reproduction, and rerun against the final preview ref before sign-off. Focus on evidence approvals, hotel isolation, review independence, export totals and the no-cash pilot. Call out the current public demo's hotel-funded scenario. If separately assigned a demo patch, retire that story or replace its fixture and assertions end to end with a clearly labelled, fictional later-phase InnMetric transfer. A text-only relabel is insufficient when the ledger and exports still identify the hotel as payer. Use a separate draft PR for any demo patch.

## Review and handoff

Rebase or stack implementation work on the last accepted PR. Give the next session the exact commit, owned files and contract. Keep reviewer work read-only until an issue is assigned. Report commands run, pass or fail, what data were synthetic, and any blockers. Ask for explicit release approval once the preview passes. Leave production credentials and deploy access out of the environment used for this work.
