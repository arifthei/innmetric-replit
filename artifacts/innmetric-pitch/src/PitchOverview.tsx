import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Search, SlidersHorizontal, MousePointer2 } from "lucide-react";
import "./pitch-overview.css";

const CHECKS = [
  { title: "Search", detail: "Does the hotel's listing send guests to its own website?", icon: Search },
  { title: "Rates", detail: "Are prices comparable for the same room, stay and terms?", icon: SlidersHorizontal },
  { title: "Booking", detail: "Can guests move through the direct booking path?", icon: MousePointer2 },
];

const PLANS = [
  { name: "Standard", price: "7.49", monthly: "749", aed: "2,750.70" },
  { name: "Premium", price: "9.79", monthly: "979", aed: "3,595.38" },
];

/** Public presentation. No session, hotel connection, payment or programme API is opened here. */
export function PitchOverview() {
  const [showExample, setShowExample] = useState(false);

  return (
    <div className="intro-page" data-testid="pitch-overview">
      <header className="intro-header">
        <a className="intro-brand" href="https://innmetric.com/" aria-label="InnMetric website"><span className="brand-mark" aria-hidden="true" />innmetric</a>
        <nav aria-label="Presentation sections"><a href="#hotel-service">Hotels</a><a href="#pricing">Pricing</a><a href="#tourism-programme">Tourism programme</a></nav>
      </header>

      <main className="intro-main" id="main-content">
        <section className="intro-section intro-hero" id="hotel-service" aria-labelledby="hotel-heading">
          <h1 id="hotel-heading">Help guests book direct.</h1>
          <p className="intro-lead">InnMetric finds problems that cost hotels direct bookings. We fix what the hotel approves and check it again.</p>
          <div className="intro-checks">
            {CHECKS.map(({ title, detail, icon: Icon }) => <article key={title}><Icon size={21} aria-hidden="true" /><h2>{title}</h2><p>{detail}</p></article>)}
          </div>
          <button className="btn primary intro-example-button" aria-expanded={showExample} aria-controls="hotel-example" data-testid="show-hotel-example" onClick={() => setShowExample(!showExample)}>
            {showExample ? "Close the example" : "See one hotel example"}<ArrowDown size={15} aria-hidden="true" />
          </button>
          {showExample && <section className="intro-example" id="hotel-example" data-testid="hotel-example" aria-labelledby="example-heading">
            <div className="intro-example-head"><h2 id="example-heading">One hotel. Three checks.</h2><span>Illustrative data</span></div>
            <dl>
              <div><dt>Search route</dt><dd>The listing's website link opens a reseller.<strong>Confirm with the hotel, then correct the approved link.</strong></dd></div>
              <div><dt>Comparable rates</dt><dd>The agency rate is AED 1,000 plus AED 200 in taxes. The hotel shows AED 1,200 including taxes.<strong>The guest pays the same total on either site.</strong></dd></div>
              <div><dt>Booking path</dt><dd>The Book Now link fails twice. The hotel confirms an old room code.<strong>Replace the code with approval, then repeat the same check.</strong></dd></div>
            </dl>
          </section>}
        </section>

        <section className="intro-section" id="pricing" aria-labelledby="pricing-heading">
          <h2 className="intro-heading" id="pricing-heading">Hotel pricing</h2>
          <p className="intro-section-lead">The proposed Fujairah pilot is free. These prices apply to paid service.</p>
          <div className="intro-plans">
            {PLANS.map(({ name, price, monthly, aed }) => <article className="intro-plan" key={name}>
              <h3>{name}</h3><p className="intro-price"><span>USD</span> {price}</p><p className="intro-unit">per room / month</p>
              <div className="intro-plan-example"><span>100-room hotel</span><strong>USD {monthly} / month</strong><span>≈ AED {aed} / month</span></div>
            </article>)}
          </div>
          <p className="intro-success"><Check size={18} aria-hidden="true" /><span>The hotel agreement sets the success fee on independently verified cost savings and incremental room revenue.</span></p>
          <p className="intro-footnote">AED examples use 3.6725 AED per USD.</p>
        </section>

        <section className="intro-section intro-programme" id="tourism-programme" aria-labelledby="programme-heading">
          <h2 className="intro-heading" id="programme-heading">Proposed tourism programme</h2>
          <p className="intro-section-lead">Hotel bookings and savings stay with the hotel. If the programme receives separate approval, InnMetric would put part of its own collected service income into the fund.</p>
          <ol className="intro-fund-flow"><li><span>InnMetric</span><strong>Contributes from its own income</strong></li><li><span>Tourism Department</span><strong>Decides how the fund is held and used</strong></li><li><span>Local suppliers</span><strong>Carry out approved hotel improvements</strong></li></ol>
          <p className="intro-fund-note">InnMetric’s transfers to the fund are one-way. An independent reviewer checks the hotel’s results.</p>
        </section>

        <footer className="intro-footer"><a className="btn primary" href="mailto:hello@innmetric.com?subject=InnMetric%20hotel%20service">Contact InnMetric<ArrowRight size={15} aria-hidden="true" /></a></footer>
      </main>
    </div>
  );
}
