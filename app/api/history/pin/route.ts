import { NextResponse } from "next/server";
import { CLINIC_PIN_HEADER } from "@/lib/clinic";
import { verifyClinicPin } from "@/lib/clinic-pin";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const provided = request.headers.get(CLINIC_PIN_HEADER);
  const authorized = await verifyClinicPin(provided);
  if (!authorized) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const newPin = typeof body.newPin === "string" ? body.newPin.trim() : "";
  if (newPin.length < 4 || newPin.length > 12) {
    return NextResponse.json(
      { success: false, error: "New PIN must be between 4 and 12 characters." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("clinic_settings").upsert(
      {
        id: "default",
        history_pin: newPin,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      console.error("Supabase clinic PIN update failed:", error);
      return NextResponse.json({ success: false, error: "Could not update PIN." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Clinic PIN update failed:", err);
    return NextResponse.json({ success: false, error: "Could not update PIN." }, { status: 500 });
  }
}
