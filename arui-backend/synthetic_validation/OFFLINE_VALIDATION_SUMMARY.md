# Offline Package Validation — Passed

Executed locally against the packaged data and files (not against a live application database).

- 20 unique synthetic institution profiles
- 40 planned assessments: 20 ARUI/IAR + 20 ECRI
- 320 evidence-manifest entries
- 296 actual synthetic evidence files and 24 explicit missing-evidence placeholders
- File types: 106 PDF, 72 CSV, 78 JSON, 40 TXT
- 275 canonical metric rows in the coverage matrix: 143 ARUI and 132 ECRI
- Byte-identical duplicate evidence included for duplicate detection
- Evidence-quality scenarios include credible, partial, stale, missing, reused, numeric, narrative-only, contradictory, policy-only, weak-source, inflated-claim and duplicate-like cases
- Both database runner scripts passed TypeScript syntax transpilation
- All offline package integrity checks passed

**Not run here:** PostgreSQL seeding, application scoring against a live database, report generation from the running app, frontend/browser testing, or production builds. Those require the developer's staging environment. The suite includes scripts to perform these checks and intentionally records failures rather than assuming success.
