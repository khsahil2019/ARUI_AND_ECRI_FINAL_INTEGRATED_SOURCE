import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const IIRA_REGISTRY_PATH = path.join(__dirname, '../../methodology/iira_registry');

export const IIRA_METADATA = {
  code: 'iira',
  name: 'Industry Integration Readiness Assessment',
  shortTitle: 'IIRA',
  version: 'iira-v3.0',
  tagline: 'Comprehensive Institutional Benchmark for Industry Foresight, Partnerships, WIL, Innovation & Transformation',
  dimensionsCount: 11,
  capabilitiesCount: 55,
  metricsCount: 55,
  evidencePacksCount: 25,
  questionsCount: 65,
  contextsCount: 8,
  diagnosticRulesCount: 10,
  releaseGatesCount: 9,
  reportSectionsCount: 18,
};
