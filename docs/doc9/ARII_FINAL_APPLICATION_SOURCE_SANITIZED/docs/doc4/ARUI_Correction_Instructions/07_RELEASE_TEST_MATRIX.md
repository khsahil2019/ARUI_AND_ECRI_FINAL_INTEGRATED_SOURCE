# Correction 07 — ARUI release and regression test matrix

The developer should return this completed matrix with the small correction patch. A screenshot alone is not evidence that the workflow works.

| ID | Test | Expected result | Evidence to return |
|---|---|---|---|
| AR-01 | Open ARUI login directly | Correct ARUI/MIRA identity; no crash | URL + screenshot |
| AR-02 | First-time access | Request-access path works end-to-end or is explicitly not exposed until backend support exists | API/test result |
| AR-03 | Forgot password | Works end-to-end if link is shown | API/test result |
| AR-04 | ARUI Pulse | Only approved ARUI screening prompts appear | Redacted response sample + screenshot |
| AR-05 | ECRI Pulse | Only approved ECRI screening prompts appear | Regression screenshot/test |
| AR-06 | Engine switching | No cross-engine prompts, cached responses or assessment IDs | Automated test |
| AR-07 | Pulse progress | Captured count is unique and never exceeds total | Unit/API test |
| AR-08 | Save/reload Pulse response | Response persists to the same assessment | Test result |
| AR-09 | ARUI Evidence requests | Clear ARUI-specific request names and guidance | Screenshot + request mapping table |
| AR-10 | Evidence upload | Correct file validation and saved item appears | API/test result |
| AR-11 | Evidence request mapping | Selected request IDs persist; no hard-coded linkage | Test result |
| AR-12 | ARUI overview | All 11 domains shown and navigable | Desktop/mobile screenshots |
| AR-13 | Domain assessment | Correct domain and canonical metric IDs load | Automated test |
| AR-14 | Missing contributor metadata | No literal `undefined` in UI | Screenshot/test |
| AR-15 | Methodology identity | ARUI records never display `ecri-v6.0` as their methodology | Data/API test |
| AR-16 | Broken route from screenshot | Root cause fixed; direct and in-app navigation work | URL + console/network evidence |
| AR-17 | Sample reports | Links resolve; synthetic data is labelled; name is consistent | Report filenames + screenshots |
| AR-18 | ECRI regression | ECRI login, pulse, evidence, overview and assessment still work | Regression checklist |
| AR-19 | Build and lint | `npm run build` and relevant lint/tests pass in a clean install | Full command output |
| AR-20 | Secrets check | No `.env`, credentials, tokens or private keys in returned patch | Scan result |

## Required developer hand-back

Return only:

1. A ZIP or patch containing changed/new files (not the full repository).
2. `CHANGELOG_ARUI_CORRECTIONS.md` listing each changed file and the reason.
3. `TEST_RESULTS_ARUI.md` containing the completed matrix above, build/lint output, and known limitations.
4. Any required database migration separately, with rollback instructions.
5. A short deployment note naming environment variables by key only, never values.

Do not mark the correction “complete” if build/tests could not run. State exactly what was and was not verified.
