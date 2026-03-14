import { useState, useEffect } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { StartupsTab } from "@/components/StartupsTab";
import { UseCasesTab } from "@/components/UseCasesTab";

type View = "dashboard" | "startups" | "use-cases";

const VIEW_CONFIG: Record<View, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Innovation Hub",
    subtitle: "Overview of startups, use cases, and POCs",
  },
  startups: {
    title: "Startups",
    subtitle: "Track and manage startup ecosystem",
  },
  "use-cases": {
    title: "Use Cases",
    subtitle: "Monitor POCs and use case pipeline",
  },
};

export default function Dashboard() {
  const [isDark, setIsDark] = useState(false);
  const [activeView, setActiveView] = useState<View>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const isFetchingCount = useIsFetching();
  const loading = isFetchingCount > 0;

  const config = VIEW_CONFIG[activeView];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="md:ml-[220px] flex flex-col min-h-screen">
        <TopHeader
          isDark={isDark}
          setIsDark={setIsDark}
          loading={loading}
          title={config.title}
          subtitle={config.subtitle}
          onMenuOpen={() => setSidebarOpen(true)}
        />

        <main className="flex-1 px-3 py-4 md:px-6 md:py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {activeView === "dashboard" && (
                <div className="space-y-8">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="rounded-[10px] border border-border px-5 py-4 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-8"
                    style={{ backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#DFEFDE" }}
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}innovation-hub-logo.png`}
                      alt="Tata Motors Innovation Hub"
                      className="w-[200px] h-auto flex-shrink-0"
                    />
                    <div className="text-center sm:text-left">
                      <h2 className="text-xl font-bold mb-1">
                        Welcome back
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Here's an overview of your innovation portfolio.
                      </p>
                    </div>
                  </motion.div>
                  <StartupsTab isDark={isDark} />
                </div>
              )}
              {activeView === "startups" && (
                <StartupsTab isDark={isDark} />
              )}
              {activeView === "use-cases" && (
                <UseCasesTab isDark={isDark} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
