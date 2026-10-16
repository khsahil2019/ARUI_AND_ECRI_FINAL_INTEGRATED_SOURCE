# QA Status — ARUI/IAR + ECRI Evidence Collection Patch v3

## Passed in this environment

- Full patch applies cleanly to a fresh extraction of the supplied original source archive (`git apply --check`).
- Evidence-collection static regression test passed.
- Existing IAR Index patch static test passed.
- TypeScript/TSX syntax transpilation passed for 23/23 modified `.ts`/`.tsx` files in the full patch.
- Static assertions confirm the 12-request truncation is removed, the full request list and coverage audit are returned, both UI routes have search/domain filtering, request selection uses canonical metric links, and accepted-only fulfilment is enforced.

## Not passed / not verified

- Full backend `npm run build` could not complete because the available `node_modules` installation is incomplete; TypeScript reported missing type definitions for Express, Node, PostgreSQL, and other packages. This is an environment/dependency failure, not a successful build.
- Frontend production build was not run because frontend dependencies are not installed in this working environment.
- No live database migration was required by this evidence patch, but SQL queries were not executed against the deployed database.
- No live browser/session test was performed.
- Real assessment counts and questionnaire/evidence crosswalks have not been confirmed against production data.

## Release gate

Do not label this production-ready until the developer runs complete backend/frontend builds, applies the appropriate patch to a staging copy, checks live request counts for both engines, reviews generated fallback rows, verifies upload-to-metric links, and tests the selected/checked state in a browser.
