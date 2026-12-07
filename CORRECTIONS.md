# AI Corrections

## 1. Ingestion Scope Creep

**What it proposed:** The AI suggested letting newly uploaded PDFs or workbooks enter intake and tracking when their new or changed rules became eligible after verification.

**What was wrong:** That leaves responsibility for raw side-letter intake and new rule extraction ambiguous. Building an NLP parser and verification workflow would expand the ten-week scope and could introduce errors into entitlement decisions.

**How I knew:** The brief says Perry already provides structured LP rights and restrictions extracted by Perry and verified by fund counsel.

**What changed:** I restricted the versioned intake store to validating the structured rights Perry supplies. It checks canonical IDs and keeps each rule's link to the underlying clause for audit. Snapshot pins the validated rulebook version and the cleaned template hash.

![Screenshot of the ingestion scope pushback and the AI’s response](./transcripts/02_ingestion_scope_pushback.png)
