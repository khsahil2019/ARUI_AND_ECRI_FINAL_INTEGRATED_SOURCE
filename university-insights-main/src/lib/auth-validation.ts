export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const INSTITUTION_NAME_MIN_LENGTH = 2;
export const INSTITUTION_NAME_MAX_LENGTH = 200;
export const USER_NAME_MIN_LENGTH = 2;
export const USER_NAME_MAX_LENGTH = 120;
export const EMAIL_MAX_LENGTH = 254;
export const DESIGNATION_MAX_LENGTH = 120;

export const ALLOWED_PRODUCT_CODES = ["arii", "arui", "ecri", "iira"] as const;

const LOCAL_EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i;
const DOMAIN_EMAIL_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const CONTROL_OR_ANGLE_RE = /[<>]|[\u0000-\u001F\u007F]/;
const UNICODE_LETTER_RE = /\p{L}/u;
const PHONE_FORMAT_RE = /^[+\d\s().-]{7,25}$/;

export type FieldValidationResult<T = string> =
  | { ok: true; value: T }
  | { ok: false; error: string; message: string };

export interface PasswordRuleChecks {
  minLength: boolean;
  maxLength: boolean;
  noWhitespace: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

export interface ValidatedRegistrationData {
  institutionName: string;
  name: string;
  email: string;
  password: string;
  designation: string | null;
  phone: string | null;
  productCode: string;
}

export type RegistrationFieldName =
  | "institutionName"
  | "name"
  | "email"
  | "password"
  | "confirmPassword"
  | "designation"
  | "phone"
  | "productCode";

export type RegistrationValidationResult =
  | { ok: true; data: ValidatedRegistrationData }
  | {
      ok: false;
      error: string;
      message: string;
      fieldErrors: Partial<Record<RegistrationFieldName, string>>;
    };

/**
 * Evaluates each security policy criterion on a candidate password.
 */
export function getPasswordRuleChecks(password: string): PasswordRuleChecks {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    maxLength: password.length <= PASSWORD_MAX_LENGTH,
    noWhitespace: !/\s/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[^A-Za-z0-9\s]/.test(password),
  };
}

/**
 * Validates an institution name (non-empty, 2-200 chars, contains letters, no control/angle chars).
 */
export function validateInstitutionName(raw: unknown): FieldValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, error: "INSTITUTION_NAME_REQUIRED", message: "Institution name is required." };
  }
  const value = raw.trim();
  if (!value) {
    return { ok: false, error: "INSTITUTION_NAME_REQUIRED", message: "Institution name is required." };
  }
  if (value.length < INSTITUTION_NAME_MIN_LENGTH) {
    return {
      ok: false,
      error: "INVALID_INSTITUTION_NAME",
      message: `Institution name must be at least ${INSTITUTION_NAME_MIN_LENGTH} characters long.`,
    };
  }
  if (value.length > INSTITUTION_NAME_MAX_LENGTH) {
    return {
      ok: false,
      error: "INVALID_INSTITUTION_NAME",
      message: `Institution name must not exceed ${INSTITUTION_NAME_MAX_LENGTH} characters.`,
    };
  }
  if (CONTROL_OR_ANGLE_RE.test(value) || !UNICODE_LETTER_RE.test(value)) {
    return {
      ok: false,
      error: "INVALID_INSTITUTION_NAME",
      message: "Institution name must contain valid text with at least one letter.",
    };
  }
  return { ok: true, value };
}

/**
 * Validates an authorized contact or user display name (non-empty, 2-120 chars, contains letters).
 */
export function validateUserName(
  raw: unknown,
  label = "Authorized contact name",
): FieldValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, error: "USER_NAME_REQUIRED", message: `${label} is required.` };
  }
  const value = raw.trim();
  if (!value) {
    return { ok: false, error: "USER_NAME_REQUIRED", message: `${label} is required.` };
  }
  if (value.length < USER_NAME_MIN_LENGTH) {
    return {
      ok: false,
      error: "INVALID_USER_NAME",
      message: `${label} must be at least ${USER_NAME_MIN_LENGTH} characters long.`,
    };
  }
  if (value.length > USER_NAME_MAX_LENGTH) {
    return {
      ok: false,
      error: "INVALID_USER_NAME",
      message: `${label} must not exceed ${USER_NAME_MAX_LENGTH} characters.`,
    };
  }
  if (CONTROL_OR_ANGLE_RE.test(value) || !UNICODE_LETTER_RE.test(value)) {
    return {
      ok: false,
      error: "INVALID_USER_NAME",
      message: `${label} must contain valid text with at least one letter.`,
    };
  }
  return { ok: true, value };
}

