# Correction 04 — ECRI landing-page copy: replace jargon with clear institutional benefits

## Current source location

`university-insights-main/src/routes/index.tsx`

Find the ECRI card's:
- “In-depth multi-dimensional framework…” description.
- Key pillars currently labelled:
  - Employer Curriculum Co-Design
  - Structured Internships (WIL)
  - Alumni Career Progression
  - Industry Faculty Exchange
- “Start ECRI Workspace” and “Explore Product Specs” buttons.

## Problem

The current labels are compressed professional jargon. A Vice-Chancellor, college principal, dean or institutional administrator should immediately understand what ECRI helps the institution examine. Do not make the card sound like a list of internal assessment categories.

## Recommended card copy

**Title:** Employability & Career Readiness Index

**Short description:**
“Understand how well your institution prepares students for employment and changing careers. ECRI examines whether programmes reflect employer needs, students gain practical experience, graduates secure meaningful work, and the institution uses career outcomes to improve teaching and industry partnerships.”

**Four plain-language capability statements:**
1. **Courses that match real job needs**  
   Are programmes and skills updated with input from employers and changing industries?
2. **Practical experience before graduation**  
   Do students gain meaningful internships, live projects and workplace exposure?
3. **Graduate employment and career progress**  
   What happens after graduation—employment, role quality, progression and longer-term career outcomes?
4. **Strong links with employers**  
   Do employers contribute to curriculum, mentoring, recruitment and continuous improvement?

These are public-facing explanations, not replacements for canonical ECRI dimensions or metrics.

## Button wording

Prefer clear intent:
- **Explore ECRI Sample** — opens the populated, labelled demo hub.
- **Start a New ECRI Assessment** — opens the actual access/new-assessment journey, with authentication or request-access as supported.
- **Explore Product Specs** may remain as a separate information route, but it must not be confused with entering a sample workspace.

If the current button says “Start ECRI Workspace,” either keep it only if the next screen clearly explains the new/live assessment path, or rename it to “Start a New ECRI Assessment” to reduce ambiguity.

## Step-by-step

1. Update the ECRI card copy in `src/routes/index.tsx`.
2. Keep ECRI's 11 dimensions and 132 canonical metrics unchanged.
3. Keep the card's design system and layout consistent with the existing site.
4. Ensure every card link reaches the page described by its label.
5. Review mobile layout and avoid clipped text.
6. Ask one non-technical user to read the card and explain what ECRI does; revise if they cannot explain it correctly.

## Acceptance

A prospective institution can understand the ECRI purpose and the difference between “Explore Sample” and “Start Assessment” without knowing the terms WIL, co-design or faculty exchange.
