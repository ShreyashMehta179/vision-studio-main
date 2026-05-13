import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Download, CircleDot } from "lucide-react";
import { applyOp, grayscale, sobel, canny, gaussianBlur, sharpen, type Op } from "@/lib/image-engine";

const LIVE_FILTERS: { op: Op; label: string }[] = [
  { op: "grayscale", label: "Grayscale" },
  { op: "sobel", label: "Sobel" },
  { op: "canny", label: "Canny" },
  { op: "gaussian", label: "Blur" },
  { op: "sharpen", label: "Sharpen" },
];

export const WebcamStudio = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<Op[]>([]);
  const [fps, setFps] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);

  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let frames = 0;
    let lastFpsT = performance.now();

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false,
        });
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();
        setRecording(true);

        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        canvas.width = 640;
        canvas.height = 480;

        const tick = () => {
          if (video.readyState >= 2) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const ops = activeRef.current;
            if (ops.length > 0) {
              let img = ctx.getImageData(0, 0, canvas.width, canvas.height);
              for (const op of ops) {
                // Use lightweight versions for live perf
                if (op === "grayscale") img = grayscale(img);
                else if (op === "sobel") img = sobel(img);
                else if (op === "canny") img = canny(img);
                else if (op === "gaussian") img = gaussianBlur(img);
                else if (op === "sharpen") img = sharpen(img);
                else img = applyOp(op, img);
              }
              ctx.putImageData(img, 0, 0);
            }
            frames++;
            const now = performance.now();
            if (now - lastFpsT >= 500) {
              setFps(Math.round((frames * 1000) / (now - lastFpsT)));
              frames = 0;
              lastFpsT = now;
            }
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Camera access denied");
      }
    };
    start();

    return () => {
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      setRecording(false);
    };
  }, []);

  const toggle = (op: Op) =>
    setActive((cur) => (cur.includes(op) ? cur.filter((o) => o !== op) : [...cur, op]));

  const capture = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `vision-capture-${Date.now()}.png`;
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_280px]"
    >
      <div className="glass-strong relative aspect-[4/3] w-full overflow-hidden rounded-3xl">
        <video ref={videoRef} className="hidden" playsInline muted />
        <canvas ref={canvasRef} className="h-full w-full object-cover" />
        {error && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <p className="font-semibold text-destructive">Camera unavailable</p>
              <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-background/70 px-3 py-1 text-xs backdrop-blur">
          <CircleDot className={`h-3 w-3 ${recording ? "text-destructive animate-pulse" : "text-muted-foreground"}`} />
          LIVE
          <span className="ml-2 tabular-nums text-muted-foreground">{fps} fps</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="glass-strong rounded-3xl p-4">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Live Filters
          </h3>
          <div className="flex flex-wrap gap-2">
            {LIVE_FILTERS.map((f) => {
              const on = active.includes(f.op);
              return (
                <button
                  key={f.op}
                  onClick={() => toggle(f.op)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    on
                      ? "bg-gradient-primary text-primary-foreground shadow-glow"
                      : "border border-glass-border bg-muted/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={capture}
          className="glass-strong group flex items-center justify-center gap-2 rounded-2xl bg-gradient-aurora py-3 font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
        >
          <Camera className="h-4 w-4" /> Capture
          <Download className="ml-1 h-4 w-4 opacity-70" />
        </button>

        <div className="glass rounded-2xl p-4 text-xs text-muted-foreground">
          Stack multiple filters together. Algorithms run on the GPU-accelerated canvas in real time.
        </div>
      </div>
    </motion.div>
  );
};
