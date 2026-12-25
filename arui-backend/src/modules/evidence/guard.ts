/**
 * ARUI / ECRI Evidence Guard & Server-Side Verification Engine
 * Implements Verification Controls V01–V16 from Evidence_Verification_v2
 * and enforces strict method rules without modifying canonical scoring weights.
 */

export type EngineId = "ARII" | "ARUI" | "ECRI";
export type EvidenceLevel = "E0" | "E1" | "E2" | "E3" | "E4";
export type ReviewStatus =
  | "accepted"
  | "accepted_with_limitations"
  | "request_more_evidence"
  | "human_review"
  | "held_contradiction";

export type EvidenceAssessment = {
  evidenceLevel: EvidenceLevel;
  hasDatedOperatingExample: boolean;
  hasIndependentCorroboration: boolean;
  outcomeClaimed: boolean;
  outcomeEvidencePresent: boolean;
  denominatorValidated?: boolean;
  highStakesClaim: boolean;
  materialContradiction: boolean;
  evidenceIsCurrent: boolean;
  policyOnly: boolean;
  narrativeOnly: boolean;
  isDuplicate?: boolean;
  isDoubleCounted?: boolean;
  hasConflictingDates?: boolean;
  rationale?: string;
};

export type EvidenceDecision = {
  status: ReviewStatus;
  maximumPermittedMaturity: 0 | 1 | 2 | 3 | 4 | 5;
  confidenceLabel: "low" | "limited" | "moderate" | "strong" | "independent";
  flags: string[];
  scoreUpliftAllowed: boolean;
  reason: string[];
};

/**
 * Evidence confidence is not a performance multiplier.
 * This function applies guardrails to the maximum defensible maturity.
 * The canonical metric rubric still determines the final score.
 */
