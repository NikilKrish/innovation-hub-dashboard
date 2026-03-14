import { useState, useMemo } from "react";
import {
  useGetUseCases,
  useGetUseCasesMeta,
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
import type { UseCase } from "@workspace/api-client-react/src/generated/api.schemas";
import { CustomTooltip, CustomLegend, CHART_COLORS, CHART_COLOR_LIST } from "./ChartHelpers";

export function UseCasesTab({ isDark }: { isDark: boolean }) {
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [buFilter, setBuFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const { data: metaData } = useGetUseCasesMeta();
  const { data: useCasesData, isLoading, isFetching } = useGetUseCases({
    domain: domainFilter !== "all" ? domainFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    businessUnit: buFilter !== "all" ? buFilter : undefined,
    category: categoryFilter !== "all" ? categoryFilter : undefined,
    search: search ? search : undefined,
  });

  const loading = isLoading || isFetching;
  const useCases = useCasesData || [];

  const totalCount = useCases.length;
  
  const uniqueDomains = useMemo(() => {
    const set = new Set<string>();
    useCases.forEach(u => {
      if (u.domainType) set.add(u.domainType);
    });
    return set.size;
  }, [useCases]);

  const activeCount = useCases.filter(u => {
    const s = u.pocStatus?.toLowerCase() || "";
    return s.includes("active") || s.includes("progress") || s.includes("ongoing");
  }).length;

  const categoriesDist = useMemo(() => {
    const set = new Set<string>();
    useCases.forEach(u => {
      if (u.projectCategory) set.add(u.projectCategory);
    });
    return set.size;
  }, [useCases]);

  const domainChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    useCases.forEach(u => {
      const d = u.domainType || "Unknown";
      counts[d] = (counts[d] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 10);
  }, [useCases]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    useCases.forEach(u => {
      const s = u.pocStatus || "Unknown";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [useCases]);

  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    useCases.forEach(u => {
      const c = u.projectCategory || "Unknown";
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 10);
  }, [useCases]);

  const columns: ColumnDef<UseCase, unknown>[] = [
    { accessorKey: "useCase", header: "Use Case" },
    { accessorKey: "domainType", header: "Domain", cell: ({ row }) => row.original.domainType || "-" },
    { 
      accessorKey: "description", 
      header: "Description",
      cell: ({ row }) => {
        const text = row.original.description || "-";
        return <div className="max-w-[200px] truncate" title={text}>{text}</div>;
      }
    },
    { accessorKey: "businessUnit", header: "Business Unit", cell: ({ row }) => row.original.businessUnit || "-" },
    { accessorKey: "projectCategory", header: "Category", cell: ({ row }) => row.original.projectCategory || "-" },
    { accessorKey: "projectRunBy", header: "Run By", cell: ({ row }) => (row.original as Record<string, unknown>).projectRunBy as string || "-" },
    { accessorKey: "pocStatus", header: "Status", cell: ({ row }) => row.original.pocStatus || "-" },
    { accessorKey: "owner", header: "Owner", cell: ({ row }) => row.original.owner || "-" },
    { accessorKey: "revenueImpact", header: "Revenue Impact", cell: ({ row }) => (row.original as Record<string, unknown>).revenueImpact as string || "-" },
    { accessorKey: "costSavings", header: "Cost Savings", cell: ({ row }) => (row.original as Record<string, unknown>).costSavings as string || "-" },
    { accessorKey: "experienceImpact", header: "Experience Impact", cell: ({ row }) => (row.original as Record<string, unknown>).experienceImpact as string || "-" },
    { accessorKey: "overallImpact", header: "Overall Impact", cell: ({ row }) => row.original.overallImpact || "-" },
    { accessorKey: "remark", header: "Remark", cell: ({ row }) => {
      const text = (row.original as Record<string, unknown>).remark as string || "-";
      return <div className="max-w-[200px] truncate" title={text}>{text}</div>;
    }},
    { accessorKey: "vendorPartner", header: "Vendor/Partner", cell: ({ row }) => row.original.vendorPartner || "-" },
    { accessorKey: "demoShown", header: "Demo Shown", cell: ({ row }) => (row.original as Record<string, unknown>).demoShown as string || "-" },
  ];

  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e8ece8";
  const tickColor = isDark ? "#8a9a8a" : "#6b7b6b";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-end gap-4 bg-card p-4 rounded-xl border border-border">
        <div className="w-full sm:w-auto lg:w-56">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Domain</label>
          <Select value={domainFilter} onValueChange={setDomainFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Domains" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Domains</SelectItem>
              {metaData?.domainTypes?.map(d => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-auto lg:w-56">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {metaData?.statuses?.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-auto lg:w-56">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Business Unit</label>
          <Select value={buFilter} onValueChange={setBuFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All BUs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All BUs</SelectItem>
              {metaData?.businessUnits?.map(b => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-auto lg:w-56">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {metaData?.projectCategories?.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-auto lg:w-56">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Search</label>
          <Input 
            placeholder="Search use cases..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Use Cases" value={totalCount} loading={loading} index={0} />
        <KPICard title="Unique Domains" value={uniqueDomains} loading={loading} index={1} />
        <KPICard title="Active/In Progress" value={activeCount} loading={loading} index={2} />
        <KPICard title="Project Categories" value={categoriesDist} loading={loading} index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Use Cases by Domain</CardTitle>
            {!loading && domainChartData.length > 0 && (
              <CSVLink
                data={domainChartData}
                filename="usecases-by-domain.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0", color: isDark ? "#c8c9cc" : "#4b5563" }}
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
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} angle={-45} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                  <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={false} />
                  <Bar dataKey="value" name="Use Cases" fill={CHART_COLORS.green} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Status Distribution</CardTitle>
            {!loading && statusChartData.length > 0 && (
              <CSVLink
                data={statusChartData}
                filename="usecases-by-status.csv"
                className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
                style={{ backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0", color: isDark ? "#c8c9cc" : "#4b5563" }}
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
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={100}
                    cornerRadius={2}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {statusChartData.map((_, index) => (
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
      </div>

      <Card>
        <CardHeader className="px-4 pt-4 pb-2 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Use Cases by Category</CardTitle>
          {!loading && categoryChartData.length > 0 && (
            <CSVLink
              data={categoryChartData}
              filename="usecases-by-category.csv"
              className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80"
              style={{ backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0", color: isDark ? "#c8c9cc" : "#4b5563" }}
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
              <BarChart data={categoryChartData} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} width={100} />
                <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={false} />
                <Bar dataKey="value" name="Use Cases" fill={CHART_COLORS.teal} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-4 pt-4 pb-2">
          <CardTitle className="text-base">Use Cases Directory</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <DataTable
              data={useCases}
              columns={columns}
              searchPlaceholder="Filter table rows..."
              csvFilename="use-cases-directory.csv"
              isDark={isDark}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
