# Alternatives Considered

## 1. Full Regeneration (Rejected)

Generate each slide from a blank canvas with a library such as PptxGenJS. This makes the layout code explicit and can simplify generating variable-length tables. The team would also own the work of recreating the agency’s layouts and native features at every revision.

PptxGenJS lists importing existing presentations, SmartArt, and animations among its unimplemented features. Reproducing v7’s KPI fades, SmartArt, and editable combo charts would require separate implementation and qualification. This is a poor fit for the ten-week fidelity requirement. The TypeScript spike uses PptxGenJS to generate its synthetic fixture. [PptxGenJS unimplemented features](https://github.com/gitbrent/PptxGenJS/wiki/Unimplemented-Features)

## 2. LLM-Directed XML Editing (Rejected)

Give the model a slide’s OOXML and data, then package the XML it returns. The brief’s early experiment used this path on three company slides. Two opened and looked right in PowerPoint.

The production risk is that a plausible model response can change a relationship ID, namespace, or data binding outside the requested slot. XML that parses can still contain a dangling relationship or unauthorized data. The assembly worker would have to prove that each proposed change falls within the PackPlan and preserves the expected package graph. Keep the model on bounded commentary and let deterministic code write the XML. [Microsoft PresentationML package structure](https://learn.microsoft.com/en-us/office/open-xml/presentation/structure-of-a-presentationml-document)

## 3. Allow-List OOXML Assembly (Chosen)

Start with a qualified per-fund skeleton. The PackPlan selects authorized slides, values, and assets. Patch approved OOXML parts and write a fresh PPTX from the selected parts and their approved dependencies. Recompute navigation and page numbers from the final slide order.

Reusing native parts gives us a path to retain v7 features where qualified. The explicit package inventory makes unexpected parts detectable, and both gates inspect retained content for disclosure. The synthetic spike excluded the seeded Pellory slide and orphaned parts. v7 animation, SmartArt, editable charts, and rendering still require customer-side qualification. [Open Packaging Conventions](https://ecma-international.org/publications-and-standards/standards/ecma-376/)

**PDF export.** IR exports the final PDF from the accepted revision using licensed desktop PowerPoint. It is a manual step and the candidate most likely to match the agency’s setup. LibreOffice can automate draft previews, but missing Hartwell Sans may change line breaks or layout. Compare the same v7 slides in both environments before qualifying a server route.
