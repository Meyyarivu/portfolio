"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CodeLensDemo } from "@/components/lab/demos/codelens-demo";
import { ResumeDemo } from "@/components/lab/demos/resume-demo";
import { NaazhiDemo, RagDemo } from "@/components/lab/demos/scene-demos";
import { LAB_SELECT_EVENT } from "@/components/lab/lab-events";
import { cn } from "@/lib/utils";

const DEMOS = [
  { slug: "codelens", label: "CodeLens", kicker: "AI code review", Component: CodeLensDemo },
  { slug: "rag-study-assistant", label: "RAG Study Assistant", kicker: "Retrieval pipeline", Component: RagDemo },
  { slug: "ai-resume-analyzer", label: "AI Resume Analyzer", kicker: "Job matching", Component: ResumeDemo },
  { slug: "naazhi", label: "Naazhi", kicker: "System architecture", Component: NaazhiDemo },
];

export function ConceptLab() {
  const [active, setActive] = useState(DEMOS[0].slug);
  const motionOff = useReducedMotion();
  const baseId = useId();

  // Project cards can open a specific walkthrough.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const slug = (event as CustomEvent<string>).detail;
      if (DEMOS.some((demo) => demo.slug === slug)) setActive(slug);
    };
    window.addEventListener(LAB_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(LAB_SELECT_EVENT, onSelect);
  }, []);

  const demo = DEMOS.find((item) => item.slug === active) ?? DEMOS[0];

  return (
    <div className="mt-7">
      <div role="tablist" aria-label="Project walkthroughs" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {DEMOS.map((item) => {
          const selected = item.slug === active;
          return (
            <button
              key={item.slug}
              role="tab"
              id={`${baseId}-${item.slug}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              onClick={() => setActive(item.slug)}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-blue-500/40 bg-blue-500/[0.06]" : "border-border/70 bg-background/50 hover:bg-muted/50",
              )}
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{item.kicker}</span>
              <span className="mt-1 block text-sm font-semibold">{item.label}</span>
              {selected && <motion.span layoutId={`${baseId}-bar`} className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-blue-500" />}
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${demo.slug}`} className="glass-panel mt-4 rounded-[2rem] p-5 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={demo.slug} initial={motionOff ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={motionOff ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <demo.Component />
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex justify-end border-t border-border/60 pt-4">
          <Link href={`/projects/${demo.slug}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">Read the full {demo.label} write-up <ArrowUpRight size={13} aria-hidden /></Link>
        </div>
      </div>
    </div>
  );
}
