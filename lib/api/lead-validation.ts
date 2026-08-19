import type { LeadSubmissionInput } from "./contracts";

export class LeadValidationError extends Error {
  constructor(
    readonly code: "invalid_request" | "consent_required",
    readonly fieldErrors: Partial<Record<keyof LeadSubmissionInput, string>>,
  ) {
    super(code);
    this.name = "LeadValidationError";
  }
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const forbiddenControls = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u;

function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
}

function validateText(
  field: keyof LeadSubmissionInput,
  value: unknown,
  min: number,
  max: number,
  errors: Partial<Record<keyof LeadSubmissionInput, string>>,
  required = true,
): string {
  const text = cleanText(value);
  if (!text && !required) return "";
  if (text.length < min || text.length > max || forbiddenControls.test(text)) {
    errors[field] = `Must contain between ${min} and ${max} valid characters.`;
  }
  return text;
}

export function validateLeadSubmission(value: unknown): LeadSubmissionInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new LeadValidationError("invalid_request", {});
  }

  const input = value as Record<string, unknown>;
  const errors: Partial<Record<keyof LeadSubmissionInput, string>> = {};
  const locale = input.locale === "en" ? "en" : input.locale === "ar" ? "ar" : null;
  if (!locale) errors.locale = "Locale must be ar or en.";

  const needSlug = cleanText(input.needSlug).toLowerCase();
  if (!slugPattern.test(needSlug) || needSlug.length > 64) errors.needSlug = "Invalid need identifier.";

  const rawCompanySlug = cleanText(input.companySlug).toLowerCase();
  const companySlug = rawCompanySlug === "" || rawCompanySlug === "unsure" ? null : rawCompanySlug;
  if (companySlug && (!slugPattern.test(companySlug) || companySlug.length > 64)) {
    errors.companySlug = "Invalid company identifier.";
  }

  const name = validateText("name", input.name, 2, 100, errors);
  const city = validateText("city", input.city, 2, 120, errors);
  const details = validateText("details", input.details, 10, 2000, errors);
  const service = validateText("service", input.service, 0, 160, errors, false);
  const contactTime = validateText("contactTime", input.contactTime, 0, 120, errors, false);
  const privacyVersion = validateText("privacyVersion", input.privacyVersion, 1, 32, errors);

  if (input.consent !== true) errors.consent = "Consent is required.";
  if (cleanText(input.website)) errors.website = "Invalid request.";

  if (Object.keys(errors).length > 0) {
    throw new LeadValidationError(input.consent === true ? "invalid_request" : "consent_required", errors);
  }

  return {
    locale: locale!,
    needSlug,
    companySlug,
    service,
    name,
    city,
    details,
    contactTime,
    consent: true,
    privacyVersion,
  };
}
