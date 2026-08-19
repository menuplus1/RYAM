import { createClient } from "@supabase/supabase-js";
import { getServerSupabaseEnvironment } from "./env";

export function createSupabaseServiceClient() {
  const { url, secretKey } = getServerSupabaseEnvironment();

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
    global: {
      headers: { "X-Client-Info": "al-riam-site-server" },
    },
  });
}
