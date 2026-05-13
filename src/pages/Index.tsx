import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { ParticleField } from "@/components/ParticleField";
import { StudioHeader } from "@/components/StudioHeader";
import { ToolPalette, ToolPaletteMobile } from "@/components/ToolPalette";
import { DropZone } from "@/components/DropZone";
import { CompareSlider } from "@/components/CompareSlider";
import { SuggestionCards } from "@/components/SuggestionCards";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { Histogram } from "@/components/Histogram";
import { OutputCards, type OutputItem } from "@/components/OutputCards";
import { WebcamStudio } from "@/components/WebcamStudio";
import {
  analyzeImage, applyOp, autoEnhance, huffmanEstimate, imageDataFromImage,
  imageDataToDataURL, rleCompress, suggest, type Analysis, type Op, type Suggestion,
} from "@/lib/image-engine";
import { TOOLS } from "@/components/ToolPalette";
import { Loader2, RotateCcw, FileArchive } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [mode, setMode] = useState<"upload" | "webcam">("upload");
  const [origImage, setOrigImage] = useState<ImageData | null>(null);
  const [origUrl, setOrigUrl] = useState<string>("");
  const [currentImage, setCurrentImage] = useState<ImageData | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [outputs, setOutputs] = useState<OutputItem[]>([]);
  const [busy, setBusy] = useState(false);
  const compression = useMemo(() => {
    if (!currentImage) return null;
    return { rle: rleCompress(currentImage), huff: huffmanEstimate(currentImage) };
  }, [currentImage]);

  const heroRef = useRef<HTMLDivElement>(null);

  const loadFile = (file: File) => {
    const img = new Image();
    img.onload = () => {
      const data = imageDataFromImage(img, 900);
      const url = imageDataToDataURL(data);
      setOrigImage(data); setOrigUrl(url);
      setCurrentImage(data); setCurrentUrl(url);
      const a = analyzeImage(data);
      setAnalysis(a);
      setSuggestions(suggest(a));
      setOutputs([]);
      toast.success("Image analyzed", { description: "AI suggestions ready" });
    };
    img.src = URL.createObjectURL(file);
  };

  // Paste-to-upload
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith("image/"));
      const f = item?.getAsFile();
      if (f) loadFile(f);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const runOp = async (op: Op, label?: string) => {
    if (!currentImage) return;
    setBusy(true);
    // yield to paint loading state
    await new Promise((r) => setTimeout(r, 30));
    const result = applyOp(op, currentImage);
    const url = imageDataToDataURL(result);
    setCurrentImage(result);
    setCurrentUrl(url);
    setOutputs((cur) => [
      { id: `${op}-${Date.now()}`, label: label || TOOLS.find((t) => t.op === op)?.label || op, url },
      ...cur,
    ].slice(0, 9));
    setBusy(false);
  };

  const runAuto = async () => {
    if (!origImage) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 30));
    const result = autoEnhance(origImage);
    const url = imageDataToDataURL(result);
    setCurrentImage(result); setCurrentUrl(url);
    setOutputs((cur) => [{ id: `auto-${Date.now()}`, label: "Auto Enhance", url }, ...cur].slice(0, 9));
    setBusy(false);
    toast.success("Auto Enhance complete", { description: "Median → Histogram Eq → Sharpen" });
  };

  const reset = () => {
    if (!origImage) return;
    setCurrentImage(origImage); setCurrentUrl(origUrl);
    toast("Reverted to original");
  };

  const clearImage = () => {
    setOrigImage(null); setCurrentImage(null);
    setOrigUrl(""); setCurrentUrl("");
    setAnalysis(null); setSuggestions([]); setOutputs([]);
  };

  return (
    <main className="relative min-h-screen">
      <ParticleField />
      <StudioHeader
        mode={mode}
        onModeChange={(m) => { setMode(m); if (m === "webcam") clearImage(); }}
        onAutoEnhance={runAuto}
        hasImage={!!origImage}
      />

      <section ref={heroRef} className="relative px-4 pb-12 pt-2">
        {mode === "webcam" ? (
          <div className="grid place-items-center">
            <WebcamStudio />
          </div>
        ) : !origImage ? (
          <div className="grid min-h-[70vh] place-items-center">
            <div className="flex flex-col items-center gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <h2 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
                  Process images at the <span className="text-gradient">speed of thought</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-balance text-muted-foreground">
                  An AI-driven studio for analysis, restoration, and creative transformation —
                  fifteen pro-grade algorithms running entirely in your browser.
                </p>
              </motion.div>
              <DropZone onFile={loadFile} />
            </div>
          </div>
        ) : (
          <div className="relative mx-auto grid max-w-[1500px] gap-6 lg:grid-cols-[1fr_320px] xl:pl-28">
            {/* Floating tool palette */}
            <ToolPalette onApply={(op) => runOp(op)} disabled={busy} />

            {/* Central canvas */}
            <div className="relative flex flex-col items-center gap-4">
              <div className="relative w-full">
                <CompareSlider before={origUrl} after={currentUrl} />
                {busy && (
                  <div className="absolute inset-0 grid place-items-center rounded-3xl bg-background/40 backdrop-blur-sm">
                    <div className="glass-strong flex items-center gap-3 rounded-full px-5 py-2.5">
                      <Loader2 className="h-4 w-4 animate-spin text-primary-glow" />
                      <span className="text-sm">Processing…</span>
                    </div>
                  </div>
                )}
              </div>

              <ToolPaletteMobile onApply={(op) => runOp(op)} disabled={busy} />

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-muted/40 px-4 py-2 text-xs hover:bg-muted"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Revert
                </button>
                <button
                  onClick={clearImage}
                  className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-muted/40 px-4 py-2 text-xs hover:bg-muted"
                >
                  New Image
                </button>
                <a
                  href={currentUrl}
                  download="processed.png"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-soft"
                >
                  Download
                </a>
              </div>

              {outputs.length > 0 && (
                <div className="w-full">
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                    History
                  </h3>
                  <OutputCards
                    items={outputs}
                    onRemove={(id) => setOutputs((c) => c.filter((o) => o.id !== id))}
                  />
                </div>
              )}
            </div>

            {/* Right side: floating analysis + suggestion cards */}
            <aside className="space-y-5">
              {analysis && <AnalysisPanel a={analysis} />}
              {currentImage && <Histogram data={currentImage} />}
              {suggestions.length > 0 && (
                <SuggestionCards
                  suggestions={suggestions}
                  onApply={(s) => runOp(s.op, s.operation)}
                />
              )}
              {compression && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass rounded-2xl p-4"
                >
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                    <FileArchive className="h-3.5 w-3.5" /> Compression
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">RLE Ratio</p>
                      <p className="text-xl font-semibold text-gradient">{compression.rle.ratio.toFixed(2)}×</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">Huffman Ratio</p>
                      <p className="text-xl font-semibold text-gradient">{compression.huff.ratio.toFixed(2)}×</p>
                    </div>
                  </div>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    Estimated from luminance entropy ({compression.huff.avgBits.toFixed(2)} bits/px)
                  </p>
                </motion.div>
              )}
            </aside>
          </div>
        )}
      </section>

      <footer className="px-6 py-6 text-center text-xs text-muted-foreground">
        AI Vision Engine · 15 algorithms running locally in your browser · WebGL × Canvas2D
      </footer>
    </main>
  );
};

export default Index;
