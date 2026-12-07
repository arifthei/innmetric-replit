import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { runJourney } from "./cdp-harness.mjs";

const base = new URL(process.env.DEMO_WEB_URL ?? "http://localhost:4174/fujairah/");
const rows = "[aria-labelledby=tab-questions]:not([hidden]) details";
const evidenceDir = process.env.PROPOSAL_EVIDENCE_DIR;
const tabs = ["roadmap", "implementation", "timeline", "team", "commercial", "data", "measurement", "verification", "kpis", "benefits", "questions", "calculator"];
const answerTargets = ["team", "commercial", "measurement", "commercial", "implementation", "team", "data", "kpis"];
const answerTopics = [/commitments/, /revenue model.*verified savings/, /financial savings.*independently verified/, /framework.*collected funds/, /another tourism destination/, /without a financial commitment/, /hotel and customer data/, /outcomes and KPIs/];
const setControl = (id, value) => `(() => {
  const control = document.getElementById(${JSON.stringify(id)});
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value').set.call(control, ${JSON.stringify(value)});
  control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
})()`;

await runJourney(async ({ send, evaluate, waitFor }) => {
  async function openHash(hash, section) {
    await send("Page.navigate", { url: new URL(`#${hash}`, base).href });
    await waitFor(`document.querySelector('#panel-${section}:not([hidden])') && location.hash === '#${hash}'`, `deep link #${hash}`);
  }

  async function screenshot(name) {
    if (!evidenceDir) return;
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    await writeFile(join(evidenceDir, `${name}.png`), Buffer.from(data, "base64"));
  }

  async function replaceByTyping(id, value) {
    await evaluate(`(() => {
      const input = document.getElementById(${JSON.stringify(id)});
      input.focus();
      input.select();
    })()`);
    for (const text of value) await send("Input.insertText", { text });
  }

  for (const width of [320, 375, 1280]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width, height: 850, deviceScaleFactor: 1, mobile: false,
    });
    await send("Page.navigate", { url: base.href });
    await waitFor("Boolean(document.querySelector('#tab-questions'))", "proposal tabs");
    try {
      assert.equal(await evaluate("document.querySelectorAll('[role=tab]').length"), tabs.length);
      for (const tab of tabs) {
        await openHash(tab, tab);
        assert.equal(await evaluate(`document.querySelector('#tab-${tab}').getAttribute('aria-selected')`), "true");
        assert.equal(await evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"), 0, `page overflow on #${tab} at ${width} px`);
      }
      await openHash("roadmap", "roadmap");
      await evaluate("document.getElementById('tab-roadmap').focus()");
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight" });
      await waitFor("document.activeElement.id === 'tab-implementation' && location.hash === '#implementation'", "arrow-key navigation");
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "End" });
      await waitFor("document.activeElement.id === 'tab-calculator' && location.hash === '#calculator'", "End-key navigation");
      await openHash("timeline", "timeline");
      const windows = await evaluate("[...document.querySelectorAll('#panel-timeline .delivery-exhibit:first-of-type table tbody th')].map(cell => cell.textContent)");
      assert.deepEqual(windows, ["Day 0", "Days 1 to 10", "Days 5 to 35", "Days 10 to 40", "Day 45"]);
      await evaluate(setControl("timeline-join-day", "40"));
      await waitFor("document.querySelector('[data-testid=late-joiner-summary]').innerText.includes('6 days')", "Day 40 has six free days");
      const timing = await evaluate("[...document.querySelectorAll('[data-testid=late-joiner-summary] dd')].map(element => element.innerText)");
      assert.deepEqual(timing, ["Day 40", "Day 45", "6 days", "None"]);
      if (width !== 375) {
        await evaluate("document.querySelector('.programme-chart').scrollIntoView({ block: 'center' })");
        await screenshot(`timeline-${width}`);
      }
      await openHash("kpis", "kpis");
      assert.deepEqual(await evaluate("[...document.querySelectorAll('#panel-kpis table tbody')].map(table => table.rows.length)"), [6, 7]);
      if (width === 1280) {
        await evaluate("document.querySelector('#panel-kpis table').scrollIntoView({ block: 'start' })");
        await screenshot("kpis-1280");
      }
      await openHash("roadmap", "roadmap");
      const metricOverflow = await evaluate("[...document.querySelectorAll('.pilot-metrics > div')].map(card => card.scrollWidth - card.clientWidth)");
      assert.deepEqual(metricOverflow, [0, 0, 0], `Roadmap metrics at ${width} px`);
      await evaluate("document.querySelector('#tab-questions').click()");
      await waitFor(`Boolean(document.querySelector(${JSON.stringify(rows)}))`, "Q&A rows");

      const overflow = await evaluate(`[...document.querySelectorAll(${JSON.stringify(rows)})].map(row => {
        if (!row.open) row.querySelector("summary").click();
        return { open: row.open, pixels: row.scrollWidth - row.clientWidth, topic: row.querySelector("summary").textContent };
      })`);
      assert.equal(overflow.length, 8);
      for (const [index, { topic, ...row }] of overflow.entries()) {
        assert.deepEqual(row, { open: true, pixels: 0 }, `Q&A row ${index + 1} at ${width} px`);
        assert.match(topic, answerTopics[index]);
      }
      for (const [i, target] of answerTargets.entries()) {
        const hash = `question-${i + 1}`;
        const detail = `#${hash}`;
        const open = `document.querySelector('${detail}').open`;
        const closeAnswer = `if (${open}) document.querySelector('${detail} summary').click()`;
        await evaluate(closeAnswer);
        assert.equal(await evaluate(open), false);
        await openHash(hash, "questions");
        await waitFor(open, `Q&A ${i + 1} reopens after a hash change`);
        await evaluate(closeAnswer);
        assert.equal(await evaluate(open), false);
        await openHash(hash, "questions");
        await waitFor(open, `Q&A ${i + 1} reopens on repeat navigation to the same hash`);
        await evaluate(`document.querySelector('${detail} button').click()`);
        await waitFor(`document.activeElement.matches('#panel-${target} h1') && location.hash === '#${target}'`, `Q&A ${i + 1} answer target`);
      }
      console.log(`Q&A at ${width} px: all ${overflow.length} rows fit and reopen on both new and repeated deep links.`);
      await evaluate("document.querySelector('#tab-calculator').click()");
      const total = "document.querySelector('#panel-calculator:not([hidden]) [data-testid=pool-result]')?.textContent";
      await waitFor(`${total} === 'AED 634.50'`, "the detailed proposal example allocates ten percent of each cleared fee");
      assert.equal(await evaluate("Boolean(document.querySelector('#panel-calculator input[type=range], #calculator-pilot-founderHours, #min-hotels, #min-collected'))"), false);
      await evaluate(setControl("scenario-revOpsCleared", "500"));
      await waitFor(`${total} === 'AED 354.50'`, "only the cleared RevOps receipt contributes");
      await evaluate("document.querySelector('#panel-calculator .card-heading button').click()");
      await waitFor(`${total} === 'AED 634.50'`, "reset restores the illustrated receipts");
      await replaceByTyping("scenario-gain", "30000");
      const revOpsReceipt = "document.getElementById('scenario-revOpsCleared')";
      await waitFor(`${total} === 'AED 604.50' && ${revOpsReceipt}?.value === '3000' && ${revOpsReceipt}.max === '3000'`, "typing a lower gain caps the receipt at the final fee without losing the entered receipt");
      await replaceByTyping("scenario-rooms", "49");
      const subscriptionReceipt = "document.getElementById('scenario-subscriptionCleared').value";
      await waitFor(`${total} === 'AED 501.60' && ${subscriptionReceipt} === '2016'`, "typing a lower room count caps the displayed subscription receipt");
      await replaceByTyping("scenario-rooms", "100");
      await waitFor(`${total} === 'AED 604.50' && ${subscriptionReceipt} === '3045'`, "typing a higher room count restores the original subscription receipt");
      await evaluate(setControl("scenario-evidence", "pending"));
      await waitFor(`${total} === 'AED 304.50' && document.querySelector('#panel-calculator .scenario-result').innerText.includes('Outstanding step: independent review')`, "evidence pending retains the subscription allocation only");
      const selectFit = await evaluate(`(() => {
        const select = document.getElementById('scenario-evidence');
        const style = getComputedStyle(select);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = style.font;
        const maxLabel = Math.max(...[...select.options].map(option => ctx.measureText(option.text).width));
        const available = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 24;
        return { fits: maxLabel <= available, description: document.getElementById(select.getAttribute('aria-describedby')).innerText };
      })()`);
      assert.equal(selectFit.fits, true, `native evidence option labels fit at ${width} px`);
      assert.match(selectFit.description, /hotel finance signed; required independent review pending/);
      if (width <= 375) {
        await evaluate("document.getElementById('scenario-evidence').scrollIntoView({ block: 'center' })");
        await screenshot(`evidence-pending-${width}`);
      }
      await evaluate(setControl("scenario-evidence", "none"));
      await waitFor("document.querySelector('#panel-calculator .scenario-result').innerText.includes('Unavailable: no fair baseline or no data shared')", "missing evidence differs from pending review");
      await evaluate(setControl("scenario-evidence", "indicative"));
      await waitFor(`${total} === 'AED 304.50' && document.querySelector('#panel-calculator .scenario-result').innerText.includes('Indicative:')`, "indicative results cannot support a RevOps fee");
      await evaluate(setControl("scenario-evidence", "evidenced"));
      await waitFor(`${total} === 'AED 604.50'`, "finance sign-off suffices when independent review does not apply");
      await evaluate(setControl("scenario-service", "revOps"));
      assert.equal(await evaluate("Boolean(document.querySelector('#scenario-subscriptionCleared'))"), false);
      await evaluate(setControl("scenario-onboardingCleared", "1522.50"));
      await waitFor(`${total} === 'AED 300' && ${revOpsReceipt}?.value === '1477.5' && document.querySelector('#panel-calculator .scenario-result').innerText.includes('AED 152.25')`, "onboarding is allocated once and reduces the cleared RevOps balance");
      await evaluate(setControl("scenario-service", "free"));
      await waitFor(`${total} === 'AED 0'`, "free participation allocates nothing");
      assert.equal(await evaluate("Boolean(document.querySelector('#scenario-subscriptionCleared, #scenario-onboardingCleared, #scenario-revOpsCleared, #scenario-evidence'))"), false);
      console.log(`Calculator at ${width} px: cleared receipts, typed gain and room-band changes, evidence gates, onboarding credit and free participation verified.`);
      await evaluate("document.querySelector('#panel-calculator .card-heading button').click()");
      await send("Emulation.setEmulatedMedia", { media: "print" });
      const print = await evaluate(`(() => {
        const panels = [...document.querySelectorAll('[role=tabpanel]')];
        const answers = [...document.querySelectorAll('.question-answer')];
        return [panels.filter(el => el.getBoundingClientRect().height > 0).length,
          answers.filter(el => el.querySelector('p').getBoundingClientRect().height > 0).length,
          document.querySelector('.proposal-sidebar').getBoundingClientRect().height,
          ...[...document.querySelectorAll('#panel-kpis table tbody, #panel-implementation .proposal-table-wrap:last-child tbody th')].map(el => el.getBoundingClientRect().height > 0)];
      })()`);
      assert.deepEqual(print, [12, 8, 0, ...Array(13).fill(true)], `print includes all panels, answers, KPI tables and linked evidence, without navigation, at ${width} px`);
      const { data } = await send("Page.printToPDF", { preferCSSPageSize: true });
      assert.ok(data.startsWith("JVBER"), "Chromium returned a PDF");
      if (evidenceDir) await writeFile(join(evidenceDir, `proposal-print-${width}.pdf`), Buffer.from(data, "base64"));
      await send("Emulation.setEmulatedMedia", { media: "" });
      console.log(`At ${width} px: 12 tabs and deep links, 8 answer deep links and destinations, keyboard navigation, Day 40 introduction and print passed.`);
    } catch (error) {
      await screenshot(`failure-${width}`);
      throw error;
    }
  }
});
