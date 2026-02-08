import nodemailer from "nodemailer";

export function mailer() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;

  if (process.env.EMAIL_DEBUG === "true") {
    console.log("SMTP config:", {
      host,
      port,
      user,
      from,
      passSet: Boolean(pass),
    });
  }

  if (!host || !user || !pass || !from) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return { transporter, from };
}
