# System Design

A deterministic pipeline that ingests validated fund data, compiles LP entitlements into a PackPlan, performs OOXML surgery to generate 214 customized PowerPoint and PDF decks, and routes all leaks or conflicts to a fail-closed HOLD state.

![LP Reporting Pack Pipeline](./design-pipeline.png)

*The pipeline runs left to right. Two gates, both green: Gate 1 blocks before IR review; Gate 2 scans the exact files IR edited. Failures never resolve in the system: they route to HOLD, which has a named owner (Legal, Finance, IR, or System) and a deadline.*

## The System

### Deep Dive 1 · Assembly (OOXML Compiler)

Assembly must preserve the agency’s design while accounting for every part of the recipient’s PowerPoint. A slide can look right and still carry restricted data in notes, an embedded workbook, or a leftover package part. The TypeScript assembler reuses approved OOXML parts to preserve native features such as animation and SmartArt where qualified. Their fidelity in v7 remains an acceptance test.

**Worked cases from Appendix B**

- **Qamar (LP-0102, Fund III)** receives PPTX and is excused from Pellory Payments.
- **LP-0031 (Fund II)** receives EUR reporting and an ESG annex. Its full legal name has to fit in the footer, and its plan includes Dunmarrow’s restated USD 9.8m fair value as a source for the approved EUR display.

1. **Resolve the exact input revision.** A TypeScript worker opens the qualified v7 skeleton and its versioned slot map. It receives the PackPlan and the values and assets authorized by that plan. Qamar’s plan omits Pellory’s $750,000 convertible-note row, company page, and KPIs. LP-0031’s plan includes the ESG annex, full legal-name footer, and approved EUR values. The plan binds Dunmarrow’s valuation and revenue separately, with their own currency and reporting period.
2. **Lay out the complete deck before writing it.** Expand the plan into slide instances. Paginate the authorized SOI rows at 14 per slide using the qualified layout and bind the approved total for the schedule’s scope. Retain the official fund overview. Once slide order is fixed, assign slide IDs and relationship IDs, then rebuild the contents, page numbers, menu links, and “Back to portfolio” links. Place any plan-selected disclaimer paragraph, such as the additional paragraph for the two Swiss LPs, before checking the slide for overflow.
3. **Patch the approved XML.** Locate each target by its qualified slot and use `@xmldom/xmldom` for namespace-aware edits. For negative SOI values, including totals, write literal parentheses and apply the template’s approved red to the numeric text run. Keep the signed source value for reconciliation and preserve the total row’s typography and borders. Populate each qualified editable chart’s series references, cache, and clean embedded workbook from the same authorized data so “Edit Data” opens the matching values.
4. **Write a fresh PPTX ZIP.** Serialize the ordered slide list into `ppt/presentation.xml` and write the corresponding slide relationships. Package the approved dependencies and content-type declarations with JSZip. Qamar’s output contains no Pellory slide part or relationship to it. Audit the full package inventory, including notes and nested workbooks, for unauthorized content.
5. **Hand off to Gate 1.** Render the PPTX to PDF and pass both files, their hashes, and the expected inventory to Gate 1. A missing slot, dangling relationship, unexpected part, or clipped required footer puts the affected pack on HOLD. The system owner handles template defects, Finance handles reconciliation discrepancies, and Legal handles entitlement conflicts.

**Failure cases**

- **Orphaned parts.** A removed slide can leave its XML, images, or workbook behind in the ZIP. Build from approved parts and verify the actual inventory includes only expected entries.
- **Pagination changes.** Removing a holding can reduce an SOI from 15 rows to 14. A stale link can point to a page that no longer exists, and a dangling relationship can trigger a PowerPoint repair warning. Test 14, 15, and 31 eligible holdings, including where the portfolio return link lands.
- **Stale shared parts.** A structurally valid package can still contain stale content in a layout or workbook. Share qualified static assets and give each generated chart its own data parts. Check those parts against the authorized series.

**Spike evidence.** All eight simulation checks passed, including slide order, physical exclusion of the Pellory slide, and preservation of an unknown namespaced XML element. Injected hidden notes, restricted workbook content, and a dangling relationship each failed the audit. The separate checker passed ZIP checksums and confirmed that all 20 XML and relationship entries were well-formed. The fixture uses prebuilt SOI pages. Actual pagination, editable-chart fidelity, and PowerPoint rendering remain v7 acceptance tests. [Assembly simulation](./simulations/qamar-pptx/sim.ts) · [ZIP/XML checker](./simulations/qamar-pptx/verify-package.ts)

