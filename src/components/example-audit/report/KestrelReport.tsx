import type { ReactNode } from "react";
import Image from "next/image";
import { CoverDrawing, StreetPlan } from "./drawings";

/**
 * The example report that the example audit reads (Harry, 17 Dec 2026).
 *
 * Wholly invented, and written here from nothing: it was not made from a Word
 * or PDF file, so there is no document behind it and no hidden file details.
 * The town, streets, postcodes, companies and people do not exist. The layout,
 * section order, wording and drawings are our own, not any firm's template.
 * KEEP IT THAT WAY: never paste wording from a real report into this file.
 *
 * The mistakes are deliberate. Each one is wrapped in <F id="…"> with the id of
 * its finding in example-audit.json, and the viewer outlines what is inside.
 * scripts/check-example-report.mjs checks that each passage matches its
 * finding word for word. Run it after any edit here or in the JSON.
 */

const F = ({ id, children }: { id: number; children: ReactNode }) => <span data-f={`lenderdemo-${id}`}>{children}</span>;
/** The same, for a table cell. Cells sharing an id are outlined together. */
const f = (id: number) => ({ "data-f": `lenderdemo-${id}` });

const ADDRESS = "Kestrel House, 112-118 Mercer Street, Kelderbridge, KB1 9ZZ";

function Page({ n, children }: { n: number; children: ReactNode }) {
  return (
    <section className="kr-page" aria-label={`Page ${n}`}>
      <div className="kr-head"><span>Kestrel House, Kelderbridge</span><span>Example Firm LLP</span></div>
      <div className="kr-body">{children}</div>
      <div className="kr-foot"><span>Hypothetical example written by WriteUp. Not a valuation.</span><span>{n}</span></div>
    </section>
  );
}
const H = ({ n, children }: { n: string; children: ReactNode }) => <h3 className="kr-h"><span>{n}</span>{children}</h3>;
const Sub = ({ children }: { children: ReactNode }) => <h4 className="kr-sub">{children}</h4>;
const Clause = ({ n, children }: { n: string; children: ReactNode }) => <div className="kr-clause"><span>{n}</span><p>{children}</p></div>;
const Row = ({ k, children }: { k: string; children: ReactNode }) => <div className="kr-row"><dt>{k}</dt><dd>{children}</dd></div>;

const CONTENTS: [string, string, number][] = [
  ["1", "Summary", 3], ["2", "Instructions and basis", 4], ["3", "Location", 6], ["4", "The building", 7], ["5", "Planning and consents", 7],
  ["6", "Title and leases", 8], ["7", "Market evidence", 9], ["8", "Valuation reasoning", 10], ["9", "Valuation", 10], ["10", "Security for the loan", 11],
  ["11", "Signatures", 12], ["A", "Terms of engagement", 13], ["B", "Valuation workings", 14], ["C", "HMO licence", 15],
];

