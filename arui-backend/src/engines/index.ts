export * from './arui/index.js';
export * from './ecri/index.js';
export * from './iira/index.js';

export type AssessmentEngine = 'arii' | 'arui' | 'ecri' | 'iira';

export function normalizeProductCode(raw?: string | null): 'arui' | 'ecri' | 'iira' {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'ecri') return 'ecri';
  if (val === 'iira') return 'iira';
  return 'arui';
}

export function sameEngine(a?: string | null, b?: string | null): boolean {
  return normalizeProductCode(a) === normalizeProductCode(b);
}

export function displayEngineCode(raw?: string | null): 'ARII' | 'ECRI' | 'IIRA' {
  const code = normalizeProductCode(raw);
  if (code === 'ecri') return 'ECRI';
  if (code === 'iira') return 'IIRA';
  return 'ARII';
}

export function displayRouteSlug(raw?: string | null): 'arii' | 'ecri' | 'iira' {
  const code = normalizeProductCode(raw);
  if (code === 'ecri') return 'ecri';
  if (code === 'iira') return 'iira';
  return 'arii';
}
