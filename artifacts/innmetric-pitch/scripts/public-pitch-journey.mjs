import assert from "node:assert/strict";
import { runJourney } from "./cdp-harness.mjs";

// Works against a public build or the default dev preview, without a programme API.
const base = new URL(process.env.DEMO_WEB_URL ?? "http://localhost:80/innmetric-pitch/");
base.search = "";
base.hash = "";

await runJourney(async ({ send, evaluate, waitFor }) => {
  await send("Network.enable");
  await send("Network.setBlockedURLs", { urls: ["*/api/*"] });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: "window.__apiCalls = 0; const original = window.fetch; window.fetch = (...args) => { if (String(args[0]).includes('/api/')) window.__apiCalls += 1; return original(...args); };",
  });
  const exists = (selector) => `Boolean(document.querySelector(${JSON.stringify(selector)}))`;
  const go = async (url) => {
    await send("Page.navigate", { url: url.toString() });
    await waitFor(`${exists('[data-testid="pitch-overview"]')} && document.readyState === 'complete'`, "the public presentation without an API");
  };
  const assertPublic = async () => {
    assert.equal(await evaluate(exists("#role-picker, .walk, .sidebar")), false, "The presentation must not open on dashboard controls.");
    assert.equal(await evaluate("window.__apiCalls"), 0, "The presentation must not start a programme session or request financial records.");
    assert.equal(await evaluate("Boolean(sessionStorage.getItem('innmetric-programme-demo-session-v1'))"), false, "No programme session should be created.");
    assert.equal(await evaluate("[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).some(href => href.includes('/partners/') || href.includes('workspace=legacy'))"), false, "Partner pitches and legacy finance must stay out of the public funnel.");
  };

  await go(base);
  await assertPublic();
  const copy = (await evaluate("document.body.innerText")).replace(/\s+/g, " ");
  for (const label of ["Standard", "Premium", "7.49", "9.79", "2,750.70", "3,595.38"]) {
    assert.ok(copy.includes(label), `Pricing must show ${label}.`);
  }
  assert.match(copy, /per room\s*\/\s*month/i);
  assert.match(copy, /100(?:-room| rooms)/i);
  assert.match(copy, /USD\s+7\.49/i);
  assert.match(copy, /USD\s+9\.79/i);
  assert.match(copy, /Fujairah pilot is free/i);
  assert.match(copy, /These prices apply to paid service/i);
  assert.match(copy, /success fee/i);
  assert.match(copy, /independently verified/i);
  assert.match(copy, /savings/i);
  assert.match(copy, /incremental room revenue/i);
  assert.match(copy, /hotel agreement/i);
  const programme = (await evaluate("document.querySelector('#tourism-programme').innerText")).replace(/\s+/g, " ");
  assert.match(programme, /InnMetric.{0,50}own collected service income/i, "The proposed pool source must be InnMetric's own collected income.");
  assert.match(programme, /one-way/i);
  assert.match(programme, /separate approval/i);
  assert.match(programme, /Hotel bookings and savings stay with the hotel/i);

  assert.equal(await evaluate(exists('[data-testid="hotel-example"]')), false, "The detailed example starts closed.");
  await evaluate("document.querySelector('[data-testid=\"show-hotel-example\"]').click()");
  await waitFor(exists('[data-testid="hotel-example"]'), "the simplified hotel example");
  assert.equal(await evaluate("document.querySelector('[data-testid=\"show-hotel-example\"]').getAttribute('aria-expanded')"), "true");
  const example = await evaluate("document.querySelector('[data-testid=\"hotel-example\"]').innerText");
  assert.match(example, /illustrative|fictional|synthetic/i, "The example must not be presented as a live finding.");
  await assertPublic();

  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  assert.ok(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "The open example must not cause sideways scrolling on a phone.");
  assert.equal(await evaluate("getComputedStyle(document.body).fontFamily.includes('Figtree')"), true, "Keep the existing Figtree typography.");
  await send("Emulation.clearDeviceMetricsOverride");
  await evaluate("document.querySelector('[data-testid=\"show-hotel-example\"]').click()");
  await waitFor(`!${exists('[data-testid="hotel-example"]')}`, "the closed example");

  if (process.env.DEMO_LEGACY_TESTS !== "true") {
    const legacy = new URL(base);
    legacy.searchParams.set("workspace", "legacy");
    await go(legacy);
    await assertPublic();
  }
  console.log("Public pitch passed: no API/session/dashboard, agreed pricing and funding source, example toggle, phone width, Figtree and legacy isolation.");
});
