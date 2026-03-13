import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Zugriff verweigert
        </h1>
        <p className="text-sm text-zinc-500">
          Sie haben keine Berechtigung für diese Seite.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Zur Startseite
        </Link>
      </div>
    </div>
  );
}
