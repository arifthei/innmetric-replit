import { useEffect, useState, type ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./components/ui/tooltip";
import {
  applyAction,
  DemoError,
  exportSession,
  openSession,
  readSession,
  storedSession,
  type Action,
  type DemoRole,
  type FujairahView,
} from "./lib/fujairah-api";
import {
  retestedRepairs,
  type Finding,
} from "../../../lib/fujairah-domain/src/findings";
import {
  fullDaysBetween,
  measurementWindow,
  postPeriodIsAvailable,
  type MeasurementScenario,
} from "../../../lib/fujairah-domain/src/measurement-period";
import type { WorksheetView } from "../../../lib/fujairah-domain/src/worksheet";

type Property = FujairahView["properties"][number];
type Pilot = {
  offer: {
    revision: number;
    arm: "free" | "paid";
    priceMinor: number;
    monthlyPriceMinor: number;
    discountBasisPoints: number;
  } | null;
  participation: { signedAt: string; endsAt: string } | null;
  subscription: {
    status: "pending" | "active" | "cancelled";
    option: "regular" | "discounted_month" | "free_month";
    firstMonth?: { amountMinor: number };
    conversion?: object | null;
  };
  findings: readonly Finding[];
};
type Pool = {
  pilot: { balanceMinor: number };
  cycle: Cycle | null;
  activeCycle?: Cycle | null;
  completedCycles: readonly Cycle[];
};
type Cycle = {
  revision: number;
  basis: string;
  startsOn: string;
  endsOn: string;
  minimumClients: number;
  minimumCollectedRevenueMinor: number;
  revenueDeltaBasisPoints: number | null;
  subscriptionBasisPoints: number | null;
  fixedAmountMinor: number | null;
  assessment: {
    revision: number;
    eligible: boolean;
    proposedMinor: number;
  } | null;
  receipt: { amountMinor: number } | null;
};
type Run = (type: string, payload?: object, simulate?: boolean) => void;
const roles = {
  operator: "InnMetric",
  department: "Department",
  "hotel-dune": "Hotel · Demo Dune",
  "hotel-cove": "Hotel · Demo Cove",
};
const preferenceKey = "innmetric-fujairah-view-v1";

function preferences() {
  try {
    const value = JSON.parse(sessionStorage.getItem(preferenceKey) ?? "{}");
    return {
      role: Object.hasOwn(roles, value.role)
        ? (value.role as DemoRole)
        : ("operator" as const),
      propertyId: typeof value.propertyId === "string" ? value.propertyId : "",
    };
  } catch {
    return { role: "operator" as const, propertyId: "" };
  }
}
const amount = (value: number | null) =>
  value === null
    ? "Not comparable"
    : new Intl.NumberFormat("en", {
        style: "currency",
        currency: "AED",
        currencyDisplay: "code",
      }).format(value / 100);
const label = (value: string) =>
  value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
const stay = {
  checkIn: "2026-12-10",
  checkOut: "2026-12-12",
  occupancy: 2,
  room: "standard",
  terms: "refundable",
  taxes: "included",
  device: "mobile",
  channel: "direct",
};

function Card({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <section className="card fujairah-card">
      <div className="flex items-center gap-2">
        <h2>{title}</h2>
        {help && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={title + " help"}
                className="fujairah-help"
              >
                <CircleHelp size={15} />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-64">{help}</TooltipContent>
          </Tooltip>
        )}
      </div>
      {children}
    </section>
  );
}

