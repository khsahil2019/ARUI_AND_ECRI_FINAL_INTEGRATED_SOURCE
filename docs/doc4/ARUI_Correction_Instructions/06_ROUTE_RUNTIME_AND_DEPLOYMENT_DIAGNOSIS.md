# Correction 06 — diagnose and fix the page-load error / broken route

## Important distinction

The screenshot says “This page didn't load.” In this source, `src/routes/__root.tsx` has an `ErrorComponent` for runtime errors, and a separate `NotFoundComponent` for 404s. Therefore, the screenshot does **not** by itself prove the page returned HTTP 404.

## Exact files to inspect

Within `university-insights-main/`:

1. `src/routes/__root.tsx`
   - Root error boundary and not-found page.
2. `src/lib/error-page.ts`
   - Static fallback page used where applicable.
3. `src/routeTree.gen.ts`
   - Generated route registry. Read it to verify route registration; do not hand-edit it.
4. `src/routes/arui.index.tsx`, `arui.overview.tsx`, `arui.profile.tsx`, `arui.pulse.tsx`, `arui.evidence.tsx`, `arui.assessment.index.tsx`, `arui.assessment.$domain.tsx`, `arui.intelligence.tsx`
   - Verify the route the user clicked exists and that links point to the intended path.
5. `src/routes/_workspace.tsx` and nested `_workspace.*` routes
   - Inspect shared workspace routing if the failing page uses the short shared URL.
6. `src/api/http.ts` and backend route handlers
   - Inspect failed network requests after identifying them in the browser.

## Step-by-step diagnosis

1. Record the exact failing URL and whether the user reached it by clicking a link or by pasting the URL directly.
2. In browser DevTools → Network, preserve the log and reload:
   - identify the first failed document, JavaScript chunk, route loader or API request;
   - record status code, response type and safe error text;
   - redact cookies, authorization headers, tokens and personal data.
3. In DevTools → Console, capture the first relevant exception and stack trace.
4. Classify the failure:
   - **404 / route not registered:** fix the link or add the missing route using file-based routing.
   - **Runtime exception:** fix the actual exception; do not merely change the error boundary.
   - **API error:** fix the endpoint, authentication, engine context or payload handling.
   - **Deployment/base-path/static asset error:** fix the server/proxy/base URL configuration.
5. Check that route links use the right engine prefix and that a public/sample route is not accidentally pointing into an authenticated workspace.
6. If adding or renaming route files, run the router's normal generation/build process; do not manually edit `routeTree.gen.ts`.
7. Keep the root error page as a fallback, but make it possible to identify the error through server logs and a non-sensitive error/reference ID. Do not expose secrets or raw stack traces to end users.
8. Reproduce the original failure after the fix and test direct URL navigation, in-app navigation, refresh, sign-in state and mobile viewport.

## Acceptance checks

- The original URL loads without an unhandled runtime exception.
- Direct navigation and in-app navigation both work.
- The developer records the root cause, changed files and test evidence.
- The generic error screen is not treated as a fix.
- No sensitive data appears in user-visible errors or logs shared externally.
