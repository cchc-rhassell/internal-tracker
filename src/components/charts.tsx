"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { EmptyState } from "@/components/ui";

const grid = "#25314b";
const text = "#7e8dae";

type TooltipPayload = {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number;
  color?: string;
};

function ChartTooltip({
  active,
  payload,
  label
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-line bg-shell px-3 py-2 text-xs shadow-glow">
      <div className="mb-1 font-semibold text-ink">{label}</div>
      {payload.map((item) => (
        <div key={String(item.dataKey)} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-sm" style={{ background: item.color }} />
          <span>{item.name ?? item.dataKey}: </span>
          <span className="text-ink">{Number(item.value ?? 0).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: Array<Record<string, string | number>> }) {
  if (data.length === 0) return <EmptyState label="No weekly data available" />;
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="week" stroke={text} tick={{ fontSize: 11 }} />
          <YAxis stroke={text} tick={{ fontSize: 11 }} />
          <Tooltip content={<ChartTooltip />} />
          <Line type="monotone" dataKey="logged" name="Logged" stroke="#4e7cff" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="expected" name="Expected" stroke="#f5a524" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AreaTrendChart({ data }: { data: Array<Record<string, string | number>> }) {
  if (data.length === 0) return <EmptyState label="No cumulative data available" />;
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="week" stroke={text} tick={{ fontSize: 11 }} />
          <YAxis stroke={text} tick={{ fontSize: 11 }} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="expected" name="Expected" stroke="#f5a524" fill="#f5a524" fillOpacity={0.08} />
          <Area type="monotone" dataKey="actual" name="Actual" stroke="#27e2a1" fill="#27e2a1" fillOpacity={0.16} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarListChart({ data, dataKey = "value" }: { data: Array<Record<string, string | number>>; dataKey?: string }) {
  if (data.length === 0) return <EmptyState label="No breakdown available" />;
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" stroke={text} tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={54} />
          <YAxis stroke={text} tick={{ fontSize: 11 }} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey={dataKey} name="Hours" radius={[4, 4, 0, 0]} fill="#10d5ec" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data }: { data: Array<{ name: string; value: number }> }) {
  if (data.length === 0) return <EmptyState label="No mix available" />;
  const colors = ["#4e7cff", "#27e2a1", "#f5a524", "#10d5ec", "#a78bfa", "#f472b6"];
  return (
    <div className="grid min-h-64 grid-cols-[180px_1fr] items-center gap-4 max-md:grid-cols-1">
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid gap-2">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted">
              <span className="h-2 w-2 rounded-sm" style={{ background: colors[index % colors.length] }} />
              {entry.name}
            </span>
            <span className="font-semibold text-ink">{entry.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
