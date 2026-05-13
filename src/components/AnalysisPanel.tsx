import { motion } from "framer-motion";
import type { Analysis } from "@/lib/image-engine";

const Stat = ({ label, value, max = 100, hint, delay = 0 }: { label: string; value: number; max?: number; hint?: string; delay?: number }) => {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass rounded-xl p-3"
    >
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="text-sm font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-aurora"
        />
      </div>
      {hint && <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>}
    </motion.div>
  );
};

export const AnalysisPanel = ({ a }: { a: Analysis }) => (
  <div className="space-y-3">
    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
      Image Analysis
    </h3>
    <div className="grid grid-cols-2 gap-2">
      <Stat label="Brightness" value={a.brightness} max={255} delay={0.05} />
      <Stat label="Contrast" value={a.contrast} max={127} delay={0.1} />
      <Stat label="Noise" value={a.noise} delay={0.15} hint={a.noise > 35 ? "Consider median" : "Clean"} />
      <Stat label="Blur" value={a.blur} delay={0.2} hint={a.blur > 55 ? "Try sharpen" : "Sharp"} />
      <Stat label="Edges" value={a.edgeDensity} delay={0.25} />
    </div>
  </div>
);
