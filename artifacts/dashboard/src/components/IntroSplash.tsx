import { useState, useEffect, useRef, useCallback } from "react";

interface IntroSplashProps {
  onComplete: () => void;
}

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [opacity, setOpacity] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const completedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setOpacity(0);
    setTimeout(onComplete, 600);
  }, [onComplete]);

  useEffect(() => {
    const timeout = setTimeout(dismiss, 4000);
    return () => clearTimeout(timeout);
  }, [dismiss]);

  const handleVideoEnd = () => {
    dismiss();
  };

  if (opacity === 0 && completedRef.current) {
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
        opacity,
        transition: "opacity 0.6s ease-in-out",
        pointerEvents: opacity === 0 ? "none" : "auto",
      }}
    >
      <video
        ref={videoRef}
        src={`${import.meta.env.BASE_URL}intro-video.mp4`}
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnd}
        style={{ maxWidth: "400px", width: "60vw" }}
      />
    </div>
  );
}
