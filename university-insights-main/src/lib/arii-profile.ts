import type { ChoiceOption } from "@/lib/catalogue";
import type {
  ProfileFieldDefinition,
  ProfileStepDefinition,
  ProfileValue,
  ProfileValues,
} from "@/api/types";

export function isProfileValueFilled(v: ProfileValue | undefined): boolean {
  if (v === null || v === undefined) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "number") return Number.isFinite(v);
  return String(v).trim().length > 0;
}

export function getDefaultNumberBounds(field: ProfileFieldDefinition): {
  min: number;
  max?: number;
} {
  const fallbackById: Record<string, { min: number; max?: number }> = {
    IP07: { min: 1000, max: new Date().getFullYear() },
    IP08: { min: 1 },
    IP09: { min: 1 },
    IP10: { min: 1 },
    IP11: { min: 0 },
    IP12: { min: 0 },
    IP13: { min: 0 },
  };
  const defaults = fallbackById[field.id] ?? { min: 0 };
  return {
    min: field.min ?? defaults.min,
    ...(field.max !== undefined
      ? { max: field.max }
      : defaults.max !== undefined
        ? { max: defaults.max }
        : {}),
  };
}

export function resolveFieldOptions(
  field: ProfileFieldDefinition,
  values: ProfileValues,
  districtOptions: ChoiceOption[],
): ChoiceOption[] {
  if (field.dependsOn) {
    const parentVal = values[field.dependsOn];
    if (typeof parentVal === "string" && parentVal.trim().length > 0) {
      return districtOptions;
    }
    return [];
  }
  return field.options ?? [];
}

export function validateProfileField(
  field: ProfileFieldDefinition,
  value: ProfileValue | undefined,
  values: ProfileValues,
  districtOptions: ChoiceOption[],
): string | null {
  const missing = !isProfileValueFilled(value);

  if (field.dependsOn && field.required) {
    const parentValue = values[field.dependsOn];
    if (!isProfileValueFilled(parentValue)) {
      return `Select ${field.dependsOn === "IP04" ? "State" : field.dependsOn} before choosing ${field.label.toLowerCase()}.`;
    }
  }

  if (missing) {
    return field.required ? `${field.label} is required.` : null;
  }

  if (field.type === "text") {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (field.required && trimmed.length < 2) {
      return `${field.label} must be at least 2 characters.`;
    }
    return null;
  }

  if (field.type === "number") {
    const num = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      return `${field.label} must be a valid whole number.`;
    }
    const { min, max } = getDefaultNumberBounds(field);
    if (num < min) {
      return `${field.label} must be at least ${min}.`;
    }
    if (max !== undefined && num > max) {
      return `${field.label} must be ${max} or earlier.`;
    }
    return null;
  }

  if (field.type === "dropdown") {
    const opts = resolveFieldOptions(field, values, districtOptions);
    if (opts.length > 0 && typeof value === "string" && !opts.some((o) => o.value === value)) {
      return `Please select a valid option for ${field.label.toLowerCase()}.`;
    }
  }

  return null;
}

export function validateProfileStep(
  step: ProfileStepDefinition,
  values: ProfileValues,
  districtOptions: ChoiceOption[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of step.fields) {
    const err = validateProfileField(field, values[field.id], values, districtOptions);
    if (err) errors[field.id] = err;
  }
  return errors;
}

export function filterPersistableProfileValues(
  steps: ProfileStepDefinition[],
  values: ProfileValues,
  districtOptions: ChoiceOption[],
): ProfileValues {
  const out: ProfileValues = {};
  const fieldMap = new Map<string, ProfileFieldDefinition>();
  for (const step of steps) {
    for (const f of step.fields) fieldMap.set(f.id, f);
  }
  for (const [key, val] of Object.entries(values)) {
    const field = fieldMap.get(key);
    if (!field) {
      out[key] = val;
      continue;
    }
    if (val === null || val === undefined || val === "") {
      out[key] = val;
      continue;
    }
    if (field.type === "number" || field.type === "dropdown") {
      if (validateProfileField(field, val, values, districtOptions) !== null) {
        continue;
      }
    }
    out[key] = val;
  }
  return out;
}

export function computeProfileCompleteness(
  steps: ProfileStepDefinition[],
  values: ProfileValues,
  districtOptions: ChoiceOption[],
): {
  totalFields: number;
  filledTotalCount: number;
  requiredCount: number;
  requiredValidCount: number;
  completenessScore: number;
} {
  const allFields = steps.flatMap((s) => s.fields);
  const totalFields = allFields.length;
  const filledTotalCount = allFields.filter((f) => isProfileValueFilled(values[f.id])).length;
  const requiredFields = allFields.filter((f) => f.required);
  const requiredValidCount = requiredFields.filter(
    (f) => validateProfileField(f, values[f.id], values, districtOptions) === null,
  ).length;
  const completenessScore = requiredFields.length
    ? Math.round((requiredValidCount / requiredFields.length) * 100)
    : 0;
  return {
    totalFields,
    filledTotalCount,
    requiredCount: requiredFields.length,
    requiredValidCount,
    completenessScore,
  };
}
