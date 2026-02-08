import PaystackSync from "./PaystackSync";

export default function AdminSettingsPage() {
  const aiMode = process.env.AI_MODE || "responses";
  const aiModel = process.env.AI_MODEL || process.env.OPENAI_MODEL || "gpt-5-mini";
  const baseUrl = process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL || "";
  const keySet = Boolean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
  const classifierModel = process.env.OPENAI_CLASSIFIER_MODEL || "gpt-4o-mini";

  const ratePerMin = process.env.RATE_LIMIT_PER_MINUTE ?? "10";
  const ratePerDay = process.env.RATE_LIMIT_PER_DAY ?? "200";
  const resendPerHour = process.env.RESEND_VERIFY_PER_HOUR ?? "3";
  const resetPerHour = process.env.RESET_PASSWORD_PER_HOUR ?? "3";

  const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY);
  const paystackCallback = process.env.PAYSTACK_CALLBACK_URL || `${appUrl}/account/upgrade/success`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">System settings</h1>
        <p className="text-sm text-zinc-500">
          Configuration status (edit values in environment variables).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SettingCard title="AI configuration">
          <SettingRow label="Mode" value={aiMode} />
          <SettingRow label="Model" value={aiModel} />
          <SettingRow label="Base URL" value={baseUrl || "Default"} />
          <SettingRow label="API key" value={keySet ? "Configured" : "Missing"} />
          <SettingRow label="Classifier model" value={classifierModel} />
        </SettingCard>

        <SettingCard title="Email configuration">
          <SettingRow label="SMTP configured" value={smtpConfigured ? "Yes" : "No"} />
          <SettingRow label="App URL" value={appUrl} />
          <SettingRow label="Resend limit (per hour)" value={resendPerHour} />
          <SettingRow label="Reset limit (per hour)" value={resetPerHour} />
        </SettingCard>

        <SettingCard title="Paystack billing">
          <SettingRow label="Paystack key" value={paystackConfigured ? "Configured" : "Missing"} />
          <SettingRow label="Callback URL" value={paystackCallback} />
          <PaystackSync />
        </SettingCard>

        <SettingCard title="Rate limits">
          <SettingRow label="Per minute" value={ratePerMin} />
          <SettingRow label="Per day" value={ratePerDay} />
          <SettingRow label="WebDev classifier" value={classifierModel ? "Enabled" : "Disabled"} />
        </SettingCard>

        <SettingCard title="Environment">
          <SettingRow label="NEXTAUTH_URL" value={process.env.NEXTAUTH_URL || "Not set"} />
          <SettingRow label="NODE_ENV" value={process.env.NODE_ENV || "development"} />
        </SettingCard>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 text-sm text-zinc-400">
        For security, secrets are never displayed here. Update values in your hosting provider or
        local <code className="rounded bg-zinc-950/60 px-1">.env</code> file, then restart the server.
      </div>
    </div>
  );
}

function SettingCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
      <div className="text-sm font-semibold text-zinc-100">{title}</div>
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <div className="text-zinc-400">{label}</div>
      <div className="text-zinc-200">{value}</div>
    </div>
  );
}
