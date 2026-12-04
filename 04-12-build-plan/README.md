# Fujairah proposal reconciliation

This folder coordinates a two-day review of the hotel pilot proposal and its supporting walkthrough. It is a planning package for the founders and Devin reviewers. Treat the first pass as review and proposed changes. The integration and release decisions are separate.

## Starting point

| Surface | Verified audit baseline | Role |
| --- | --- | --- |
| Application main | `e117bf1ff5ab4e13ce03ee06e82e6c0e50ab8639` | Source for proposal, synthetic walkthrough and shared domain |
| Website main | `d4d4d9480ecf8371b21d697b20e56df7b8ba3ae8` | Website publishing, pins and related public copy |
| `/fujairah/` | `a148971da2b570628b1902ca7fbd47e1c03c5fdd` | Department-facing proposal |
| `/collab/` | `e117bf1ff5ab4e13ce03ee06e82e6c0e50ab8639` | Synthetic walkthrough |
| `/collab2/` | `2855c1850281a14667b74ed5e624412a5d905d0e` | Historical walkthrough and partner paths |

Read `build.json` on each served route and compare each repository head before opening a review. The source package contains the current inputs and labels. The pinned publish artefacts define what a Department reader actually sees. A prior audit ran 62 domain and proposal tests at the application baseline. Re-run the appropriate tests to substantiate current behaviour.

## Run the six reviews

| Bot | Assignment | Main evidence | Dependencies |
| --- | --- | --- | --- |
| 1 | [Department answers and evidence](01-department-answers.md) | Inquiry, roadmap, eight replies and annex coverage | Can start immediately |
| 2 | [Pilot and commercial terms](02-pilot-commercial.md) | Current terms, hotel participation and consent | Founder confirmation for any new live terms |
| 3 | [Measurement, verification and funds](03-measurement-funds.md) | Measurement domain, export and allocation language | Coordinate fee triggers and eligible receipts with Bot 2 |
| 4 | [Application and walkthrough](04-application-walkthrough.md) | Implementation, tests, saved synthetic sessions | Uses the decisions recorded by Bots 2 and 3 |
| 5 | [Plain language and public routes](05-language-and-public-site.md) | Proposal UX, website and old walkthrough | Uses the required answers from Bot 1 |
| 6 | [Privacy, verification and release](06-privacy-qa-release.md) | Public exposure, tests, site pins and release | Verifies every review and stages only after approval |

Read [decision gates](00-decision-gates.md) first. Use the [handoff and integration protocol](07-integration-handoff.md) for bot outputs, file ownership and schedule.

Raw correspondence, the full feedback report and the pricing workbook belong in authorised private inputs. Ask the owner for those directly if authorised. This folder can be read from a public branch. Findings derived from restricted documents stay in the private review channel.

### Start prompt for Devin

> Start six independent review tasks using the numbered assignments in `04-12-build-plan/`. Give each task this README, the decision gates and the handoff protocol. Verify the pins first. Record evidence with a commit and path, or a private source reference in the private channel. Return read-only findings and proposed diffs. One integration owner resolves overlaps. The founders approve policy and commercial changes before implementation. Publication and repository visibility changes need separate approval.
