"use client";

import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip as RTooltip, Legend,
} from "recharts";

const TEAL = "hsl(187 42% 40%)";
const PALETTE = [
  "hsl(187 42% 40%)", "hsl(215 38% 30%)", "hsl(38 52% 50%)", "hsl(152 38% 40%)",
  "hsl(36 76% 50%)", "hsl(265 30% 50%)", "hsl(0 50% 55%)", "hsl(200 40% 55%)",
];

export type Datum = { name: string; value: number };

export function DonutChart({ data }: { data: Datum[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
          <text />
        </Pie>
        <RTooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--popover))",
            fontSize: 12,
          }}
        />
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-foreground"
          style={{ fontSize: 26, fontWeight: 600 }}
        >
          {total}
        </text>
        <text
          x="50%"
          y="60%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-muted-foreground"
          style={{ fontSize: 11 }}
        >
          total
        </text>
      </PieChart>
    </ResponsiveContainer>
  );
}

export function BarStatus({ data }: { data: Datum[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <RTooltip
          cursor={{ fill: "hsl(var(--accent))" }}
          contentStyle={{
            borderRadius: 8,
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--popover))",
            fontSize: 12,
          }}
        />
        <Bar dataKey="value" fill={TEAL} radius={[0, 4, 4, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LegendList({ data }: { data: Datum[] }) {
  return (
    <ul className="space-y-1.5">
      {data.map((d, i) => (
        <li key={d.name} className="flex items-center gap-2 text-sm">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: PALETTE[i % PALETTE.length] }}
          />
          <span className="truncate text-muted-foreground">{d.name}</span>
          <span className="ml-auto font-medium tabular-nums">{d.value}</span>
        </li>
      ))}
    </ul>
  );
}
