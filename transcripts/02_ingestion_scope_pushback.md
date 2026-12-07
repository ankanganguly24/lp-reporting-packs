# Ingestion scope pushback

This excerpt records the clarification and the resulting intake design.

## User

this is a great breakdown but i have to keep scope tight... i am not going to build a natural language parser for sideletter PDFs perry already has a team extracting the structured rights from the side letters our ingestion layer just consumes that structured data validates it and links it to the raw clause text for audit also we need to keep the template ingestion lean register the hash and run a leak scan to strip those hidden prep notes but dont overcomplicate it does that change how we structure the intake store???

## Assistant

Yes. **The intake store gets simpler.** I’d use one versioned intake record per import or upload in MongoDB, with file references in existing object storage. The common fields are source, version, received time, validation status, and errors. The record then carries a few fields specific to the input.

| Input | What the intake record keeps |
|---|---|
| **Perry’s structured rights** | The imported rulebook version, Perry’s counsel-verification reference, and a link from each rule to its raw clause. Ingestion checks required fields, LP and fund IDs, and clause references. Plan handles conflicting entitlements. |
| **PowerPoint template** | The original upload’s hash, the cleaned copy’s hash and file reference, and the scan result. Strip internal prep notes from the copy, then scan that copy so the pass applies to the exact bytes Assembly will use. |
| **Excel, KPI, and Notion inputs** | The source version, normalized data reference, and approval or cutoff status needed by Snapshot. |

**Snapshot pins the validated rulebook version and the cleaned template hash.** That gives you an audit trail back to the original clause and upload with a small intake contract. The side-letter extraction stays with Perry’s existing team.
