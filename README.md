# LP Reporting Packs — Engineering Design

**The Problem:** Halden Ridge's IR team manually builds 214 PowerPoint/PDF reporting packs every quarter. This three-week process is prone to human error and carries severe legal risk if an LP receives data for a company they are excused from.

**The Solution:** A deterministic four-layer TypeScript pipeline ingests validated data, compiles LP entitlements into a `PackPlan`, performs OOXML surgery on the master template, and uses two release gates to block packs that fail disclosure checks.

![LP Reporting Pack Pipeline](./design-pipeline.png)

*The pipeline runs left to right. Two gates, both green: Gate 1 blocks before IR review; Gate 2 scans the exact files IR edited. Failures route to HOLD, which has a named owner and a deadline.*

## Deliverables

Includes the full system design, architecture diagram, OOXML deep dives, ten-week schedule, claims table, and AI transcripts.

1. **[`DESIGN.md`](./DESIGN.md)** — System design with two deep dives, the TypeScript spike, the ten-week plan, and the claims table.
2. **[`ALTERNATIVES.md`](./ALTERNATIVES.md)** — Three approaches to the assembly engine and why OOXML assembly was chosen.
3. **[`CORRECTIONS.md`](./CORRECTIONS.md)** — Four AI corrections with supporting screenshots.
4. **[`transcripts/`](./transcripts/)** — AI conversation excerpts captured in screenshots.
