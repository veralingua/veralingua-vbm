import Link from "next/link";

export default function ErfolgPage() {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
        <svg
          className="h-8 w-8 text-green-600 dark:text-green-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Bewerbung eingegangen
      </h2>

      <div className="mx-auto max-w-md space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          Vielen Dank für Ihre Registrierung! Wir haben Ihre Daten erhalten und
          werden sie zeitnah prüfen.
        </p>
        <p>
          Wir melden uns per E-Mail bei Ihnen, sobald die Prüfung abgeschlossen
          ist. Bei Fragen erreichen Sie uns jederzeit.
        </p>
      </div>

      <div className="pt-4">
        <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Nächste Schritte
        </h3>
        <ol className="mx-auto max-w-sm space-y-2 text-left text-sm text-zinc-600 dark:text-zinc-400">
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
              1
            </span>
            Prüfung Ihrer Qualifikationen
          </li>
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
              2
            </span>
            Freischaltung und Zugangsdaten
          </li>
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
              3
            </span>
            Erste Auftragszuweisung
          </li>
        </ol>
      </div>

      <div className="pt-4">
        <Link
          href="/bewerber"
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Zurück zur Startseite
        </Link>
      </div>
    </div>
  );
}
