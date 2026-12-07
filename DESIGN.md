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

*The second deep dive, ten-week plan, and claims table are pending.*
