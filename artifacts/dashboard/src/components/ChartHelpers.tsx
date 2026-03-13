import type { TooltipProps } from "recharts";
import type { Payload as LegendPayload } from "recharts/types/component/DefaultLegendContent";

interface TooltipEntry {
  color?: string;
  name?: string;
  dataKey?: string;
  value?: string | number;
}

function isDarkMode(): boolean {
  return document.documentElement.classList.contains("dark");
}

export function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;
  const entries = payload as TooltipEntry[];
  const dark = isDarkMode();
  return (
    <div
      style={{
        backgroundColor: dark ? "#1a2a1a" : "#fff",
        borderRadius: "10px",
        padding: "10px 14px",
        border: dark ? "1px solid #2a3a2a" : "1px solid #e0e8e0",
        color: dark ? "#e0e8e0" : "#030702",
        fontSize: "13px",
        boxShadow: dark ? "0 4px 12px -1px rgb(0 0 0 / 0.3)" : "0 4px 12px -1px rgb(0 0 0 / 0.08)",
      }}
    >
      <div style={{ marginBottom: "6px", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
        {entries.length === 1 && entries[0].color && entries[0].color !== "#ffffff" && (
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "3px", backgroundColor: entries[0].color, flexShrink: 0 }} />
        )}
        {label}
      </div>
      {entries.map((entry, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
          {entries.length > 1 && entry.color && entry.color !== "#ffffff" && (
            <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "3px", backgroundColor: entry.color, flexShrink: 0 }} />
          )}
          <span style={{ color: dark ? "#8a9a8a" : "#555" }}>{entry.name || entry.dataKey}</span>
          <span style={{ marginLeft: "auto", fontWeight: 600 }}>
            {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function CustomLegend({ payload }: { payload?: LegendPayload[] }) {
  if (!payload || payload.length === 0) return null;
  const dark = isDarkMode();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 16px", fontSize: "13px", marginTop: "12px", color: dark ? "#c8d0c8" : "inherit" }}>
      {payload.map((entry, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "3px", backgroundColor: entry.color, flexShrink: 0 }} />
          <span>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export const CHART_COLORS = {
  green: "#008B00",
  teal: "#0d9488",
  blue: "#0ea5e9",
  amber: "#f59e0b",
  purple: "#8b5cf6",
  emerald: "#10b981",
  sky: "#38bdf8",
  orange: "#f97316",
};

export const CHART_COLOR_LIST = [
  CHART_COLORS.green,
  CHART_COLORS.teal,
  CHART_COLORS.blue,
  CHART_COLORS.amber,
  CHART_COLORS.purple,
  CHART_COLORS.emerald,
  CHART_COLORS.sky,
  CHART_COLORS.orange,
];
