import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { ApiErrorResponse, LeadSubmissionSuccess, SiteLocale } from "@/lib/api/contracts";
import { LeadValidationError, validateLeadSubmission } from "@/lib/api/lead-validation";
import { getLeadSecurityEnvironment, SupabaseEnvironmentError } from "@/lib/supabase/env";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WHATSAPP_NUMBER = "9647700067663";
const MAX_BODY_BYTES = 24 * 1024;

type CreatedLead = {
  id: string;
  reference: string;
  company_name_ar: string | null;
  company_name_en: string | null;
  need_label_ar: string;
  need_label_en: string;
};

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function errorResponse(status: number, body: ApiErrorResponse, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { ...privateHeaders, ...extraHeaders } });
}

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const requestOrigin = new URL(request.url).origin;
  if (origin === requestOrigin) return true;

  const allowed = (process.env.ALLOWED_PUBLIC_ORIGINS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return allowed.includes(origin);
}

function fingerprintRequest(request: NextRequest, pepper: string): string {
  const forwarded = request.headers.get("x-nf-client-connection-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const userAgent = request.headers.get("user-agent")?.slice(0, 240) ?? "unknown";
  return createHmac("sha256", pepper).update(`${forwarded}\n${userAgent}`).digest("hex");
}

function buildMessage(locale: SiteLocale, input: ReturnType<typeof validateLeadSubmission>, lead: CreatedLead): string {
  const empty = locale === "ar" ? "غير محدد" : "Not specified";
  const company = locale === "ar" ? lead.company_name_ar : lead.company_name_en;
  const need = locale === "ar" ? lead.need_label_ar : lead.need_label_en;

  if (locale === "ar") {
    return [
      "مرحبًا فريق مجموعة الريام،",
      `رقم الطلب: ${lead.reference}`,
      "أرغب في طلب خدمة، وهذه التفاصيل:",
      "",
      `الاسم: ${input.name}`,
      `المدينة/المنطقة: ${input.city}`,
      `نوع الاحتياج: ${need}`,
      `الشركة: ${company ?? "توجيه من فريق المجموعة"}`,
      `الخدمة: ${input.service || empty}`,
      `تفاصيل الطلب: ${input.details}`,
      `وقت التواصل المفضل: ${input.contactTime || empty}`,
      "",
      "أرجو التواصل معي لترتيب الخطوة التالية. شكرًا.",
    ].join("\n");
  }

  return [
    "Hello Al Riam Group,",
    `Request reference: ${lead.reference}`,
    "I would like to request a service. Here are the details:",
    "",
    `Name: ${input.name}`,
    `City/area: ${input.city}`,
    `Need: ${need}`,
    `Company: ${company ?? "Route by the group team"}`,
    `Service: ${input.service || empty}`,
    `Request details: ${input.details}`,
    `Preferred contact time: ${input.contactTime || empty}`,
    "",
    "Please contact me to arrange the next step. Thank you.",
  ].join("\n");
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return errorResponse(403, { error: "origin_not_allowed", message: "This origin is not allowed." });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return errorResponse(413, { error: "invalid_request", message: "Request body is too large." });
  }

  let input: ReturnType<typeof validateLeadSubmission>;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return errorResponse(413, { error: "invalid_request", message: "Request body is too large." });
    }
    input = validateLeadSubmission(JSON.parse(rawBody));
  } catch (error) {
    if (error instanceof LeadValidationError) {
      return errorResponse(error.code === "consent_required" ? 422 : 400, {
        error: error.code,
        message: error.code === "consent_required" ? "Privacy consent is required." : "Please review the submitted fields.",
        fieldErrors: error.fieldErrors,
      });
    }
    return errorResponse(400, { error: "invalid_request", message: "Invalid JSON request body." });
  }

  try {
    const { rateLimitPepper } = getLeadSecurityEnvironment();
    const fingerprintHash = fingerprintRequest(request, rateLimitPepper);
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase.rpc("create_public_lead", {
      p_payload: {
        locale: input.locale,
        need_slug: input.needSlug,
        company_slug: input.companySlug,
        service: input.service,
        name: input.name,
        city: input.city,
        details: input.details,
        contact_time: input.contactTime,
        consent: input.consent,
        privacy_version: input.privacyVersion,
        source_url: request.headers.get("referer")?.slice(0, 500) ?? null,
      },
      p_fingerprint_hash: fingerprintHash,
    });

    if (error) {
      if (error.message.includes("RATE_LIMITED")) {
        return errorResponse(
          429,
          { error: "rate_limited", message: "Too many requests. Please try again shortly.", retryAfterSeconds: 900 },
          { "Retry-After": "900" },
        );
      }
      if (error.message.includes("INVALID_LEAD")) {
        return errorResponse(400, { error: "invalid_request", message: "The selected company or service need is unavailable." });
      }

      console.error("Lead persistence failed", { code: error.code });
      return errorResponse(503, { error: "service_unavailable", message: "Request service is temporarily unavailable. Please retry; no data was sent." });
    }

    const lead = data as CreatedLead | null;
    if (!lead?.reference) {
      console.error("Lead persistence returned an invalid response");
      return errorResponse(503, { error: "service_unavailable", message: "Request service is temporarily unavailable. Please retry; no data was sent." });
    }

    const message = buildMessage(input.locale, input, lead);
    const response: LeadSubmissionSuccess = {
      reference: lead.reference,
      message,
      whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    };

    return NextResponse.json(response, { status: 201, headers: privateHeaders });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Unexpected lead API error", error);
    return errorResponse(503, {
      error: "service_unavailable",
      message: "Request service is not configured in this environment. No data was sent.",
    });
  }
}
