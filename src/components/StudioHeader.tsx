import { motion } from "framer-motion";
import { Sparkles, Zap, Aperture } from "lucide-react";

export const StudioHeader = ({
  mode,
  onModeChange,
  onAutoEnhance,
  hasImage,
}: {
  mode: "upload" | "webcam";
  onModeChange: (m: "upload" | "webcam") => void;
  onAutoEnhance: () => void;
  hasImage: boolean;
}) => (
  <motion.header
    initial={{ y: -30, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-6 py-4"
  >
    <div className="flex items-center gap-3">
      <motion.div
        whileHover={{ rotate: 12, scale: 1.08 }}
        className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-aurora shadow-glow"
      >
        <Aperture className="h-6 w-6 text-primary-foreground" />
      </motion.div>
      <div>
        <h1 className="text-xl font-semibold leading-tight tracking-tight">
          AI Vision <span className="text-gradient">Engine</span>
        </h1>
        <p className="text-xs text-muted-foreground">Smart Image Processing Studio</p>
      </div>
    </div>

    <div className="glass flex items-center gap-1 rounded-full p-1">
      {(["upload", "webcam"] as const).map((m) => (
        <button
          key={m}
          onClick={() => onModeChange(m)}
          className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            mode === m ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {mode === m && (
            <motion.span
              layoutId="mode-pill"
              className="absolute inset-0 rounded-full bg-gradient-primary shadow-glow"
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            />
          )}
          <span className="relative capitalize">{m === "upload" ? "Upload" : "Live Camera"}</span>
        </button>
      ))}
    </div>

    <motion.button
      whileHover={{ scale: hasImage ? 1.04 : 1 }}
      whileTap={{ scale: hasImage ? 0.96 : 1 }}
      disabled={!hasImage}
      onClick={onAutoEnhance}
      className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-aurora px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity disabled:opacity-40"
    >
      <Zap className="h-4 w-4" />
      Auto Enhance
      <Sparkles className="h-4 w-4 opacity-80 transition-transform group-hover:rotate-12" />
    </motion.button>
  </motion.header>
);