To reproduce the spike, use Node 22.18 or newer and run `npm ci && npm run simulate && npm run verify` from `simulations/qamar-pptx`.

### Deep Dive 2: The Gate & AI Guardrails (HITL)

**Why it’s hard.** The system must manage AI-generated commentary, IR edits, and changing facts. The planning estimate is that IR touches roughly 140 of 214 decks. Gate 1 checks the draft before IR sees it. Gate 2 checks the exact artifacts after review. The Override Store preserves supported edits across revisions, and a release ticket controls the manual handoff to the portal.

**Worked case from Appendix B — LP-0031 and the Dunmarrow restatement.** On Monday, IR edits LP-0031’s Fund II cover note and adds a Dunmarrow sentence citing the previously approved EUR display amount. The edited draft clears Gate 2 and IR gets a PDF-only release ticket. On Wednesday, Finance signs off the complete administrator file, restating Dunmarrow’s fair value to USD 9.8m. IR then attempts to upload Monday’s PDF.

1. **Gate 1 checks the pre-IR draft.** The commentary worker receives only the facts and fields authorized by the PackPlan. Each commentary claim must be supported by its source bindings and permitted for this LP. Gate 1 also checks the assembled draft for disclosure, numeric accuracy, and fidelity. Record the exact PPTX hash and base revision before IR downloads it.
2. **Capture IR edits in the Override Store.** Compare the returned file with the exact downloaded base. Store supported edits against stable target IDs with their dependencies. The cover-note edit can carry forward if its facts and review context remain valid. The Dunmarrow sentence depends on the approved EUR display value, including its USD valuation and FX inputs. If an edit cannot be mapped safely, send it to HOLD for review.
3. **Invalidate the old ticket when the restatement becomes active.** Stage the signed-off Snapshot v+1, then make it active and advance the affected releases’ authorization version in the same transaction. A ticket is valid only for the current authorization version, so Monday’s ticket becomes unusable at activation. Wednesday’s PackPlan can still be pending or fail to compile. Once it compiles, regenerate affected slides, carry forward the compatible cover-note edit, and route the stale Dunmarrow sentence to IR with the new Finance-approved EUR display value.
4. **Run Gate 2 on the final files and check again at manual handoff.** Rerender the accepted Wednesday revision. Check subject and field authorization across sections, compare financial values in text boxes and SOI cells against the new PackPlan, and reconcile each editable chart’s approved series, cache, and embedded workbook. Check the matching PDF too. Issue a PDF-only ticket bound to the revision, file hash, and verified portal recipient. The pre-upload workflow checks those details and the current authorization version immediately before IR uploads. Wednesday’s check refuses Monday’s PDF even if the successor is still pending. This refusal is enforced in Perry’s workflow. An upload made directly in the portal outside that workflow requires a portal-side control to block it technically.

**Authority.** IR owns wording and presentation. Finance owns authoritative figures. Legal owns entitlement ambiguity. An unresolved issue goes to **HOLD** with a named owner and deadline.

**How it fails**

- **Post-IR cross-section leak.** In a negative test, Gate 1 passes a clean deck. IR later adds a sentence about a Japanese investment entering covenant negotiations and a table identifying Kiso. Gate 2 considers both sections together and blocks release if the combined disclosure is unauthorized.
- **The Unbound Narrative Claim (Text Box Trick).** IR edits a chart and the three-way check passes. IR also types a wrong **EUR** amount directly into a narrative paragraph, such as €10m in place of the approved EUR conversion of USD 9.8m. Gate 2 reconstructs the paragraph from its DrawingML `<a:t>` runs. It checks bound financial fields strictly against the PackPlan and routes a new material claim without an approved fact binding to sentence-level review before release. A currency regex only flags candidates for review. Ordinary prose does not trigger a financial hold.
- **Stale manual upload.** Monday’s file and ticket fail the current authorization-version check as soon as Snapshot v+1 activates, even if compilation hangs or fails.
- **Wrong delivery format.** The pre-upload check refuses an internal PPTX attached to LP-0031’s PDF-only ticket.
- **Arithmetic residual.** Gate 2 blocks direct disclosure. Where an authorized LP-specific annex and the official fund overview can be compared, it measures and logs the residual at delivered precision. It passes only within counsel’s policy and routes excess precision to the release owner.

## The Ten Weeks

