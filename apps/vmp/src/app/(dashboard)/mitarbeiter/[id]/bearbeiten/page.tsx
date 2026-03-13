import { requireAuth } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { EmployeeForm } from "../../employee-form";
import type { Employee, EmployeeFormData, Qualification, QualificationFormData } from "@/types/employee";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MitarbeiterBearbeitenPage({ params }: PageProps) {
  await requireAuth("backoffice");
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("employees")
    .select("*, qualifications(*)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const employee = data as unknown as Employee & { qualifications: Qualification[] };

  const formData: EmployeeFormData = {
    name: employee.name,
    role: employee.role,
    status: employee.status,
    languages: employee.languages,
    is_springer: employee.is_springer,
    address: employee.address,
  };

  const qualFormData: QualificationFormData[] = (employee.qualifications ?? []).map((q) => ({
    type: q.type,
    language: q.language,
    issued_date: q.issued_date ?? "",
    expiry_date: q.expiry_date ?? "",
  }));

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Link
            href="/mitarbeiter"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Mitarbeiter
          </Link>
          <span className="text-sm text-zinc-400">/</span>
          <Link
            href={`/mitarbeiter/${employee.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            {employee.name}
          </Link>
          <span className="text-sm text-zinc-400">/</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Mitarbeiter bearbeiten
        </h1>
      </div>
      <EmployeeForm
        initialData={formData}
        initialQualifications={qualFormData}
        employeeId={employee.id}
      />
    </div>
  );
}
