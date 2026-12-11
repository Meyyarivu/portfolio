"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail, MousePointer2 } from "lucide-react";
import { Spotlight } from "@/components/aceternity/spotlight";
import BlurText from "@/components/reactbits/blur-text";
import { NetworkFallback } from "@/components/lab/network-fallback";
import { ProfilePortrait } from "@/components/profile-portrait";
import { ModeToggle } from "@/components/mode-toggle";
import { PROFILE } from "@/data/resume";
import { useLowPowerDevice, useNearViewport, usePrefersReducedMotion } from "@/lib/lab-hooks";

const NeuralCanvas = dynamic(() => import("@/components/lab/neural-canvas"), {
  ssr: false,
  loading: () => <NetworkFallback className="size-full opacity-70" />,
});

export const LAB_SECTIONS = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#lab", label: "Lab" },
  { href: "#contact", label: "Contact" },
];

export function HeroLab() {
  const sectionRef = useRef<HTMLElement>(null);
  const { visible, visited } = useNearViewport(sectionRef, "0px");
  const reduced = usePrefersReducedMotion();
  const motionOff = useReducedMotion();
  const lowPower = useLowPowerDevice();
  const enter = (delay: number) => (motionOff ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } });

  return (
    <section
      id="home"
      ref={sectionRef}
      className="lab-bleed relative -mt-8 flex min-h-[100svh] scroll-mt-0 flex-col overflow-hidden sm:-mt-14"
    >
      <div className="lab-hero-bg absolute inset-0 -z-10" aria-hidden />
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="var(--lab-spotlight)" />

      <div className="absolute inset-0 -z-0 opacity-35 md:left-[38%] md:opacity-100" aria-hidden>
        {lowPower ? (
          <NetworkFallback className="absolute inset-0 m-auto size-full max-h-[620px] max-w-[620px] opacity-100" />
        ) : visited ? (
          <NeuralCanvas eventSource={sectionRef} active={visible} reduced={reduced} />
        ) : (
          <NetworkFallback className="absolute inset-0 m-auto size-full max-h-[620px] max-w-[620px] opacity-70" />
        )}
      </div>

      <nav aria-label="Sections" className="relative z-20 mx-auto mt-6 flex w-[min(100%-2.5rem,64rem)] items-center justify-between gap-3 rounded-full border border-border/70 bg-background/60 px-2 py-1.5 backdrop-blur-xl sm:mt-8">
        <Link href="#home" className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-6 place-items-center rounded-full bg-foreground text-[11px] text-background">{PROFILE.initials}</span>
          <span className="hidden sm:inline">{PROFILE.name}</span>
        </Link>
        <ul className="flex items-center gap-0.5 overflow-x-auto text-[13px] text-muted-foreground [scrollbar-width:none]">
          {LAB_SECTIONS.map((item) => (
            <li key={item.href}>
              <a href={item.href} data-cursor="link" className="lab-nav-link relative inline-flex rounded-full px-2.5 py-1.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <ModeToggle className="size-8 shrink-0 rounded-full p-1.5" />
      </nav>

      <div className="relative z-10 mx-auto flex w-[min(100%-2.5rem,64rem)] flex-1 items-center py-14 sm:py-20">
        <div className="max-w-xl md:max-w-[34rem]">
          <motion.div {...enter(0.05)} className="mb-6 flex items-center gap-3">
            <ProfilePortrait className="relative z-10 size-11 shrink-0" />
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-500 opacity-60 motion-reduce:hidden" /><span className="relative size-1.5 rounded-full bg-blue-500" /></span>
              Open to learning and building
            </div>
          </motion.div>
          <motion.p {...enter(0.1)} className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-blue-600 dark:text-sky-400">Hi, I&apos;m {PROFILE.name} · AI/ML Engineer</motion.p>
          <BlurText
            as="h1"
            text={PROFILE.headline}
            trigger="load"
            animateBy="words"
            delay={90}
            effect="blur"
            className="lab-headline max-w-xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl"
          />
          <motion.p {...enter(0.45)} className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{PROFILE.description}</motion.p>
          <motion.p {...enter(0.55)} className="mt-4 text-sm font-medium text-blue-600 dark:text-sky-400">{PROFILE.title}</motion.p>
          <motion.div {...enter(0.65)} className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" data-cursor="link" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">View My Projects <ArrowDown size={16} aria-hidden /></a>
            <a href={PROFILE.links.resume} download data-cursor="link" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/70 px-5 text-sm font-medium backdrop-blur transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Download size={16} aria-hidden /> Download Resume</a>
          </motion.div>
          <motion.div {...enter(0.75)} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
            <a className="inline-flex items-center gap-2 rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={PROFILE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile"><Github size={16} aria-hidden /> GitHub <ArrowUpRight size={13} aria-hidden /></a>
            <a className="inline-flex items-center gap-2 rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile"><Linkedin size={16} aria-hidden /> LinkedIn <ArrowUpRight size={13} aria-hidden /></a>
            <a className="inline-flex items-center gap-2 rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={`mailto:${PROFILE.links.email}`} aria-label={`Email ${PROFILE.name} at ${PROFILE.links.email}`}><Mail size={16} aria-hidden /> Email Me</a>
          </motion.div>
        </div>
      </div>

      {!lowPower && (
        <p className="pointer-events-none absolute bottom-24 right-6 z-10 hidden items-center gap-2 font-mono text-[11px] text-muted-foreground md:flex sm:bottom-28 lg:right-10">
          <MousePointer2 size={12} aria-hidden /> Move to steer · hover a node to see its links
        </p>
      )}
    </section>
  );
}
