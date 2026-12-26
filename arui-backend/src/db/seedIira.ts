import { query } from './index.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IIRA_REGISTRY_DIR = path.join(__dirname, '../methodology/iira_registry');

export async function seedIira() {
  console.log('Seeding IIRA (Industry Integration Readiness Assessment) into PostgreSQL...');

  // 1. Seed Product
  await query(
    `INSERT INTO products (code, name, tagline, description, category, is_active)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (code) DO UPDATE SET
       name = EXCLUDED.name,
       tagline = EXCLUDED.tagline,
       description = EXCLUDED.description,
       is_active = EXCLUDED.is_active`,
    [
      'iira',
      'Industry Integration Readiness Assessment (IIRA)',
      'Comprehensive Benchmark for Industry Foresight, Partnerships, WIL, Innovation & Transformation',
      'An exhaustive, evidence-backed evaluation framework assessing higher education institutions across 11 critical dimensions of industry foresight, strategy, partnerships, integrated education, WIL, faculty engagement, research exchange, funded innovation, outcomes, adaptation, and global positioning.',
      'Higher Education',
      true,
    ]
  );
  console.log('Seeded IIRA in products table.');

  // 2. Seed Product Pricing, CTA, and Brand Configs
  await query(
    `INSERT INTO product_pricing (product_code, tier_name, currency, amount, is_active, features_json)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING`,
    [
      'iira',
      'Comprehensive Institutional Industry Integration Assessment',
      'USD',
      4999.00,
      true,
      JSON.stringify([
        '11 Dimensions Evaluation (Equal 9.09% Weights)',
        '55 Canonical Metrics Deep Dive',
        '25 Evidence Packs Traceability',
        'Deterministic Root-Cause Diagnostics (DR01–DR10)',
        'Multi-Factor Transformation Priority Portfolio (P1–P4)',
        'Actionable 90-Day & 12-Month Roadmaps',
        'Executive PDF Client Deliverable (18-Section Schema)',
      ]),
    ]
  );

  await query(
    `INSERT INTO cta_configs (product_code, cta_text, cta_link, cta_visibility)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT DO NOTHING`,
    ['iira', 'Begin Institutional IIRA Assessment', '/assessment/iira', true]
  );

  await query(
    `INSERT INTO brand_configs (product_code, header_text, footer_text, contact_email, contact_phone)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT DO NOTHING`,
    [
      'iira',
      'Industry Integration Readiness Assessment — Global Higher Education Advisory',
      'Confidential & Proprietary © IIRA Global Industry-Academia Integration Benchmark',
      'evaluations@iira.org',
      '+1 (800) 555-IIRA',
    ]
  );

  // 3. Seed Methodology Version 'iira-v3.0'
  const mvRes = await query(
    `INSERT INTO methodology_versions (product_code, version, name, is_active)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (version) DO UPDATE SET is_active = true, product_code = EXCLUDED.product_code
     RETURNING id`,
    ['iira', 'iira-v3.0', 'IIRA Master v3.0 - 11 Dimensions, 55 Metrics, 25 Evidence Packs', true]
  );
  const versionId = mvRes.rows[0].id;
  console.log(`Seeded IIRA methodology version iira-v3.0 with ID: ${versionId}`);

  // Load Registry JSON files
  const dimensions = JSON.parse(fs.readFileSync(path.join(IIRA_REGISTRY_DIR, 'dimensions.json'), 'utf8'));
  const capabilities = JSON.parse(fs.readFileSync(path.join(IIRA_REGISTRY_DIR, 'capabilities.json'), 'utf8'));
  const metrics = JSON.parse(fs.readFileSync(path.join(IIRA_REGISTRY_DIR, 'metrics.json'), 'utf8'));
  const evidencePacks = JSON.parse(fs.readFileSync(path.join(IIRA_REGISTRY_DIR, 'evidence_packs.json'), 'utf8'));
  const questions = JSON.parse(fs.readFileSync(path.join(IIRA_REGISTRY_DIR, 'questions.json'), 'utf8'));

  // Insert Domains
  for (let i = 0; i < dimensions.length; i++) {
    const d = dimensions[i];
    await query(
      `INSERT INTO domains (methodology_version_id, code, name, purpose, provisional_weight, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (methodology_version_id, code) DO UPDATE SET
         name = EXCLUDED.name,
         purpose = EXCLUDED.purpose,
         provisional_weight = EXCLUDED.provisional_weight`,
      [versionId, d.code, d.name, d.whatItMeasures, d.weightNormalized / 100, i + 1]
    );
  }
  console.log(`Seeded ${dimensions.length} IIRA Domains.`);

  // Insert Capabilities
  for (let i = 0; i < capabilities.length; i++) {
    const c = capabilities[i];
    const codeParts = c.capabilityId.split('-');
    const capCode = codeParts[1] || `C${i + 1}`;
    await query(
      `INSERT INTO capabilities (methodology_version_id, domain_code, code, full_code, name, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (methodology_version_id, full_code) DO UPDATE SET
         name = EXCLUDED.name`,
      [versionId, c.dimensionId, capCode, c.capabilityId, c.name, i + 1]
    );
  }
  console.log(`Seeded ${capabilities.length} IIRA Capabilities.`);

  // Insert Metrics
  for (let i = 0; i < metrics.length; i++) {
    const m = metrics[i];
    const capParts = m.capabilityId.split('-');
    const code = capParts[1] || `C${i + 1}`;
    await query(
      `INSERT INTO metrics (methodology_version_id, domain_code, code, full_code, name, display_name, explanation, what_measured, measurement_method, exposure, weight, has_outcome, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (methodology_version_id, full_code) DO UPDATE SET
         name = EXCLUDED.name,
         what_measured = EXCLUDED.what_measured,
         measurement_method = EXCLUDED.measurement_method,
         weight = EXCLUDED.weight`,
      [
        versionId,
        m.dimensionId,
        code,
        m.metricId,
        m.metricName,
        m.metricName,
        m.sourceDefinition,
        m.constructInclusionRule,
        `Unit: ${m.measurementUnit} | Num: ${m.numerator} | Denom: ${m.denominator} | Period: ${m.reportingPeriod}`,
        'High',
        1.0,
        m.outcomeEligibility !== 'Not applicable by construct',
        i + 1,
      ]
    );
  }
  console.log(`Seeded ${metrics.length} IIRA Canonical Metrics.`);

  // Insert Evidence Requirements (25 Packs)
  await query(`DELETE FROM evidence_requirements WHERE methodology_version_id = $1`, [versionId]);
  for (let i = 0; i < evidencePacks.length; i++) {
    const ep = evidencePacks[i];
    await query(
      `INSERT INTO evidence_requirements (methodology_version_id, domain_code, code, title, display_title, display_instruction, examples_json, quantity, requirement)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT DO NOTHING`,
      [
        versionId,
        'GLOBAL',
        ep.packId,
        ep.name,
        ep.name,
        ep.primaryPurpose,
        JSON.stringify({
          mandatoryProofPoints: ep.mandatoryProofPoints,
          preferredSourceTypes: ep.preferredSourceTypes,
          aiExtractionTargets: ep.aiExtractionTargets,
          weakEvidenceCriteria: ep.weakEvidenceNotSufficient,
        }),
        '1-3 traceable sources',
        'Mandatory for Scored Claims',
      ]
    );
  }
  console.log(`Seeded ${evidencePacks.length} IIRA Evidence Packs.`);

  // Insert Questions (65 Questions)
  await query(`DELETE FROM questions WHERE methodology_version_id = $1`, [versionId]);
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    await query(
      `INSERT INTO questions (methodology_version_id, domain_code, code, prompt, display_prompt, what_we_are_asking, what_should_i_provide, evidence_examples, why_this_matters, input_type, presentation_kind, role, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT DO NOTHING`,
      [
        versionId,
        q.dimensionId,
        q.questionId,
        q.questionText,
        q.questionText,
        q.proofReconciliationFocus,
        q.uploadRule,
        JSON.stringify(q.mappedPacks),
        `Capability ${q.capabilityId} evaluation`,
        q.evidenceRequired ? 'single_with_evidence' : 'single',
        'single_choice',
        'Diagnostic',
        i + 1,
      ]
    );
  }
  console.log(`Seeded ${questions.length} IIRA Assessment Questions.`);

  // Seed IIRA Users
  const passwordHash = await bcrypt.hash('admin123', 10);
  const assessorHash = await bcrypt.hash('assessor123', 10);

  await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role`,
    [null, 'admin@iira.org', passwordHash, 'Chief IIRA Platform Administrator', 'SUPER_ADMIN']
  );

  await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role`,
    [null, 'assessor@iira.org', assessorHash, 'Dr. Aris Thorne (Lead IIRA Assessor)', 'ASSESSOR']
  );
  console.log('Seeded IIRA users.');

  // Find or create Metropolitan Apex University for Demo
  const instRes = await query(`SELECT id FROM institutions WHERE slug = $1`, ['metropolitan-apex-university']);
  let instId: string;
  if (instRes.rows.length > 0) {
    instId = instRes.rows[0].id;
  } else {
    const newInst = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      ['Metropolitan Apex University', 'metropolitan-apex-university', 'India', 'Karnataka', 'Bengaluru Urban']
    );
    instId = newInst.rows[0].id;
  }

  // Create baseline IIRA assessment
  const iiraAsmRes = await query(
    `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    ['iira', instId, versionId, 'IIRA Institutional Industry Integration Assessment (2026)', 'COMPLETED', 'results', 'D11']
  );
  const iiraAssessmentId = iiraAsmRes.rows[0].id;
  console.log(`Created representative IIRA Assessment with ID: ${iiraAssessmentId}`);

  // Seed sample relationship maps for Apex University
  await query(
    `INSERT INTO iira_relationship_maps (assessment_id, organisation, organisation_type, sector, relationship_type, status, depth, last_active, primary_value, outcome, evidence_id)
     VALUES 
       ($1, 'Infosys Technologies Ltd', 'Corporation', 'IT & Software', 'Strategic Multi-Engagement', 'ACTIVE', 'Deep (Tier 1)', '2026-Q1', 'Curriculum co-design, 45 annual internships, Joint Cloud Lab', 'High employment conversion & placement', 'EP03-DOC-01'),
       ($1, 'Biocon Biologics', 'Corporation', 'Biotechnology', 'Applied Research & Placement', 'ACTIVE', 'Moderate (Tier 2)', '2025-Q4', 'Sponsored research and student industrial training', '3 joint patents filed', 'EP03-DOC-02'),
       ($1, 'Ather Energy', 'Scale-up', 'CleanTech / EV', 'Capstone Projects & Hiring', 'ACTIVE', 'Moderate (Tier 2)', '2026-Q1', 'EV battery management student capstones', '12 graduates hired into R&D', 'EP03-DOC-03')
     ON CONFLICT DO NOTHING`,
    [iiraAssessmentId]
  );

  // Seed sample future pipelines
  await query(
    `INSERT INTO iira_future_pipelines (assessment_id, sector_technology, time_horizon, target_organisation, organisation_type, why_relevant, desired_relationship, owner, target_date, status)
     VALUES 
       ($1, 'Semiconductor & Chip Design', '6-12 Months', 'Texas Instruments India', 'Multinational', 'New VLSI curriculum launch', 'Joint Lab & Masterclasses', 'Dean of Engineering', '2026-Q4', 'PLANNED'),
       ($1, 'Generative AI & Enterprise LLMs', '0-6 Months', 'Microsoft Research India', 'Multinational Research', 'AI Resilience alignment', 'Collaborative Research Grant', 'Director of Research', '2026-Q3', 'IN_DISCUSSIONS')
     ON CONFLICT DO NOTHING`,
    [iiraAssessmentId]
  );

  // Seed sample innovation pipelines
  await query(
    `INSERT INTO iira_innovation_pipelines (assessment_id, external_partner, problem_opportunity, university_team, funding_source, funding_type, stage, pilot_status, deployment_status, commercial_path, outcome, industry_value)
     VALUES 
       ($1, 'Apollo Hospitals', 'AI-assisted diabetic retinopathy triage', 'Dept of Biomedical Engineering', 'Industry Sponsored Grant', 'Direct Sponsor', 'DEPLOYED', 'COMPLETED_SUCCESS', 'ACTIVE_DEPLOYMENT', 'Non-exclusive royalty license', 'Deployed across 4 diagnostic centers', 'Improved early diagnosis throughput by 38%')
     ON CONFLICT DO NOTHING`,
    [iiraAssessmentId]
  );

  console.log('Seeded representative IIRA Assessment data.');
  return { success: true, versionId, assessmentId: iiraAssessmentId };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedIira()
    .then((res) => {
      console.log('IIRA seeding completed successfully:', res);
      process.exit(0);
    })
    .catch((err) => {
      console.error('IIRA seeding failed:', err);
      process.exit(1);
    });
}
