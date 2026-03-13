import { LoginForm } from "./login-form";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getAuthUser();
  if (user) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            VeraLingua VMP
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Anmelden, um fortzufahren
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
