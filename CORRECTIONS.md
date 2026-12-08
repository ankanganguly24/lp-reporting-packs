# AI Corrections

## 1. Ingestion Scope Creep

**What it proposed:** The AI suggested letting newly uploaded PDFs or workbooks enter intake and tracking when their new or changed rules became eligible after verification.

**What was wrong:** That leaves responsibility for raw side-letter intake and new rule extraction ambiguous. Building an NLP parser and verification workflow would expand the ten-week scope and could introduce errors into entitlement decisions.

**How I knew:** The brief says Perry already provides structured LP rights and restrictions extracted by Perry and verified by fund counsel.

**What changed:** I restricted the versioned intake store to validating the structured rights Perry supplies. It checks canonical IDs and keeps each rule's link to the underlying clause for audit. Snapshot pins the validated rulebook version and the cleaned template hash.

![Screenshot of the ingestion scope pushback and the AI’s response](./transcripts/02_ingestion_scope_pushback.png)

## 2. The Manual Formatting Trap (OOXML)

**What it proposed:** When generating the Schedule of Investments (SOI) table, the AI initially focused on filtering rows, paginating at 14 rows, and calculating the totals. It suggested simply writing the numeric values into the XML.

**What was wrong:** It missed the visual formatting required by Appendix A: "Negative numbers are red, in brackets. We do that by hand." If the script just writes raw numbers, they render as standard black text. The AI also didn't account for the totals row itself potentially being negative.

**How I knew:** I reviewed the Appendix A notes on the SOI and realized the AI's output would look unprofessional and fail the "agency-made" fidelity test.

**What changed:** The assembler must dynamically patch the `<a:t>` text to include literal parentheses, and apply `<a:rPr>` (run properties) with the template's red color hex to negative values. The underlying signed value stays intact for reconciliation.

![Screenshot of the OOXML formatting pushback and the AI’s response](./transcripts/03_manual_formatting_trap.png)

## 3. The Second Runtime Violation

**What it proposed:** While building a local simulation to verify OOXML assembly, the AI generated `verify-package.py` to validate the ZIP and XML separately from the assembler.

**What was wrong:** Perry uses a TypeScript monorepo. Keeping the Python checker in the test workflow would add a second runtime, a separate dependency set, and CI setup for a check the existing Node.js stack could handle.

**How I knew:** I spotted the Python file and checked §5 of the brief. The Head of Engineering said, “I’d want a very good reason before we add a second language runtime for a single feature.”

**What changed:** I asked the AI to replace the script with `verify-package.ts` using the simulation’s existing `jszip` and `@xmldom/xmldom` dependencies. The checker runs separately from assembly and shares its parsing libraries. I verified it with Node’s test runner, including malformed XML and bad ZIP checksums.

![Screenshot of the TypeScript-only pushback and the AI’s response](./transcripts/04_second_runtime_pushback.png)

## 4. The Text Box False Positive

**What it proposed:** To catch IR typing a wrong financial number into a text box, the AI suggested that Gate 2 compare all financial values and claims across the final files. It left the rule for distinguishing a financial claim from other text unspecified.

**What was wrong:** Scanning every number would flag ordinary text such as “3 board meetings” or “Q3 2026.” A run-by-run scan could also miss a real amount. DrawingML can split `€10m` across several `<a:t>` elements. Frequent false positives would make the gate difficult for IR to use.

**How I knew:** DrawingML text runs carry pieces of text. A run carries no binding to an approved fact such as a company valuation, and a number’s meaning depends on the surrounding paragraph and its place in the deck.

**What changed:** The design binds financial fields to the PackPlan and reconstructs paragraphs from DrawingML runs. Gate 2 blocks when a bound field differs from its approved display value. It routes a new material claim in edited prose for review and binding before release. Ordinary counts and periods do not trigger a financial hold. Applicable factual and disclosure checks still run.

![Screenshot of the Gate 2 text box pushback and the AI’s response](./transcripts/05_text_box_false_positive.png)
