import { NextResponse } from "next/server";
import { mailer } from "@/lib/mailer";

export async function GET() {
  try {
    const { transporter, from } = mailer();
    await transporter.verify();

    const to = process.env.SMTP_USER || "";
    if (!to) return NextResponse.json({ ok: false, error: "SMTP_USER missing" }, { status: 500 });

    const info = await transporter.sendMail({
      from,
      to,
      subject: "SMTP Test - WebDevGPT",
      text: "If you got this, your SMTP is working.",
    });

    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message ?? String(err) }, { status: 500 });
  }
}
