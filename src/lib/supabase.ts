import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function decodeJwtPayload(token: string): { role?: string } | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );

    return JSON.parse(globalThis.atob(padded)) as { role?: string };
  } catch {
    return null;
  }
}

function getPublicSupabaseConfig() {
  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!supabaseAnonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  if (!supabaseAnonKey.startsWith("eyJ")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY must be the Supabase anon JWT key");
  }

  const payload = decodeJwtPayload(supabaseAnonKey);
  if (payload?.role === "service_role") {
    throw new Error("Never expose SUPABASE_SERVICE_ROLE_KEY as NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return { supabaseUrl, supabaseAnonKey };
}

export function createBrowserSupabaseClient() {
  const config = getPublicSupabaseConfig();

  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  });
}

const globalForSupabase = globalThis as unknown as {
  _supabaseInstance: ReturnType<typeof createBrowserSupabaseClient>;
};

export function getBrowserSupabaseClient() {
  if (process.env.NODE_ENV !== "production") {
    if (!globalForSupabase._supabaseInstance) {
      globalForSupabase._supabaseInstance = createBrowserSupabaseClient();
    }
    return globalForSupabase._supabaseInstance;
  } else {
    // In production, safe to create instance normally or reuse a local singleton
    let _instance: ReturnType<typeof createBrowserSupabaseClient> | null = null;
    if (!_instance) {
      _instance = createBrowserSupabaseClient();
    }
    return _instance;
  }
}

export const supabase = getBrowserSupabaseClient();