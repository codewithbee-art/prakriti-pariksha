import { NextResponse } from "next/server";
import { CLINIC_PIN_HEADER } from "@/lib/clinic";
import { verifyClinicPin } from "@/lib/clinic-pin";
import { isConstitutionKey } from "@/lib/prakriti/labels";
import type { Answers, ConstitutionKey, Dosha, Scores } from "@/lib/prakriti/types";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DOSHAS: Dosha[] = ["vata", "pitta", "kapha"];

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function sanitizeAnswers(input: unknown): Answers {
  const answers: Answers = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return answers;
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (key && (value === "vata" || value === "pitta" || value === "kapha")) {
      answers[key] = value;
    }
  }
  return answers;
}

function sanitizeScores(input: unknown): Scores | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const scores = {} as Scores;
  for (const dosha of DOSHAS) {
    const value = Number(raw[dosha]);
    if (!Number.isFinite(value) || value < 0) return null;
    scores[dosha] = Math.round(value * 100) / 100;
  }
  return scores;
}

async function isAuthorized(request: Request): Promise<boolean> {
  return verifyClinicPin(request.headers.get(CLINIC_PIN_HEADER));
}

export async function POST(request: Request) {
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

  const patientName = asString(body.patientName);
  const phone = asString(body.phone);
  const prakritiKeyRaw = asString(body.prakritiKey);
  const prakritiTitle = asString(body.prakritiTitle);
  const scores = sanitizeScores(body.scores);
  const answers = sanitizeAnswers(body.answers);
  const lang = body.lang === "ne" ? "ne" : "en";

  if (!patientName) {
    return NextResponse.json({ success: false, error: "Patient name is required." }, { status: 400 });
  }
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ success: false, error: "A valid phone number is required." }, { status: 400 });
  }
  if (!isConstitutionKey(prakritiKeyRaw)) {
    return NextResponse.json({ success: false, error: "Invalid prakriti key." }, { status: 400 });
  }
  if (!scores) {
    return NextResponse.json({ success: false, error: "Valid vata, pitta and kapha scores are required." }, { status: 400 });
  }

  const prakritiKey: ConstitutionKey = prakritiKeyRaw;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("prakriti_history")
      .insert({
        patient_name: patientName,
        phone,
        prakriti_key: prakritiKey,
        prakriti_title: prakritiTitle || prakritiKey,
        scores,
        answers,
        lang,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase history insert failed:", error);
      return NextResponse.json({ success: false, error: "Could not save assessment." }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch (err) {
    console.error("History POST failed:", err);
    return NextResponse.json({ success: false, error: "Could not save assessment." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  try {
    const supabase = getSupabaseAdmin();

    if (id) {
      if (!UUID_RE.test(id)) {
        return NextResponse.json({ success: false, error: "Invalid record id." }, { status: 400 });
      }

      const { data, error } = await supabase
        .from("prakriti_history")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        console.error("Supabase history fetch failed:", error);
        return NextResponse.json({ success: false, error: "Could not load record." }, { status: 500 });
      }
      if (!data) {
        return NextResponse.json({ success: false, error: "Record not found." }, { status: 404 });
      }

      return NextResponse.json({ success: true, record: data });
    }

    const q = searchParams.get("q")?.trim() ?? "";
    let query = supabase
      .from("prakriti_history")
      .select("id, created_at, patient_name, phone, prakriti_key, prakriti_title, scores, lang")
      .order("created_at", { ascending: false })
      .limit(100);

    if (q) {
      // Strip PostgREST filter syntax so the search term cannot alter the query.
      const safe = q.replace(/[(),%*\\"]/g, " ").trim();
      if (safe) {
        query = query.or(`patient_name.ilike.%${safe}%,phone.ilike.%${safe}%`);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error("Supabase history list failed:", error);
      return NextResponse.json({ success: false, error: "Could not load history." }, { status: 500 });
    }

    return NextResponse.json({ success: true, rows: data ?? [] });
  } catch (err) {
    console.error("History GET failed:", err);
    return NextResponse.json({ success: false, error: "Could not load history." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ success: false, error: "Invalid record id." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("prakriti_history").delete().eq("id", id);

    if (error) {
      console.error("Supabase history delete failed:", error);
      return NextResponse.json({ success: false, error: "Could not delete record." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("History DELETE failed:", err);
    return NextResponse.json({ success: false, error: "Could not delete record." }, { status: 500 });
  }
}
