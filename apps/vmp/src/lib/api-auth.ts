import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/auth";
import { hasMinRole } from "@/lib/auth";

interface ApiAuthResult {
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
  userId: string;
  role: AppRole;
}

/**
 * Authenticate API requests and enforce role-based access.
 * Returns the supabase client, user ID, and role on success.
 * Returns a NextResponse error on failure (caller must check and return it).
 */
export async function requireApiAuth(
  minRole: AppRole = "backoffice",
): Promise<ApiAuthResult | NextResponse> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Nicht authentifiziert" },
      { status: 401 },
    );
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("role")
    .eq("id", user.id)
    .single<{ role: string }>();

  if (!profile) {
    return NextResponse.json(
      { error: "Benutzerprofil nicht gefunden" },
      { status: 403 },
    );
  }

  const role = profile.role as AppRole;

  if (!hasMinRole(role, minRole)) {
    return NextResponse.json(
      { error: "Keine Berechtigung" },
      { status: 403 },
    );
  }

  return { supabase, userId: user.id, role };
}

/**
 * Type guard: checks if the result is an error response.
 */
export function isApiError(
  result: ApiAuthResult | NextResponse,
): result is NextResponse {
  return result instanceof NextResponse;
}

/**
 * Safely parse JSON from a request body. Returns the parsed object or a NextResponse error.
 */
export async function parseJsonBody(
  request: Request,
): Promise<Record<string, unknown> | NextResponse> {
  try {
    const body = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Ungültiger Request-Body" },
        { status: 400 },
      );
    }
    return body as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Ungültiges JSON im Request-Body" },
      { status: 400 },
    );
  }
}
