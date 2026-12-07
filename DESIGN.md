# System Design

A deterministic pipeline that ingests validated fund data, compiles LP entitlements into a PackPlan, performs OOXML surgery to generate 214 customized PowerPoint and PDF decks, and routes all leaks or conflicts to a fail-closed HOLD state.

![LP Reporting Pack Pipeline](./design-pipeline.png)

*The pipeline runs left to right. Two gates, both green: Gate 1 blocks before IR review; Gate 2 scans the exact files IR edited. Failures never resolve in the system: they route to HOLD, which has a named owner (Legal, Finance, IR, or System) and a deadline.*

## The System

*(Deep dives and 10-week plan to be added here)*