Two engineers have about 15 engineer-weeks available across ten weeks after accounting for Perry’s support rota. The schedule allocates 13.5 engineer-weeks before live delivery, including Week 1 qualification and the full Week 8 rehearsal, and 1.5 engineer-weeks for live Q4 support.

| Weeks | Focus | Engineer-weeks |
|---|---|---:|
| 1 | **Spikes and template qualification.** Prove OOXML assembly on a synthetic template. Agree who checks v7 on the customer side, which export route to use, and how to handle the house font. | 2.0 |
| 2–3 | **Snapshot and policy.** Build immutable snapshots, approved FX calculation, the PackPlan compiler, and the Dependency Map. | 2.5 |
| 4–5 | **Core assembly.** Build the JSZip package writer, allow-list assembler, and DOM patchers for text and tables. | 3.0 |
| 6 | **Charts and navigation.** Check chart data against the approved series, cache, and embedded workbook. Rebuild pagination and navigation after filtering. | 2.0 |
| 2–3 and 7 | **Gates and release.** Use 0.5 engineer-weeks in Weeks 2–3 to define gate contracts and ticket invariants. Use 2.0 in Week 7 to integrate Gate 1, Gate 2, the Override Store, and the manual Release Ticket workflow. | 2.5 |
| 8 | **Q4 rehearsal.** Run all 214 LP–fund commitments. Exercise a complete restatement and manual reissue, and measure IR’s exception workload. | 1.5 |
| 9–10 | **Live Q4 support.** Both engineers support the full release workflow in either week, from sign-off through portal delivery, as the actual sign-off date dictates. Week 10 also covers reissues and audit reconciliation. | 1.5 |
| **Total** | **Qualification, build, rehearsal, and live support** | **15.0** |

**What won’t be ready for Q4**

- **Self-serve template upload.** Q4 is scoped to the qualified v7 manifest. Self-serve onboarding for the Q1 customers remains deferred.
- **Fully automated PowerPoint visual validation.** Gate 2 checks structural integrity and artifact content. IR opens a sample in desktop PowerPoint to verify agency fidelity, including animation and SmartArt where supported.
- **Automated portal uploads.** IR manually uploads with a valid Release Ticket and verifies delivery.

## Claims Table

The table distinguishes customer-confirmed rules, results verified on the local synthetic fixture, and assumptions that still need v7 or live-workflow evidence.

| Claim | Status | Evidence or acceptance test |
|---|---|---|
| **Customer rules** | | |
| The fund overview uses official fund figures. The look-through annex applies LP-specific excusals. | **Verified** | Perry’s Dec 7 email reply. |
| A restatement advances the Snapshot only on receipt of the complete, signed-off administrator file. | **Verified** | Perry’s Dec 7 email reply. |
| IR edits roughly 140 of 214 decks per cycle. | **Verified** | Perry’s Dec 7 email reply. |
| The portal is the system of record for delivery, and IR uploads manually. | **Verified** | Perry’s Dec 7 email reply. |
| **Synthetic spike results** | | |
| Allow-list assembly excludes seeded orphaned parts from the generated ZIP. | **Verified on synthetic fixture** | [Inventory assertions](./simulations/qamar-pptx/sim.ts#L220-L223) confirm that the seeded notes and restricted workbook are absent. |
| The package audit rejects a dangling relationship. | **Verified on synthetic fixture** | [Dangling-target test](./simulations/qamar-pptx/sim.ts#L236-L239) removes a slide part and asserts rejection. The [ZIP/XML checker](./simulations/qamar-pptx/verify-package.ts) separately verifies checksums and XML well-formedness. |
| **Assumptions to prove in Week 1 or Week 8** | | |
| A valid assembled v7 deck opens, saves, and reopens in desktop PowerPoint without repair prompts. | **Assumed** | IR manually verifies the desktop PowerPoint round trip during the Week 8 rehearsal. |
| Real v7 slides preserve `<p:timing>` animations and SmartArt after the planned OOXML edits. | **Assumed** | Exercise representative layouts in desktop PowerPoint during Week 1 template qualification. |
| In a qualified editable chart, “Edit Data” shows the approved series and the slide renders the same values. | **Assumed** | Check the chart cache and embedded `.xlsx` against the same approved series in the Week 1 spike and again in Week 8. |
| Hartwell Sans can be licensed for server embedding. | **Assumed** | Perry and the customer confirm the license and permitted embedding before Week 2. |
| All 214 commitments reach a draft disposition within four hours of usable sign-off, including assembly, render, Gate 1, and HOLD outcomes. | **Assumed** | Measure the full batch in the Week 8 rehearsal. |
