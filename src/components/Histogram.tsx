import { useEffect, useRef } from "react";
import { histogram } from "@/lib/image-engine";

export const Histogram = ({ data }: { data: ImageData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    const { r, g, b } = histogram(data);
    const max = Math.max(...r, ...g, ...b);
    const draw = (arr: number[], color: string) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * w;
        const y = h - (arr[i] / max) * h;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    ctx.globalCompositeOperation = "lighter";
    draw(r, "rgba(255, 80, 120, 0.55)");
    draw(g, "rgba(120, 220, 140, 0.55)");
    draw(b, "rgba(120, 160, 255, 0.55)");
  }, [data]);

  return (
    <div className="glass rounded-xl p-3">
      <p className="mb-2 text-[11px] uppercase tracking-wider text-muted-foreground">RGB Histogram</p>
      <canvas ref={canvasRef} width={260} height={90} className="h-[90px] w-full" />
    </div>
  );
};
