import { useState, useEffect, useRef, useCallback } from "react";

interface IntroSplashProps {
  onComplete: () => void;
}

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [phase, setPhase] = useState<"playing" | "fading" | "done">("playing");
  const videoRef = useRef<HTMLVideoElement>(null);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase("fading");
  }, []);

  useEffect(() => {
    if (phase === "fading") {
      const timer = setTimeout(() => {
        setPhase("done");
        onComplete();
      }, 650);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [phase, onComplete]);

  useEffect(() => {
    const timeout = setTimeout(dismiss, 4000);
    return () => clearTimeout(timeout);
  }, [dismiss]);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ffffff",
        opacity: phase === "fading" ? 0 : 1,
        transition: "opacity 0.6s ease-in-out",
        pointerEvents: phase === "fading" ? "none" : "auto",
      }}
    >
      <video
        ref={videoRef}
        src={`${import.meta.env.BASE_URL}intro-video.mp4`}
        autoPlay
        muted
        playsInline
        onEnded={dismiss}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );
}
