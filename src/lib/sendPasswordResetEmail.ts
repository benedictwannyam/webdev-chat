import { mailer } from "@/lib/mailer";
import { logSystemError } from "@/lib/systemLog";

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const { transporter, from } = mailer();

  let info;
  try {
    info = await transporter.sendMail({
      from,
      to: email,
      subject: "Reset your WebDevGPT password",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5">
          <h2>Reset your password</h2>
          <p>Click the button below to reset your password:</p>
          <p>
            <a href="${resetUrl}" style="display:inline-block;padding:10px 14px;background:#111827;color:#fff;border-radius:10px;text-decoration:none">
              Reset Password
            </a>
          </p>
          <p style="color:#6b7280;font-size:12px">
            If you did not request this, you can ignore this email.
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("password reset email send failed:", err);
    await logSystemError("email.reset.send", err);
    throw err;
  }

  if (process.env.EMAIL_DEBUG === "true" || process.env.NODE_ENV !== "production") {
    console.log("password reset email:", {
      to: email,
      accepted: (info as any).accepted,
      rejected: (info as any).rejected,
      messageId: (info as any).messageId,
      resetUrl,
    });
  }

  if (Array.isArray((info as any).rejected) && (info as any).rejected.length > 0) {
    throw new Error("EMAIL_REJECTED");
  }

  return info;
}
