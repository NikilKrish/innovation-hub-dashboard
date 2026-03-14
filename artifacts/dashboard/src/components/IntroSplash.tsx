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

  if (phase === "done") {
    return null;
  }

  return (
    <div
      onClick={dismiss}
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
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px", marginTop: "-6vh" }}>
        <img
          src={`${import.meta.env.BASE_URL}innovation-hub-logo.png`}
          alt="Tata Motors Innovation Hub"
          style={{ width: "160px", height: "auto" }}
        />
        <video
          ref={videoRef}
          src={`${import.meta.env.BASE_URL}intro-video.mp4`}
          autoPlay
          muted
          playsInline
          onEnded={dismiss}
          style={{
            maxWidth: "640px",
            maxHeight: "420px",
            width: "80vw",
            borderRadius: "16px",
            boxShadow: "0 8px 40px rgba(0, 0, 0, 0.12), 0 2px 12px rgba(0, 0, 0, 0.06)",
            objectFit: "contain",
          }}
        />
      </div>
    </div>
  );
}
