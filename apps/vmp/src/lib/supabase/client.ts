import { createBrowserClient } from "@supabase/ssr";

// Generic type parameter will be added once `supabase gen types` is available
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
