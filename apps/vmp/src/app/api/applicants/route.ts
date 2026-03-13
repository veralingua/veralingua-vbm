import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- public form input, validated below
  let body: Record<string, any>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ungültiger Request-Body" },
      { status: 400 },
    );
  }

  // Validate required fields
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const qualLang = typeof body.qualification_language === "string"
    ? body.qualification_language.trim()
    : "";

  if (!name || !email) {
    return NextResponse.json(
      { error: "Name und E-Mail sind Pflichtfelder" },
      { status: 400 },
    );
  }

  if (!qualLang) {
    return NextResponse.json(
      { error: "Bitte geben Sie eine Hauptsprache an" },
      { status: 400 },
    );
  }

  const languagesRaw = typeof body.languages === "string" ? body.languages : "";
  const languages = languagesRaw
    .split(",")
    .map((l: string) => l.trim())
    .filter(Boolean);

  const street = typeof body.street === "string" ? body.street.trim() : "";
  const zip = typeof body.zip === "string" ? body.zip.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";

  // Create employee record with BEWERBER status
  const { data: employee, error: empError } = await supabase
    .from("employees")
    .insert({
      name,
      role: "employee_external",
      status: "BEWERBER",
      languages,
      is_springer: body.is_springer ?? false,
      address: street
        ? { street, zip, city }
        : null,
    })
    .select()
    .single();

  if (empError) {
    return NextResponse.json({ error: empError.message }, { status: 400 });
  }

  // Create qualification record
  const { error: qualError } = await supabase.from("qualifications").insert({
    employee_id: employee.id,
    type: body.qualification_type ?? "Q1",
    language: qualLang,
    verified: false,
  });

  if (qualError) {
    // Clean up employee if qualification fails
    await supabase.from("employees").delete().eq("id", employee.id);
    return NextResponse.json({ error: qualError.message }, { status: 400 });
  }

  // Store contact info and message for admin review via communications log
  if (email || body.phone || body.message) {
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    await supabase.from("communications").insert({
      type: "EMAIL",
      recipient_type: "ADMIN",
      recipient_id: null,
      trigger: "BEWERBER_REGISTRIERUNG",
      status: "AUSSTEHEND",
      payload: {
        employee_id: employee.id,
        email,
        phone,
        experience_years: body.experience_years,
        message,
      },
    });
  }

  return NextResponse.json(
    { id: employee.id, status: "BEWERBER" },
    { status: 201 },
  );
}
