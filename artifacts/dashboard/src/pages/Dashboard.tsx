import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardControls } from "@/components/DashboardControls";
import { StartupsTab } from "@/components/StartupsTab";
import { UseCasesTab } from "@/components/UseCasesTab";
import { useGetStartups, useGetUseCases } from "@workspace/api-client-react";

export default function Dashboard() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // We use these to determine the loading state for the global refresh button
  // We don't actually pass the data from here to the tabs, they fetch it themselves
  const { isLoading: startupsLoading, isFetching: startupsFetching, dataUpdatedAt: startupsUpdatedAt } = useGetStartups();
  const { isLoading: useCasesLoading, isFetching: useCasesFetching, dataUpdatedAt: useCasesUpdatedAt } = useGetUseCases();

  const loading = startupsLoading || startupsFetching || useCasesLoading || useCasesFetching;

  // Find the latest update time
  const maxUpdatedAt = Math.max(startupsUpdatedAt || 0, useCasesUpdatedAt || 0);

  const lastRefreshed = maxUpdatedAt
    ? (() => {
        const d = new Date(maxUpdatedAt);
        const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
        const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return `${time} on ${date}`;
      })()
    : null;

  return (
    <div className="min-h-screen bg-background px-5 py-4 pt-[32px] pb-[32px] pl-[24px] pr-[24px]">
      <div className="max-w-[1400px] mx-auto">
        <DashboardControls
          isDark={isDark}
          setIsDark={setIsDark}
          lastRefreshed={lastRefreshed}
          loading={loading}
        />

        <Tabs defaultValue="startups" className="w-full mt-6">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="grid w-[400px] grid-cols-2">
              <TabsTrigger value="startups">Startups</TabsTrigger>
              <TabsTrigger value="use-cases">Use Cases</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="startups" className="mt-0">
            <StartupsTab isDark={isDark} />
          </TabsContent>
          
          <TabsContent value="use-cases" className="mt-0">
            <UseCasesTab isDark={isDark} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
