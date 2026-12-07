# Assembly Alternatives

Halden Ridge needs 214 investor-specific packs from one agency-designed template. Each pack must honor fund and LP entitlements, look right in desktop PowerPoint, and remain editable for IR review. The final PDF and any permitted PPTX are checked before manual publication. I compared three assembly approaches against fidelity, disclosure risk, maintenance effort, and what the team can qualify in ten weeks.

## 1. Rebuild slides from a presentation library

Create a new presentation from code. Translate the template into our own layouts, generate text and charts from the PackPlan, and recreate the cover, schedule of investments, portfolio pages, and annexes with library primitives. The approach gives the assembler a small, explicit set of inputs. It also makes variable-length tables and layout tests straightforward because the team controls the entire layout.

The cost is taking ownership of the agency's design language. Slide masters, chart formatting, navigation, and PowerPoint behavior have to be reproduced and tested separately. Initial coverage would look reasonable for simple pages, while visual regressions would accumulate across detailed pages and subsequent template changes. This is a good option for a future product template designed around a constrained set of components. For the current brief, it puts too much of the schedule into recreating the template.

## 2. Duplicate, prune, and patch the master

Start with a copy of the master for each LP and fund. Delete excluded slides, substitute values in the remaining slides, and update charts and navigation. This has a fast path to a visually faithful demonstration because the file already contains the original layouts and assets.

The difficult part is proving what left the package after pruning. Removing a visible slide can leave an embedded chart workbook, orphaned media, notes, comments, or a relationship reachable from a retained part. Inspecting a rendered PDF would miss those bytes in the downloadable PPTX. The implementation would need graph-aware cleanup, relationship repair, and a separate whole-package scan anyway. It would also need tests for stale chart caches and reused assets. I would use this method to inspect or prepare a template during onboarding, where a human can review the source. I would avoid starting each recipient's release from the full master.

## 3. Assemble from approved OOXML parts

Qualify one template version. Register approved layouts and slide slots, plus the package parts those slots require. Compile the PackPlan first, then use it to select slides and bind values. Assemble a fresh package from the approved parts, recompute internal navigation and page numbering, and reject unexpected relationships or content. Generate chart data from authorized series. Where a chart must remain editable, qualify both its workbook and its visible cache.

This preserves substantial template fidelity while making the parts each recipient receives explicit. The tradeoff is that OOXML editing is specialized. Relationship handling, chart workbooks, slide layouts, and on-disk validation all need tests. The first-week spike should cover a representative portfolio slide, the longest schedule of investments, and at least one chart that needs to remain editable. Open the result in PowerPoint on Windows and Mac, render a PDF, and seed a hidden-content fixture to check the gate.

## Decision

Choose approved-part OOXML assembly on Perry's existing TypeScript stack. Limit the release to the qualified template and chart families. Where IR approves a static chart, use that presentation for the first release to avoid shipping an unnecessary workbook. Keep pre-review and post-edit gates independent of assembly. If a required template feature fails the spike, agree on a supported layout or retain the existing manual workflow for the affected packs.
