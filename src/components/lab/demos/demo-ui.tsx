"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Info, Pause, Play } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/lab-hooks";
import { cn } from "@/lib/utils";

type Step = { title: string; body: string };

/** Step list with previous / next and an optional autoplay that stops for reduced motion. */
export function DemoStepper({ steps, step, onStep, autoplay = false, interval = 2600 }: { steps: Step[]; step: number; onStep: (step: number) => void; autoplay?: boolean; interval?: number }) {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(false);
  const canPlay = autoplay && !reduced;

  useEffect(() => {
    if (!playing || !canPlay) return;
    const timer = window.setTimeout(() => {
      if (step >= steps.length - 1) setPlaying(false);
      else onStep(step + 1);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [playing, canPlay, step, steps.length, onStep, interval]);

  return (
    <div>
      <ol className="space-y-1.5">
        {steps.map((item, index) => {
          const active = index === step;
          return (
            <li key={item.title}>
              <button
                type="button"
                onClick={() => { setPlaying(false); onStep(index); }}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "w-full rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "border-blue-500/40 bg-blue-500/[0.07]" : "border-transparent hover:bg-muted/60",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full font-mono text-[10px]", active ? "bg-foreground text-background" : index < step ? "bg-blue-500/15 text-blue-700 dark:text-sky-300" : "bg-muted text-muted-foreground")}>{index + 1}</span>
                  <span className={cn("text-sm font-medium", !active && "text-muted-foreground")}>{item.title}</span>
                </span>
                {active && <span className="mt-2 block pl-9 text-[13px] leading-6 text-muted-foreground">{item.body}</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={() => { setPlaying(false); onStep(Math.max(0, step - 1)); }} disabled={step === 0} aria-label="Previous step" className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35"><ChevronLeft size={16} aria-hidden /></button>
        <button type="button" onClick={() => { setPlaying(false); onStep(Math.min(steps.length - 1, step + 1)); }} disabled={step === steps.length - 1} aria-label="Next step" className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35"><ChevronRight size={16} aria-hidden /></button>
        {canPlay && (
          <button
            type="button"
            onClick={() => {
              if (!playing && step === steps.length - 1) onStep(0);
              setPlaying((value) => !value);
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {playing ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />} {playing ? "Pause" : "Play walkthrough"}
          </button>
        )}
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{step + 1} / {steps.length}</span>
      </div>
    </div>
  );
}

export function IllustrativeNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-2xl border border-dashed border-border bg-background/50 p-3 text-xs leading-5 text-muted-foreground">
      <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
      <span><strong className="font-medium text-foreground">Illustrative.</strong> {children}</span>
    </p>
  );
}
