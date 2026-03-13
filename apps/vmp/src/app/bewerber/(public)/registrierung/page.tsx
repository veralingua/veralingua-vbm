import { ApplicantForm } from "./applicant-form";

export default function RegistrierungPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Registrierung
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Bitte füllen Sie das Formular aus. Wir prüfen Ihre Angaben und melden
          uns zeitnah bei Ihnen.
        </p>
      </div>
      <ApplicantForm />
    </div>
  );
}