export function assessEvidenceGuard(
  input: EvidenceAssessment
): EvidenceDecision {
  const flags: string[] = [];
  const reason: string[] = [];
  let maxMaturity: 0 | 1 | 2 | 3 | 4 | 5 = 5;
  let status: ReviewStatus = "accepted";
  let scoreUpliftAllowed = true;

  const confidenceMap: Record<EvidenceLevel, EvidenceDecision["confidenceLabel"]> = {
    E0: "low",
    E1: "limited",
    E2: "moderate",
    E3: "strong",
    E4: "independent",
  };

  // Rule 4 & 5: Narrative claim without usable evidence cannot create high maturity
  if (input.narrativeOnly || input.evidenceLevel === "E0") {
    maxMaturity = 1;
    flags.push("NO_USABLE_EVIDENCE");
    reason.push("A narrative or claim without usable evidence cannot establish high maturity.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Institutional artifact without operating corroboration caps at Level 2
  if (input.evidenceLevel === "E1") {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
    flags.push("INSTITUTIONAL_ARTIFACT_ONLY");
    reason.push("An institutional artefact without operating corroboration cannot substantiate maturity Level 3 or above.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Policy-only evidence caps maturity at Level 2
  if (input.policyOnly) {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
    flags.push("POLICY_WITHOUT_OPERATING_PROOF");
    reason.push("A policy or plan alone shows formal intent, not implementation; maturity is capped at Level 2.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Level 3+ requires dated operating example
  if (input.evidenceLevel === "E2" && !input.hasDatedOperatingExample) {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
    flags.push("DATED_OPERATING_EXAMPLE_MISSING");
    reason.push("A Level 3+ claim requires a dated example of the process in use.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Level 3+ requires independent corroboration
  if (input.hasDatedOperatingExample && !input.hasIndependentCorroboration) {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
    flags.push("CORROBORATION_MISSING");
    reason.push("The operating example has not been corroborated by a genuinely independent source.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Duplicate / identical hash prevention (V10)
  if (input.isDuplicate) {
    flags.push("DUPLICATE_SOURCE_DETECTED");
    reason.push("Two copies of the same source cannot be counted as independent corroboration.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Double counting prevention (V10)
  if (input.isDoubleCounted) {
    flags.push("DOUBLE_COUNTING_PREVENTED");
    reason.push("A single event or artifact cannot be counted toward multiple constructs without distinct independent operational proof.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Outcome claims require outcome evidence
  if (input.outcomeClaimed && !input.outcomeEvidencePresent) {
    flags.push("OUTCOME_EVIDENCE_MISSING");
    reason.push("An outcome claim needs appropriate outcome evidence; capability evidence alone cannot prove the outcome.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Outcome claims require validated denominator
  if (input.outcomeClaimed && input.denominatorValidated === false) {
    flags.push("OUTCOME_DENOMINATOR_UNVALIDATED");
    reason.push("The outcome denominator or eligible population is not validated; the claimed rate remains provisional.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Freshness check: Stale evidence reduces confidence (V06)
  if (!input.evidenceIsCurrent) {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
    flags.push("EVIDENCE_STALE");
    reason.push("Evidence may support historical context but is not sufficient by itself to establish current operation; maturity capped at Level 2.");
    status = "request_more_evidence";
    scoreUpliftAllowed = false;
  }

  // Conflicting or suspicious dates (V06)
  if (input.hasConflictingDates) {
    flags.push("CONFLICTING_DATES_SUSPICIOUS");
    reason.push("Document contains conflicting or suspicious operational dates; flagged for review.");
    status = "human_review";
    scoreUpliftAllowed = false;
  }

  // High-stakes claims require enhanced verification (V13)
  if (input.highStakesClaim && input.evidenceLevel !== "E4") {
    flags.push("HIGH_STAKES_ENHANCED_VERIFICATION");
    reason.push("High-stakes claims require enhanced validation; route for stronger triangulation or human review.");
    status = "human_review";
    scoreUpliftAllowed = false;
  }

  // Material contradiction holds metric pending review (V07)
  if (input.materialContradiction) {
    flags.push("MATERIAL_CONTRADICTION");
    reason.push("Credible sources materially disagree. Preserve both sources and hold the affected metric until adjudicated.");
    status = "held_contradiction";
    maxMaturity = Math.min(maxMaturity, 1) as EvidenceDecision["maximumPermittedMaturity"];
    scoreUpliftAllowed = false;
  }

  // An E3/E4 label does not override missing operational proof, contradiction, stale evidence, or metric-specific rubric
  if (
    input.evidenceLevel === "E3" &&
    !input.outcomeEvidencePresent &&
    input.outcomeClaimed
  ) {
    maxMaturity = Math.min(maxMaturity, 2) as EvidenceDecision["maximumPermittedMaturity"];
  }

  return {
    status,
    maximumPermittedMaturity: maxMaturity,
    confidenceLabel: confidenceMap[input.evidenceLevel],
    flags: [...new Set(flags)],
    scoreUpliftAllowed,
    reason: reason.length
      ? reason
      : ["Evidence passed these baseline checks; apply the canonical metric rubric and any stricter metric-specific rules."],
  };
}

export type ScoreChangeReason =
  | "genuine_capability_change"
  | "newly_verified_evidence"
  | "correction_of_prior_record"
  | "applicability_decision"
  | "methodology_version_change"
  | "no_material_change";

export type ScoreRunMetadata = {
  engine: EngineId;
  assessmentId: string;
  methodologyVersion: string;
  evidenceCutoffAt: string;
  previousScoreRunId?: string;
  scoreChangeReason: ScoreChangeReason;
  changedEvidenceIds: string[];
  reviewerId?: string;
};

/**
 * Persist each result as a new immutable score run (V11).
 * Do not update/delete the previous run in place.
 * Validates metadata before persistence.
 */
export function validateScoreRunMetadata(meta: ScoreRunMetadata): string[] {
  const errors: string[] = [];
  if (!meta.assessmentId.trim()) errors.push("assessmentId is required");
  if (!meta.methodologyVersion.trim()) errors.push("methodologyVersion is required");
  if (!meta.evidenceCutoffAt.trim() || Number.isNaN(Date.parse(meta.evidenceCutoffAt))) {
    errors.push("evidenceCutoffAt must be a valid timestamp");
  }
  if (meta.previousScoreRunId && !meta.scoreChangeReason) {
    errors.push("A score change must have a reason code");
  }
  if (
    meta.scoreChangeReason === "genuine_capability_change" &&
    meta.changedEvidenceIds.length === 0
  ) {
    errors.push("A claimed capability improvement must cite the changed evidence or verified operating records");
  }
  if (meta.scoreChangeReason === "no_material_change" && meta.changedEvidenceIds.length > 0) {
    errors.push("Evidence changed but the reason says no material change; reconcile the reason code");
  }
  return errors;
}

/**
 * A file hash is an integrity/version signal only. It must never be treated
 * as proof that a document is genuine, authorised, or factually correct (V01).
 */
export const HASH_LIMITATION =
  "Hash confirms file identity after capture; it does not establish authenticity or truth.";

/**
 * Import-time content validation.
 */
export type AssessmentContentRow = {
  domainOrDimensionId: string;
  metricId: string;
  question: string;
  clarification: string;
  evidenceRequest: string;
};

export function validateQuestionEvidenceContent(
  rows: AssessmentContentRow[],
  expectedCount: number
): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  if (rows.length !== expectedCount) {
    errors.push(`Expected ${expectedCount} metric rows; found ${rows.length}`);
  }
  for (const [i, row] of rows.entries()) {
    const key = `${row.domainOrDimensionId.trim()}::${row.metricId.trim()}`;
    if (!row.domainOrDimensionId.trim() || !row.metricId.trim()) {
      errors.push(`Row ${i + 2}: missing domain/dimension or metric ID`);
    }
    if (seen.has(key)) errors.push(`Row ${i + 2}: duplicate canonical key ${key}`);
    seen.add(key);
    if (!row.question.trim()) errors.push(`Row ${i + 2}: question is blank`);
    if (!row.evidenceRequest.trim()) errors.push(`Row ${i + 2}: evidence request is blank`);
  }
  return errors;
}
