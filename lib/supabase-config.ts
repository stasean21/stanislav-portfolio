import { getPublicEnv, getServerEnv } from "@/lib/env";

export function getSupabaseBrowserConfig() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
  };
}

export function getSupabaseServerConfig() {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getServerEnv();

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    serviceRoleKey: supabaseServiceRoleKey,
  };
}
