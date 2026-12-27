import { timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/**
 * Server-only helper for the active clinic history PIN.
 *
 * Reads `history_pin` from public.clinic_settings (id = 'default'). If the
 * table is unavailable or the row does not exist yet, falls back to
 * process.env.CLINIC_HISTORY_PIN.
 */
export async function getActiveClinicPin(): Promise<string | null> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("clinic_settings")
      .select("history_pin")
      .eq("id", "default")
      .maybeSingle();

    if (error) {
      console.error("Could not read clinic_settings history_pin, using env fallback:", error.message);
    } else if (typeof data?.history_pin === "string" && data.history_pin.trim()) {
      return data.history_pin.trim();
    }
  } catch (err) {
    console.error("Could not initialise Supabase for clinic PIN, using env fallback:", err);
  }

  const envPin = process.env.CLINIC_HISTORY_PIN?.trim();
  return envPin ? envPin : null;
}

function pinsMatch(provided: string, configured: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Verify a PIN supplied in the x-clinic-pin header against the active PIN. */
export async function verifyClinicPin(provided: string | null | undefined): Promise<boolean> {
  const candidate = provided?.trim();
  if (!candidate) return false;
  const active = await getActiveClinicPin();
  if (!active) return false;
  return pinsMatch(candidate, active);
}
