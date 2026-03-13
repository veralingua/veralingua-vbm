import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VeraLingua – Dolmetscher & Übersetzer gesucht",
  description:
    "Werden Sie Teil des VeraLingua-Teams. Registrieren Sie sich als Dolmetscher oder Übersetzer für Einsätze in Mittelhessen.",
};

export default function BewerberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              VeraLingua
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-zinc-400">
              Dolmetscher- &amp; Übersetzungsagentur
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-3xl px-6 py-6 text-center text-xs text-zinc-400">
          VeraLingua – Elena Salm-Shportko · Staatl. gepr. Übersetzerin, LG
          Gießen
        </div>
      </footer>
    </div>
  );
}
