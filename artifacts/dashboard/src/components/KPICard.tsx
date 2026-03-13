import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

function useCountUp(end: number, duration: number = 1200): number {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (end === 0) { setCurrent(0); return; }
    let start = 0;
    const startTime = performance.now();
    function animate(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [end, duration]);
  return current;
}

export function KPICard({
  title,
  value,
  loading,
  index = 0,
}: {
  title: string;
  value: string | number;
  loading: boolean;
  index?: number;
}) {
  const numericValue = typeof value === "number" ? value : 0;
  const isNumeric = typeof value === "number";
  const animatedValue = useCountUp(loading ? 0 : numericValue);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <Card className="border border-border bg-card hover:shadow-md transition-shadow duration-300">
        <CardContent className="p-5">
          {loading ? (
            <>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32" />
            </>
          ) : (
            <>
              <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: "#008B00" }}>
                {isNumeric ? animatedValue.toLocaleString() : value}
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
