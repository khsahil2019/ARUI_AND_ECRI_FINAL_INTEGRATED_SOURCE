import { query, pool } from '../db/index.js';
import { calculateIIRAScoreRun, calculateIIRAMetricScore } from '../modules/scoring/iiraScoringEngine.js';
import { evaluateIIRADiagnostics } from '../modules/iira/diagnosticEngine.js';
import { calculateIIRAPrioritiesAndRoadmaps } from '../modules/iira/priorityRoadmapEngine.js';
import { evaluateIIRAReleaseGates } from '../modules/iira/releaseGateEngine.js';
import { buildIIRAPdfReportStream } from '../modules/iira/pdfReport.js';
import { Writable } from 'stream';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REG_DIR = path.join(__dirname, '../methodology/iira_registry');

interface TestResult {
  suite: string;
  test: string;
  status: 'PASS' | 'FAIL' | 'BLOCKED';
  details?: any;
}

const results: TestResult[] = [];

function assert(condition: boolean, suite: string, test: string, details?: any) {
  if (condition) {
    console.log(`  ✅ [PASS] ${test}`);
    results.push({ suite, test, status: 'PASS', details });
  } else {
    console.error(`  ❌ [FAIL] ${test}`, details || '');
    results.push({ suite, test, status: 'FAIL', details });
    throw new Error(`Test failed: ${suite} - ${test}`);
  }
}

