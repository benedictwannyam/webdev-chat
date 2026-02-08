const PAYSTACK_BASE_URL = "https://api.paystack.co";

export async function paystackRequest<T>(
  path: string,
  opts: { method?: string; body?: Record<string, unknown> } = {}
): Promise<T> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    throw new Error("PAYSTACK_NOT_CONFIGURED");
  }

  const res = await fetch(`${PAYSTACK_BASE_URL}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || data?.status === false) {
    const message = data?.message || `Paystack error (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}
