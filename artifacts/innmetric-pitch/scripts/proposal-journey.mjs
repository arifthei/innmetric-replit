import assert from "node:assert/strict";
import { runJourney } from "./cdp-harness.mjs";

const base = new URL(process.env.DEMO_WEB_URL ?? "http://localhost:4174/fujairah/");
const rows = "[aria-labelledby=tab-questions]:not([hidden]) details";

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
    await waitFor("document.querySelector('#panel-calculator:not([hidden]) .proposal-notice')?.innerText.includes('Owner: InnMetric commercial lead')", "visible calculator owner roles");
    assert.equal(await evaluate("Boolean(document.querySelector('#calculator-pilot-founderHours, #min-hotels, #min-collected'))"), false);
    await evaluate(`(() => {
      const input = document.querySelector('#scenario-performanceReceipts');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '500');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor("document.querySelector('[data-testid=pool-result]')?.textContent === 'AED 1,050'", "performance receipts added to fund accrual");
  }
});
