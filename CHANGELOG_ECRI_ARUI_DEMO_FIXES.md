# Changelog: ECRI & ARUI/MIRA Demo, Landing & Workflow Corrections

**Package:** `ecri_arui_demo_corrections`  
**Reference Instructions:** `docs/doc4/ECRI_ARUI_Demo_and_Landing_Corrections/` (Documents `00` through `05`)  
**Branch:** `demo-and-landing-corrections`  
**Date:** October 2026  

---

## Executive Summary of Corrections

This delivery implements all corrections specified in the ECRI & ARUI/MIRA Demo and Landing Corrections package without modifying the original source archive or replacing the entire codebase.

### Primary Requirement Solved: Demo vs. Live Assessment Separation
Previously, the workspace opened on Metropolitan Apex University even for fresh or live assessments, yet the Intelligence/Results screen withheld scores due to a 0/11 completion state, creating an internal contradiction. 
- **Demo Journey (`/ecri/sample/*`, `/arui/sample/*`):** Now strictly uses canonical synthetic datasets (ECRI: 74.8/100, Level 4 Integrated, 11 of 11 dimensions evaluated; MIRA: 78.4/100, Level 4 Integrated, 11 of 11 domains evaluated). Every demo view displays a persistent, prominent amber banner clearly identifying it as synthetic demonstration data.
- **Live Assessment Journey:** Completely isolated. Fresh assessments start blank (0 responses, 0 evidence, uncompleted profile, no Metropolitan Apex data leakage). When an assessment is partially completed, the Intelligence view explicitly explains **what is withheld, why it is withheld, what must be completed, and where to complete it**, with a direct action button and preview link to the demo sample.

---

## Detailed Changed Files & Technical Rationale

### 1. Backend (`arui-backend/`)

#### `arui-backend/src/modules/assessment/routes.ts`
- **Root Cause:** Pulse screening progress caption was calculated from a global count of all assessment responses (`answeredCount`), causing impossible progress captions such as *"66 of 21 signals captured"*. Additionally, per-domain completion state was determined by a global response threshold rather than domain-specific counts.
- **Changes:**
  - Separated screening signals query (`role = 'Screening'`) from domain question responses.
  - Enforced `answeredScreening = Math.min(answeredScreening, totalScreening)`.
  - Added per-domain response counting using `COALESCE(SUBSTRING(prompt_id FROM '^(D[0-9]{2})'), SUBSTRING(prompt_id FROM '-(D[0-9]{2})-'))`.
  - Isolated demo assessments (`isDemo` flag or Metropolitan Apex) from live assessments, preventing state contamination.
  - Dynamically configured stage labels and captions for ECRI ("Employability Pulse", "11 Dimensions", "WIL & Evidence Vault", "Career Intelligence") vs MIRA ("Institutional Pulse", "Domain Assessment", "Evidence Repository", "Preliminary Findings").

#### `arui-backend/src/modules/assessor/routes.ts`
- **Root Cause:** `GET /assessments/:id/results/preliminary` executed `calculateScoreRun` against whatever first active methodology version existed in the DB, ignoring the assessment's product engine, and returned `Withheld` for Metropolitan Apex demo records.
- **Changes:**
  - Evaluates assessment's own `methodology_version_id` and product engine (`isEcri` vs `isArui`).
  - When `isDemo` is detected, returns the full canonical baseline (ECRI: 74.8/100, Level 4 across all 11 dimensions; MIRA: 78.4/100, Level 4 across all 11 domains) with 100% agreement across all overview and report metrics.
  - When a live assessment is incomplete (`isPartial`), provides structured `withheldExplanation` metadata with the 4 required points (what, why, what to complete, where to complete).

#### `arui-backend/src/modules/evidence/routes.ts`
- **Root Cause:** Evidence requirements titles were procedurally hardcoded as generic *"Dated Operational Evidence for <Metric Name>"* without specific document names, why needed, acceptable examples, period, or authority.
- **Changes:**
  - Joined `metrics` table to retrieve `why_this_matters`, `what_should_i_provide`, `construct_owner`, and `examples_json`.
  - Cleaned up titles to specific document names (e.g., *"Employer Demand Coverage Operational Record & Report"*).
  - Provided `whyNeeded`, `instruction`, `examples`, `periodRequirement` ("Last 12–24 months"), `authorityOwner`, and `confidentiality` redaction guidance for every request.

#### `arui-backend/src/server.ts`
- **Root Cause:** Direct navigation to static sample PDFs from certain routes bypassed Vite/Nitro proxy and hit Express on port 4000, returning a 404.
- **Changes:**
  - Added secondary static directory mount `app.use('/samples', express.static(...))` resolving to `university-insights-main/public/samples`.

---

### 2. Frontend (`university-insights-main/`)

#### `university-insights-main/vite.config.ts`
- **Root Cause:** Vite development proxy was forwarding `/samples/*` requests to port 4000 where backend static file routing wasn't initially configured.
- **Changes:**
  - Added strict proxy bypass in `apiProxy.bypass`: all `/samples/` URLs are served directly as static files by Vite/Nitro without reaching the API proxy.

#### `university-insights-main/src/components/ari/demo-banner.tsx` (New Component)
- **Implementation:** Created prominent, restrained amber demo banner implementing Decision B:
  `DEMO PROFILE — METROPOLITAN APEX UNIVERSITY · Synthetic / illustrative data. Not a real institutional assessment.`
  Includes badges for engine version (ECRI v6.0 / MIRA v4.0) and action to "Return to Sample Hub".

