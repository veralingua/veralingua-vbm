import Link from "next/link";

export default function BewerberLandingPage() {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="space-y-4 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Dolmetscher &amp; Übersetzer gesucht
        </h2>
        <p className="mx-auto max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          VeraLingua sucht erfahrene Sprachmittler für Einsätze bei Behörden,
          Gerichten und Kliniken in Mittelhessen.
        </p>
      </div>

      {/* Benefits */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
            Faire Vergütung
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            JVEG-konforme Sätze, pünktliche monatliche Gutschriften.
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
            Flexible Einsätze
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Sie bestimmen Ihre Verfügbarkeit. Einsätze in Ihrer Region.
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
            Digitale Verwaltung
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Aufträge, Nachweise und Abrechnungen – alles über unsere App.
          </p>
        </div>
      </div>

      {/* Qualifications */}
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-50">
          Wen wir suchen
        </h3>
        <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          <li>• Allgemeine Dolmetscher (Q1)</li>
          <li>• Ermächtigte Übersetzer (Q2)</li>
          <li>• Beeidigte Dolmetscher (Q3)</li>
          <li>• Konferenzdolmetscher (Q4)</li>
          <li>• Fachübersetzer (Q5)</li>
          <li>• Simultandolmetscher (Q6)</li>
        </ul>
        <p className="mt-3 text-sm text-zinc-500">
          Alle Sprachkombinationen – besonders gesucht: Arabisch, Türkisch,
          Russisch, Farsi, Ukrainisch.
        </p>
      </div>

      {/* CTA */}
      <div className="text-center">
        <Link
          href="/bewerber/registrierung"
          className="inline-flex rounded-lg bg-zinc-900 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Jetzt registrieren
        </Link>
      </div>
    </div>
  );
}
