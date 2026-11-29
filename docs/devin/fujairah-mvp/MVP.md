# Fujairah hotel pilot specification

## Decision and money model

We propose two volunteer hotels in Fujairah, up to two months of free service, and AED 0 in Department funding. InnMetric would deliver checks manually from day one. The Department would name a liaison, agree the measurement and reviewer, and review results. Use six to eight weeks as the working timeline once hotels, data and reviewer are ready. A supplier may quote for a hotel-confirmed need. The pilot issues no work order, books no payable, and has no automatic conversion to paid service.

After the pilot, a hotel can choose paid service. Bill the monthly subscription on the contracted room count, regardless of occupancy.

| Plan | USD per room per month | Monthly AED example for 100 rooms |
| --- | ---: | ---: |
| Standard | 7.49 | 2,750.70 |
| Premium | 9.79 | 3,595.38 |

Use 749 and 979 USD cents as the displayed plan prices. For the AED examples, multiply the whole monthly USD amount by 3.6725 and round once to two decimals. Plan inclusions and invoice currency are open. The MVP can show the prices as information. Billing remains a later feature.

A paid hotel agreement may also specify a performance fee on independently verified reductions in selling costs and independently verified incremental room revenue attributable to InnMetric’s work. Keep the two results distinct and reconcile any overlap before calculating a fee. Agree the performance rate, cap, costs and attribution method in writing. A fee is an InnMetric service invoice. Hotel booking receipts and savings remain with the hotel.

If a future fund is approved, InnMetric would transfer an agreed share of its own collected service income, which can include subscriptions and performance fees. The transfer is one-way. InnMetric earns its fees from hotel service agreements. The Department chooses custody, eligibility, allocation and supplier payment procedures. An independent reviewer checks hotel gains and has no authority over the fund. Only a cleared InnMetric transfer recorded by the holder increases the pool balance. A gain, invoice or expected transfer adds AED 0. Supplier support is independent of purchasing InnMetric services. The pilot records findings and an optional quote. No fees, amounts owed, pool balances, transfers or supplier payments accrue during the pilot.

## One complete case

1. InnMetric opens a case for a consenting hotel. Record scoped access, approved source types, the hotel approver and who can view its results. Use two fictional hotels and synthetic records for development.
2. Save manual booking observations with timestamp, safe URL, device, dates, occupancy, room, taxes, comparable terms, outcome and a redacted evidence reference. Start with the official listing destination, mobile bookability and same-stay totals. Repeat before confirming a fault. A blocked or inconclusive check stays unverified. Treat suspected reseller and pricing issues as observations until the hotel confirms the evidence.
3. Open a proposed fix linked to the confirmed finding. The hotel approver signs the exact version and scope. InnMetric records what changed and how to reverse it. Confirm with a repeat check under matching conditions. A failed check stays open. Changing the proposed scope resets approval.
4. Hotel finance signs a baseline. Compare four or more weeks of eligible completed stays before and after the fix. Capture comparison scope, matching criteria, and material changes such as events, rates, supply or promotions. Use a comparable unchanged segment or staggered rollout when practical. Treat year-over-year and market figures as context unless they support credible attribution.
5. Show **observed selling-cost change** separately from **room-revenue change**. Use a reproducible calculation, then submit supported amounts for independent review. An independent reviewer must be able to reproduce the worksheet, record exceptions and sign or decline the exact version. InnMetric and the Department can review the result. Neither can substitute for independent verification. Amending the worksheet invalidates its approval.
6. Show the Department aggregate results and a proceed, extend or stop recommendation. If a hotel confirms a supplier need, record the requested scope and indicative quote. Stay within the hotel access agreement before sharing property-level figures. Suppress small splits that could reveal a hotel unless each affected hotel has agreed.

## Worksheet and controls

- Use AED integer minor units and reject unsupported currencies. Store source references, stay periods, eligible stayed room nights and revenue net of tax and refunds, OTA commission or settlement, paid acquisition, booking and payment charges, incremental repair and operating costs, and any applicable InnMetric fees. Avoid double-counting embedded costs and discounts. Store document references and aggregates, with reconciliation keys kept by the hotel.
- Compare normalized baseline costs at the eligible post-period volume, minus actual comparable post-period selling costs and incremental costs. State the normalization assumptions and exclusions. A sample expected result is AED 5,000 minus AED 3,600 minus AED 400, giving AED 1,000 as a cost difference. Leave uncertainty visible. Null, zero and negative results have distinct meanings.
- Keep revenue change, contribution margin, direct booking share, completed bookings, room nights and average daily rate visible. A later performance fee needs credible attribution for both cost savings and incremental revenue. Remove overlaps, exclude unsupported amounts and apply the separately agreed rate and cap. The first MVP reports results without calculating or accruing a fee.
- Pilot review target is at least 90% coverage of eligible revenue. Incomplete evidence, unconvincing attribution or missing independent sign-off stays indicative. Reconcile verified results to hotel finance records and available third-party statements. Public reporting shows no assumed figures as results.
- Minimum authenticated pilot roles are InnMetric operator, scoped hotel approver or finance user, independent reviewer, and Department observer. Use explicit case assignment and server-side permissions with deny-by-default access across hotels. Simulated identities may support local tests only. Record who performed each state change, when, on what version, with a reason and evidence reference.
- Keep guest names, contact details, IDs, payment data and credentials out of records, logs and prompts. An approved pilot deployment needs hosting, access, retention, deletion and incident procedures agreed before accepting any hotel data. Use deterministic logic for money. The initial checks can run without an AI service.

## Acceptance checklist

- A confirmed mobile booking problem flows through approval, simulated repair and a passing retest. Attempting to apply before approval fails. An inconclusive result or failed retest stays open.
- A two-hotel synthetic dataset demonstrates one supported comparison and one indicative comparison. Tests cover signed worksheet edits, zero and negative differences, incomplete coverage, noncomparable periods and double-counted commission.
- Server tests prove hotel isolation, reviewer case access and Department aggregate defaults. A public session ID or selected role cannot access pilot data. No simulated pilot action can create a contribution, invoice obligation or supplier payment.
- An export includes the evidence log, signed worksheet or exceptions, approved fixes, retest status and, if available, a budgetary supplier quote. All example outputs are visibly synthetic. Evidence, baseline and retest history survive a refresh in the intended preview.
- A reviewer can run the existing demo tests and the new pilot checks from the repo instructions. A preview and the independent review PR show actual results, remaining blockers and the safest next change.
