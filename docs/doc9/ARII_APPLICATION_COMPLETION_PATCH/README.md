# ARII application completion patch — source integration

This patch is based on the supplied repository. It is an additive application patch, not a deployment to the live environment.

## Add files
- `20261223_arii_application_lifecycle.sql` -> `arui-backend/src/db/migrations/`
- `arii_longitudinal_rules.json` -> `arui-backend/src/methodology/registry/`
- `lifecycle.service.ts` -> `arui-backend/src/modules/lifecycle/`
- `lifecycle.routes.ts` -> `arui-backend/src/modules/lifecycle/`

## Replace files
- `server.ts` -> `arui-backend/src/server.ts`
- `index.ts` -> `arui-backend/src/index.ts`

## Required environment
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `APP_BASE_URL`
Do not add actual secrets to source control. The email dispatcher uses Resend's HTTP API. If the project uses another provider, replace the provider adapter, retaining the outbox/idempotency/retry semantics.

## Migration and runtime
Run the migration using the project's migration runner. Start the backend; the lifecycle worker runs every 60 seconds and uses a PostgreSQL advisory transaction lock. Baseline acceptance must be called only after the approved baseline score/report is frozen. The app must call the completion and schedule-next endpoints only after its own submission/review gates have passed.

## API
- GET `/api/v1/arii/cycles`
- GET `/api/v1/arii/notifications`
- POST `/api/v1/arii/notifications/:id/read`
- POST `/api/v1/arii/cycles/baseline/accept`
- POST `/api/v1/arii/cycles/:id/complete`
- POST `/api/v1/arii/cycles/:id/schedule-next`

All routes require authentication and scope results to `req.user.institutionId`.

## Important limitations still requiring repository-level integration
This patch implements durable cycle records, reminder/window event creation, in-app notification records and a Resend email outbox worker. It does not automatically wire the existing assessment submission endpoint to `cycles/baseline/accept` or the UI to these APIs. Those are required integrations. It also does not itself implement the full P0-10 metric carry-forward, plateau analysis, P0-11 adaptive probe selector, report continuity output, or scoring gate reconciliation. The JSON longitudinal rules are a versioned runtime reference; the scoring and report paths must consume them in the full implementation.

Do not describe ARII as final-release complete until those integrations, the 63Q/143 metric map reconciliation, report regression, tenant security and build/E2E tests have passed.