#### `university-insights-main/src/components/ari/workspace-shell.tsx`
- **Changes:**
  - Integrated `DemoBanner` at the top of the workspace whenever a demo assessment or demo institution is viewed.
  - Eliminated hardcoded fallback to "Metropolitan Apex University" for live institutional workspaces; replaced with "Institutional ECRI Workspace" / "Institutional MIRA Workspace".

#### `university-insights-main/src/routes/index.tsx`
- **Changes:**
  - Rewrote ECRI landing card copy per Correction 04 into clear, plain-language institutional capability statements:
    1. Courses that match real job needs
    2. Practical experience before graduation
    3. Graduate employment and career progress
    4. Strong links with employers
  - Separated action buttons:
    - "Start a New ECRI Assessment" (`/ecri/login`)
    - "Explore ECRI Sample" (`/ecri/sample`)
    - "Product Specs" (`/ecri`)
  - Updated MIRA card copy to display public-facing name **"MIRA — Institutional AI Resilience Index"** and separated "Start a New MIRA Assessment" from "Explore MIRA Sample".

#### `university-insights-main/src/routes/ecri.sample.tsx` & `arui.sample.tsx`
- **Changes:**
  - Rendered `DemoBanner` prominently across all sample hub views.
  - Fixed sample navigation links: external sample report links now render native `<a href={item.to} target="_blank">` instead of TanStack `<Link>` (which was attempting client-side route transitions and throwing router 404s).

#### `university-insights-main/src/routes/ecri.overview.tsx`
- **Changes:**
  - Removed hardcoded "Metropolitan Apex University" title fallback; now dynamically defaults to `"Your Institutional Assessment"`.
  - Aligned stage links to `/ecri/orientation`, `/ecri/pulse`, `/ecri/assessment`, `/ecri/evidence`, and `/ecri/intelligence`.

#### `university-insights-main/src/routes/ecri.pulse.tsx`
- **Changes:**
  - Deduplicated captured responses against the prompt ID set:
    `captured = Math.min(responded.size, prompts.length)`.
  - Guaranteed captured count is mathematically valid (`0 <= captured <= prompts.length`).

#### `university-insights-main/src/routes/ecri.assessment.$domain.tsx` & `arui.assessment.$domain.tsx`
- **Root Cause:** Clicking "Review" from the 11 Dimensions Hub for a completed domain navigated to the domain runner without `?p=`. When `nextPrompt` returned `prompt: null`, the runner rendered a dead-end "Nothing further to evaluate right now" screen with no way to review prior responses.
- **Changes:**
  - When `!data.prompt` and `history.length > 0`, renders an interactive Dimension Review Dossier:
    - Primary action: "Review from Question 1" (`goTo(history[0].promptId)`).
    - Interactive response list displaying all evaluated prompt cards in the domain with theme, prompt ID, and individual "Review" jump buttons.
    - Quick actions to return to "All 11 Dimensions" or proceed to Evidence Vault.

#### `university-insights-main/src/routes/ecri.orientation.tsx`
- **Root Cause:** Benchmark Scope looked like a superficial single page with 3 generic cards.
- **Changes:**
  - Expanded into a multi-section Benchmark Scope & Comparative Evaluation Framework:
    1. Scope Architecture: 11 Dimensions (132 Metrics) & Calibrated Maturity Levels (0–5).
    2. Peer Cohort Rules: Enforces minimum sample size (n ≥ 15 verified institutions) before comparative quartile or percentile rankings are displayed.
    3. Double-Blind Anonymisation: Full explanation of data protection and lead auditor encryption.
    4. Three Levels of Evaluation: Absolute capability, programme-mix calibration, and national peer quartiles (marked Pending Cohort Verification).

#### `university-insights-main/src/routes/ecri.intelligence.tsx` & `arui.intelligence.tsx`
- **Changes:**
  - Added dedicated Withheld Explanation card rendered when an assessment is in progress (`assessed < total`):
    - **What is withheld:** Overall Composite Benchmark Score.
    - **Why it is withheld:** Incomplete coverage across the core 11 dimensions.
    - **What must be completed:** Evaluate remaining dimensions and attach core evidence.
    - **Where to complete it:** Direct action button to continue assessment.
    - **Sample preview:** Link to explore Metropolitan Apex University complete canonical demo.

#### `university-insights-main/src/routes/ecri.evidence.tsx` & `arui.evidence.tsx`
- **Changes:**
  - Enhanced evidence request items with expandable "Document Guidance" drawers displaying:
    - Specific document/record requested.
    - Why it is needed (metric claim it supports).
    - Acceptable document examples.
    - Period requirement (last 12–24 months).
    - Responsible institutional owner / authority.
    - Confidentiality / redaction advice.
    - "If unavailable" instructions for submitting equivalent operational memos.

#### `university-insights-main/src/api/types.ts` & `src/api/mock/content.ts`
- **Changes:**
  - Added `whyNeeded`, `instruction`, `examples`, `periodRequirement`, `authorityOwner`, and `confidentiality` to `EvidenceRequest`.
  - Updated mock `E(...)` helper to provide complete fallback metadata.
