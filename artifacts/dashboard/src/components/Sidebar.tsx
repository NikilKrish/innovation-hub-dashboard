import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  ChevronDown,
  HelpCircle,
  Settings,
} from "lucide-react";
import logoSrc from "@assets/logo-tata-motors-digital-ai-labs-ltd_1773384643638.png";

type View = "dashboard" | "startups" | "use-cases";

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

interface NavItem {
  id: View;
  label: string;
  icon: React.ElementType;
}

const overviewItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
];

const dataItems: NavItem[] = [
  { id: "startups", label: "Startups", icon: Rocket },
  { id: "use-cases", label: "Use Cases", icon: Briefcase },
];

function NavSection({
  title,
  items,
  activeView,
  onViewChange,
}: {
  title: string;
  items: NavItem[];
  activeView: View;
  onViewChange: (view: View) => void;
}) {
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between px-3 mb-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        <ChevronDown className="w-3 h-3 text-muted-foreground" />
      </div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const isActive = activeView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`relative w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                  style={{ backgroundColor: "#008B00" }}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Sidebar({ activeView, onViewChange }: SidebarProps) {
  return (
    <aside className="sidebar-nav fixed top-0 left-0 h-screen w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col z-40 print:hidden">
      <div className="px-4 pt-5 pb-4 border-b border-sidebar-border">
        <img
          src={logoSrc}
          alt="Tata Motors Digital Ai Labs"
          className="w-[160px] h-auto"
        />
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
        <NavSection
          title="Overview"
          items={overviewItems}
          activeView={activeView}
          onViewChange={onViewChange}
        />
        <NavSection
          title="Data"
          items={dataItems}
          activeView={activeView}
          onViewChange={onViewChange}
        />
      </nav>

      <div className="px-2 pb-4 space-y-0.5 border-t border-sidebar-border pt-3">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all duration-200">
          <Settings className="w-[18px] h-[18px]" />
          <span>Settings</span>
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all duration-200">
          <HelpCircle className="w-[18px] h-[18px]" />
          <span>Help & Support</span>
        </button>
      </div>
    </aside>
  );
}
