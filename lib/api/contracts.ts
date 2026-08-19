export type SiteLocale = "ar" | "en";

export type LeadSubmissionInput = {
  locale: SiteLocale;
  needSlug: string;
  companySlug?: string | null;
  service?: string;
  name: string;
  city: string;
  details: string;
  contactTime?: string;
  consent: true;
  privacyVersion: string;
  website?: string;
};

export type LeadSubmissionSuccess = {
  reference: string;
  whatsappUrl: string;
  message: string;
};

export type ApiErrorCode =
  | "invalid_request"
  | "consent_required"
  | "rate_limited"
  | "origin_not_allowed"
  | "service_unavailable";

export type ApiErrorResponse = {
  error: ApiErrorCode;
  message: string;
  fieldErrors?: Partial<Record<keyof LeadSubmissionInput, string>>;
  retryAfterSeconds?: number;
};

export type LeadStatus =
  | "new"
  | "assigned"
  | "contacted"
  | "qualified"
  | "converted"
  | "unqualified"
  | "lost";

export type QuoteStatus =
  | "not_requested"
  | "requested"
  | "preparing"
  | "sent"
  | "accepted"
  | "rejected"
  | "expired";

export type ProjectStatus = "planned" | "active" | "on_hold" | "completed" | "cancelled";

export type RpcResult<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } };
