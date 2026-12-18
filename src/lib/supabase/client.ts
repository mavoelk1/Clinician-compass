import { createBrowserClient } from "@supabase/ssr";

/** Supabase client for client components, signed in as the member through their session cookie. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
