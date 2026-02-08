"use client";

import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type DailyPoint = { day: string; calls: number; tokens: number; cost: number };
type Metric = "cost" | "tokens" | "calls";

export default function AnalyticsClient({ series }: { series: DailyPoint[] }) {
  const [metric, setMetric] = useState<Metric>("cost");

  const totals = useMemo(() => {
    const sum = (k: keyof DailyPoint) => series.reduce((a, x) => a + (Number(x[k]) || 0), 0);
    return { calls: sum("calls"), tokens: sum("tokens"), cost: sum("cost") };
  }, [series]);

  const metricLabel = metric === "cost" ? "Cost (USD)" : metric === "tokens" ? "Tokens" : "Calls";

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Daily {metricLabel}</div>
          <div className="text-xs text-zinc-500">Last {series.length} days</div>
        </div>

        <div className="flex gap-2">
          <ToggleButton active={metric === "cost"} onClick={() => setMetric("cost")}>
            Cost
          </ToggleButton>
          <ToggleButton active={metric === "tokens"} onClick={() => setMetric("tokens")}>
            Tokens
          </ToggleButton>
          <ToggleButton active={metric === "calls"} onClick={() => setMetric("calls")}>
            Calls
          </ToggleButton>
        </div>
      </div>

      <div className="h-64 w-full text-zinc-200">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} minTickGap={24} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey={metric} stroke="currentColor" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
        <MiniStat label="Total calls" value={totals.calls.toLocaleString()} />
        <MiniStat label="Total tokens" value={totals.tokens.toLocaleString()} />
        <MiniStat label="Total cost" value={`$${totals.cost.toFixed(4)}`} />
      </div>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "rounded-xl border px-3 py-2 text-xs",
        active
          ? "border-zinc-600 bg-zinc-200 text-zinc-950"
          : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900",
      ].join(" ")}
      type="button"
    >
      {children}
    </button>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
