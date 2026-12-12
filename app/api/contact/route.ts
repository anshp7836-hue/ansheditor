import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        {
          code: "NO_API_KEY",
          error: "Resend API key is not configured in .env yet.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { name, email, brand, service, message } = body;

    if (!name || typeof name !== "string" || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and project brief are required." },
        { status: 400 }
      );
    }

    const resend = new Resend(apiKey);
    const toEmail = process.env.CONTACT_TO_EMAIL || "anshp7836@gmail.com";

    const { data, error } = await resend.emails.send({
      from: "Video Portfolio <onboarding@resend.dev>",
      to: [toEmail],
      replyTo: String(email).trim(),
      subject: `Editing Brief: ${brand ? `${brand} (${name})` : name} · ${service || "Video Edit"}`,
      text: `Client: ${name}\nEmail: ${email}\nBrand/Channel: ${brand || "Direct"}\nFormat: ${service || "Video Edit"}\n\n${message}`,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to send inquiry";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