/**
 * Validates and normalizes an email address (trimmed lowercase, RFC-safe local/domain structure with TLD).
 */
export function validateEmail(raw: unknown): FieldValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, error: "EMAIL_REQUIRED", message: "Institutional email address is required." };
  }
  const value = raw.trim().toLowerCase();
  if (!value) {
    return { ok: false, error: "EMAIL_REQUIRED", message: "Institutional email address is required." };
  }
  if (value.length > EMAIL_MAX_LENGTH) {
    return {
      ok: false,
      error: "INVALID_EMAIL",
      message: "Please provide a valid institutional email address.",
    };
  }
  const parts = value.split("@");
  if (parts.length !== 2) {
    return {
      ok: false,
      error: "INVALID_EMAIL",
      message: "Please provide a valid institutional email address.",
    };
  }
  const [localPart, domainPart] = parts;
  if (
    !localPart ||
    localPart.length > 64 ||
    !LOCAL_EMAIL_RE.test(localPart) ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !domainPart ||
    !DOMAIN_EMAIL_RE.test(domainPart)
  ) {
    return {
      ok: false,
      error: "INVALID_EMAIL",
      message: "Please provide a valid institutional email address.",
    };
  }
  return { ok: true, value };
}

/**
 * Validates a new password against length (>=8, <=128), no whitespace, and 4-class complexity rules.
 */
