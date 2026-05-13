import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import type { Suggestion } from "@/lib/image-engine";

const sevColor = {
  high: "from-destructive/30 to-destructive/5 border-destructive/40",
  med: "from-primary/30 to-primary/5 border-primary/40",
  low: "from-secondary/30 to-secondary/5 border-secondary/40",
};

export const SuggestionCards = ({
  suggestions, onApply,
}: { suggestions: Suggestion[]; onApply: (s: Suggestion) => void }) => (
  <AnimatePresence>
    <div className="flex flex-col gap-3">
      <motion.h3
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground"
      >
        <Sparkles className="h-4 w-4 text-primary-glow" /> AI Suggestions
      </motion.h3>
      {suggestions.map((s, i) => (
        <motion.div
          key={s.id}
          layout
          initial={{ opacity: 0, x: 30, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ delay: i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -2, scale: 1.02 }}
          className={`glass relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 ${sevColor[s.severity]}`}
        >
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-background/60">
              <AlertTriangle className="h-4 w-4 text-primary-glow" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Detected</p>
              <p className="truncate text-sm font-medium">{s.problem}</p>
              <p className="mt-2 text-xs text-muted-foreground">Recommended</p>
              <p className="text-sm font-semibold text-gradient">{s.operation}</p>
            </div>
          </div>
          <button
            onClick={() => onApply(s)}
            className="group mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary py-2 text-xs font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.02]"
          >
            Apply <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      ))}
    </div>
  </AnimatePresence>
);