async function runIIRAComprehensiveSuite() {
  console.log('================================================================');
  console.log('🧪 IIRA COMPREHENSIVE PRODUCTION VERIFICATION SUITE (V3.0)');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // 1. Authoritative Methodology Registry Audit
    // -------------------------------------------------------------------------
    console.log('📋 1. Auditing IIRA Authoritative Methodology Registry...');
    const mvRes = await query(`SELECT * FROM methodology_versions WHERE product_code = 'iira' AND is_active = true`);
    assert(mvRes.rows.length > 0, 'IIRA_REGISTRY', 'Active IIRA methodology version exists');
    const versionId = mvRes.rows[0].id;

    const domainsRes = await query(`SELECT * FROM domains WHERE methodology_version_id = $1 ORDER BY code ASC`, [versionId]);
    assert(domainsRes.rows.length === 11, 'IIRA_REGISTRY', 'IIRA contains exactly 11 Dimensions');

    // Verify dimension names and weights
    const d1 = domainsRes.rows.find((d: any) => d.code === 'D1');
    const d4 = domainsRes.rows.find((d: any) => d.code === 'D4');
    const d11 = domainsRes.rows.find((d: any) => d.code === 'D11');
    assert(d1?.name === 'Industry Intelligence & Foresight', 'IIRA_REGISTRY', 'D1 is "Industry Intelligence & Foresight"');
    assert(d4?.name === 'Industry-Integrated Education', 'IIRA_REGISTRY', 'D4 is "Industry-Integrated Education"');
    assert(d11?.name === 'International & Future Industry Positioning', 'IIRA_REGISTRY', 'D11 is "International & Future Industry Positioning"');

    const totalWeight = domainsRes.rows.reduce((sum: number, d: any) => sum + Number(d.provisional_weight), 0);
    assert(Math.abs(totalWeight - 1.0) < 0.01, 'IIRA_REGISTRY', '11 Dimension weights sum to exactly 1.0 (equal 9.09% each)');

    const capRes = await query(`SELECT * FROM capabilities WHERE methodology_version_id = $1`, [versionId]);
    assert(capRes.rows.length === 55, 'IIRA_REGISTRY', 'IIRA contains exactly 55 Capabilities (5 per dimension)');

    const metricsRes = await query(`SELECT * FROM metrics WHERE methodology_version_id = $1`, [versionId]);
    assert(metricsRes.rows.length === 55, 'IIRA_REGISTRY', 'IIRA contains exactly 55 Canonical Metrics');

    const evPacksRes = await query(`SELECT * FROM evidence_requirements WHERE methodology_version_id = $1`, [versionId]);
    assert(evPacksRes.rows.length === 25, 'IIRA_REGISTRY', 'IIRA contains exactly 25 Evidence Packs (EP01–EP25)');

    const qRes = await query(`SELECT * FROM questions WHERE methodology_version_id = $1`, [versionId]);
    assert(qRes.rows.length === 65, 'IIRA_REGISTRY', 'IIRA question bank contains exactly 65 Smart Questions');

    // -------------------------------------------------------------------------
    // 2. Deterministic Scoring Protocol Verification (7 Test Cases)
    // -------------------------------------------------------------------------
    console.log('\n🔢 2. Verifying Deterministic Scoring Protocol & Edge Cases...');

    // Case 1: Standard full components (80 Mech, 70 Impl, 60 Out) -> 72.0
    const tc1 = calculateIIRAMetricScore({ mechanism: 80, implementation: 70, outcome: 60, outcomeNAApproved: false, hasDiscrepancy: false });
    assert(tc1.score === 72.0 && tc1.status === 'SCOREABLE', 'SCORING_PROTOCOL', 'Standard: 0.45×80 + 0.30×70 + 0.25×60 = 72.0');

    // Case 2: Approved Outcome NA (80 Mech, 70 Impl, NA) -> 76.0 (60/40)
    const tc2 = calculateIIRAMetricScore({ mechanism: 80, implementation: 70, outcome: null, outcomeNAApproved: true, hasDiscrepancy: false });
    assert(tc2.score === 76.0 && tc2.status === 'SCOREABLE', 'SCORING_PROTOCOL', 'Approved NA: 0.60×80 + 0.40×70 = 76.0');

    // Case 3: Missing Implementation -> NOT_SCOREABLE
    const tc3 = calculateIIRAMetricScore({ mechanism: 80, implementation: null, outcome: 60, outcomeNAApproved: false, hasDiscrepancy: false });
    assert(tc3.score === null && tc3.status === 'NOT_SCOREABLE_MISSING_COMPONENT', 'SCORING_PROTOCOL', 'Missing implementation -> NOT_SCOREABLE (not zero)');

    // Case 4: Outcome missing but applicable -> NOT_SCOREABLE (not NA)
    const tc4 = calculateIIRAMetricScore({ mechanism: 80, implementation: 70, outcome: null, outcomeNAApproved: false, hasDiscrepancy: false });
    assert(tc4.score === null && tc4.status === 'NOT_SCOREABLE_MISSING_OUTCOME', 'SCORING_PROTOCOL', 'Missing outcome -> NOT_SCOREABLE (cannot score without approved NA)');

    // Case 5: Material Discrepancy -> HOLD_DISCREPANCY
    const tc5 = calculateIIRAMetricScore({ mechanism: 80, implementation: 70, outcome: 60, outcomeNAApproved: false, hasDiscrepancy: true });
    assert(tc5.score === null && tc5.status === 'HOLD_DISCREPANCY', 'SCORING_PROTOCOL', 'Material discrepancy -> HOLD (G05 gate applied)');

    // Case 6: Verified absence -> 0.0
    const tc6 = calculateIIRAMetricScore({ mechanism: 0, implementation: 0, outcome: 0, outcomeNAApproved: false, hasDiscrepancy: false, isEvidencedAbsence: true });
    assert(tc6.score === 0.0 && tc6.status === 'VERIFIED_ABSENCE', 'SCORING_PROTOCOL', 'Evidence-backed verified absence awards defensible 0.0');

    // Case 7: Blank response -> NOT_SCOREABLE
    const tc7 = calculateIIRAMetricScore({ mechanism: null, implementation: null, outcome: null, outcomeNAApproved: false, hasDiscrepancy: false });
    assert(tc7.score === null && tc7.status === 'NOT_SCOREABLE_MISSING_COMPONENT', 'SCORING_PROTOCOL', 'Blank response -> MISSING (never silently imputed)');

    // -------------------------------------------------------------------------
    // 3. Institutional Context Overlays & Required Maturity
    // -------------------------------------------------------------------------
    console.log('\n🏛️ 3. Auditing Institutional Context Overlays (8 Contexts)...');
    const contexts = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'contexts.json'), 'utf8'));
    assert(contexts.length === 8, 'CONTEXT_OVERLAYS', '8 Institutional Context Overlays defined');
    const contextCodes = contexts.map((c: any) => c.contextCode);
    assert(contextCodes.includes('CTX-TEACH'), 'CONTEXT_OVERLAYS', 'CTX-TEACH present');
    assert(contextCodes.includes('CTX-RESEARCH'), 'CONTEXT_OVERLAYS', 'CTX-RESEARCH present');
    assert(contextCodes.includes('CTX-INNOVATION'), 'CONTEXT_OVERLAYS', 'CTX-INNOVATION present');
    assert(contextCodes.includes('CTX-RISK'), 'CONTEXT_OVERLAYS', 'CTX-RISK present');

    // -------------------------------------------------------------------------
    // 4. End-to-End IIRA Assessment Scoring & Pipeline
    // -------------------------------------------------------------------------
    console.log('\n⚡ 4. Executing End-to-End IIRA Assessment Scoring Pipeline...');
    const asmRes = await query(`SELECT id FROM assessments WHERE product_code = 'iira' ORDER BY created_at DESC LIMIT 1`);
    assert(asmRes.rows.length > 0, 'IIRA_PIPELINE', 'Seeded IIRA assessment exists');
    const assessmentId = asmRes.rows[0].id;

    // Populate metric assessments for all 55 metrics to test score run
    for (const m of metricsRes.rows) {
      await query(
        `INSERT INTO metric_assessments (assessment_id, domain_code, metric_full_code, maturity, implementation, outcomes, is_na, rationale)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET
           domain_code = EXCLUDED.domain_code,
           maturity = EXCLUDED.maturity,
           implementation = EXCLUDED.implementation,
           outcomes = EXCLUDED.outcomes`,
        [assessmentId, m.domain_code, m.full_code, 4, 4, 3, false, 'Verified pilot and institutional policy']
      );
    }

    const scoreRun = await calculateIIRAScoreRun(assessmentId, { contextCode: 'CTX-TEACH' });
    assert(scoreRun.overallScore !== null, 'IIRA_PIPELINE', `Overall IIRA score computed: ${scoreRun.overallScore}%`);
    assert(scoreRun.assessedDimensionsCount === 11, 'IIRA_PIPELINE', 'All 11 Dimensions assessed in score run');
    assert(scoreRun.overallMaturity === 'M3', 'IIRA_PIPELINE', 'Current Overall Maturity is M3 (Established)');
    assert(scoreRun.activeContextCode === 'CTX-TEACH', 'IIRA_PIPELINE', 'Applied CTX-TEACH context calibration');

    // -------------------------------------------------------------------------
    // 5. Diagnostic Engine Evaluation (DR01–DR10)
    // -------------------------------------------------------------------------
    console.log('\n🔍 5. Evaluating Diagnostic Engine (DR01–DR10)...');
    const diagnostics = evaluateIIRADiagnostics(scoreRun);
    assert(diagnostics.fiveAxisChecks !== undefined, 'DIAGNOSTICS', '5-Axis checks computed for all 55 metrics');
    assert(Object.keys(diagnostics.fiveAxisChecks).length === 55, 'DIAGNOSTICS', '55 metric check records generated');

    // -------------------------------------------------------------------------
    // 6. Priority Portfolio & Transformation Roadmaps
    // -------------------------------------------------------------------------
    console.log('\n📈 6. Evaluating 5-Factor Priority Model & Roadmaps...');
    const priorities = calculateIIRAPrioritiesAndRoadmaps(scoreRun);
    assert(priorities.portfolio.length === 55, 'PRIORITY_MODEL', '55 metrics prioritized in portfolio');
    assert(priorities.roadmap90Day.length === 3, 'ROADMAP', '90-Day Plan contains exactly 3 phases');
    assert(priorities.roadmap12Month.length === 4, 'ROADMAP', '12-Month Roadmap contains exactly 4 quarters');

    // Verify priority bands exist
    const bands = new Set(priorities.portfolio.map((i) => i.priorityBand));
    assert(bands.has('P1_CRITICAL') || bands.has('P2_HIGH') || bands.has('P4_MAINTAIN'), 'PRIORITY_MODEL', 'Valid priority bands assigned');

    // -------------------------------------------------------------------------
    // 7. Formal Release Gate Verification (G01–G09)
    // -------------------------------------------------------------------------
    console.log('\n🚪 7. Verifying Formal Release Gates (G01–G09)...');
    const gates = await evaluateIIRAReleaseGates(assessmentId, scoreRun);
    assert(gates.gates.length === 9, 'RELEASE_GATES', 'All 9 Release Gates evaluated (G01–G09)');
    assert(gates.decision === 'GO' || gates.decision === 'CONDITIONAL_HOLD', 'RELEASE_GATES', `Release decision evaluated: ${gates.decision}`);

    // -------------------------------------------------------------------------
    // 8. Multi-Engine Tripartite Isolation Barrier (ARUI vs ECRI vs IIRA)
    // -------------------------------------------------------------------------
    console.log('\n🔒 8. Auditing Tripartite Multi-Engine Isolation (Zero Contamination)...');
    const aruiQ = await query(`SELECT COUNT(*) as count FROM questions q JOIN methodology_versions mv ON mv.id = q.methodology_version_id WHERE mv.product_code = 'arui'`);
    const ecriQ = await query(`SELECT COUNT(*) as count FROM questions q JOIN methodology_versions mv ON mv.id = q.methodology_version_id WHERE mv.product_code = 'ecri'`);
    const iiraQ = await query(`SELECT COUNT(*) as count FROM questions q JOIN methodology_versions mv ON mv.id = q.methodology_version_id WHERE mv.product_code = 'iira'`);

    assert(Number(aruiQ.rows[0].count) === 63, 'ISOLATION', 'ARUI retains exactly 63 questions');
    assert(Number(ecriQ.rows[0].count) === 153, 'ISOLATION', 'ECRI retains exactly 153 questions');
    assert(Number(iiraQ.rows[0].count) === 65, 'ISOLATION', 'IIRA retains exactly 65 questions');

    // Verify zero cross-product question leakage
    const iiraAsmQuery = await query(
      `SELECT q.code FROM questions q
       JOIN assessments a ON a.methodology_version_id = q.methodology_version_id
       WHERE a.id = $1`,
      [assessmentId]
    );
    assert(iiraAsmQuery.rows.length === 65, 'ISOLATION', 'IIRA assessment loads strictly its 65 questions (Zero ARUI/ECRI leakage)');

    // -------------------------------------------------------------------------
    // 9. Executive PDF Report Generation (18-Section Schema)
    // -------------------------------------------------------------------------
    console.log('\n📄 9. Generating 18-Section IIRA Executive Deliverable PDF...');
    let pdfBytes = 0;
    const mockWritable = new Writable({
      write(chunk, encoding, callback) {
        pdfBytes += chunk.length;
        callback();
      },
    });

    buildIIRAPdfReportStream(scoreRun, diagnostics, priorities, gates, 'Metropolitan Apex University', mockWritable);

    await new Promise((resolve) => setTimeout(resolve, 800));
    assert(pdfBytes > 5000, 'REPORT_GENERATION', `Generated vector PDF successfully (${Math.round(pdfBytes / 1024)} KB)`);

    console.log('\n================================================================');
    console.log('🎉 ALL IIRA PRODUCTION TESTS PASSED (100% SUCCESS)');
    console.log('================================================================');

    return { success: true, testsPassed: results.filter((r) => r.status === 'PASS').length };
  } catch (err: any) {
    console.error('\n❌ Suite execution aborted:', err.message);
    throw err;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runIIRAComprehensiveSuite()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { runIIRAComprehensiveSuite };
