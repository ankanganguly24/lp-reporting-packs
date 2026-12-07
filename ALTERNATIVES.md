# Alternatives Considered

## 1. Rebuild the Deck from Scratch (Rejected)

Generate each slide from a blank canvas with a library such as PptxGenJS or python-pptx. Owning the layout simplifies variable-length tables and layout tests. It also makes the team responsible for recreating the agency’s design whenever the template changes.

The customer’s acceptance test is whether the pack looks like the agency made it. Rebuilding the v7 KPI fades, section transitions, and SmartArt adds substantial work. PptxGenJS lists animations, SmartArt, and importing existing presentations or templates among its unimplemented features. Using python-pptx in production would add a second runtime. The TypeScript spike uses PptxGenJS to create a synthetic fixture. [PptxGenJS unimplemented features](https://github.com/gitbrent/PptxGenJS/wiki/Unimplemented-Features)

## 2. Copy-and-Patch the Entire Deck (Rejected)

Start each of the 214 packs from the roughly 150 MB master. Delete excluded slides, then patch the remaining text, charts, and navigation. This gives a prototype the original layouts and assets from the start.

Deleting a slide from the visible order can leave data elsewhere in the package. An Apache POI reproduction showed a removed slide’s embedded chart workbook surviving in the saved PPTX. The equivalent residue in Qamar’s pack could disclose Pellory data even when the rendered slides look compliant. Production use would require proving that pruning removed each forbidden dependency and separately inspecting retained content. [Apache POI reproduction](https://github.com/apache/poi/pull/1543) · [MITRE CWE-212](https://cwe.mitre.org/data/definitions/212.html)

## 3. Per-Fund Skeleton + Allow-List OOXML Surgery (Chosen)

Start with a qualified per-fund skeleton. Use the PackPlan to select authorized slides, values, and assets. Patch the approved OOXML parts and write a fresh PPTX from those parts and their approved dependencies. Rebuild slide order, navigation, page numbers, and relationships after filtering. Generate editable chart caches and workbooks from the same authorized series. [ECMA-376 Open Packaging Conventions](https://ecma-international.org/publications-and-standards/standards/ecma-376/)

Reusing native parts gives us a path to preserve the agency’s design. The allow-list defines the expected package inventory. Both gates check the actual files for unexpected parts and unauthorized content inside retained parts. The TypeScript spike excluded the Pellory slide and rejected a hidden note, restricted workbook content, and a dangling relationship. The v7 acceptance spike still needs to qualify native animation, transitions, SmartArt, editable charts, and PDF rendering.
