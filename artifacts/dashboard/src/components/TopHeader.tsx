import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  RefreshCw,
  ChevronDown,
  Check,
  Sun,
  Moon,
  Printer,
  Search,
  Bell,
  Menu,
} from "lucide-react";

const INTERVAL_OPTIONS = [
  { label: "Off", ms: null },
  { label: "Every 5 sec", ms: 5 * 1000 },
  { label: "Every 15 sec", ms: 15 * 1000 },
  { label: "Every 30 sec", ms: 30 * 1000 },
  { label: "Every 1 min", ms: 60 * 1000 },
];

export function TopHeader({
  isDark,
  setIsDark,
  loading,
  title,
  subtitle,
  onMenuOpen,
}: {
  isDark: boolean;
  setIsDark: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  title: string;
  subtitle: string;
  onMenuOpen?: () => void;
}) {
  const queryClient = useQueryClient();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedIntervalMs, setSelectedIntervalMs] = useState<number | null>(
    null,
  );
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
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

  const iconBtnClass =
    "flex items-center justify-center w-9 h-9 rounded-[10px] transition-all duration-200 hover:scale-105";
  const iconBtnStyle = {
    backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0",
    color: isDark ? "#c8c9cc" : "#4b5563",
  };

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border print:hidden">
      <div className="flex items-center justify-between h-[60px] px-3 md:px-6">
        <div className="flex items-center gap-3 md:gap-4">
          {onMenuOpen && (
            <button
              onClick={onMenuOpen}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-[10px] transition-all duration-200 hover:scale-105"
              style={{
                backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0",
                color: isDark ? "#c8c9cc" : "#4b5563",
              }}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="font-bold text-lg md:text-[22px]">{title}</h1>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search anything..."
              className="h-9 w-[200px] lg:w-[260px] rounded-[10px] pl-9 pr-10 text-[13px] transition-all duration-200 focus:w-[300px] focus:outline-none focus:ring-2 focus:ring-ring/20"
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.08)"
                  : "#f0f2f0",
                color: isDark ? "#e0e0e0" : "#030702",
              }}
            />
            <kbd
              className="absolute right-3 px-1.5 py-0.5 rounded text-[10px] font-medium border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.04)",
                borderColor: isDark
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(0,0,0,0.08)",
                color: isDark ? "#888" : "#999",
              }}
            >
              ⌘K
            </kbd>
          </div>

          <div className="flex items-center gap-1 ml-2">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className={iconBtnClass}
                style={iconBtnStyle}
                aria-label="Refresh data"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isSpinning ? "animate-spin" : ""}`}
                />
              </button>

              <button
                onClick={() => setDropdownOpen((o) => !o)}
                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: isDark ? "#333" : "#e5e7e5",
                  color: isDark ? "#aaa" : "#666",
                }}
              >
                <ChevronDown className="w-2.5 h-2.5" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-40 bg-popover border border-border rounded-[10px] shadow-lg overflow-hidden z-50 text-sm">
                  <div className="py-1">
                    {INTERVAL_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => {
                          setSelectedIntervalMs(opt.ms);
                          setDropdownOpen(false);
                        }}
                        className="flex w-full items-center justify-between px-3 py-2 hover:bg-accent text-left transition-colors"
                      >
                        {opt.label}
                        {selectedIntervalMs === opt.ms && (
                          <Check className="w-3.5 h-3.5" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              className={iconBtnClass}
              style={iconBtnStyle}
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              onClick={() => window.print()}
              className={iconBtnClass}
              style={iconBtnStyle}
              aria-label="Export as PDF"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsDark((d) => !d)}
              className={iconBtnClass}
              style={iconBtnStyle}
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <div
              className="w-9 h-9 rounded-full flex items-center justify-center ml-1 text-[13px] font-bold text-white"
              style={{ backgroundColor: "#008B00" }}
            >
              TA
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
