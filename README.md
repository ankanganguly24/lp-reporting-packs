# LP Reporting Packs — Engineering Take-Home

Plan for generating 214 quarterly LP reporting packs from Halden Ridge's
PowerPoint template, with per-LP entitlement enforcement and a release gate.

Nothing here is deployed. This is a design submission plus the AI-session
evidence the brief asked for.

## What's in here

| Brief item | File |
|---|---|
| 1. System design | `DESIGN.md` |
| 2. Three alternatives | `ALTERNATIVES.md` |
| 3. Four AI corrections | `CORRECTIONS.md` + `corrections/` |
| 4. Transcripts (optional, unedited) | `transcripts/` |
| Requirements source material | `LP_Reporting_Packs_Planning_Feasibility_Requirements.md` |

## Read it in 5 minutes

1. `DESIGN.md` — "The system in one paragraph" and the diagram (2 min)
2. `DESIGN.md` — Deep dive 1 (assembly) and Deep dive 2 (the gate) (2 min)
3. `CORRECTIONS.md` — the four exchanges (1 min)
4. `DESIGN.md` — claims table: what's verified vs. assumed

## Claims → evidence

Every technical claim in `DESIGN.md` is marked verified or assumed. The
assumed ones are backed by a Week 1 spike plan; the evidence for what I did
test is in `corrections/`.

| Claim | Status | Evidence |
|---|---|---|
| OOXML edits preserve animations, SmartArt, hyperlinks | assumed | Spike S1, week 1 |
| Chart Edit Data needs both cache and embedded workbook | assumed | Spike S1 |
| LibreOffice is smoke, not proof of PowerPoint compatibility | assumed | Spike S2 |
| Excused-LP aggregates can be recomputed from admin cash flows | assumed | Spike S6 |
| Slide set varies per LP entitlement (30–75 slides) | verified | Brief §3, Appendix A |
| Restatements occur post-sign-off in 3 of 4 quarters | verified | Brief §4 |
| 214 = 187 LPs × fund memberships | verified | Brief §3 (97+62+55) |
| A pack can vary by excuse, FOIA, joinder, annex, currency | verified | Brief §3, Appendix B3 |

## Constraints respected

- **TypeScript only.** No second runtime. The optional experiments, if any,
  are throwaway.
- **Linux containers only.** No Windows, no unattended Office.
- **No code is submitted as the deliverable.** Per §1, this is a planning
  exercise. Any scripts in `experiments/` are to test an idea and are not
  part of the design.

## Notes

- The four AI corrections are real exchanges. Transcripts are unedited.
  I did not edit out the moments where the AI was right — only the moments
  where it was wrong and I caught it are in `CORRECTIONS.md`.
- The template was not shared, per §4. The design assumes Appendix A
  describes it accurately; where that's a load-bearing assumption, the
  claims table says so.
- Five questions were sent to [contact] on [date]. Where answers did not
  arrive before submission, the default stated in the email is used and
  marked as assumed.

Defaults for unanswered questions are stated in `DESIGN.md`.
