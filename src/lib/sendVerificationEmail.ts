import { mailer } from "@/lib/mailer";
import { logSystemError } from "@/lib/systemLog";

export async function sendVerificationEmail(email: string, verifyUrl: string) {
  const { transporter, from } = mailer();

  let info;
  try {
    info = await transporter.sendMail({
      from,
      to: email,
      subject: "Verify your WebDevGPT account",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5">
          <h2>Verify your email</h2>
          <p>Click the button below to verify your email address:</p>
          <p>
            <a href="${verifyUrl}" style="display:inline-block;padding:10px 14px;background:#111827;color:#fff;border-radius:10px;text-decoration:none">
              Verify Email
            </a>
          </p>
          <p style="color:#6b7280;font-size:12px">
            If you didn't create this account, you can ignore this email.
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("verification email send failed:", err);
    await logSystemError("email.verify.send", err);
    throw err;
  }

  if (process.env.EMAIL_DEBUG === "true" || process.env.NODE_ENV !== "production") {
    console.log("verification email:", {
      to: email,
      accepted: (info as any).accepted,
      rejected: (info as any).rejected,
      messageId: (info as any).messageId,
      verifyUrl,
    });
  }

  if (Array.isArray((info as any).rejected) && (info as any).rejected.length > 0) {
    throw new Error("EMAIL_REJECTED");
  }

  return info;
}
