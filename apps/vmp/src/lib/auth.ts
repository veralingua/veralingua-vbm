import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type AppRole =
  | "super_admin"
  | "admin"
  | "backoffice"
  | "employee_internal"
  | "employee_external"
  | "client_user"
  | "translate_user";

const ROLE_HIERARCHY: Record<AppRole, number> = {
  super_admin: 7,
  admin: 6,
  backoffice: 5,
  employee_internal: 4,
  employee_external: 3,
  client_user: 2,
  translate_user: 1,
};

export function hasMinRole(userRole: AppRole, requiredRole: AppRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function isStaff(role: AppRole): boolean {
  return hasMinRole(role, "backoffice");
}

export function isAdmin(role: AppRole): boolean {
  return hasMinRole(role, "admin");
}

export interface AuthUser {
  id: string;
  email: string;
  role: AppRole;
  displayName: string;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("role, display_name")
    .eq("id", user.id)
    .single<{ role: string; display_name: string | null }>();

  if (!profile) return null;

  return {
    id: user.id,
    email: user.email ?? "",
    role: profile.role as AppRole,
    displayName: profile.display_name ?? user.email ?? "",
  };
}

export async function requireAuth(minRole?: AppRole): Promise<AuthUser> {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  if (minRole && !hasMinRole(user.role, minRole)) {
    redirect("/unauthorized");
  }

  return user;
}
