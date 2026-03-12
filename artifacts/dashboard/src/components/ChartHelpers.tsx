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
        backgroundColor: dark ? "#1e1e2e" : "#fff",
        borderRadius: "6px",
        padding: "10px 14px",
        border: dark ? "1px solid #3a3a4a" : "1px solid #e0e0e0",
        color: dark ? "#e0e0e0" : "#1a1a1a",
        fontSize: "13px",
        boxShadow: dark ? "0 4px 6px -1px rgb(0 0 0 / 0.3)" : "0 4px 6px -1px rgb(0 0 0 / 0.1)",
      }}
    >
      <div style={{ marginBottom: "6px", fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
        {entries.length === 1 && entries[0].color && entries[0].color !== "#ffffff" && (
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: entries[0].color, flexShrink: 0 }} />
        )}
        {label}
      </div>
      {entries.map((entry, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
          {entries.length > 1 && entry.color && entry.color !== "#ffffff" && (
            <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: entry.color, flexShrink: 0 }} />
          )}
          <span style={{ color: dark ? "#a0a0b0" : "#444" }}>{entry.name || entry.dataKey}</span>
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
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 16px", fontSize: "13px", marginTop: "12px", color: dark ? "#c8c9cc" : "inherit" }}>
      {payload.map((entry, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: entry.color, flexShrink: 0 }} />
          <span>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export const CHART_COLORS = {
  blue: "#0079F2",
  purple: "#795EFF",
  green: "#009118",
  red: "#A60808",
  pink: "#ec4899",
  orange: "#ea580c",
  teal: "#0d9488",
  indigo: "#4f46e5",
};

export const CHART_COLOR_LIST = [
  CHART_COLORS.blue,
  CHART_COLORS.purple,
  CHART_COLORS.green,
  CHART_COLORS.red,
  CHART_COLORS.pink,
  CHART_COLORS.orange,
  CHART_COLORS.teal,
  CHART_COLORS.indigo,
];
