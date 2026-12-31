export * from './arui/index.js';
export * from './ecri/index.js';
export * from './iira/index.js';

export type AssessmentEngine =
  | 'arii'
  | 'arui'
  | 'ecri'
  | 'iira'
  | 'rri'
  | 'ieri'
  | 'tli'
  | 'fri'
  | 'dmi'
  | 'lgi'
  | 'geci'
  | 'qai';

export const ALL_MIRA_ENGINE_CODES = [
  'ARII',
  'ECRI',
  'IIRA',
  'RRI',
  'IERI',
  'TLI',
  'FRI',
  'DMI',
  'LGI',
  'GECI',
  'QAI',
] as const;

export type MiraEngineCode = (typeof ALL_MIRA_ENGINE_CODES)[number];

export function toMiraEngineCode(raw?: string | null): MiraEngineCode {
  const val = String(raw || '').trim().toUpperCase();
  if (val === 'ARUI' || val === 'ARII') return 'ARII';
  if ((ALL_MIRA_ENGINE_CODES as readonly string[]).includes(val)) {
    return val as MiraEngineCode;
  }
  return 'ARII';
}

export function normalizeProductCode(raw?: string | null): 'arui' | 'ecri' | 'iira' {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'ecri') return 'ecri';
  if (val === 'iira') return 'iira';
  return 'arui';
}

export function normalizeAnyEngineSlug(raw?: string | null): string {
  const val = String(raw || '').trim().toLowerCase();
  if (!val || val === 'arii' || val === 'arui') return 'arui';
  return val;
}

export function sameEngine(a?: string | null, b?: string | null): boolean {
  return toMiraEngineCode(a) === toMiraEngineCode(b);
}

export function displayEngineCode(raw?: string | null): string {
  return toMiraEngineCode(raw);
}

export function displayRouteSlug(raw?: string | null): string {
  return toMiraEngineCode(raw).toLowerCase();
}
