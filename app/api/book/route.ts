import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const FROM = "Prakriti Pariksha <bookings@mail.drbishnuacharya.com>";
const TO = "dr.bishnuacharya.np@gmail.com";

const MODE_LABELS: Record<string, string> = {
  clinic: "In-clinic",
  online: "Online video",
};

const SLOT_LABELS: Record<string, string> = {
  morning: "Morning (9:00 am – 12:00 pm)",
  afternoon: "Afternoon (12:00 – 4:00 pm)",
  evening: "Evening (4:00 – 7:00 pm)",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function row(label: string, value: string, multiline = false): string {
  const safe = escapeHtml(value || "—").replace(/\r?\n/g, "<br />");
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;line-height:1.5;color:#64748b;width:180px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:14px;line-height:1.6;color:#0f172a;vertical-align:top;${
        multiline ? "white-space:normal;" : ""
      }">${safe}</td>
    </tr>`;
}

function buildEmail(data: {
  name: string;
  phone: string;
  email: string;
  mode: string;
  date: string;
  slot: string;
  concerns: string;
  prakriti: string;
  prakritiTitle: string;
}): string {
  const mode = MODE_LABELS[data.mode] ?? (data.mode || "—");
  const slot = SLOT_LABELS[data.slot] ?? (data.slot || "—");
  const date = data.date || "Flexible";
  const prakritiDisplay = data.prakriti
    ? data.prakritiTitle
      ? `${data.prakritiTitle} (${data.prakriti})`
      : data.prakriti
    : "Not provided";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charSet="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>New Prakriti Pariksha Request</title>
  </head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:#1e3a8a;padding:22px 24px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#dbeafe;">Prakriti Pariksha</div>
        <h1 style="margin:6px 0 0;font-size:21px;line-height:1.35;font-weight:600;">New consultation request</h1>
      </div>
      <div style="padding:20px 24px 24px;">
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
          A new appointment request was submitted through the Prakriti Pariksha website.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          ${row("Name", data.name)}
          ${row("Phone / WhatsApp", data.phone)}
          ${row("Email", data.email)}
          ${row("Consultation mode", mode)}
          ${row("Preferred date", date)}
          ${row("Preferred time", slot)}
          ${row("Prakriti constitution", prakritiDisplay)}
          ${row("Concerns", data.concerns, true)}
        </table>
        <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#94a3b8;">
          This request is not a confirmed slot. Reply to this email to contact the patient.
        </p>
      </div>
    </div>
  </body>
</html>`;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = asString(body.name);
  const phone = asString(body.phone);
  const email = asString(body.email);
  const mode = asString(body.mode);
  const date = asString(body.date);
  const slot = asString(body.slot);
  const concerns = asString(body.concerns);
  const prakriti = asString(body.prakriti);
  const prakritiTitle = asString(body.prakritiTitle);

  if (!name || !phone || !email) {
    return NextResponse.json(
      { error: "Name, phone and email are required." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured.");
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to: [TO],
      replyTo: email || undefined,
      subject: `New Prakriti Pariksha Request - ${prakriti || "General"}`,
      html: buildEmail({
        name,
        phone,
        email,
        mode,
        date,
        slot,
        concerns,
        prakriti,
        prakritiTitle,
      }),
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Failed to send booking request." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, id: data?.id ?? null });
  } catch (err) {
    console.error("Booking email failed:", err);
    return NextResponse.json(
      { error: "Failed to send booking request." },
      { status: 500 }
    );
  }
}
