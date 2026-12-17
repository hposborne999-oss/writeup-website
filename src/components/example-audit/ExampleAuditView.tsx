"use client";

import { ExampleAudit, type ExampleAuditData } from "./ExampleAudit";
import { ExampleComparables, type ComparablesBlock } from "./ExampleComparables";
import { KestrelReport } from "./report/KestrelReport";
import data from "./example-audit.json";
import comparables from "./example-comparables.json";

// The Kestrel House example. example-audit.json began as the app's handover
// pack (28 Oct 2026) and has been the website's own since 17 Dec 2026, when
// Harry asked for an example with no trace of any real report: every name,
// place and company was replaced with one that does not exist, the wording was
// rewritten, and the report it reads (report/KestrelReport.tsx) was written to
// go beside it. Don't drop the app's pack back in over it.
// The JSON and the report must agree word for word: run
// `node scripts/check-example-report.mjs` after changing either.
// Mounted with `data` only: the schedule panel opens at the top with Unit A
// expanded, the amber "Hypothetical example audit" notice shows above
// everything, and the Red Book checklist starts closed.
// `.app-render` (globals.css) makes the site draw the component's classes the
// way the app does.
export function ExampleAuditView() {
  return (
    <div className="app-render">
      <ExampleAudit
        data={data as ExampleAuditData}
        afterChecklist={<ExampleComparables block={comparables as ComparablesBlock} />}
        report={<KestrelReport />}
      />
    </div>
  );
}
