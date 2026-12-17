// Checks the example report against the example audit, on the built page:
//   node scripts/check-example-report.mjs [url]
// (default http://localhost:3100/example-audit; build and start the site first)
//  1. every finding's passage is marked in the report and reads word for word;
//  2. every quote in the Red Book checklist and the comparables is in the report;
//  3. the figures the panels say they counted are really there that often;
//  4. the planted omissions are still missing;
//  5. no name from outside the example has crept in.
import { readFileSync } from "node:fs";

const url = process.argv[2] || "http://localhost:3100/example-audit";
const dir = new URL("../src/components/example-audit/", import.meta.url);
const audit = JSON.parse(readFileSync(new URL("example-audit.json", dir), "utf8"));
const comps = JSON.parse(readFileSync(new URL("example-comparables.json", dir), "utf8"));
const page = await (await fetch(url)).text();

const decode = (s) => s.replace(/&#x27;|&apos;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const strip = (s) => decode(s.replace(/<!--.*?-->/gs, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
// Compared on letters, figures and £ only, so table cells and line breaks don't matter.
const key = (s) => s.toLowerCase().replace(/[^a-z0-9£%.,]/g, "").replace(/[.,](?!\d)/g, "");

const start = page.indexOf('<div class="kr">');
if (start < 0) throw new Error("The report is not on the page");
const end = page.lastIndexOf("</section>", page.indexOf("<footer", start));
const report = page.slice(start, end);
const text = strip(report), all = key(text);
let bad = 0;
const ok = (pass, what) => { if (!pass) { bad++; console.log("FAIL ", what); } };

// 1. findings
for (const f of audit.issues) {
  const parts = [];
  const re = new RegExp(`<(span|td)([^>]*)data-f="${f.id}"[^>]*>`, "g");
  for (let m; (m = re.exec(report)); ) {
    let depth = 1, i = re.lastIndex;
    const tag = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, "g");
    tag.lastIndex = i;
    for (let t; depth && (t = tag.exec(report)); i = t.index) depth += t[1] ? -1 : 1;
    parts.push(strip(report.slice(re.lastIndex, i)));
  }
  ok(parts.length > 0, `${f.id}: no passage marked`);
  ok(key(parts.join(" ")) === key(f.original), `${f.id}:\n   report  ${parts.join(" ")}\n   finding ${f.original}`);
  const no = report.slice(0, report.indexOf(`data-f="${f.id}"`)).split('aria-label="Page ').pop().split('"')[0];
  ok(no === f.page, `${f.id}: on page ${no}, finding says ${f.page}`);
  ok(f.original.length > 0, `${f.id}: empty`);
}
// 2. quotes
for (const r of audit.compliance.rows) if (r.quote) ok(all.includes(key(r.quote)), `checklist "${r.id}" not in the report: ${r.quote}`);
for (const c of comps.comparables) ok(all.includes(key(c.quote.replaceAll("|", " "))), `comparable not in the report: ${c.quote}`);
for (const u of audit.schedule.units) {
  for (const w of [u.label, u.tenant, u.cells.rent.text, u.cells.expiry.text, u.cells.mr.text]) ok(all.includes(key(w)), `${u.label}: ${w} not in the report`);
}
// 3. counts the panels state
const count = (s) => text.split(s).length - 1;
ok(count("£38,500") === 2 && count("35,800") === 1, `£38,500 ×${count("£38,500")} (should be 2), 35,800 ×${count("35,800")} (should be 1)`);
for (const c of audit.schedule.headline.checks) {
  const m = /^(£[\d,]+) in (\d+) places/.exec(c.text);
  if (m) ok(count(m[1]) === +m[2], `${m[1]} is in the report ${count(m[1])} times, the panel says ${m[2]}`);
}
// 4. omissions the findings point out
const summary = strip(report.slice(report.indexOf('aria-label="Page 3"'), report.indexOf('aria-label="Page 4"'))).toLowerCase();
for (const w of ["flood", "licence", "unit b", "unit d"]) ok(!summary.includes(w), `the Summary mentions "${w}"`);
for (const w of ["listed building consent", "holding over", "reliability", "material uncertainty", "special assumption"]) ok(!text.toLowerCase().includes(w), `the report mentions "${w}"`);
// 5. names: every capitalised phrase not on the list of the example's own
const known = new Set(readFileSync(new URL("example-report-names.txt", import.meta.url), "utf8").split("\n").map((s) => s.trim()).filter((s) => s && !s.startsWith("#")));
const everything = [text, ...JSON.stringify([audit, comps]).match(/"(?:[^"\\]|\\.)*"/g).map((s) => JSON.parse(s)).filter((s) => /[A-Z]/.test(s))];
const unknown = new Map();
for (const s of everything) for (const m of s.matchAll(/\b[A-Z][A-Za-z'’]+\b/g)) if (!known.has(m[0])) unknown.set(m[0], s.slice(Math.max(0, m.index - 30), m.index + 40));
ok(unknown.size === 0, `words with a capital that are not on the list:\n   ${[...unknown].map(([w, s]) => `${w}  (…${s}…)`).join("\n   ")}`);
for (const s of everything) for (const m of s.matchAll(/\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/g)) ok(m[0].startsWith("KB"), `postcode ${m[0]} is outside the invented KB area`);
ok(!/@|https?:|\b0\d{9,10}\b/.test(text), "an email address, link or phone number in the report");
ok(![...report.matchAll(/<img[^>]+>/g)].some((m) => !m[0].includes("WriteUp_1")), "an image other than the WriteUp logo in the report");

console.log(bad ? `${bad} problem(s)` : `All good: ${audit.issues.length} findings, ${audit.compliance.rows.filter((r) => r.quote).length} checklist quotes and ${comps.comparables.length} comparables match the report (${text.split(" ").length} words).`);
process.exit(bad ? 1 : 0);
