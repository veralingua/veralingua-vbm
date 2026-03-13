import { getPortalUser } from "@/lib/portal-auth";
import { redirect } from "next/navigation";
import { PortalLoginForm } from "./portal-login-form";

export default async function PortalLoginPage() {
  const user = await getPortalUser();
  if (user) redirect("/portal");

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            VeraLingua
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Kundenportal – Anmelden
          </p>
        </div>
        <PortalLoginForm />
      </div>
    </div>
  );
}
