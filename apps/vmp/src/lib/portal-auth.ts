import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export interface PortalUser {
  id: string;
  email: string;
  clientId: string;
  clientName: string;
}

export async function getPortalUser(): Promise<PortalUser | null> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Verify user is a client_user with a linked client
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("role")
    .eq("id", user.id)
    .single<{ role: string }>();

  if (!profile || profile.role !== "client_user") return null;

  const { data: link } = await supabase
    .from("client_users")
    .select("client_id, clients:clients(name)")
    .eq("user_id", user.id)
    .single();

  if (!link) return null;

  const clientObj = (link as Record<string, unknown>).clients as { name: string } | null;

  return {
    id: user.id,
    email: user.email ?? "",
    clientId: (link as Record<string, unknown>).client_id as string,
    clientName: clientObj?.name ?? "",
  };
}

export async function requirePortalAuth(): Promise<PortalUser> {
  const user = await getPortalUser();
  if (!user) redirect("/portal/login");
  return user;
}
