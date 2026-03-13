import { requirePortalAuth } from "@/lib/portal-auth";
import { PortalShell } from "./portal-shell";

export default async function PortalProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePortalAuth();
  return <PortalShell user={user}>{children}</PortalShell>;
}
