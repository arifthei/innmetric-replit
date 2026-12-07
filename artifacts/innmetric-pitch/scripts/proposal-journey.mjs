import assert from "node:assert/strict";
import { runJourney } from "./cdp-harness.mjs";

const base = new URL(process.env.DEMO_WEB_URL ?? "http://localhost:4174/fujairah/");
const rows = "[aria-labelledby=tab-questions]:not([hidden]) details";
const setControl = (id, value) => `(() => {
  const control = document.getElementById(${JSON.stringify(id)});
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value').set.call(control, ${JSON.stringify(value)});
  control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
})()`;

await runJourney(async ({ send, evaluate, waitFor }) => {
  for (const width of [320, 375, 1280]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width, height: 850, deviceScaleFactor: 1, mobile: false,
    });
    await send("Page.navigate", { url: base.href });
    await waitFor("Boolean(document.querySelector('#tab-questions'))", "proposal tabs");
    const metricOverflow = await evaluate("[...document.querySelectorAll('.pilot-metrics > div')].map(card => card.scrollWidth - card.clientWidth)");
    assert.deepEqual(metricOverflow, [0, 0, 0], `Roadmap metrics at ${width} px`);
    await evaluate("document.querySelector('#tab-questions').click()");
    await waitFor(`Boolean(document.querySelector(${JSON.stringify(rows)}))`, "Q&A rows");

    const overflow = await evaluate(`[...document.querySelectorAll(${JSON.stringify(rows)})].map(row => {
      if (!row.open) row.querySelector("summary").click();
      return { open: row.open, pixels: row.scrollWidth - row.clientWidth };
    })`);
    for (const [index, row] of overflow.entries()) {
      assert.deepEqual(row, { open: true, pixels: 0 }, `Q&A row ${index + 1} at ${width} px`);
    }
    console.log(`Q&A at ${width} px: all ${overflow.length} expanded rows fit without horizontal overflow.`);
    await evaluate("document.querySelector('#tab-calculator').click()");
    const total = "document.querySelector('#panel-calculator:not([hidden]) [data-testid=pool-result]')?.textContent";
    await waitFor(`${total} === 'AED 1,954.50'`, "full receipts allocate the two fixed shares");
    assert.equal(await evaluate("Boolean(document.querySelector('#panel-calculator input[type=range], #calculator-pilot-founderHours, #min-hotels, #min-collected'))"), false);
    await evaluate(setControl("scenario-revOpsCleared", "500"));
    await waitFor(`${total} === 'AED 554.50'`, "only the cleared RevOps receipt contributes");
    await evaluate(setControl("scenario-rooms", "49"));
    await waitFor(`${total} === 'AED 451.60' && document.getElementById('scenario-subscriptionCleared').value === '2016'`, "a lower room band clamps the stored subscription receipt");
    await evaluate(setControl("scenario-gain", "1000"));
    await waitFor(`${total} === 'AED 251.60' && document.getElementById('scenario-revOpsCleared').value === '100'`, "a lower gain clamps the stored RevOps receipt");
    await evaluate(setControl("scenario-rooms", "100"));
    await evaluate(setControl("scenario-gain", "33000"));
    await waitFor(`${total} === 'AED 251.60'`, "raising either fee does not restore receipts that were clamped");
    await evaluate("document.querySelector('#panel-calculator .card-heading button').click()");
    await waitFor(`${total} === 'AED 1,954.50'`, "reset restores the illustrated receipts");
    await evaluate(setControl("scenario-evidence", "pending"));
    await waitFor(`${total} === 'AED 304.50' && document.querySelector('#panel-calculator .scenario-result').innerText.includes('Outstanding step: independent review')`, "evidence pending retains the subscription allocation only");
    await evaluate(setControl("scenario-evidence", "none"));
    await waitFor("document.querySelector('#panel-calculator .scenario-result').innerText.includes('No evidence to support the gain')", "missing evidence differs from pending review");
    await evaluate(setControl("scenario-service", "free"));
    await waitFor(`${total} === 'AED 0'`, "free participation allocates nothing");
    assert.equal(await evaluate("Boolean(document.querySelector('#scenario-subscriptionCleared, #scenario-revOpsCleared, #scenario-evidence'))"), false);
    console.log(`Calculator at ${width} px: full, partial, clamped receipts, evidence pending, no evidence and free results verified.`);
  }
});
