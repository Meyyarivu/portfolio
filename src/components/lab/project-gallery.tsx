"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ExternalLink, FlaskConical, Github, Hand } from "lucide-react";
import { useTheme } from "next-themes";
import { CardBody, CardContainer, CardItem } from "@/components/aceternity/3d-card";
import SpotlightCard from "@/components/reactbits/spotlight-card";
import { ConceptThumb } from "@/components/lab/concept-thumb";
import type { PortfolioProject } from "@/data/projects";
import { LAB_DEMO_SLUGS, selectLabDemo } from "@/components/lab/lab-events";
import { useMounted } from "@/lib/lab-hooks";

const GAP = 20;

export function ProjectGallery({ projects }: { projects: PortfolioProject[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [bounds, setBounds] = useState({ left: 0, right: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const dragged = useRef(false);
  const motionOff = useReducedMotion();

  // Recompute drag limits when the layout changes.
  useEffect(() => {
    const measure = () => {
      if (!viewport.current || !track.current) return;
      const overflow = track.current.scrollWidth - viewport.current.clientWidth;
      const left = Math.min(0, -overflow);
      setBounds({ left, right: 0 });
      if (x.get() < left) x.set(left);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (viewport.current) observer.observe(viewport.current);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, [x]);

  useEffect(() => {
    const update = (value: number) => {
      setCanPrev(value < -4);
      setCanNext(value > bounds.left + 4);
    };
    update(x.get());
    return x.on("change", update);
  }, [x, bounds.left]);

  const step = () => (track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 340;
  const slideTo = (target: number) => {
    const clamped = Math.max(bounds.left, Math.min(0, target));
    if (motionOff) x.set(clamped);
    else animate(x, clamped, { type: "spring", stiffness: 260, damping: 34 });
  };

  // Keep keyboard focus visible: slide the focused card into view.
  const onFocusCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-card]");
    if (!card || !viewport.current) return;
    const left = card.offsetLeft;
    const right = left + card.offsetWidth;
    const visibleLeft = -x.get();
    const visibleRight = visibleLeft + viewport.current.clientWidth;
    if (left < visibleLeft) slideTo(-left);
    else if (right > visibleRight) slideTo(-(right - viewport.current.clientWidth));
  };

  return (
    <div className="mt-7">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground"><Hand size={13} aria-hidden /> Drag the deck, or use the arrows · {projects.length} projects</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => slideTo(x.get() + step() + GAP)} disabled={!canPrev} aria-label="Previous projects" className="grid size-10 place-items-center rounded-full border border-border bg-background/70 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35"><ArrowLeft size={16} aria-hidden /></button>
          <button type="button" onClick={() => slideTo(x.get() - step() - GAP)} disabled={!canNext} aria-label="Next projects" className="grid size-10 place-items-center rounded-full border border-border bg-background/70 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35"><ArrowRight size={16} aria-hidden /></button>
        </div>
      </div>

      <div ref={viewport} className="lab-bleed-right -my-6 overflow-hidden py-6" onFocusCapture={onFocusCapture}>
        <motion.div
          ref={track}
          role="list"
          aria-label="Projects"
          className="flex w-max cursor-grab items-stretch active:cursor-grabbing"
          style={{ x, gap: GAP }}
          drag="x"
          dragConstraints={bounds}
          dragElastic={0.12}
          dragMomentum={!motionOff}
          onDragStart={() => { dragged.current = true; }}
          onDragEnd={() => { window.setTimeout(() => { dragged.current = false; }, 0); }}
          onClickCapture={(event) => {
            if (dragged.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {projects.map((project, index) => (
            <div role="listitem" key={project.slug} data-card className="w-[min(82vw,340px)] shrink-0 sm:w-[360px]">
              <ProjectCard3D project={project} index={index} />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function ProjectCard3D({ project, index }: { project: PortfolioProject; index: number }) {
  const { resolvedTheme } = useTheme();
  // The server doesn't know the theme; render the light palette until hydrated.
  const dark = useMounted() && resolvedTheme === "dark";
  const [engaged, setEngaged] = useState(false);
  const liveLabel = project.liveLabel ?? "Live Demo";
  const hasDemo = LAB_DEMO_SLUGS.includes(project.slug);

  return (
    <CardContainer containerClassName="h-full py-0" className="h-full w-full" intensity={32}>
      <CardBody className="h-full w-full">
        <SpotlightCard
          theme={dark ? "dark" : "light"}
          spotlightColor={dark ? "#7cc4ff" : "#2563eb"}
          intensity={0.18}
          className="flex h-full flex-col p-0"
          style={{ "--spotlight-card-surface": "color-mix(in oklab, var(--card) 88%, transparent)" } as React.CSSProperties}
          onPointerEnter={() => setEngaged(true)}
          onPointerLeave={() => setEngaged(false)}
          onFocus={() => setEngaged(true)}
          onBlur={() => setEngaged(false)}
        >
          <CardItem translateZ={36} className="relative aspect-[16/9] w-full overflow-hidden rounded-t-3xl border-b border-border/60">
            <ProjectMedia project={project} engaged={engaged} />
          </CardItem>
          <div className="flex flex-1 flex-col p-6">
            <CardItem translateZ={24} className="flex w-full items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              <span className="flex flex-wrap justify-end gap-1.5">
                <span className="rounded-full border border-border/70 px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground">{project.category ?? "AI / ML"}</span>
                {project.status && <span className="rounded-full border border-blue-500/20 bg-blue-500/5 px-2.5 py-1 text-[10px] font-medium text-blue-700 dark:text-blue-300">{project.status}</span>}
              </span>
            </CardItem>
            <CardItem as="h3" translateZ={50} className="mt-4 text-xl font-semibold tracking-tight">{project.title}</CardItem>
            <CardItem as="p" translateZ={20} className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{project.description}</CardItem>
            <CardItem translateZ={28} className="mt-5 flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => <span key={tech} className="rounded-full bg-muted/70 px-2.5 py-1 text-[11px] text-muted-foreground">{tech}</span>)}
            </CardItem>
            <CardItem translateZ={44} className="mt-6 flex flex-wrap items-center gap-2">
              <Link href={`/projects/${project.slug}`} draggable={false} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Details <ArrowRight size={13} aria-hidden /></Link>
              {project.sourceUrl && <a href={project.sourceUrl} draggable={false} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"><Github size={14} aria-hidden /> GitHub</a>}
              {project.liveUrl && <a href={project.liveUrl} draggable={false} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} ${liveLabel.toLowerCase()}`} className={project.sourceUrl ? "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"}><ExternalLink size={13} aria-hidden /> {liveLabel}</a>}
              {hasDemo && <a href="#lab" draggable={false} onClick={() => selectLabDemo(project.slug)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-sky-400"><FlaskConical size={13} aria-hidden /> How it works</a>}
            </CardItem>
          </div>
        </SpotlightCard>
      </CardBody>
    </CardContainer>
  );
}

/** Real screenshots cross-fade while the card is engaged; otherwise a concept diagram. */
function ProjectMedia({ project, engaged }: { project: PortfolioProject; engaged: boolean }) {
  const images = project.gallery ?? (project.image ? [{ src: project.image, alt: `${project.title} screenshot` }] : []);
  const [current, setCurrent] = useState(0);
  const motionOff = useReducedMotion();

  useEffect(() => {
    if (!engaged || images.length < 2 || motionOff) return;
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % images.length), 1800);
    return () => window.clearInterval(timer);
  }, [engaged, images.length, motionOff]);

  if (!images.length) return <ConceptThumb slug={project.slug} />;

  const image = images[current];
  return (
    <div className="relative size-full bg-muted">
      <AnimatePresence initial={false}>
        <motion.div key={image.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionOff ? 0 : 0.6 }}>
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 82vw, 360px" className="object-cover object-top" draggable={false} />
        </motion.div>
      </AnimatePresence>
      {images.length > 1 && (
        <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-background/70 px-2 py-1 backdrop-blur">
          {images.map((item, i) => (
            <button key={item.src} type="button" onClick={() => setCurrent(i)} aria-label={`Show screenshot ${i + 1} of ${images.length}`} aria-current={i === current} className={`h-1.5 rounded-full transition-all ${i === current ? "w-4 bg-foreground" : "w-1.5 bg-foreground/35"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
