import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { canUseTool } from "@/lib/entitlements";
import type { PlanId } from "@/lib/plans";

const SIGNED_IN_ONLY = ["/account", "/profile", "/roadmap", "/coach"];

/**
 * Refreshes the Supabase session cookie on each navigation, keeps signed-out users out of member pages,
 * and sends members to pricing when their plan doesn't include a tool.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(toSet, headers) {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub as string | undefined;
  const path = request.nextUrl.pathname;
  const isTool = path.startsWith("/tools/");
  const needsLogin = SIGNED_IN_ONLY.some((p) => path.startsWith(p)) || (isTool && !canUseTool(path, null));

  if (needsLogin && !userId) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (isTool && userId && !canUseTool(path, null)) {
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plan, status")
      .eq("user_id", userId)
      .maybeSingle();
    const active = sub?.status === "active" || sub?.status === "trialing";
    if (!canUseTool(path, active ? (sub?.plan as PlanId) : null)) {
      const url = request.nextUrl.clone();
      url.pathname = "/pricing";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook).*)"],
};
