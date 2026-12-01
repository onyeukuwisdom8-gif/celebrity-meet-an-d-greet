import { useEffect, useRef, useState } from "react";

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [fading, setFading] = useState(false);
  const doneRef = useRef(false);

  function finish() {
    if (doneRef.current) return;
    doneRef.current = true;
    setFading(true);
    window.setTimeout(onDone, 600);
  }

  useEffect(() => {
    const fallback = window.setTimeout(finish, 11000);
    return () => window.clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      onClick={finish}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-500 ${fading ? "opacity-0" : "opacity-100"}`}
      role="button"
      aria-label="Skip intro"
    >
      <video
        src="/splash.mp4"
        className="h-full w-full object-cover"
        autoPlay
        muted
        playsInline
        onEnded={finish}
      />
      <span className="absolute bottom-8 right-6 rounded-full border border-white/30 bg-black/40 px-4 py-2 text-xs font-semibold tracking-widest text-white">
        SKIP
      </span>
    </div>
  );
}