function Button({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button className="btn" type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

function ProposalOwner({ owner }: { owner: string }) {
  return <p>Owner: {owner} · Proposed by InnMetric, to confirm</p>;
}

function Enrollment({
  property,
  now,
  role,
  run,
}: {
  property: Property;
  now: string;
  role: DemoRole;
  run: Run;
}) {
  const { introduction: intro, track } = property;
  const [date, setDate] = useState("");
  const [outcome, setOutcome] = useState("knowledge_exchange");
  const [followUp, setFollowUp] = useState<string>();
  const operator = role === "operator";
  const inputTime = new Date(date || now);
  const meetingDue = !!intro.scheduledAt && intro.scheduledAt <= now;
  const validDate = Number.isFinite(inputTime.getTime());
  return (
    <Card
      title="Department introduction"
      help="Meeting-only hotels share expertise without signing a pilot. A meeting can be recorded only once its scheduled time has passed."
    >
      <p>
        {track ? label(track) + " track" : "Choose a participation track"} ·{" "}
        {label(intro.status)}
      </p>
      <p>
        The Department introduces all eligible hotels. Major chains are exempt.
      </p>
      {intro.outcome && <p>{label(intro.outcome)}</p>}
      {intro.status === "held" && intro.followUp && (
        <p>
          {intro.followUp === "none"
            ? "Meeting complete. No further action."
            : `Next step: ${label(intro.followUp)}.`}
        </p>
      )}
      {intro.scheduledAt && (
        <p>Meeting: {new Date(intro.scheduledAt).toLocaleString()}</p>
      )}
      {operator &&
        intro.status !== "held" &&
        !(property.extensions.pilot as Pilot | undefined)?.participation && (
          <div className="btn-row">
            {(["service", "meeting"] as const)
              .filter((value) => value !== track)
              .map((value) => (
                <Button
                  key={value}
                  onClick={() =>
                    run("enrollment.select_track", { track: value })
                  }
                >
                  {label(value)} track
                </Button>
              ))}
          </div>
        )}
      {operator && track && intro.status === "not_requested" && (
        <Button onClick={() => run("introduction.request")}>
          Request introduction
        </Button>
      )}
      {intro.status === "requested" &&
        (role === "department" ? (
          <Button onClick={() => run("introduction.record")}>
            Confirm introduction
          </Button>
        ) : (
          <p>Waiting for the Department.</p>
        ))}
      {operator &&
        (intro.status === "introduced" || intro.status === "scheduled") && (
          <div className="fujairah-controls">
            <label>
              Meeting time (optional)
              <input
                className="role-select"
                type="datetime-local"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            {validDate && (
              <Button
                onClick={() =>
                  run("meeting.schedule", {
                    scheduledAt: inputTime.toISOString(),
                  })
                }
              >
                {intro.status === "scheduled"
                  ? "Reschedule"
                  : "Schedule meeting"}
              </Button>
            )}
          </div>
        )}
      {operator && intro.status === "scheduled" && (
        <div className="fujairah-controls">
          <label>
            Outcome
            <select
              className="role-select"
              value={outcome}
              onChange={(event) => {
                setOutcome(event.target.value);
                setFollowUp(undefined);
              }}
            >
              <option value="knowledge_exchange">Knowledge exchange</option>
              <option value="service_interest">Service interest</option>
              <option value="declined_service">Declined service</option>
            </select>
          </label>
          <label>
            Next step
            <select
              className="role-select"
              value={
                followUp ??
                (outcome === "service_interest"
                  ? "discuss_service"
                  : "share_summary")
              }
              onChange={(event) => setFollowUp(event.target.value)}
            >
              <option value="share_summary">Share summary</option>
              <option value="discuss_service">Discuss service</option>
              <option value="none">No further action</option>
            </select>
          </label>
          <Button
            disabled={!meetingDue}
            onClick={() =>
              run("meeting.record", {
                participantRoles: ["general_manager"],
                topics: ["collaboration"],
                learnings: ["process_exchange"],
                followUp:
                  followUp ??
                  (outcome === "service_interest"
                    ? "discuss_service"
                    : "share_summary"),
                outcome,
              })
            }
          >
            Record held meeting
          </Button>
          {!meetingDue && <p>Wait until the meeting time or reschedule.</p>}
        </div>
      )}
      {track === "meeting" &&
        intro.outcome === "service_interest" &&
        (role === "department" ? (
          <Button onClick={() => run("enrollment.promote_service")}>
            Confirm move to service
          </Button>
        ) : (
          <p>Department confirmation is needed to move to service.</p>
        ))}
    </Card>
  );
}

function PilotCard({
  pilot,
  property,
  now,
  role,
  run,
}: {
  pilot: Pilot;
  property: Property;
  now: string;
  role: DemoRole;
  run: Run;
}) {
  const { offer, participation, subscription } = pilot;
  const isHotel = role.startsWith("hotel-");
  const ended = !!participation && now >= participation.endsAt;
  const firstMonthOption = {
    regular: "Standard rate",
    discounted_month: "Reduced rate",
    free_month: "Fee waived",
  }[subscription.option];
  const [plan, setPlan] = useState("standard");
  return (
    <Card
      title="45-day pilot"
      help={
        isHotel
          ? "The clock starts when the hotel signs. This demo simulates a subscription after the pilot only under accepted terms with advance notice and the option to cancel. No payment is taken."
          : "The pilot arm sets the participation fee. In the proposal, InnMetric quotes ongoing service by hotel day 30. A day 46 start requires accepted recurring terms, advance notice and the option to cancel by day 45. A later or revised quote requires express acceptance."
      }
    >
      {offer && (
        <>
          {isHotel ? (
            <p>Pilot: {amount(offer.priceMinor)}</p>
          ) : (
            <p>
              Pilot arm: {label(offer.arm)} · Pilot fee:{" "}
              {amount(offer.priceMinor)}
            </p>
          )}
          {subscription.status !== "cancelled" && (
            <>
              <ProposalOwner owner="InnMetric, with the hotel" />
              <p>
                Example post-pilot rate: {amount(offer.monthlyPriceMinor)}/month.
                Actual package and fee depend on the hotel’s size and needs and
                are to be agreed.
              </p>
            </>
          )}
          {!ended &&
            subscription.status === "pending" &&
            (isHotel ? (
              <p>
                Example first month: {offer.discountBasisPoints / 100}% discount
                or free.
              </p>
            ) : (
              <p>
                Example first-month options: Standard rate,{" "}
                {offer.discountBasisPoints / 100}% reduction, or fee waived.
              </p>
            ))}
        </>
      )}
      {participation && (
        <p>
          Ends {new Date(participation.endsAt).toLocaleDateString()} ·
          Subscription: {label(subscription.status)}
        </p>
      )}
      {!offer && role !== "operator" && <p>Waiting for InnMetric’s offer.</p>}
      {ended &&
        subscription.status === "cancelled" &&
        !subscription.conversion && (
          <p>Pilot complete. No subscription started.</p>
        )}
      {subscription.firstMonth && (
        <p>Simulated first month: {amount(subscription.firstMonth.amountMinor)}</p>
      )}
      {!participation &&
        role === "operator" &&
        (["introduced", "scheduled", "held"].includes(
          property.introduction.status,
        ) ? (
          <div className="fujairah-controls">
            <label>
              Example package
              <select
                className="role-select"
                value={plan}
                onChange={(event) => setPlan(event.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
              </select>
            </label>
            <Button onClick={() => run("pilot.offer", { arm: "free", plan })}>
              Offer free pilot
            </Button>
            <Button onClick={() => run("pilot.offer", { arm: "paid", plan })}>
              Offer paid pilot
            </Button>
          </div>
        ) : (
          <p>Confirm the introduction before offering a pilot.</p>
        ))}
      {!participation &&
        offer &&
        (isHotel ? (
          <>
            <p>
              Signing accepts the example recurring terms and advance notice for
              this simulation. The subscription starts after the pilot unless
              you cancel before it ends.
            </p>
            <Button
              onClick={() =>
                run("pilot.sign", { offerRevision: offer.revision })
              }
            >
              Sign pilot terms
            </Button>
          </>
        ) : (
          <p>Waiting for the hotel to sign.</p>
        ))}
      {participation && subscription.status === "pending" && !ended && (
        <>
          <p>
            {isHotel ? "Selected" : "Selected first-month option"}:{" "}
            {isHotel ? label(subscription.option) : firstMonthOption}
          </p>
          {isHotel ? (
            <div className="btn-row">
              {["regular", "discounted_month", "free_month"].map((option) => (
                <Button
                  key={option}
                  onClick={() => run("subscription.select_option", { option })}
                >
                  {label(option)}
                </Button>
              ))}
            </div>
          ) : null}
        </>
      )}
      {participation &&
        !isHotel &&
        (!ended || subscription.status === "pending") && (
          <Button onClick={() => run("clock.day_45")}>Simulate day 45</Button>
        )}
      {participation && isHotel && subscription.status !== "cancelled" && (
        <Button onClick={() => run("subscription.cancel")}>
          {subscription.status === "pending"
            ? "Cancel automatic start"
            : "Cancel subscription"}
        </Button>
      )}
    </Card>
  );
}

function Findings({
  pilot,
  now,
  role,
  run,
}: {
  pilot: Pilot;
  now: string;
  role: DemoRole;
  run: Run;
}) {
  const finding = pilot.findings.at(-1);
  const proposal = finding?.proposals.at(-1);
  const operator = role === "operator";
  const active =
    pilot.participation &&
    now < pilot.participation.endsAt &&
    pilot.subscription.status !== "active" &&
    !pilot.subscription.conversion;
  const scope = finding &&
    proposal && { findingId: finding.id, scopeVersion: proposal.scopeVersion };
  return (
    <Card
      title="Booking checks"
      help="Confirm the same stay twice. The hotel must approve the exact repair scope, then a matching clear retest resolves the finding."
    >
      {!pilot.participation ? (
        <p>Sign pilot terms to start checking.</p>
      ) : !finding ? (
        <p>No finding recorded.</p>
      ) : (
        <p>
          {label(finding.kind)} · {label(finding.status)}
        </p>
      )}
      {pilot.participation && !active && (
        <p>The test window has closed. Results are read-only.</p>
      )}
      {pilot.findings.map((item) => (
        <details key={item.id}>
          <summary>
            {label(item.kind)} · {label(item.status)} · {item.id}
          </summary>
          <ul>
            {item.observations.map((check) => (
              <li key={check.evidenceRef}>
                Observation: {label(check.result)} · {check.evidenceRef}
              </li>
            ))}
            {item.proposals.map((repair) => (
              <li key={repair.scopeVersion}>
                Scope {repair.scopeVersion}: {label(repair.repair)} ·{" "}
                {repair.rolledBackAt
                  ? "Rolled back"
                  : repair.appliedAt
                    ? "Applied"
                    : repair.approval
                      ? "Approved"
                      : "Proposed"}
                {repair.retests.length > 0 && (
                  <ul>
                    {repair.retests.map((check) => (
                      <li key={check.evidenceRef}>
                        Retest: {label(check.result)} · {check.evidenceRef}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </details>
      ))}
      {active && operator && (!finding || finding.status === "resolved") && (
        <Button
          onClick={() =>
            run("findings.observe", {
              kind: "mobile_booking",
              conditions: stay,
              result: "problem",
            })
          }
        >
          Record mobile booking fault
        </Button>
      )}
      {active && operator && finding?.status === "observed" && (
        <Button
          onClick={() =>
            run("findings.repeat", {
              findingId: finding.id,
              conditions: finding.conditions,
              result: "problem",
            })
          }
        >
          Repeat matching check
        </Button>
      )}
      {active && finding?.status === "confirmed" && (
        <>
          {operator && (!proposal || proposal.rolledBackAt) && (
            <Button
              onClick={() =>
                run("findings.propose", {
                  findingId: finding.id,
                  repair: "restore_mobile_booking_button",
                  rollback: "restore_previous_setting",
                })
              }
            >
              Propose repair
            </Button>
          )}
          {scope &&
            !proposal?.rolledBackAt &&
            (proposal?.approval ? (
              operator && (
                <Button onClick={() => run("findings.apply", scope)}>
                  Apply approved repair
                </Button>
              )
            ) : role.startsWith("hotel-") ? (
              <>
                <p>Proposed change: {label(proposal.repair)}</p>
                <p>
                  Rollback: {label(proposal.rollback)} · Scope version{" "}
                  {scope.scopeVersion}
                </p>
                <Button onClick={() => run("findings.approve", scope)}>
                  Approve repair
                </Button>
              </>
            ) : (
              <p>Waiting for hotel approval.</p>
            ))}
        </>
      )}
      {active && operator && finding?.status === "open" && scope && (
        <div className="btn-row">
          <Button
            onClick={() =>
              run("findings.retest", {
                ...scope,
                conditions: finding.conditions,
                result: "clear",
              })
            }
          >
            Record clear retest
          </Button>
          <Button
            onClick={() =>
              run("findings.retest", {
                ...scope,
                conditions: finding.conditions,
                result: "inconclusive",
              })
            }
          >
            Record inconclusive retest
          </Button>
          <Button onClick={() => run("findings.rollback", scope)}>
            Roll back repair
          </Button>
        </div>
      )}
    </Card>
  );
}

function Worksheet({
  worksheet,
  pilot,
  now,
  role,
  run,
}: {
  worksheet?: WorksheetView;
  pilot: Pilot;
  now: string;
  role: DemoRole;
  run: Run;
}) {
  const [scenario, setScenario] = useState<MeasurementScenario>("comparable");
  const decision =
    worksheet?.decisions[
      role.startsWith("hotel-") ? "hotel" : (role as "operator" | "department")
    ];
  const measurement = worksheet?.measurement;
  const evidenceInvalidated = worksheet?.status === "evidence_invalidated";
  const repairs = retestedRepairs(pilot.findings);
  const retested = repairs.length > 0;
  const ended = pilot.participation && now >= pilot.participation.endsAt;
  const canChooseExample = pilot.participation && (retested || ended);
  const selectedScenario = retested ? scenario : "verify_only";
  const window = measurementWindow(selectedScenario, repairs);
  const periodReady = !!window && postPeriodIsAvailable(window.endsAt, now);
  const fullWindow = measurementWindow("comparable", repairs);
  const interimClose = !!(
    pilot.participation &&
    fullWindow &&
    fullWindow.endsAt > pilot.participation.endsAt
  );
  const resultAmount = (value: number | null) =>
    value === null ? "Not available" : amount(value);
  const prepareButton = (
    <Button
      disabled={!periodReady}
      onClick={() =>
        run("measurement.record", { scenario: selectedScenario })
      }
    >
      {worksheet ? "Replace worksheet" : "Prepare worksheet"}
    </Button>
  );
  return (
    <Card
      title="Measurement and reconciliation"
      help="Savings claims use completed room nights. The room-revenue comparison is shown after reconciliation and is not used for claims or fees. Every edit resets all three sign-offs. Post-only evidence does not show change."
    >
      {pilot.participation && fullWindow && (
        <p>
          {interimClose ? "Day 45 is interim. " : ""}
          Earliest four-week observation endpoint: Day{" "}
          {fullDaysBetween(pilot.participation.signedAt, fullWindow.endsAt)}
          {" · "}
          {fullWindow.endsAt.slice(0, 10)} (UTC). Source record delivery is
          separate from observation and does not change the service or billing
          schedule.
        </p>
      )}
      {measurement && worksheet ? (
        <>
          <p>
            {label(measurement.comparison)} ·{" "}
            {label(measurement.evidenceStatus)} · {label(worksheet.status)}
          </p>
          <p>
            Calculated savings (room nights):{" "}
            {amount(measurement.netSellingCostSavingsMinor)}
          </p>
          <p>
            Observed room revenue change: {amount(measurement.roomRevenueChangeMinor)}
          </p>
          <p>
            Reconciled savings (room nights):{" "}
            {resultAmount(worksheet.results.reconciledSavingsMinor)}
          </p>
          <p>
            Room-revenue-normalized savings (comparison only):{" "}
            {resultAmount(worksheet.results.roomRevenueNormalizedSavingsComparisonMinor)}
          </p>
          <p>
            Reconciled room revenue change: {resultAmount(worksheet.results.reconciledRoomRevenueChangeMinor)}
          </p>
          <p>
            Claim-eligible savings (room nights): {resultAmount(worksheet.results.claimEligibleSavingsMinor)}
          </p>
          <p>
            Independently verified savings (synthetic, room nights): {resultAmount(worksheet.results.independentlyVerifiedSavingsMinor)}
          </p>
          <details>
            <summary>
              Review inputs · Revision {worksheet.worksheetRevision}
            </summary>
            <p>
              Baseline:{" "}
              {measurement.baseline
                ? `${measurement.baseline.from} to ${measurement.baseline.through} · ${measurement.baseline.sourceRefs.join(", ")}`
                : "No baseline evidence"}
            </p>
            <p>
              Post period: {measurement.post.from} to {measurement.post.through}{" "}
              · {measurement.post.sourceRefs.join(", ")}
            </p>
          </details>
          <p>
            Signed:{" "}
            {(["operator", "hotel", "department"] as const)
              .filter(
                (party) => worksheet.decisions[party]?.status === "signed",
              )
              .map((party) => (party === "hotel" ? "Hotel" : roles[party]))
              .join(", ") || "None"}
          </p>
          {evidenceInvalidated ? (
            <p>
              Repair evidence is no longer valid. Prepare a replacement
              worksheet before signing.
            </p>
          ) : (
            <div className="btn-row">
              {decision?.status !== "signed" && (
                <Button
                  onClick={() =>
                    run("worksheet.sign", {
                      worksheetRevision: worksheet.worksheetRevision,
                    })
                  }
                >
                  Sign worksheet
                </Button>
              )}
              {decision?.status !== "exception" && (
                <Button
                  onClick={() =>
                    run("worksheet.record_exception", {
                      worksheetRevision: worksheet.worksheetRevision,
                      exception: "source_mismatch",
                    })
                  }
                >
                  Record source exception
                </Button>
              )}
              {role === "department" &&
                worksheet.independentReviewEnabled &&
                !worksheet.independentReview && (
                  <Button
                    onClick={() =>
                      run("worksheet.record_independent_review", {
                        worksheetRevision: worksheet.worksheetRevision,
                        result: "reviewed",
                      })
                    }
                  >
                    Record synthetic independent confirmation
                  </Button>
                )}
            </div>
          )}
        </>
      ) : (
        <p>No worksheet prepared.</p>
      )}
      {role === "operator" &&
        (canChooseExample ? (
          <div className="fujairah-controls">
            <label>
              Example
              <select
                className="role-select"
                value={selectedScenario}
                disabled={!retested}
                onChange={(event) =>
                  setScenario(event.target.value as MeasurementScenario)
                }
              >
                <option value="comparable">Comparable</option>
                <option value="indicative">Indicative</option>
                <option value="verify_only">Verify only</option>
              </select>
            </label>
            {periodReady ? (
              prepareButton
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    className="cursor-not-allowed [&>button]:pointer-events-none"
                  >
                    {prepareButton}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  Synthetic evidence available from{" "}
                  {window?.endsAt.replace("T", " ").replace("Z", " UTC")}.
                </TooltipContent>
              </Tooltip>
            )}
            {ended && !periodReady && selectedScenario === "comparable" && (
              <Button
                onClick={() =>
                  run("measurement.record", { scenario: selectedScenario }, true)
                }
              >
                Simulate observation endpoint and prepare worksheet
              </Button>
            )}
          </div>
        ) : (
          <p>
            {pilot.participation
              ? "Retest an applied repair, or use post-only verification after the pilot ends."
              : "Sign pilot terms before preparing a worksheet."}
          </p>
        ))}
    </Card>
  );
}

function PoolCard({
  pool,
  now,
  role,
  run,
}: {
  pool: Pool;
  now: string;
  role: DemoRole;
  run: Run;
}) {
  const [selectedBasis, setSelectedBasis] = useState<string>();
  const { activeCycle, cycle, completedCycles } = pool;
  const prior =
    cycle && cycle.startsOn <= now.slice(0, 10)
      ? cycle
      : (activeCycle ?? completedCycles.at(-1));
  const retained = [
    ...(activeCycle ? [activeCycle] : []),
    ...(cycle ? [cycle] : []),
  ];
  const start = Math.max(Date.parse(now), prior ? Date.parse(prior.endsOn) : 0);
  const day = (offset: number) =>
    new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
  const upcoming =
    cycle && !cycle.receipt && cycle.startsOn > day(0) ? cycle : null;
  const basis = selectedBasis ?? upcoming?.basis ?? "both";
  const termFields = {
    revenueDeltaBasisPoints: {
      title: "Revenue-linked share (%)",
      initial: (upcoming?.revenueDeltaBasisPoints ?? 500) / 100,
      maximum: 100,
    },
    subscriptionBasisPoints: {
      title: "Subscription share (%)",
      initial: (upcoming?.subscriptionBasisPoints ?? 1_000) / 100,
      maximum: 100,
    },
    fixedAmountMinor: {
      title: "Fixed installment (AED)",
      initial: (upcoming?.fixedAmountMinor ?? 100_000) / 100,
      maximum: 10_000_000,
    },
  };
  const bases = {
    revenue_delta_share: ["revenueDeltaBasisPoints"],
    subscription_share: ["subscriptionBasisPoints"],
    both: ["revenueDeltaBasisPoints", "subscriptionBasisPoints"],
    fixed_amount: ["fixedAmountMinor"],
  } as const;
  const termNames = bases[basis as keyof typeof bases];
  return (
    <Card
      title="Department pool"
      help="A later phase requires separate approval. InnMetric contributes from its own cleared receipts; hotels pay nothing extra. All settings and receipts here are synthetic and restricted to InnMetric and the Department."
    >
      <p>Pilot balance: {amount(pool.pilot.balanceMinor)}</p>
      <ProposalOwner owner="the Department, with InnMetric" />
      <p>
        Future cycle dates, rates and thresholds are examples. The Department
        must agree the actual terms before any transfer.
      </p>
      {[...completedCycles.filter((item) => !item.receipt), ...retained].map(
        (item) => {
          const completed = completedCycles.includes(item);
          return (
            <div key={item.revision}>
              <p>
                {label(item.basis)} · {item.startsOn} to {item.endsOn}
              </p>
              <p>
                {[
                  item.revenueDeltaBasisPoints &&
                    `${item.revenueDeltaBasisPoints / 100}% revenue-linked`,
                  item.subscriptionBasisPoints &&
                    `${item.subscriptionBasisPoints / 100}% subscriptions`,
                  item.fixedAmountMinor && amount(item.fixedAmountMinor),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                {" · "}Minimum {item.minimumClients} clients and{" "}
                {amount(item.minimumCollectedRevenueMinor)} collected
              </p>
              {item.assessment && (
                <p>
                  Sample assessment ·{" "}
                  {item.assessment.eligible ? "Eligible" : "Not eligible"}:{" "}
                  {amount(item.assessment.proposedMinor)}
                </p>
              )}
              {!item.receipt &&
                (!completed || !item.assessment) &&
                role === "operator" && (
                  <Button
                    onClick={() =>
                      run("pool.evaluate", {
                        cycleRevision: item.revision,
                        billableClients: 4,
                        collectedRevenueMinor: 1_200_000,
                        collectedDeltaLinkedMinor: 300_000,
                        collectedSubscriptionMinor: 900_000,
                      })
                    }
                  >
                    {item === cycle
                      ? "Assess sample collections"
                      : `Assess sample collections for ${item.endsOn}`}
                  </Button>
                )}
            </div>
          );
        },
      )}
      {role === "department" && (
        <form
          key={upcoming ? `upcoming-${upcoming.revision}` : `new-${day(0)}`}
          className="fujairah-controls"
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            const minor = (name: string) =>
              Math.round(Number(values.get(name)) * 100);
            run("pool.configure", {
              basis,
              terms: Object.fromEntries(
                termNames.map((name) => [name, minor(name)]),
              ),
              startsOn: values.get("startsOn"),
              endsOn: values.get("endsOn"),
              minimumClients: Number(values.get("minimumClients")),
              minimumCollectedRevenueMinor: minor(
                "minimumCollectedRevenueMinor",
              ),
            });
          }}
        >
          <label>
            Future basis
            <select
              className="role-select"
              value={basis}
              onChange={(event) => setSelectedBasis(event.target.value)}
            >
              {Object.keys(bases).map((value) => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Starts on
            <input
              className="role-select"
              name="startsOn"
              type="date"
              min={day(1)}
              defaultValue={upcoming?.startsOn ?? day(1)}
              required
            />
          </label>
          <label>
            Ends on
            <input
              className="role-select"
              name="endsOn"
              type="date"
              min={day(2)}
              defaultValue={upcoming?.endsOn ?? day(90)}
              required
            />
          </label>
          {termNames.map((name) => {
            const field = termFields[name];
            return (
              <label key={name}>
                {field.title}
                <input
                  className="role-select"
                  name={name}
                  type="number"
                  min="0.01"
                  max={field.maximum}
                  step="0.01"
                  defaultValue={field.initial}
                  required
                />
              </label>
            );
          })}
          <label>
            Minimum clients
            <input
              className="role-select"
              name="minimumClients"
              type="number"
              min="1"
              max="1000000"
              defaultValue={upcoming?.minimumClients ?? 4}
              required
            />
          </label>
          <label>
            Minimum collections (AED)
            <input
              className="role-select"
              name="minimumCollectedRevenueMinor"
              type="number"
              min="0.01"
              max="10000000"
              step="0.01"
              defaultValue={
                (upcoming?.minimumCollectedRevenueMinor ?? 1_000_000) / 100
              }
              required
            />
          </label>
          <button className="btn" type="submit">
            Save cycle terms
          </button>
        </form>
      )}
      {[...completedCycles, ...retained].map((item) =>
        item.receipt ? (
          <p key={item.revision}>
            Simulated receipt: {amount(item.receipt.amountMinor)} ·{" "}
            {item.endsOn}
          </p>
        ) : role === "department" && item.assessment?.eligible ? (
          <Button
            key={item.revision}
            onClick={() =>
              run(
                "pool.record_receipt",
                {
                  cycleRevision: item.revision,
                  assessmentRevision: item.assessment?.revision,
                },
                true,
              )
            }
          >
            Simulate receipt for {item.endsOn}
          </Button>
        ) : null,
      )}
    </Card>
  );
}

export function FujairahApp() {
  const [sessionId, setSessionId] = useState(storedSession);
  const [role, setRole] = useState<DemoRole>(() => preferences().role);
  const [propertyId, setPropertyId] = useState(() => preferences().propertyId);
  const [view, setView] = useState<FujairahView>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        preferenceKey,
        JSON.stringify({ role, propertyId }),
      );
    } catch {}
  }, [role, propertyId]);

  function report(cause: unknown) {
    setError(
      cause instanceof Error
        ? cause.message
        : "The demo could not load. Try again.",
    );
    if (
      cause instanceof DemoError &&
      ["session_not_found", "session_incompatible"].includes(cause.code)
    )
      setExpired(true);
  }

  useEffect(() => {
    if (!sessionId) return;
    const controller = new AbortController();
    setView(undefined);
    setError("");
    setBusy(true);
    void readSession(role, sessionId, controller.signal)
      .then(
        (snapshot) => {
          if (!controller.signal.aborted) {
            setView(snapshot);
            setExpired(false);
          }
        },
        (cause) => {
          if (!controller.signal.aborted) report(cause);
        },
      )
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [role, sessionId, reload]);

  async function start() {
    setError("");
    setBusy(true);
    try {
      const opened = await openSession(role);
      setExpired(false);
      setSessionId(opened.sessionId);
    } catch (cause) {
      report(cause);
    } finally {
      setBusy(false);
    }
  }

  async function act(action: Action) {
    if (!sessionId || !view || busy) return;
    setError("");
    setBusy(true);
    try {
      setView(await applyAction(role, sessionId, view.version, action));
    } catch (cause) {
      if (cause instanceof DemoError && cause.code === "version_conflict") {
        try {
          setView(await readSession(role, sessionId));
          setError(
            "The session changed. The latest version is loaded. Review it and try again.",
          );
        } catch (readError) {
          report(readError);
        }
      } else report(cause);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (!sessionId) return;
    setError("");
    setBusy(true);
    try {
      const data = await exportSession(role, sessionId);
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "fujairah-demo.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (cause) {
      report(cause);
    } finally {
      setBusy(false);
    }
  }

  const property =
    view?.properties.find(({ id }) => id === propertyId) ?? view?.properties[0];
  const pilot = property?.extensions.pilot as Pilot | undefined;
  const pool = view?.programme.pool as Pool | undefined;
  const propertyAction: Run = (type, payload, simulate) => {
    if (property)
      void act({ type, payload, simulate, propertyId: property.id });
  };
  return (
    <TooltipProvider>
      <div className="demo-root">
        <div className="demo-banner">
          Synthetic demo · No real hotel data or payments
        </div>
        <main className="main-area">
          <div className="page">
            <header className="page-head">
              <div>
                <div className="eyebrow">Fujairah tourism programme</div>
                <h1>InnMetric x Fujairah</h1>
              </div>
            </header>
            {error && (
              <p role="alert" className="notice red">
                {error}
              </p>
            )}
            <fieldset
              disabled={busy}
              aria-busy={busy}
              className="grid min-w-0 gap-4"
            >
              <div className="fujairah-controls">
                <label>
                  Demo role
                  <select
                    id="fujairah-role"
                    className="role-select"
                    value={role}
                    onChange={(event) => {
                      setView(undefined);
                      setRole(event.target.value as DemoRole);
                    }}
                  >
                    {Object.entries(roles).map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                </label>
                {property && view && (
                  <label>
                    Property
                    <select
                      id="fujairah-property"
                      className="role-select"
                      value={property.id}
                      onChange={(event) => setPropertyId(event.target.value)}
                    >
                      {view.properties.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {view && (
                  <Button onClick={() => void download()}>Export</Button>
                )}
                {sessionId && !expired && (
                  <Button onClick={() => setReload((value) => value + 1)}>
                    Refresh
                  </Button>
                )}
                <Button
                  onClick={() => {
                    if (
                      !view ||
                      window.confirm("Start a new synthetic session?")
                    )
                      void start();
                  }}
                >
                  {view ? "Reset demo" : "Start demo"}
                </Button>
              </div>
              {busy && <p role="status">Loading demo…</p>}
              <div className="fujairah-cards">
                {view &&
                  property &&
                  (property.majorChain ? (
                    <Card title={property.name}>
                      <p>Major chain · Exempt from this pilot.</p>
                    </Card>
                  ) : (
                    <Enrollment
                      key={property.id}
                      property={property}
                      now={view.now}
                      role={role}
                      run={propertyAction}
                    />
                  ))}
                {view && property && pilot && (
                  <>
                    <PilotCard
                      key={property.id + "-pilot"}
                      pilot={pilot}
                      property={property}
                      now={view.now}
                      role={role}
                      run={propertyAction}
                    />
                    <Findings
                      pilot={pilot}
                      now={view.now}
                      role={role}
                      run={propertyAction}
                    />
                    <Worksheet
                      key={property.id + "-worksheet"}
                      pilot={pilot}
                      now={view.now}
                      worksheet={
                        property.extensions.measurement as
                          WorksheetView | undefined
                      }
                      role={role}
                      run={propertyAction}
                    />
                  </>
                )}
                {view && pool && (
                  <PoolCard
                    pool={pool}
                    now={view.now}
                    role={role}
                    run={(type, payload, simulate) => {
                      void act({ type, propertyId: null, payload, simulate });
                    }}
                  />
                )}
              </div>
            </fieldset>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