export function KestrelReport() {
  return (
    <div className="kr">
      {/* 1. Cover */}
      <section className="kr-page kr-cover" aria-label="Cover">
        <div className="kr-cover-top">
          <Image src="/WriteUp_1.png" alt="WriteUp" width={5982} height={1503} className="kr-logo" sizes="200px" loading="eager" />
          <span className="kr-tag">Example report</span>
        </div>
        <div className="kr-cover-title">
          <p>Valuation for secured lending</p>
          <h2>Kestrel House</h2>
          <p>112-118 Mercer Street, Kelderbridge, KB1 9ZZ</p>
        </div>
        <CoverDrawing />
        <div className="kr-cover-foot">
          <span>Prepared for Example Lender Limited</span>
          <span>Report issued 9 October 2026</span>
        </div>
      </section>

      {/* 2. Contents */}
      <Page n={2}>
        <h3 className="kr-h">Contents</h3>
        <ol className="kr-contents">
          {CONTENTS.map(([n, t, p]) => <li key={n}><span>{n}</span><span>{t}</span><span>{p}</span></li>)}
        </ol>
        <div className="kr-box">
          <strong>About this example</strong>
          <p>WriteUp wrote this report to show what an audit finds. The town, the building, the people, the firms and every figure are invented, and the mistakes in it were put there on purpose. Nobody should rely on it.</p>
        </div>
      </Page>

      {/* 3. Summary */}
      <Page n={3}>
        <H n="1">Summary</H>
        <div className="kr-figures">
          <div><span>Market Value</span><strong>£1,850,000</strong></div>
          <div><span>Passing rent</span><strong>£168,000</strong><em>per annum</em></div>
          <div><span>Market Rent</span><strong>£198,500</strong><em>per annum</em></div>
        </div>
        <dl className="kr-rows">
          <Row k="Property">{ADDRESS}</Row>
          <Row k="Valuation date:">30 September 2026</Row>
          <Row k="Type">A former telephone exchange: two ground floor units, a house in multiple occupation above, a car park and a roof mast</Row>
          <Row k="Interest">Freehold, subject to five leases</Row>
          <Row k="Net initial yield">8.50%</Row>
          <Row k="Equivalent yield">9.20%</Row>
          <Row k="Reversionary yield">10.05%</Row>
          <Row k="Average lease length">4 years, 8 months to expiry; 3 years, 6 months to break (weighted by rent)</Row>
        </dl>
        <Sub>Security for the loan</Sub>
        <p><F id={2}>In our view the Property does not offer suitable security for the proposed loan, on the terms set out in this report.</F></p>
        <div className="kr-box"><p><F id={12}><strong>Points to resolve before lending:</strong> None identified.</F></p></div>
        <p><F id={6}>[AV note: MV at last instruction (March 2025) was £2,100,000 – check movement before issue]</F></p>
      </Page>

      {/* 4 and 5. Instructions */}
      <Page n={4}>
        <H n="2">Instructions and basis</H>
        <Clause n="2.1"><b>Client.</b> This report is addressed to Example Lender Limited. Anyone who takes a transfer of the loan may also rely on it.</Clause>
        <Clause n="2.2"><b>Purpose.</b> The valuation is needed for secured lending: Example Lender Limited is considering a loan secured on the Property.</Clause>
        <Clause n="2.3"><b>Interest.</b> The interest valued is the freehold, subject to the leases set out in section 6.</Clause>
        <Clause n="2.4"><b>The valuer.</b> The valuer has acted objectively and without bias, and is competent to carry out this valuation. The valuer knows the Kelderbridge market and the wider regional market, and has the skills this valuation needs.</Clause>
        <Clause n="2.5"><b>Earlier involvement.</b> Example Firm LLP valued the Property for another lender in March 2025. We do not regard that as a conflict of interest.</Clause>
        <Clause n="2.6"><b>Basis of value.</b> Market Value, which the Red Book defines as: The estimated amount for which an asset or liability should exchange on the valuation date between a willing buyer and a willing seller in an arm&apos;s length transaction, after proper marketing and where the parties had each acted knowledgeably, prudently and without compulsion.</Clause>
        <Clause n="2.7"><b>Dates.</b> Inspected on 24 September 2026. Valued as at 30 September 2026. Report issued on 9 October 2026.</Clause>
      </Page>
      <Page n={5}>
        <Clause n="2.8"><b>Inspection.</b> We saw the common parts, both ground floor units and four of the 12 rooms upstairs. We could not get onto the roof. The weather was dry.</Clause>
        <Clause n="2.9"><b>Who may use this report.</b> Only those named in 2.1 may rely on this report, and only for the purpose in 2.2. It may not be published without our written consent. Our liability is capped, on the terms in Appendix A.</Clause>
        <Clause n="2.10"><b>Standards.</b> We have carried out this valuation in accordance with the RICS Valuation – Global Standards (the Red Book), effective from 31 January 2025.</Clause>
        <Sub>What we relied on</Sub>
        <ul className="kr-list">
          <li>Tenancy schedule – provided</li>
          <li>Leases of Units A, C, D and E – provided</li>
          <li><F id={5}>HMO licence (Kelderbridge Borough Council) – provided</F></li>
          <li>Floor areas – measured by us on site</li>
        </ul>
        <Sub>Checking</Sub>
        <p><F id={7}>The report and the valuation were checked before issue by A. Valuer MRICS, Director, Example Firm LLP.</F></p>
      </Page>

      {/* 6. Location */}
      <Page n={6}>
        <H n="3">Location</H>
        <p>Kelderbridge is a market town of about 60,000 people. The station is ten minutes&apos; walk from the centre, and most of the shops are on Mercer Street and the streets just north of it.</p>
        <p>The Property is at the western end of Mercer Street, on the corner with Kestrel Lane. Nearby shops are mostly independent, with flats and offices above.</p>
        <StreetPlan />
        <p className="kr-caption">Street plan, not to scale. The building is shown solid and the yard dashed.</p>
        <p><F id={17}>Westbury Court stands on a prominent corner opposite the main entrance to the retail park, within half a mile of the ring road.</F></p>
        <p>Footfall on this stretch of Mercer Street is steady through the week. There is on-street parking for an hour at a time, and a bus stop outside the building.</p>
      </Page>

      {/* 7. Building and planning */}
      <Page n={7}>
        <H n="4">The building</H>
        <p><F id={14}>The building is listed Grade II. It opened in 1934 as a telephone exchange.</F> The walls are brick with stone dressings, under a flat roof. The upper floors were converted in 2023 to a 12-room house in multiple occupation (HMO).</p>
        <p><F id={20}>The Property has a basement, a ground floor and two upper floor, with the principle entrance on Mercer Street.</F> <F id={21}>Unit A has a return frontage to Kestrel Lane an a rear service door to the yard.</F> <F id={10}>Unit B is trading as Teaselbrook Kitchen, a café with about 30 seats.</F></p>
        <p><F id={13}>The government&apos;s flood maps place the Property in an area at high risk of surface water flooding.</F></p>
        <table className="kr-table">
          <caption>Accommodation (net internal)</caption>
          <thead><tr><th>Unit</th><th className="r">Sq m</th><th className="r">Sq ft</th></tr></thead>
          <tbody>
            <tr><td>Unit A (Ground Floor Retail)</td><td className="r">186.50</td><td className="r">2,007</td></tr>
            <tr><td>Unit B (Ground Floor Café)</td><td className="r">98.20</td><td className="r">1,057</td></tr>
            <tr><td>Unit C (First and Second Floors, 12-room HMO)</td><td className="r">412.60</td><td className="r">4,441</td></tr>
            <tr className="t"><td {...f(19)}>Total Net Internal Area:</td><td className="r" {...f(19)}>697.30</td><td className="r" {...f(19)}>7,405</td></tr>
          </tbody>
        </table>
        <p className="kr-caption">Unit B (Ground Floor Café): vacant, under offer. The basement is plant space and is not included.</p>
        <H n="5">Planning and consents</H>
        <p>The Property is in the area of Kelderbridge Borough Council and in the town centre conservation area. <F id={22}>We have assumed that each unit has the planing consent it needs for its current use.</F></p>
      </Page>

      {/* 8. Title and leases */}
      <Page n={8}>
        <H n="6">Title and leases</H>
        <p>The freehold is held by the Borrower. We have not seen the title and have assumed there is nothing in it that affects value.</p>
        <table className="kr-table">
          <caption>Tenancy schedule</caption>
          <thead><tr><th>Unit and tenant</th><th className="r">Rent pa</th><th>Term</th><th>Break and reviews</th></tr></thead>
          <tbody>
            <tr><td>Unit A (Ground Floor Retail)<small>Brindlemoor Stores Limited</small></td><td className="r">£38,500</td><td>24/06/2023 to 23/06/2033</td><td>24/06/2028 (tenant)<small>Reviews: 5 yearly</small></td></tr>
            <tr><td>Unit B (Ground Floor Café)<small>Teaselbrook Kitchen Limited</small></td><td className="r">£24,000</td><td>01/11/2026 to 31/10/2036</td><td>None<small>Reviews: 5 yearly</small></td></tr>
            <tr><td>Unit C (First and Second Floors, 12-room HMO)<small>Quillfeather Living Limited</small></td><td className="r">£78,000</td><td>01/01/2025 to 31/12/2029</td><td>None<small>Reviews: N/A (fixed)</small></td></tr>
            <tr><td>Unit D (Rear Yard and Car Park, 22 spaces)<small>Hobberlane Parking Limited</small></td><td className="r">£18,000</td><td>01/04/2021 to <F id={11}>31/03/2026</F></td><td>None<small>Reviews: N/A</small></td></tr>
            <tr><td>Unit E (Roof Telecommunications Installation)<small>Larkmast Networks Limited</small></td><td className="r">£9,500</td><td>15/09/2019 to 14/09/2029</td><td>None<small>Reviews: N/A</small></td></tr>
            <tr className="t"><td>Total passing rent</td><td className="r">£168,000</td><td colSpan={2} /></tr>
          </tbody>
        </table>
        <p>Unit B: lease in agreed form, not yet completed. We understand the tenant shares a director with the Borrower.</p>
        <p>Weighted by rent, the leases have 4 years, 8 months left to expiry and 3 years, 6 months to the first break.</p>
        <Sub>The HMO licence</Sub>
        <p>The licence from Kelderbridge Borough Council allows up to 12 people in 12 rooms. It expired on 14 August 2026. We are told that a renewal has been applied for and is pending. No licence was in place at the valuation date.</p>
        <Sub>The HMO operator</Sub>
        <p><F id={18}>A commercial credit report on Quillfeather Living Limited, dated 14/11/2026, gives a score of 41 out of 100 (moderate risk).</F></p>
      </Page>

      {/* 9. Evidence */}
      <Page n={9}>
        <H n="7">Market evidence</H>
        <table className="kr-table">
          <caption>Sales of mixed-use buildings</caption>
          <thead><tr><th>Address</th><th>Date</th><th className="r">Price</th><th className="r">Yield</th></tr></thead>
          <tbody>
            <tr><td {...f(16)}>14 Tanners Row, Kelderbridge KB1 1TT</td><td {...f(16)}>Sold: November 2026</td><td className="r" {...f(16)}>£1,850,000</td><td className="r" {...f(16)}>7.95% NIY</td></tr>
            <tr><td>21-23 Halberd Street, Kelderbridge KB1 9QB</td><td>Sold: March 2026</td><td className="r">£1,625,000</td><td className="r">8.75% NIY</td></tr>
            <tr><td>117 Larkspur Road, Kelderbridge KB2 9DE</td><td>Sold: November 2025</td><td className="r">£1,240,000</td><td className="r">8.40% NIY</td></tr>
            <tr><td>4 Chandler&apos;s Walk, Kelderbridge KB1 9HT</td><td>Sold: July 2025</td><td className="r">£980,000</td><td className="r">9.10% NIY</td></tr>
            <tr><td>The Old Exchange, 9 Pelham Parade, Kelderbridge KB1 9RS</td><td>Sold: May 2026</td><td className="r">£2,150,000</td><td className="r">7.60% NIY</td></tr>
            <tr><td>52 Ropewalk Terrace, Kelderbridge KB3 9LP</td><td>Sold: February 2025</td><td className="r">£865,000</td><td className="r">9.25% NIY</td></tr>
            <tr><td>Unit 2, Saddler&apos;s Yard, Kelderbridge KB1 9EW</td><td>Under offer</td><td className="r">£1,100,000</td><td className="r">8.90% NIY</td></tr>
          </tbody>
        </table>
        <table className="kr-table">
          <caption>Shop lettings</caption>
          <thead><tr><th>Address</th><th>Date</th><th className="r">Rent</th><th className="r">Area</th><th className="r">Rate</th></tr></thead>
          <tbody>
            <tr><td>Ground floor shop, 14 Halberd Street, Kelderbridge KB1 9QB</td><td>Let: April 2026</td><td className="r">£26,825 pa</td><td className="r">1,850 sq ft</td><td className="r">£14.50 per sq ft</td></tr>
            <tr><td>Ground floor shop, 88 Pelham Parade, Kelderbridge KB1 9RT</td><td>Let: August 2025</td><td className="r">£33,600 pa</td><td className="r">2,100 sq ft</td><td className="r">£16.00 per sq ft</td></tr>
            <tr><td>Ground floor shop, 3 Chandler&apos;s Walk, Kelderbridge KB1 9HT</td><td>Let: February 2026</td><td className="r">£29,325 pa</td><td className="r">1,700 sq ft</td><td className="r">£17.25 per sq ft</td></tr>
          </tbody>
        </table>
        <table className="kr-table">
          <caption>Room lettings</caption>
          <thead><tr><th>Address</th><th>Date</th><th className="r">Rent</th></tr></thead>
          <tbody>
            <tr><td>Room 4, 31 Larkspur Road, Kelderbridge KB2 9DF</td><td>Let: June 2026</td><td className="r">£640 pcm</td></tr>
            <tr><td>Room 2, 7 Weavers Yard, Kelderbridge KB1 9JD</td><td>Let: March 2026</td><td className="r">£600 pcm</td></tr>
          </tbody>
        </table>
      </Page>

      {/* 10. Reasoning, and Market Rent */}
      <Page n={10}>
        <H n="8">Valuation reasoning</H>
        <p>The sales in section 7 show yields from 7.60% to 9.25%. The better ones are closer to the centre with longer leases. We place the Property near the middle of that range: the corner position and listed frontage help it, and the spread of lease lengths counts against it.</p>
        <p>Brindlemoor Stores Limited pays £38,500 a year for Unit A and can break its lease in June 2028. <F id={8}>Quillfeather Living Limited holds the upper floors on a five-year lease from January 2025 at a fixed rent of £75,000 a year.</F></p>
        <p><F id={3}>At the value reported, the contracted income of £168,000 per annum shows a net initial yield of 8.50%.</F></p>
        <H n="9">Valuation</H>
        <Sub>Market Rent</Sub>
        <p><F id={15}>For Unit A we have adopted a Market Rent of £40,000 per annum, or £19.93 per sq ft overall.</F> The shop lettings in section 7 run from £14.50 to £17.25 per sq ft.</p>
        <p><F id={4}>We have taken the Market Rent of Unit C at £625 per room per calendar month across 14 lettable rooms, let on 12-month tenancies.</F></p>
        <table className="kr-table">
          <thead><tr><th>Unit</th><th className="r">Market Rent</th></tr></thead>
          <tbody>
            <tr><td>Unit A (Ground Floor Retail)</td><td className="r">£40,000 p.a.</td></tr>
            <tr><td>Unit B (Ground Floor Café)</td><td className="r">£26,000 p.a.</td></tr>
            <tr><td>Unit C (First and Second Floors, 12-room HMO)</td><td className="r">£105,000 p.a.</td></tr>
            <tr><td>Unit D (Rear Yard and Car Park, 22 spaces)</td><td className="r">£18,000 p.a.</td></tr>
            <tr><td>Unit E (Roof Telecommunications Installation)</td><td className="r">£9,500 p.a.</td></tr>
            <tr className="t"><td>Total Market Rent</td><td className="r">£198,500 p.a.</td></tr>
          </tbody>
        </table>
      </Page>

      {/* 11. Market Value and security */}
      <Page n={11}>
        <Sub>Method and assumptions</Sub>
        <p>We have used the investment method: the contracted rents are capitalised up to each lease event, and the Market Rent after it. The workings are in Appendix B.</p>
        <ul className="kr-list">
          <li>Where a lease has a break option, we have assumed the tenant uses it at the first opportunity.</li>
          <li>After the break on Unit A we allow six months empty, then three months rent free.</li>
          <li>After Unit C&apos;s lease ends we allow the same.</li>
          <li>Purchaser&apos;s costs are taken at 6.8%.</li>
        </ul>
        <Sub>Market Value</Sub>
        <div className="kr-value">
          <p>Our opinion of the Market Value of the freehold of {ADDRESS}, at the valuation date and subject to the leases in section 6, is:</p>
          <p><F id={1}><strong>£1,750,000</strong> <span className="kr-words">(One Million, Seven Hundred and Fifty Thousand Pounds)</span></F></p>
        </div>
        <H n="10">Security for the loan</H>
        <p>The income comes from five sources, and no tenant pays more than half of it. The building has a range of uses, and we would expect interest from local and regional investors if it came to be sold. We would allow six to nine months for a sale.</p>
        <p>Taking all of this together, the Property offers suitable security for the proposed loan.</p>
      </Page>

      {/* 12. Signatures */}
      <Page n={12}>
        <H n="11">Signatures</H>
        <div className="kr-sign">
          <div><span>Signed</span><em>A. Valuer</em><p>A. Valuer MRICS, RICS Registered Valuer<br />Director, for Example Firm LLP<br />9 October 2026</p></div>
          <div><span>Checked by</span><em>&nbsp;</em><p>[Name of checking valuer]<br />RICS Registered Valuer<br />[Position]</p></div>
        </div>
      </Page>

      {/* 13. Appendix A */}
      <Page n={13}>
        <H n="A">Terms of engagement</H>
        <p>These are the terms Example Lender Limited accepted before we started work.</p>
        <Clause n="A1">We will inspect the Property, measure it, and give our opinion of its Market Value and Market Rent.</Clause>
        <Clause n="A2">We will not survey the structure, test services or look for contamination.</Clause>
        <Clause n="A3">We will rely on the leases and the tenancy schedule you send us, and tell you if we find they disagree.</Clause>
        <Clause n="A4">Our total liability under this instruction is limited to the sum agreed with you in writing.</Clause>
        <Clause n="A5">Our complaints procedure is available on request.</Clause>
      </Page>

      {/* 14. Appendix B */}
      <Page n={14}>
        <H n="B">Valuation workings</H>
        <table className="kr-table">
          <thead><tr><th>Unit and tenant</th><th className="r">Income now</th><th>Then</th><th className="r">Yield</th><th className="r">Value</th></tr></thead>
          <tbody>
            <tr><td {...f(9)}>Unit A (Ground Floor Retail), Brindlemoor Stores Ltd</td><td className="r" {...f(9)}>35,800</td><td>Nil from 24/06/2028, 40,000 from 24/03/2029</td><td className="r">8.25%</td><td className="r">452,000</td></tr>
            <tr><td>Unit B (Ground Floor Café), Teaselbrook Kitchen Ltd</td><td className="r">24,000</td><td>26,000 from 01/11/2031</td><td className="r">8.50%</td><td className="r">282,000</td></tr>
            <tr><td>Unit C (First and Second Floors, 12-room HMO), Quillfeather Living Ltd</td><td className="r">78,000</td><td>Nil from 31/12/2029, 105,000 from 30/09/2030</td><td className="r">8.50%</td><td className="r">918,000</td></tr>
            <tr><td>Unit D (Rear Yard and Car Park, 22 spaces), Hobberlane Parking Ltd</td><td className="r">18,000</td><td>18,000 from 31/03/2031</td><td className="r">9.00%</td><td className="r">212,000</td></tr>
            <tr><td>Unit E (Roof Telecommunications Installation), Larkmast Networks Ltd</td><td className="r">9,500</td><td>9,500 from 15/09/2029</td><td className="r">9.00%</td><td className="r">111,800</td></tr>
            <tr className="t"><td colSpan={4}>Total of unit values</td><td className="r">1,975,800</td></tr>
            <tr><td colSpan={4}>Less purchaser&apos;s costs (6.8% of value)</td><td className="r">-125,800</td></tr>
            <tr className="t"><td colSpan={4}>Market Value</td><td className="r">1,850,000</td></tr>
          </tbody>
        </table>
        <dl className="kr-rows">
          <Row k="Passing rent">168,000</Row>
          <Row k="Market Rent">198,500</Row>
          <Row k="Floor area">7,505 sq ft</Row>
          <Row k="Net initial yield">8.50%</Row>
          <Row k="Equivalent yield">9.20%</Row>
          <Row k="Reversionary yield">10.05%</Row>
        </dl>
      </Page>

      {/* 15. Appendix C */}
      <Page n={15}>
        <H n="C">HMO licence</H>
        <dl className="kr-rows">
          <Row k="Issued by">Kelderbridge Borough Council</Row>
          <Row k="Premises">First and second floors, {ADDRESS}</Row>
          <Row k="Licence holder">Quillfeather Living Limited</Row>
          <Row k="Most people allowed">12, in 12 rooms</Row>
          <Row k="Expired">14 August 2026</Row>
        </dl>
      </Page>
    </div>
  );
}
