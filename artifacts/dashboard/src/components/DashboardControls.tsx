import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, ChevronDown, Check, Sun, Moon, Printer } from "lucide-react";

const INTERVAL_OPTIONS = [
  { label: "Off", ms: null },
  { label: "Every 5 sec", ms: 5 * 1000 },
  { label: "Every 15 sec", ms: 15 * 1000 },
  { label: "Every 30 sec", ms: 30 * 1000 },
  { label: "Every 1 min", ms: 60 * 1000 },
];

export function DashboardControls({
  isDark,
  setIsDark,
  lastRefreshed,
  loading,
}: {
  isDark: boolean;
  setIsDark: React.Dispatch<React.SetStateAction<boolean>>;
  lastRefreshed: string | null;
  loading: boolean;
}) {
  const queryClient = useQueryClient();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedIntervalMs, setSelectedIntervalMs] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (loading) {
      setIsSpinning(true);
      return undefined;
    }
    const t = setTimeout(() => setIsSpinning(false), 600);
    return () => clearTimeout(t);
  }, [loading]);

  useEffect(() => {
    if (selectedIntervalMs === null) return;
    const interval = setInterval(() => {
      queryClient.invalidateQueries();
    }, selectedIntervalMs);
    return () => clearInterval(interval);
  }, [selectedIntervalMs, queryClient]);

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="pt-2">
        <h1 className="font-bold text-[32px]">Startup & Innovation Hub</h1>
        <p className="text-muted-foreground mt-1.5 text-[14px]">
          Overview of startups, use cases, and POCs
        </p>
        {lastRefreshed && (
          <p className="text-[12px] text-muted-foreground mt-3">Last refresh: {lastRefreshed}</p>
        )}
      </div>
      <div className="flex items-center gap-3 pt-2 print:hidden">
        <div className="relative" ref={dropdownRef}>
          <div
            className="flex items-center rounded-[6px] overflow-hidden h-[26px] text-[12px]"
            style={{
              backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
              color: isDark ? "#c8c9cc" : "#4b5563",
            }}
          >
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-1 px-2 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <div
              className="w-px h-4 shrink-0"
              style={{ backgroundColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)" }}
            />
            <button
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex items-center justify-center px-1.5 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {dropdownOpen && (
            <div className="absolute top-full right-0 mt-1 w-40 bg-popover border border-border rounded-md shadow-md overflow-hidden z-50 text-sm">
              <div className="py-1">
                {INTERVAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => {
                      setSelectedIntervalMs(opt.ms);
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 hover:bg-muted text-left"
                  >
                    {opt.label}
                    {selectedIntervalMs === opt.ms && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors"
          style={{
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
            color: isDark ? "#c8c9cc" : "#4b5563",
          }}
          aria-label="Export as PDF"
        >
          <Printer className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setIsDark((d) => !d)}
          className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors"
          style={{
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
            color: isDark ? "#c8c9cc" : "#4b5563",
          }}
          aria-label="Toggle dark mode"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
