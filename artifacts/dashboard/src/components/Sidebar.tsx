import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  ChevronDown,
  HelpCircle,
  Settings,
  X,
} from "lucide-react";

type View = "dashboard" | "startups" | "use-cases";

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  id: View;
  label: string;
  icon: React.ElementType;
}

const overviewItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "startups", label: "Startups", icon: Rocket },
  { id: "use-cases", label: "Use Cases", icon: Briefcase },
];

function NavSection({
  title,
  items,
  activeView,
  onViewChange,
  onClose,
  defaultOpen = true,
}: {
  title: string;
  items: NavItem[];
  activeView: View;
  onViewChange: (view: View) => void;
  onClose?: () => void;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-2">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-between w-full px-3 mb-1 group cursor-pointer"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 0 : -90 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5">
              {items.map((item) => {
                const isActive = activeView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => { onViewChange(item.id); onClose?.(); }}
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Sidebar({ activeView, onViewChange, isOpen = false, onClose }: SidebarProps) {
  const logoUrl = `${import.meta.env.BASE_URL}logo-tata.png`;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const sidebarContent = (
    <>
      <div className="px-4 pt-7 pb-4 border-b border-sidebar-border flex items-center justify-between">
        <img
          src={logoUrl}
          alt="Tata Motors Digital Ai Labs"
          className="w-[160px] h-auto"
        />
        <button
          onClick={onClose}
          className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
        <NavSection
          title="Overview"
          items={overviewItems}
          activeView={activeView}
          onViewChange={onViewChange}
          onClose={onClose}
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
    </>
  );

  return (
    <>
      <aside className="sidebar-nav hidden md:flex fixed top-0 left-0 h-screen w-[220px] bg-sidebar border-r border-sidebar-border flex-col z-40 print:hidden">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -220 }}
              animate={{ x: 0 }}
              exit={{ x: -220 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="md:hidden fixed top-0 left-0 h-screen w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col z-50 print:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
