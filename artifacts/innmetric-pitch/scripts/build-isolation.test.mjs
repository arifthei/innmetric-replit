import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

async function readBuild(directory) {
  const root = new URL(`../dist/${directory}/`, import.meta.url);
  const html = await readFile(new URL("index.html", root), "utf8");
  const assets = new URL("assets/", root);
  const files = await readdir(assets);
  const bundles = await Promise.all(
    files.filter((file) => /\.(js|css)$/.test(file))
      .map((file) => readFile(new URL(file, assets), "utf8")),
  );
  return { html, bundles: bundles.join("\n") };
}

const partnerContent = /\bIreckonu\b|Torus Legacy|partners\/(?:ireckonu|torus-legacy)|\.partner-page/i;

test("Public output and the demo fixture have no em or en dashes", async () => {
  const longDash = /[\u2013\u2014]|&[mn]dash;|&#(?:0*821[12]|x0*201[34]);?|\\u201[34]/i;
  for (const directory of ["public", "obsolete", "proposal"]) {
    const { html, bundles } = await readBuild(directory);
    assert.equal(longDash.test(html + bundles), false, directory);
  }
  const fixture = await readFile(new URL("../../../fixtures/programme-demo.json", import.meta.url), "utf8");
  assert.equal(longDash.test(fixture), false, "programme demo fixture");
});

test("Fujairah output contains no obsolete or partner experience", async () => {
  const { html, bundles } = await readBuild("public");
  assert.match(html, /<title>InnMetric x Fujairah<\/title>/);
  assert.match(bundles, /InnMetric x Fujairah/);
  assert.doesNotMatch(html + bundles, partnerContent);
  assert.doesNotMatch(bundles, /collab-tabs|Hotel bookings and tourism funding/);
  assert.doesNotMatch(html + bundles, /\b(?:Badreya|Tunahan|Mert)\b/i);
  assert.doesNotMatch(html + bundles, /\b(?:USD|EUR|GBP|TRY|SAR)\b|[€£₺\u0600-\u06ff]/u);
  assert.doesNotMatch(html + bundles, /\b(?:scores?|scorecard|scoring|self[- ]assessment|\d+\s+out of\s+100)\b/i);
});

test("Obsolete output retains the programme and both partner pages without Fujairah", async () => {
  const { html, bundles } = await readBuild("obsolete");
  assert.match(html, /<title>Historical InnMetric demo<\/title>/);
  assert.match(bundles, /Hotel bookings and tourism funding/);
  assert.match(bundles, /partners\/ireckonu/);
  assert.match(bundles, /partners\/torus-legacy/);
  assert.doesNotMatch(html + bundles, /InnMetric x Fujairah|\/fujairah\/sessions/);
  assert.match(bundles, /Read the current proposal/);
});

test("Proposal is separate from the synthetic demo and its API", async () => {
  const { html, bundles } = await readBuild("proposal");
  assert.match(html, /Fujairah Hotel Distribution Pilot \| InnMetric Proposal/);
  assert.match(html, /<html lang="en">/);
  assert.match(bundles, /Scenario Calculator/);
  assert.match(bundles, /Questions & Answers/);
  assert.doesNotMatch(html + bundles, /\b(?:Badreya|Tunahan|Mert)\b/i);
  assert.doesNotMatch(html + bundles, /\b(?:USD|EUR|GBP|TRY|SAR)\b|[€£₺\u0600-\u06ff]/u);
  assert.doesNotMatch(html + bundles, /\b(?:scorecard|self[- ]assessment|\d+\s+out of\s+100)\b/i);
  assert.doesNotMatch(html + bundles, partnerContent);
  assert.doesNotMatch(bundles, /\/fujairah\/sessions|\/api\/fujairah|Hotel bookings and tourism funding/);
});

test("Proposal has only a future discussion note and excludes founder hours and fund thresholds", async () => {
  const { bundles } = await readBuild("proposal");
  assert.match(bundles, /Any other services are outside this pilot and may be discussed separately in future/);
  assert.doesNotMatch(bundles, /Visitor feedback:|Department-branded tools:|Destination promotion:|Regional projects:|other emirates/i);
  assert.doesNotMatch(bundles, /Founder hours per wave|Minimum paying hotels|Minimum monthly collected|Both example start thresholds/i);
  assert.doesNotMatch(bundles, /Proposed visitor-intelligence development|Illustrative visitor case/);
});
