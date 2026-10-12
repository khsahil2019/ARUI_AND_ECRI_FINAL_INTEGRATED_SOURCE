# Correction 02 — Sample reports returning 404 from Explore Product Specs

## What the source currently indicates

The frontend source includes an ECRI sample report centre that links to the following static files under `/samples/`:

- `/samples/ECRI_Sample_Executive_Report.pdf`
- `/samples/ECRI_Sample_Detailed_132_Metric_Report.pdf`
- `/samples/ECRI_Sample_Board_Scorecard.pdf`
- `/samples/ECRI_Sample_Evidence_Integrity_Dossier.pdf`
- `/samples/ECRI_Sample_Transformation_Roadmap.pdf`

These files are listed in the supplied source archive under:
`university-insights-main/public/samples/`

Therefore, a 404 on the deployed website does not automatically mean the link is misspelled. The build/deployment may be serving the wrong artifact, using a different base path, or missing the public assets. Reproduce and diagnose it.

## Exact files to inspect

Within `university-insights-main/`:

1. `src/routes/index.tsx` — public landing page and “Explore Product Specs” links.
2. `src/routes/ecri.sample.tsx` — persistent ECRI sample navigation, including direct PDF links.
3. `src/routes/ecri.sample.reports.tsx` — report centre and five PDF URL definitions.
4. `src/routes/arui.sample.tsx` and `src/routes/arui.sample.reports.tsx` if present — corresponding MIRA/ARUI links.
5. `public/samples/` — verify each referenced file exists with the exact case-sensitive filename.
6. `vite.config.ts` or the project's actual build configuration — inspect base path/public asset handling.
7. Deployment/server/proxy configuration for `influnero.in` — verify the built `public/samples` assets are copied and served from the expected root.

Do not hand-edit generated route registries to fix a static PDF URL.

## Step-by-step

1. Click each report link on the deployed site and record the exact requested URL and HTTP status.
2. Check whether each URL is a browser navigation, a download request, or a router-generated path. The PDF should be served as a static file, not interpreted as a TanStack route.
3. Verify that each exact filename exists in `university-insights-main/public/samples/`. Respect uppercase/lowercase characters.
4. Inspect the built output after the production build. Confirm the files are present in the build's public output at `/samples/<exact-filename>`.
5. Inspect the server response for one broken file. Determine whether it is a true missing file (404), a fallback HTML page returned instead of the PDF, a proxy/base-path issue, or a stale deployment.
6. Verify the deployed frontend corresponds to the source/build being reviewed. Rebuild and deploy the correct artifact if the static assets were omitted or stale.
7. Ensure report-card links in `src/routes/ecri.sample.reports.tsx` and the sidebar links in `src/routes/ecri.sample.tsx` use the same canonical filenames.
8. Check all five ECRI PDFs, the public HTML profile and the website ZIP. Do not test only the Board Scorecard.
9. Apply the same audit to MIRA/ARUI sample report links and its report manifest.
10. Verify the actual PDFs open, have nonzero content, and carry the synthetic/illustrative label. Do not mark success merely because the HTTP status is 200; a fallback HTML page can also return 200.

## Acceptance checks

- Every advertised report opens/downloads from the deployed site.
- The content type and file signature match the expected PDF/HTML/ZIP.
- No link leads to an unrelated report or a router 404.
- The report names and page counts shown in the report centre match the actual delivered files.
- All sample files are marked as synthetic/illustrative.
- A release test records the exact URLs and response status for all outputs.
