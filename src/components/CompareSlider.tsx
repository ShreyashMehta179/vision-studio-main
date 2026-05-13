import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Before/After comparison slider. Receives two data URLs.
 */
export const CompareSlider = ({
  before, after, label = "Original",
}: { before: string; after: string; label?: string }) => {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const move = (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = ((clientX - r.left) / r.width) * 100;
      setPos(Math.max(0, Math.min(100, p)));
    };
    const onMove = (e: MouseEvent) => dragging.current && move(e.clientX);
    const onTouch = (e: TouchEvent) => dragging.current && move(e.touches[0].clientX);
    const stop = () => (dragging.current = false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", onTouch);
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", stop);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      ref={containerRef}
      className="glass-strong relative mx-auto aspect-[4/3] w-full max-w-3xl select-none overflow-hidden rounded-3xl"
      onMouseDown={(e) => { dragging.current = true; const r = e.currentTarget.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); }}
      onTouchStart={(e) => { dragging.current = true; const r = e.currentTarget.getBoundingClientRect(); setPos(((e.touches[0].clientX - r.left) / r.width) * 100); }}
    >
      <img src={after} alt="processed" className="absolute inset-0 h-full w-full object-contain" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={before} alt={label} className="absolute inset-0 h-full w-full object-contain" style={{ width: `${(100 / pos) * 100}%`, maxWidth: "none" }} />
      </div>
      <div className="absolute inset-y-0 cursor-ew-resize" style={{ left: `calc(${pos}% - 1px)` }}>
        <div className="h-full w-0.5 bg-gradient-aurora shadow-glow" />
        <div className="absolute top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-aurora shadow-glow">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-primary-foreground">
            <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
          </svg>
        </div>
      </div>
      <span className="absolute left-3 top-3 rounded-full bg-background/70 px-3 py-1 text-xs backdrop-blur">{label}</span>
      <span className="absolute right-3 top-3 rounded-full bg-gradient-primary px-3 py-1 text-xs text-primary-foreground">Processed</span>
    </motion.div>
  );
};
