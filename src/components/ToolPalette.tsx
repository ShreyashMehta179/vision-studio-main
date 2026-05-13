import { motion } from "framer-motion";
import {
  Contrast, Sparkles, Layers, Aperture, Palette, Waves,
  GitCompareArrows, Wand2, Grid3x3, ScanLine, Hexagon, Shuffle, Eraser
} from "lucide-react";
import type { Op } from "@/lib/image-engine";

export interface Tool { op: Op; label: string; icon: React.ComponentType<{ className?: string }>; group: string; }

export const TOOLS: Tool[] = [
  { op: "grayscale", label: "Grayscale", icon: Contrast, group: "Basic" },
  { op: "invert", label: "Invert", icon: Shuffle, group: "Basic" },
  { op: "mean", label: "Mean", icon: Grid3x3, group: "Filter" },
  { op: "median", label: "Median", icon: Hexagon, group: "Filter" },
  { op: "gaussian", label: "Gaussian", icon: Waves, group: "Filter" },
  { op: "sharpen", label: "Sharpen", icon: Sparkles, group: "Sharpen" },
  { op: "laplacian", label: "Laplacian", icon: Layers, group: "Sharpen" },
  { op: "sobel", label: "Sobel", icon: ScanLine, group: "Edges" },
  { op: "prewitt", label: "Prewitt", icon: ScanLine, group: "Edges" },
  { op: "canny", label: "Canny", icon: ScanLine, group: "Edges" },
  { op: "histeq", label: "Hist Eq", icon: GitCompareArrows, group: "Color" },
  { op: "hsv", label: "HSV", icon: Palette, group: "Color" },
  { op: "pseudocolor", label: "Pseudocolor", icon: Aperture, group: "Color" },
  { op: "wiener", label: "Wiener", icon: Eraser, group: "Restore" },
  { op: "inverse", label: "Inverse", icon: Wand2, group: "Restore" },
];

export const ToolPalette = ({
  onApply, disabled,
}: { onApply: (op: Op) => void; disabled: boolean }) => {
  const groups = Array.from(new Set(TOOLS.map((t) => t.group)));
  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="glass-strong pointer-events-auto absolute left-4 top-1/2 z-20 hidden max-h-[80vh] w-[88px] -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-3xl p-3 md:flex"
    >
      {groups.map((g, gi) => (
        <div key={g} className="flex flex-col gap-2">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {g}
          </div>
          {TOOLS.filter((t) => t.group === g).map((t, i) => {
            const Icon = t.icon;
            return (
              <motion.button
                key={t.op}
                disabled={disabled}
                onClick={() => onApply(t.op)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + gi * 0.05 + i * 0.03 }}
                whileHover={{ scale: 1.08, rotate: -3 }}
                whileTap={{ scale: 0.92 }}
                className="group relative grid aspect-square w-full place-items-center rounded-2xl border border-glass-border bg-muted/40 text-foreground transition-colors hover:border-primary/60 hover:bg-primary/15 disabled:opacity-40"
                title={t.label}
              >
                <Icon className="h-5 w-5" />
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs opacity-0 shadow-card transition-opacity group-hover:opacity-100">
                  {t.label}
                </span>
              </motion.button>
            );
          })}
          <div className="h-px bg-glass-border/60" />
        </div>
      ))}
    </motion.aside>
  );
};

export const ToolPaletteMobile = ({
  onApply, disabled,
}: { onApply: (op: Op) => void; disabled: boolean }) => (
  <div className="glass mx-4 mb-4 flex gap-2 overflow-x-auto rounded-2xl p-3 md:hidden">
    {TOOLS.map((t) => {
      const Icon = t.icon;
      return (
        <button
          key={t.op}
          disabled={disabled}
          onClick={() => onApply(t.op)}
          className="flex shrink-0 flex-col items-center gap-1 rounded-xl border border-glass-border bg-muted/40 px-3 py-2 text-[11px] disabled:opacity-40"
        >
          <Icon className="h-4 w-4" />
          {t.label}
        </button>
      );
    })}
  </div>
);
