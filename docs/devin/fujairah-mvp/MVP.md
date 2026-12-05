# Fujairah pilot specification

> Historical synthetic-demo specification. This document is not authority for the current `/fujairah/` proposal. See the [Fujairah proposal model](../../../plan.md#current-fujairah-proposal-model).

## Participation and commercial terms

- **Department commitment.** Seek formal, lawful and courteous Department backing for introductions to all eligible Fujairah hotels (major chains are exempt from the mandatory requirement), access to final decision-makers and legal and operational support for reconciliation and follow-on operations. This is a partnership requirement to agree, not a claim that the Department has already granted authority. No Department funding is required for the pilot.
- **Participation is not a purchase.** All eligible hotels take part. InnMetric sets the number of service pilots, not a two-hotel quota, and the Department formally supports that cohort. The **service** track covers the booking pilot. The **meeting** track covers a senior-management introduction, experience-sharing and a collaboration meeting even where the hotel does not need the service. Record outcomes and next steps; do not enroll meeting-only hotels in the service or billing flow.
- **Service terms.** The pilot lasts exactly **45 days per hotel**, starting at signed participation. InnMetric assigns a transparent, non-pressured **free (AED 0)** or **paid (AED 530)** offer for A/B testing. The demo assumes AED 530 is a flat per-hotel fee for the full pilot; keep the price and cohort size configurable. Freeze arm, price and agreed terms on signing.
- **Subscription.** Disclose automatic start when the 45 days end, with advance notice and options to cancel entirely, take a discounted month or take a free month. Cancel prevents conversion and hotels can end the service after conversion; the two offers apply to the first subscription month. Model and exercise the transitions without charging or sending notices. Retain the informational room-based prices: Standard USD 7.49 and Premium USD 9.79 per contracted room per month. Live billing terms and collection are outside the demo.

## Service evidence, measurement and sign-off

1. **Check and retest.** Record the listing destination, mobile booking path and like-for-like stay totals. Capture dates, occupancy, room, terms, taxes and a redacted evidence reference. Repeat before confirming a fault. The hotel approves the exact scope and version before a simulated repair. Record rollback instructions and retest under matching conditions. A scope edit invalidates approval; failed or inconclusive retests stay open.
2. **Set the baseline.** Use non-confidential month-by-month historical ratios, such as occupancy and channel shares, and approved aggregates or redacted evidence from available CMS, PMS or commission records. Agree scope and sources with the hotel; use an NDA if needed. Do not request confidential or guest-level records or credentials. The demo uses synthetic data and document references only.
3. **Compare or verify.** Use `comparable` when a supported historical baseline can be matched to the in-pilot post-repair observations. Document periods, eligible volume, exclusions and confounders such as seasonality, promotions or rate changes. A short or incomplete post period stays **indicative**; it does not extend the 45-day pilot. With no usable baseline, use `verify_only`: reconcile post-only observations without asserting a change or attributing uplift. Track net selling-cost savings and room-revenue change separately; never count one benefit twice. Preserve the distinction between unknown, zero and negative.
4. **Reconcile together.** InnMetric prepares the worksheet, hotel finance reconciles the sources and the Department reviews the same version. All three sign or record exceptions; no single party verifies it alone. Edits invalidate all signatures. The Department supplies the legal and operational setup. Any additional independent reviewer is subject to agreement and does not replace the three approvals. Report programme aggregates by default; share hotel-level figures only within agreed access.

Use integer minor units for currency. Multiply baseline selling cost per eligible completed room night by eligible post-period room nights, then subtract post-period selling costs and incremental costs. Prevent double-counting embedded OTA commission. For example, AED 5,000 less AED 3,600 and AED 400 yields AED 1,000 in illustrative room-night savings. Normalizing to room revenue instead yields AED 500 in the same example; that comparison and observed revenue change do not enter savings claims, independently verified totals or fees. Retain the scorecard target of reconciling at least 90% of eligible revenue before submitting a savings claim. A budgetary supplier quote may be recorded if relevant; the pilot creates no work order or supplier payment. A later hotel service agreement may provide for a performance fee based on verified room-night savings, with a separately agreed rate and cap. The pilot does not calculate or accrue it.

## Department pool

**Pilot transfers and balance: AED 0.** The AED 530 paid arm is an InnMetric service fee, not a pool contribution. No hotel funds the pool or owes a separate contribution. In a later approved phase, InnMetric transfers from its own collected revenue. The basis is configurable and negotiated with the Department according to its commitment: a revenue-delta-linked share, a subscription share, both or a fixed amount. Leave rates, thresholds and cycle dates unset until agreed. Transfers are installments on negotiated cycles, not monthly, and follow sufficient billable clients and accumulated gross revenue.

The Department owns the pool, decides its use and records cleared receipts. Nothing returns to InnMetric. A gain, invoice or projection does not increase the balance. Keep negotiated terms and amounts between InnMetric and the Department, out of hotel and public views, events and exports. The demo models the future cycle with synthetic states only and cannot initiate a transfer.

## Data model and controls

| Record | Minimum fields and states |
| --- | --- |
| Hotel and participation | Synthetic ID/name, room count, segment, major-chain exemption, service/meeting track, baseline availability and permissions. |
| Department support and meeting | Introduction requested → introduced → meeting scheduled → held; support or authority reference; participant roles, learnings, outcome and follow-up. |
| Pilot and subscription | Signed terms, start/end, free/paid arm, AED price, change and retest history, pre-conversion option, simulated subscription status. |
| Finding and change | Observation and evidence, versioned scope and approval, repair/reversal record, matched retest and open status. |
| Measurement and reconciliation | Periods, source references, ratios, cost/revenue measures, comparison and evidence status, worksheet version, sign-offs and exceptions. |
| Pool | Configurable basis, cycle and installment references, eligibility and cleared receipt state; pilot contribution fixed at zero. |
| Audit and export | Actor role, time, entity/version, action, reason and evidence reference; scoped projections for operator, hotel and Department. |

Isolate sessions and properties server-side, validate actions and keep writes versioned and retry-safe. Simulated identities are for synthetic sessions only; default-deny any real-data access. Real-data onboarding requires verified identity, property assignment, access and retention agreements, and approved handling of data and documents. Keep demo actions reversible or offer a clear recovery path; no live data, payments or external notifications.

## Acceptance checklist

- Department introduction reaches a senior-management meeting and follow-up without enrolling a meeting-only hotel. The configured service cohort supports both transparent arms and uses a fixed 45-day clock.
- A synthetic booking problem reaches scoped approval, simulated repair and matching retest. Unapproved changes are rejected and inconclusive or failed retests stay open.
- Comparable, indicative and post-only examples survive refresh and export. Cost and revenue are separate, `verify_only` shows no comparison, and worksheet edits reset all three sign-offs.
- The four closeout paths (default start, cancel, discounted month and free month) work with a simulated clock and billing. The pilot pool stays at AED 0 and negotiated pool terms do not leak to hotel or public projections or exports.
- The main Fujairah tab works through the Netlify preview; **Obsolete** and both partner URLs remain reachable. Direct loads, refresh, demo-session isolation and recovery are checked. All user-facing text is English.
