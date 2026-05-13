import { motion, AnimatePresence } from "framer-motion";
import { Download, X } from "lucide-react";

export interface OutputItem {
  id: string;
  label: string;
  url: string;
}

export const OutputCards = ({
  items, onRemove,
}: { items: OutputItem[]; onRemove: (id: string) => void }) => (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
    <AnimatePresence>
      {items.map((it) => (
        <motion.div
          key={it.id}
          layout
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -3, scale: 1.03 }}
          className="glass group relative overflow-hidden rounded-2xl"
        >
          <img src={it.url} alt={it.label} className="aspect-square w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-background/95 to-transparent p-2">
            <span className="truncate text-xs font-medium">{it.label}</span>
            <a
              href={it.url}
              download={`${it.label}.png`}
              className="grid h-7 w-7 place-items-center rounded-full bg-gradient-primary text-primary-foreground"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
          <button
            onClick={() => onRemove(it.id)}
            className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-background/70 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"
          >
            <X className="h-3 w-3" />
          </button>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);
