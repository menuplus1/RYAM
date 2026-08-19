export class SupabaseEnvironmentError extends Error {
  constructor(message = "Supabase is not configured for this environment.") {
    super(message);
    this.name = "SupabaseEnvironmentError";
  }
}

function requireValue(name: string, value: string | undefined): string {
  const normalized = value?.trim();
  if (!normalized) throw new SupabaseEnvironmentError(`Missing ${name}.`);
  return normalized;
}

function validateUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new SupabaseEnvironmentError("Invalid NEXT_PUBLIC_SUPABASE_URL.");
  }

  if (url.protocol !== "https:" && url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
    throw new SupabaseEnvironmentError("Supabase URL must use HTTPS outside local development.");
  }

  return url.toString().replace(/\/$/, "");
}

export function getPublicSupabaseEnvironment() {
  const url = validateUrl(
    requireValue("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  );
  const publishableKey = requireValue(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  return { url, publishableKey } as const;
}

export function getServerSupabaseEnvironment() {
  const publicEnvironment = getPublicSupabaseEnvironment();
  const secretKey = requireValue(
    "SUPABASE_SECRET_KEY",
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY,
  );

  return { ...publicEnvironment, secretKey } as const;
}

export function getLeadSecurityEnvironment() {
  return {
    rateLimitPepper: requireValue("LEAD_RATE_LIMIT_PEPPER", process.env.LEAD_RATE_LIMIT_PEPPER),
  } as const;
}

export function isSupabaseConfigured(): boolean {
  try {
    getPublicSupabaseEnvironment();
    return true;
  } catch {
    return false;
  }
}
