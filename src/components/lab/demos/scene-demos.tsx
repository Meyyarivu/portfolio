"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { MousePointerClick } from "lucide-react";
import { DemoStepper, IllustrativeNote } from "@/components/lab/demos/demo-ui";
import { RAG_STAGES } from "@/components/lab/demos/rag-stages";
import { ARCH_NODES, AZURE_NOTE } from "@/components/lab/demos/naazhi-architecture";
import { useLowPowerDevice, useNearViewport, usePrefersReducedMotion } from "@/lib/lab-hooks";
import { cn } from "@/lib/utils";

const Loading = () => <div className="grid size-full place-items-center"><div className="h-1 w-24 animate-pulse rounded-full bg-blue-500/30" /></div>;
const RagScene = dynamic(() => import("@/components/lab/demos/rag-scene"), { ssr: false, loading: Loading });
const ArchitectureScene = dynamic(() => import("@/components/lab/demos/architecture-scene"), { ssr: false, loading: Loading });


export function RagDemo() {
  const [step, setStep] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const { visible, visited } = useNearViewport(stageRef);
  const reduced = usePrefersReducedMotion();
  const lowPower = useLowPowerDevice();
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-5">
        <DemoStepper steps={RAG_STAGES} step={step} onStep={setStep} autoplay interval={2400} />
        <IllustrativeNote>A model of StudyMate AI&apos;s pipeline as described in its README. Nothing is processed here.</IllustrativeNote>
      </div>
      <div ref={stageRef} className="relative h-[300px] self-center overflow-hidden rounded-3xl border border-border/70 bg-background/40 sm:h-[380px]">
        {lowPower ? (
          <ol className="flex h-full flex-col justify-center gap-2 p-5" aria-hidden>
            {RAG_STAGES.map((item, i) => (
              <li key={item.id} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2 text-xs transition-colors", i === step ? "border-blue-500/50 bg-blue-500/10 text-foreground" : i < step ? "border-blue-500/20 text-foreground/80" : "border-border/60 text-muted-foreground")}>
                <span className={cn("size-2 rounded-full", i <= step ? "bg-blue-500" : "bg-muted-foreground/30")} /> {item.short}
              </li>
            ))}
          </ol>
        ) : visited ? (
          <RagScene step={step} active={visible} reduced={reduced} />
        ) : (
          <Loading />
        )}
        <p className="pointer-events-none absolute left-4 top-4 rounded-full bg-background/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur">Stage {step + 1} · {RAG_STAGES[step].title}</p>
      </div>
    </div>
  );
}

export function NaazhiDemo() {
  const [selected, setSelected] = useState("next");
  const stageRef = useRef<HTMLDivElement>(null);
  const { visible, visited } = useNearViewport(stageRef);
  const reduced = usePrefersReducedMotion();
  const lowPower = useLowPowerDevice();
  const node = ARCH_NODES.find((item) => item.id === selected) ?? ARCH_NODES[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-5">
        <div>
          <p className="text-sm text-muted-foreground">Select a component to see its role and what was done on it.</p>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Naazhi components">
            {ARCH_NODES.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelected(item.id)} aria-pressed={item.id === selected} className={cn("rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", item.id === selected ? "border-transparent bg-foreground text-background" : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground")}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-background/60 p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-semibold">{node.label}</h4>
            <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-medium", node.involvement === "Explored" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : node.involvement === "In the stack" ? "bg-muted text-muted-foreground" : "bg-blue-500/10 text-blue-700 dark:text-sky-300")}>{node.involvement}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{node.role}</p>
          {node.contribution && <p className="mt-3 border-l-2 border-blue-500/40 pl-3 text-sm leading-6">{node.contribution}</p>}
        </div>
        <IllustrativeNote>An architecture map drawn from Naazhi&apos;s stack and contribution list. {AZURE_NOTE}</IllustrativeNote>
      </div>
      <div ref={stageRef} className="relative h-[320px] self-center overflow-hidden rounded-3xl border border-border/70 bg-background/40 sm:h-[400px]">
        {lowPower ? (
          <div className="grid h-full grid-cols-2 content-center gap-2 p-5">
            {ARCH_NODES.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelected(item.id)} className={cn("rounded-xl border px-3 py-3 text-left text-xs", item.id === selected ? "border-blue-500/50 bg-blue-500/10" : "border-border/60")}>{item.label}</button>
            ))}
          </div>
        ) : visited ? (
          <ArchitectureScene selected={selected} onSelect={setSelected} active={visible} reduced={reduced} />
        ) : (
          <Loading />
        )}
        {!lowPower && <p className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground"><MousePointerClick size={12} aria-hidden /> Click a component in 3D</p>}
      </div>
    </div>
  );
}
