"use client";

import dynamic from "next/dynamic";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Boxes, BrainCircuit, Code2, Database, Hand, LayoutTemplate, Workflow, type LucideIcon } from "lucide-react";
import { SKILL_GROUPS } from "@/data/resume";
import { useLowPowerDevice, useNearViewport, usePrefersReducedMotion } from "@/lib/lab-hooks";
import { cn } from "@/lib/utils";

const SkillsOrbit = dynamic(() => import("@/components/lab/skills-orbit"), { ssr: false, loading: () => <StageLoading /> });

const ICONS: Record<string, LucideIcon> = {
  "AI & Machine Learning": BrainCircuit,
  "AI Workflow Automation": Workflow,
  Programming: Code2,
  "AI/ML Libraries": Boxes,
  "LLM & Backend": Database,
  "Frontend & Tools": LayoutTemplate,
};

function StageLoading() {
  return <div className="grid size-full place-items-center"><div className="size-24 animate-pulse rounded-full border border-blue-500/30 bg-blue-500/5" /></div>;
}

export function SkillsLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { visible, visited } = useNearViewport(stageRef);
  const reduced = usePrefersReducedMotion();
  const motionOff = useReducedMotion();
  const lowPower = useLowPowerDevice();
  const baseId = useId();
  const group = SKILL_GROUPS[activeIndex];
  const Icon = ICONS[group.title] ?? BrainCircuit;

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (activeIndex + delta + SKILL_GROUPS.length) % SKILL_GROUPS.length;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="mt-7">
      <div role="tablist" aria-label="Skill categories" className="lab-scroll-x -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {SKILL_GROUPS.map((item, index) => {
          const TabIcon = ICONS[item.title] ?? BrainCircuit;
          const selected = index === activeIndex;
          return (
            <button
              key={item.title}
              ref={(node) => { tabRefs.current[index] = node; }}
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={onTabKey}
              className={cn(
                "relative inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-transparent text-background" : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {selected && <motion.span layoutId={`${baseId}-pill`} className="absolute inset-0 -z-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <motion.span className="relative z-10" animate={selected && !motionOff ? { rotate: [0, -12, 10, 0], scale: [1, 1.2, 1] } : { rotate: 0, scale: 1 }} transition={{ duration: 0.6 }}>
                <TabIcon size={15} aria-hidden />
              </motion.span>
              <span className="relative z-10">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${activeIndex}`} className="glass-panel mt-4 grid overflow-hidden rounded-[2rem] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col justify-between gap-6 border-b border-border/60 p-6 sm:p-8 md:border-b-0 md:border-r">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-2.5 text-blue-600 dark:text-sky-400"><Icon size={20} aria-hidden /></div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Module 0{activeIndex + 1} / 0{SKILL_GROUPS.length}</p>
            </div>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">{group.title}</h3>
            <AnimatePresence mode="wait">
              <motion.ul
                key={group.title}
                initial={motionOff ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={motionOff ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-5 flex flex-wrap gap-2"
              >
                {group.skills.map((skill) => (
                  <li key={skill} className={cn("rounded-full border px-3 py-1.5 text-xs transition-colors", hoveredSkill === skill ? "border-blue-500/50 bg-blue-500/10 text-foreground" : "border-border/70 bg-background/60 text-muted-foreground")}>
                    {skill}
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
          {!lowPower && (
            <p className="hidden items-center gap-2 font-mono text-[11px] text-muted-foreground md:flex"><Hand size={13} aria-hidden /> Drag the orbit to spin it · hover a chip to highlight it</p>
          )}
        </div>

        <div ref={stageRef} className={cn("relative h-[340px] touch-pan-y select-none sm:h-[420px]", !lowPower && "cursor-grab active:cursor-grabbing")}>
          {lowPower ? (
            <FallbackStage skills={group.skills} />
          ) : visited ? (
            <SkillsOrbit skills={group.skills} categoryKey={group.title} active={visible} reduced={reduced} dragTarget={stageRef} onHover={setHoveredSkill} />
          ) : (
            <StageLoading />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-mono text-xs text-muted-foreground" aria-live="polite">
            {hoveredSkill ?? ""}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Phones and low-power devices: a lightweight orbit drawn with CSS 3D transforms. */
function FallbackStage({ skills }: { skills: string[] }) {
  return (
    <div className="flex size-full items-center justify-center [perspective:900px]" aria-hidden>
      <div className="relative size-56 [transform-style:preserve-3d] [transform:rotateX(62deg)]">
        <div className="absolute inset-0 rounded-full border border-blue-500/30" />
        <div className="absolute inset-[38%] rounded-full bg-blue-500/20 shadow-[0_0_60px_10px] shadow-blue-500/20" />
        {skills.map((skill, index) => {
          const angle = (index / skills.length) * 360;
          return (
            <span
              key={skill}
              className="absolute left-1/2 top-1/2 whitespace-nowrap rounded-full border border-border bg-background/90 px-2.5 py-1 text-[11px] shadow-sm"
              style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-112px) rotate(${-angle}deg) rotateX(-62deg)` }}
            >
              {skill}
            </span>
          );
        })}
      </div>
    </div>
  );
}
