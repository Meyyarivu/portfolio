import { ArrowUpRight, BrainCircuit, Download, Github, Linkedin, Mail } from "lucide-react";
import BlurFade from "@/components/magicui/blur-fade";
import { HeroLab } from "@/components/lab/hero-lab";
import { PROFILE } from "@/data/resume";
import { getFeaturedProjects } from "@/data/projects";
import { SkillsLab } from "@/components/lab/skills-lab";
import { ProjectGallery } from "@/components/lab/project-gallery";
import { ConceptLab } from "@/components/lab/concept-lab";

const fade = 0.05;

export default function HomePage() {
  return (
    <main className="flex flex-col gap-20 sm:gap-28">
      <HeroLab />

      <section id="about" className="scroll-mt-24">
        <SectionHeading eyebrow="A little about me" title="Curious by nature. Practical by design." />
        <BlurFade delay={fade}>
          <div className="glass-panel mt-7 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-4"><div className="mt-1 rounded-2xl border border-blue-500/15 bg-blue-500/5 p-3 text-blue-600 dark:text-blue-400"><BrainCircuit size={22} /></div><p className="max-w-3xl text-base leading-8 text-muted-foreground">{PROFILE.summary}</p></div>
              <a href={PROFILE.links.resume} download className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-border bg-background/60 px-5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:self-center"><Download size={16} aria-hidden="true" /> Download Resume</a>
            </div>
          </div>
        </BlurFade>
      </section>

      <section id="skills" className="scroll-mt-24">
        <SectionHeading eyebrow="Tools I work with" title="Skills & technologies" description="Pick a module to load its tools into the orbit. Drag to spin it." />
        <SkillsLab />
      </section>

      <section id="projects" className="scroll-mt-24">
        <SectionHeading eyebrow="Selected work" title="Projects built to learn by doing." description="A selection of AI and software projects focused on practical problems and useful applications." />
        <ProjectGallery projects={getFeaturedProjects()} />
      </section>

      <section id="lab" className="scroll-mt-24">
        <SectionHeading eyebrow="Inside the lab" title="How the projects work." description="Step through explanatory models of four projects: what goes in, what each stage does, and what comes out. These are illustrations, not live processing." />
        <ConceptLab />
      </section>

      <section id="contact" className="scroll-mt-24 pb-10">
        <SectionHeading eyebrow="Let’s connect" title="Have an interesting problem in mind?" description="I’m always interested in learning, collaborating, and building useful things with AI." />
        <BlurFade delay={fade}>
          <div className="glass-panel mt-7 flex flex-col items-start justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
            <div><h3 className="font-semibold">Start a conversation</h3><a href={`mailto:${PROFILE.links.email}`} className="mt-1 inline-block rounded-sm text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{PROFILE.links.email}</a></div>
            <div className="flex flex-wrap gap-2">
              <a href={PROFILE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Github size={15} aria-hidden="true" /> GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
              <a href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Linkedin size={15} aria-hidden="true" /> LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
              <a href={`mailto:${PROFILE.links.email}`} aria-label={`Email Meyyarivu at ${PROFILE.links.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"><Mail size={15} aria-hidden="true" /> Email Me</a>
            </div>
          </div>
        </BlurFade>
        <footer className="mt-12 flex flex-col gap-4 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {PROFILE.name}. Built with care.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={`mailto:${PROFILE.links.email}`} className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Email Meyyarivu at ${PROFILE.links.email}`}>{PROFILE.links.email}</a>
            <a href={PROFILE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Github size={14} aria-hidden="true" /> GitHub <ArrowUpRight size={12} aria-hidden="true" /></a>
            <a href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Linkedin size={14} aria-hidden="true" /> LinkedIn <ArrowUpRight size={12} aria-hidden="true" /></a>
          </div>
        </footer>
      </section>
    </main>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <BlurFade><p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">{eyebrow}</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>{description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</BlurFade>;
}
