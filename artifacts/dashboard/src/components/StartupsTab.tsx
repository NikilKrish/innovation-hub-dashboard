import { useState, useMemo } from "react";
import {
  useGetStartups,
  useGetStartupsMeta,
} from "@workspace/api-client-react";
import { KPICard } from "./KPICard";
import { DataTable } from "./DataTable";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CSVLink } from "react-csv";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { type ColumnDef } from "@tanstack/react-table";
import type { Startup } from "@workspace/api-client-react/src/generated/api.schemas";

const CHART_COLORS = {
  blue: "#0079F2",
  purple: "#795EFF",
  green: "#009118",
  red: "#A60808",
  pink: "#ec4899",
  orange: "#ea580c",
  teal: "#0d9488",
  indigo: "#4f46e5",
};
const CHART_COLOR_LIST = [
  CHART_COLORS.blue,
  CHART_COLORS.purple,
  CHART_COLORS.green,
  CHART_COLORS.red,
  CHART_COLORS.pink,
  CHART_COLORS.orange,
  CHART_COLORS.teal,
  CHART_COLORS.indigo,
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: "6px",
        padding: "10px 14px",
        border: "1px solid #e0e0e0",
        color: "#1a1a1a",
        fontSize: "13px",
        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
      }}
    >
      <div style={{ marginBottom: "6px", fontWeight: 500, display: "flex", alignItems: "center", gap: "6px" }}>
        {payload.length === 1 && payload[0].color && payload[0].color !== "#ffffff" && (
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: payload[0].color, flexShrink: 0 }} />
        )}
        {label}
      </div>
      {payload.map((entry: any, index: number) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
          {payload.length > 1 && entry.color && entry.color !== "#ffffff" && (
            <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: entry.color, flexShrink: 0 }} />
          )}
          <span style={{ color: "#444" }}>{entry.name || entry.dataKey}</span>
          <span style={{ marginLeft: "auto", fontWeight: 600 }}>
            {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function CustomLegend({ payload }: any) {
  if (!payload || payload.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 16px", fontSize: "13px", marginTop: "12px" }}>
      {payload.map((entry: any, index: number) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", backgroundColor: entry.color, flexShrink: 0 }} />
          <span>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export function StartupsTab({ isDark }: { isDark: boolean }) {
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const { data: metaData } = useGetStartupsMeta();
  const { data: startupsData, isLoading, isFetching } = useGetStartups({
    domain: domainFilter !== "all" ? domainFilter : undefined,
    industry: industryFilter !== "all" ? industryFilter : undefined,
    type: typeFilter !== "all" ? typeFilter : undefined,
    stage: stageFilter !== "all" ? stageFilter : undefined,
    search: search ? search : undefined,
  });

  const loading = isLoading || isFetching;
  const startups = startupsData || [];

  const totalCount = startups.length;

  const industriesServed = useMemo(() => {
    const set = new Set<string>();
    startups.forEach(s => {
      s.industries?.forEach(ind => set.add(ind));
    });
    return set.size;
  }, [startups]);

  const stageBreakdown = useMemo(() => {
    const pilotCount = startups.filter(s => s.evaluationStage === "Pilot").length;
    const demoCount = startups.filter(s => s.evaluationStage === "Demo" || s.evaluationStage === "Scored").length;
    return `${pilotCount} Pilot / ${demoCount} Demo`;
  }, [startups]);

  const domainsCount = useMemo(() => {
    const set = new Set<string>();
    startups.forEach(s => {
      s.domains?.forEach(d => set.add(d));
    });
    return set.size;
  }, [startups]);

  const domainChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    startups.forEach(s => {
      if (s.domains && s.domains.length > 0) {
        s.domains.forEach(d => {
          counts[d] = (counts[d] || 0) + 1;
        });
      } else {
        counts["Unassigned"] = (counts["Unassigned"] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [startups]);

  const stageChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    const order = ["Initial Contact", "Pre-Evaluation", "Checklist", "Deck Received", "Use Cases Shared", "Demo", "Scored", "Pilot"];
    startups.forEach(s => {
      const st = s.evaluationStage || "Unknown";
      counts[st] = (counts[st] || 0) + 1;
    });
    return order
      .filter(s => counts[s])
      .map(name => ({ name, value: counts[name] }));
  }, [startups]);

  const typeChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    startups.forEach(s => {
      const t = s.productOrService || "Unknown";
      counts[t] = (counts[t] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [startups]);

  const industryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    startups.forEach(s => {
      if (s.industries && s.industries.length > 0) {
        s.industries.forEach(ind => {
          counts[ind] = (counts[ind] || 0) + 1;
        });
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 12);
  }, [startups]);

  const columns: ColumnDef<Startup, any>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "evaluationStage", header: "Stage" },
    { accessorKey: "productOrService", header: "Type", cell: ({ row }) => row.original.productOrService || "-" },
    { accessorKey: "domains", header: "Domains", cell: ({ row }) => row.original.domains?.join(", ") || "-" },
    { accessorKey: "industries", header: "Industries", cell: ({ row }) => {
      const ind = row.original.industries;
      if (!ind || ind.length === 0) return "-";
      const text = ind.join(", ");
      return <div className="max-w-[200px] truncate" title={text}>{text}</div>;
    }},
    { accessorKey: "automotiveExperience", header: "Auto Exp", cell: ({ row }) => row.original.automotiveExperience || "-" },
    {
      accessorKey: "capabilities",
      header: "Capabilities",
      cell: ({ row }) => {
        const text = row.original.capabilities || "-";
        return <div className="max-w-[200px] truncate" title={text}>{text}</div>;
      }
    },
    { accessorKey: "contactName", header: "Contact", cell: ({ row }) => row.original.contactName || "-" },
    { accessorKey: "contactEmail", header: "Email", cell: ({ row }) => row.original.contactEmail || "-" },
  ];

  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 bg-card p-4 rounded-xl border border-border">
        <div className="w-52">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Domain</label>
          <Select value={domainFilter} onValueChange={setDomainFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Domains" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Domains</SelectItem>
              {metaData?.domains?.map(d => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-52">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Industry</label>
          <Select value={industryFilter} onValueChange={setIndustryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Industries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {metaData?.industries?.map(ind => (
                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-52">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Eval. Stage</label>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {metaData?.evaluationStages?.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-52">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Product/Service</label>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {metaData?.productOrServiceTypes?.map(t => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-52">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Search</label>
          <Input
            placeholder="Search startups..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Startups" value={totalCount} loading={loading} />
        <KPICard title="Industries Served" value={industriesServed} loading={loading} />
        <KPICard title="Evaluation Pipeline" value={stageBreakdown} loading={loading} />
        <KPICard title="Domains Covered" value={domainsCount} loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Startups by Domain</CardTitle>
            {!loading && domainChartData.length > 0 && (
              <CSVLink
                data={domainChartData}
                filename="startups-by-domain.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2", color: isDark ? "#c8c9cc" : "#4b5563" }}
              >
                <Download className="w-3.5 h-3.5" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="w-full h-[300px]" />
            ) : (
              <ResponsiveContainer width="100%" height={300} debounce={0}>
                <BarChart data={domainChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} stroke={tickColor} angle={-45} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                  <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={false} />
                  <Bar dataKey="value" name="Startups" fill={CHART_COLORS.blue} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[2, 2, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Evaluation Stage Pipeline</CardTitle>
            {!loading && stageChartData.length > 0 && (
              <CSVLink
                data={stageChartData}
                filename="evaluation-stages.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2", color: isDark ? "#c8c9cc" : "#4b5563" }}
              >
                <Download className="w-3.5 h-3.5" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="w-full h-[300px]" />
            ) : (
              <ResponsiveContainer width="100%" height={300} debounce={0}>
                <BarChart data={stageChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} stroke={tickColor} angle={-45} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                  <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={false} />
                  <Bar dataKey="value" name="Startups" fill={CHART_COLORS.green} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[2, 2, 0, 0]} isAnimationActive={false}>
                    {stageChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLOR_LIST[index % CHART_COLOR_LIST.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Product vs Service</CardTitle>
            {!loading && typeChartData.length > 0 && (
              <CSVLink
                data={typeChartData}
                filename="product-vs-service.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2", color: isDark ? "#c8c9cc" : "#4b5563" }}
              >
                <Download className="w-3.5 h-3.5" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="w-full h-[280px]" />
            ) : (
              <ResponsiveContainer width="100%" height={280} debounce={0}>
                <PieChart>
                  <Pie
                    data={typeChartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    cornerRadius={2}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {typeChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLOR_LIST[index % CHART_COLOR_LIST.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} isAnimationActive={false} />
                  <Legend content={<CustomLegend />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Top Industries Served</CardTitle>
            {!loading && industryChartData.length > 0 && (
              <CSVLink
                data={industryChartData}
                filename="top-industries.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2", color: isDark ? "#c8c9cc" : "#4b5563" }}
              >
                <Download className="w-3.5 h-3.5" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="w-full h-[280px]" />
            ) : (
              <ResponsiveContainer width="100%" height={280} debounce={0}>
                <BarChart data={industryChartData} layout="vertical" margin={{ top: 10, right: 10, left: 60, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: tickColor }} stroke={tickColor} width={120} />
                  <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={false} />
                  <Bar dataKey="value" name="Startups" fill={CHART_COLORS.purple} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 2, 2, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-4 pt-4 pb-2">
          <CardTitle className="text-base">Startups Directory</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <DataTable
              data={startups as any}
              columns={columns as any}
              searchPlaceholder="Filter table rows..."
              csvFilename="startups-directory.csv"
              isDark={isDark}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
