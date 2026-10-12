# ECRI + ARUI/MIRA correction addendum — read first

This is a **separate developer instruction package**, based on the supplied integrated source archive:

`ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main.tar.gz`

It does not modify that archive or contain replacement application source code. Keep the original archive unchanged and make corrections in a separate branch/working copy. Return only changed/new files as a small patch or ZIP, plus a changelog and test evidence.

## Decisions to implement

### A. Separate demo from a real assessment

The platform must expose two distinct journeys:

1. **Explore the sample** — a complete, populated, visibly labelled synthetic demonstration of Metropolitan Apex University. Every page and report in this journey must use one consistent canonical demo dataset. It must not show “Withheld” merely because the real-assessment workflow has zero completed domains.
2. **Start a new institutional assessment** — a new institution's own workspace. Its profile, answers, evidence and results must start blank, “Not started,” or “Pending” as appropriate. It must not inherit Metropolitan Apex University’s profile, answers, evidence or scores.

Do not solve this by making both journeys blank or by showing demo data as if it belonged to the signed-in institution.

### B. Make demo status unmistakable

Use a persistent, prominent label at the top of demo pages:

**DEMO PROFILE — METROPOLITAN APEX UNIVERSITY**  
**Synthetic / illustrative data. Not a real institutional assessment.**

Use a consistent but restrained visual treatment (for example, an amber demo badge and an explanatory strip). The label must remain visible on overview, pulse, dimension assessment, evidence, intelligence/results, benchmark views, profile, and sample reports. PDF reports must also carry a visible synthetic/illustrative disclaimer.

### C. Product name

The ARUI public-facing name is to become:

**MIRA — Institutional AI Resilience Index**

Descriptor: **AI resilience and institutional intelligence for universities, colleges and other higher education institutions.**

Keep internal `arui` route keys, engine identifiers, stored IDs and API contracts unchanged during the display-name change unless a separately reviewed migration is required.

### D. Fix causes, not symptoms

- Do not hard-code demo values into live assessment routes.
- Do not hide “Withheld” by changing its label if the assessment truly has no valid data.
- Do not rewrite methodology or invent questions/evidence requirements.
- Do not treat a screenshot as proof of a successful route/API.
- Do not modify ECRI methodology while fixing MIRA/ARUI, or vice versa. Shared-code changes require cross-engine regression tests.

## Recommended order

1. Separate demo identity/data from live assessment identity/data.
2. Fix demo results so they use the canonical, complete dataset and agree across every screen/report.
3. Fix sample PDF links and deployment paths.
4. Correct Pulse counts and confirm the right engine's question bank is used.
5. Rewrite evidence requests into clear document-specific instructions.
6. Fix non-working domain Review links and benchmark-scope navigation.
7. Improve ECRI landing-card wording.
8. Test both engines and both journeys end-to-end.

## Source layout

Frontend:
`ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main/university-insights-main/`

Backend:
`ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main/arui-backend/`

See the other files in this package for exact paths and steps.
