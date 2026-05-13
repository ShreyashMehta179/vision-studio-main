import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Upload, Image as ImageIcon } from "lucide-react";

export const DropZone = ({ onFile }: { onFile: (file: File) => void }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault(); setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f && f.type.startsWith("image/")) onFile(f);
      }}
      onClick={() => inputRef.current?.click()}
      className={`glass-strong relative grid w-full max-w-2xl cursor-pointer place-items-center rounded-3xl border-2 border-dashed p-12 text-center transition-all ${
        drag ? "scale-[1.02] border-primary shadow-glow" : "border-glass-border"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="mb-5 grid h-20 w-20 place-items-center rounded-2xl bg-gradient-aurora shadow-glow"
      >
        <Upload className="h-10 w-10 text-primary-foreground" />
      </motion.div>
      <h3 className="text-2xl font-semibold tracking-tight">
        Drop an image to <span className="text-gradient">begin</span>
      </h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Drag & drop, paste, or click to browse. The AI will instantly analyze your image and
        suggest the best operations.
      </p>
      <div className="mt-6 flex items-center gap-2 rounded-full border border-glass-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
        <ImageIcon className="h-3.5 w-3.5" /> JPG · PNG · WEBP
      </div>
    </motion.div>
  );
};
