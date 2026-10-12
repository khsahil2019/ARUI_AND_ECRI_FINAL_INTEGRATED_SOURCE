import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  validateQuestionEvidenceContent,
  type AssessmentContentRow,
} from '../modules/evidence/guard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runValidation() {
  console.log('--- VALIDATING ARUI & ECRI DOC5 CONTENT REGISTRIES ---');

  const aruiPath = path.resolve(__dirname, '../methodology/registry/pl_question_bank_v2.json');
  const ecriPath = path.resolve(__dirname, '../methodology/ecri_registry/pl_question_bank_v2.json');

  const aruiData = JSON.parse(fs.readFileSync(aruiPath, 'utf8'));
  const ecriData = JSON.parse(fs.readFileSync(ecriPath, 'utf8'));

  // 1. Validate ARUI Content
  const aruiRows: AssessmentContentRow[] = aruiData.map((d: any) => ({
    domainOrDimensionId: d.domainCode,
    metricId: d.metricCode,
    question: d.plainLanguageQuestion,
    clarification: d.clarification,
    evidenceRequest: d.evidenceRequest,
  }));

  const aruiErrors = validateQuestionEvidenceContent(aruiRows, 143);
  if (aruiErrors.length > 0) {
    console.error('❌ ARUI Content Validation Errors:', aruiErrors);
    process.exit(1);
  }
  console.log(`✅ ARUI: 143/143 plain-language questions and evidence requests verified successfully.`);

  // 2. Validate ECRI Content
  const ecriRows: AssessmentContentRow[] = ecriData.map((d: any) => ({
    domainOrDimensionId: d.domainCode,
    metricId: d.metricCode,
    question: d.plainLanguageQuestion,
    clarification: d.clarification,
    evidenceRequest: d.evidenceRequest,
  }));

  const ecriErrors = validateQuestionEvidenceContent(ecriRows, 132);
  if (ecriErrors.length > 0) {
    console.error('❌ ECRI Content Validation Errors:', ecriErrors);
    process.exit(1);
  }
  console.log(`✅ ECRI: 132/132 plain-language questions and evidence requests verified successfully.`);

  console.log('🎉 ALL CONTENT ROWS COMPLY WITH METHODOLOGY RULES!');
}

runValidation().catch((err) => {
  console.error(err);
  process.exit(1);
});