export function validatePassword(
  raw: unknown,
  label: "Password" | "New password" = "Password",
): FieldValidationResult {
  if (typeof raw !== "string" || raw.length === 0 || raw.trim().length === 0) {
    return { ok: false, error: "PASSWORD_REQUIRED", message: `${label} is required.` };
  }

  const checks = getPasswordRuleChecks(raw);
  if (!checks.noWhitespace) {
    return {
      ok: false,
      error: "INVALID_PASSWORD_FORMAT",
      message: `${label} must not contain spaces or whitespace characters.`,
    };
  }
  if (!checks.minLength) {
    return {
      ok: false,
      error: "PASSWORD_TOO_SHORT",
      message: `${label} must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
    };
  }
  if (!checks.maxLength) {
    return {
      ok: false,
      error: "PASSWORD_TOO_LONG",
      message: `${label} must not exceed ${PASSWORD_MAX_LENGTH} characters.`,
    };
  }
  if (!checks.hasUppercase || !checks.hasLowercase || !checks.hasNumber || !checks.hasSpecialChar) {
    return {
      ok: false,
      error: "WEAK_PASSWORD",
      message: `${label} must include at least one uppercase letter, one lowercase letter, one number, and one special character.`,
    };
  }

  return { ok: true, value: raw };
}

/**
 * Validates the complete registration payload consistently across frontend forms and backend API.
 */
export function validateRegistrationInput(
  rawBody: unknown,
  options?: { defaultProductCode?: string; requireConfirmPassword?: boolean },
): RegistrationValidationResult {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      ok: false,
      error: "VALIDATION_FAILED",
      message: "Institution name, authorized contact name, institutional email, and password are required.",
      fieldErrors: {},
    };
  }

  const body = rawBody as Record<string, unknown>;
  const fieldErrors: Partial<Record<RegistrationFieldName, string>> = {};
  const errorEntries: Array<{ field: RegistrationFieldName; code: string; message: string }> = [];

  const instRes = validateInstitutionName(body["institutionName"]);
  if (!instRes.ok) {
    fieldErrors.institutionName = instRes.message;
    errorEntries.push({ field: "institutionName", code: instRes.error, message: instRes.message });
  }

  const nameRes = validateUserName(body["name"]);
  if (!nameRes.ok) {
    fieldErrors.name = nameRes.message;
    errorEntries.push({ field: "name", code: nameRes.error, message: nameRes.message });
  }

  const emailRes = validateEmail(body["email"]);
  if (!emailRes.ok) {
    fieldErrors.email = emailRes.message;
    errorEntries.push({ field: "email", code: emailRes.error, message: emailRes.message });
  }

  const passwordRes = validatePassword(body["password"], "Password");
  if (!passwordRes.ok) {
    fieldErrors.password = passwordRes.message;
    errorEntries.push({ field: "password", code: passwordRes.error, message: passwordRes.message });
  }

  const rawConfirmPassword = body["confirmPassword"];
  if (options?.requireConfirmPassword || rawConfirmPassword !== undefined) {
    if (typeof rawConfirmPassword !== "string" || rawConfirmPassword !== body["password"]) {
      const msg = "Passwords do not match. Please ensure both passwords match.";
      fieldErrors.confirmPassword = msg;
      errorEntries.push({ field: "confirmPassword", code: "PASSWORD_MISMATCH", message: msg });
    }
  }

  let cleanDesignation: string | null = null;
  const rawDesignation = body["designation"];
  if (rawDesignation !== undefined && rawDesignation !== null) {
    if (typeof rawDesignation !== "string") {
      const msg = "Designation must be a valid text string.";
      fieldErrors.designation = msg;
      errorEntries.push({ field: "designation", code: "INVALID_DESIGNATION", message: msg });
    } else {
      const trimmed = rawDesignation.trim();
      if (trimmed.length > DESIGNATION_MAX_LENGTH || CONTROL_OR_ANGLE_RE.test(trimmed)) {
        const msg = `Designation must be plain text of at most ${DESIGNATION_MAX_LENGTH} characters.`;
        fieldErrors.designation = msg;
        errorEntries.push({ field: "designation", code: "INVALID_DESIGNATION", message: msg });
      } else if (trimmed) {
        cleanDesignation = trimmed;
      }
    }
  }

  let cleanPhone: string | null = null;
  const rawPhone = body["phone"];
  if (rawPhone !== undefined && rawPhone !== null) {
    if (typeof rawPhone !== "string") {
      const msg = "Phone number must be a valid string.";
      fieldErrors.phone = msg;
      errorEntries.push({ field: "phone", code: "INVALID_PHONE", message: msg });
    } else {
      const trimmed = rawPhone.trim();
      if (trimmed) {
        const digitsCount = trimmed.replace(/\D/g, "").length;
        if (!PHONE_FORMAT_RE.test(trimmed) || digitsCount < 7 || digitsCount > 15) {
          const msg = "Please provide a valid contact phone number (7-15 digits).";
          fieldErrors.phone = msg;
          errorEntries.push({ field: "phone", code: "INVALID_PHONE", message: msg });
        } else {
          cleanPhone = trimmed;
        }
      }
    }
  }

  let cleanProductCode = (options?.defaultProductCode || "ecri").toLowerCase();
  const rawProductCode = body["productCode"];
  if (rawProductCode !== undefined && rawProductCode !== null && rawProductCode !== "") {
    if (typeof rawProductCode !== "string") {
      const msg = "Invalid assessment product code.";
      fieldErrors.productCode = msg;
      errorEntries.push({ field: "productCode", code: "INVALID_PRODUCT_CODE", message: msg });
    } else {
      const normalized = rawProductCode.trim().toLowerCase();
      if (!(ALLOWED_PRODUCT_CODES as readonly string[]).includes(normalized)) {
        const msg = "Product code must be one of: arii, ecri, or iira.";
        fieldErrors.productCode = msg;
        errorEntries.push({ field: "productCode", code: "INVALID_PRODUCT_CODE", message: msg });
      } else {
        cleanProductCode = normalized;
      }
    }
  }

  if (errorEntries.length > 0 || !instRes.ok || !nameRes.ok || !emailRes.ok || !passwordRes.ok) {
    const requiredMissingCount = errorEntries.filter((e) => e.code.endsWith("_REQUIRED")).length;
    const primary = errorEntries[0] ?? {
      code: "VALIDATION_FAILED",
      message: "Institution name, authorized contact name, institutional email, and password are required.",
    };
    return {
      ok: false,
      error: requiredMissingCount > 0 ? "VALIDATION_FAILED" : primary.code,
      message:
        requiredMissingCount >= 2
          ? "Institution name, authorized contact name, institutional email, and password are required."
          : primary.message,
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      institutionName: instRes.value,
      name: nameRes.value,
      email: emailRes.value,
      password: passwordRes.value,
      designation: cleanDesignation,
      phone: cleanPhone,
      productCode: cleanProductCode,
    },
  };
}
