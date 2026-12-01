import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

export interface BenchmarkChartProps {
  title: string;
  subtitle?: string;
  kind?: "bar" | "line";
  xKey: string;
  unit?: string;
  data: Array<Record<string, string | number>>;
  series: ChartSeries[];
}

export default function BenchmarkChart({
  title,
  subtitle,
  kind = "bar",
  xKey,
  unit = "",
  data,
  series,
}: BenchmarkChartProps) {
  const ChartComponent = kind === "line" ? LineChart : BarChart;

  return (
    <div className="not-prose my-6 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5">
      <div className="mb-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Interactive Chart · Recharts
        </p>
        <h4 className="mt-0.5 text-sm font-semibold text-[var(--text)]">{title}</h4>
        {subtitle && <p className="mt-0.5 text-xs text-[var(--text-muted)]">{subtitle}</p>}
      </div>

      <div className="h-[300px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={300} minWidth={0}>
          <ChartComponent data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey={xKey}
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={{ stroke: "var(--border)" }}
            />
            <YAxis
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={{ stroke: "var(--border)" }}
              unit={unit}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "var(--text)",
              }}
              labelStyle={{ color: "var(--text)", fontWeight: 600 }}
            />
            <Legend wrapperStyle={{ fontSize: "12px", color: "var(--text-muted)" }} />
            {series.map((s) =>
              kind === "line" ? (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ) : (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  fill={s.color}
                  radius={[4, 4, 0, 0]}
                />
              ),
            )}
          </ChartComponent>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
