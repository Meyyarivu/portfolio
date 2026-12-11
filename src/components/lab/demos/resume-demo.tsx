"use client";

import { useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { FileText, Target } from "lucide-react";
import { DemoStepper, IllustrativeNote } from "@/components/lab/demos/demo-ui";
import { cn } from "@/lib/utils";

// Sample data used only to show the flow. Real keyword groups and scores come from the model.
const RESUME_LINES: { text: string; skills?: string[] }[] = [
  { text: "Software engineer, 3 years building web services" },
  { text: "Built REST APIs in", skills: ["Python"] },
  { text: "Designed reporting queries in", skills: ["SQL"] },
  { text: "Containerised services with", skills: ["Docker"] },
  { text: "Built dashboards in", skills: ["React"] },
  { text: "Mentored two interns on code review" },
];
const JOB = [
  { skill: "Python", priority: null },
  { skill: "SQL", priority: null },
  { skill: "Docker", priority: null },
  { skill: "AWS", priority: "High" },
  { skill: "Kubernetes", priority: "Medium" },
  { skill: "CI/CD", priority: "Low" },
] as const;
const REPORT_AREAS = ["Impact & metrics", "Formatting & readability", "Keyword optimization", "Brevity & seniority alignment"];

const STEPS = [
  { title: "Upload resume and job description", body: "A text-based resume PDF is uploaded and a job description pasted in." },
  { title: "Extract text on the server", body: "The PDF signature is validated and its text extracted on the server with unpdf. Image-only scans are detected." },
  { title: "Detect skills", body: "The resume text and job description go to the configured Groq model, which returns detected hard and soft skills." },
  { title: "Match against the job", body: "Matched keywords are shown, and missing ones are grouped by priority with context on where they could go." },
  { title: "Review the report", body: "The dashboard shows the returned scores across four areas, strengths, rewrite suggestions, and a summary. Scores are estimates." },
];

export function ResumeDemo() {
  const [step, setStep] = useState(0);
  const motionOff = useReducedMotion();
  const extracted = step >= 1;
  const detected = step >= 2;
  const matched = step >= 3;
  const spring = motionOff ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 26 };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-5">
        <DemoStepper steps={STEPS} step={step} onStep={setStep} autoplay />
        <IllustrativeNote>Sample resume and job data showing ATS Pulse&apos;s workflow. No real analysis or score is shown here.</IllustrativeNote>
      </div>

      <LayoutGroup>
        <div className="grid gap-4 [perspective:1200px] sm:grid-cols-2">
          <motion.div
            className="relative rounded-2xl border border-border bg-background p-5 shadow-xl shadow-blue-950/5 [transform-style:preserve-3d]"
            animate={motionOff ? undefined : { rotateY: step === 0 ? -12 : -4, rotateX: 4 }}
            transition={{ duration: 0.6 }}
          >
            <p className="flex items-center gap-2 text-xs font-semibold"><FileText size={14} aria-hidden /> resume.pdf <span className="ml-auto font-mono text-[10px] font-normal text-muted-foreground">sample</span></p>
            <div className="mt-4 space-y-2.5">
              {RESUME_LINES.map((line, i) => (
                <div key={i} className="flex min-h-5 flex-wrap items-center gap-1.5 text-[12px]">
                  {extracted ? (
                    <motion.span initial={motionOff ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }} className="text-muted-foreground">{line.text}</motion.span>
                  ) : (
                    <span className="h-2 rounded-full bg-muted" style={{ width: `${55 + ((i * 17) % 40)}%` }} />
                  )}
                  {extracted && line.skills?.map((skill) =>
                    detected ? (
                      <span key={skill} className="rounded-md bg-blue-500/10 px-1.5 text-[12px] text-transparent">{skill}</span>
                    ) : (
                      <motion.span key={skill} layoutId={`skill-${skill}`} transition={spring} className="rounded-md px-1 text-[12px] text-foreground">{skill}</motion.span>
                    ),
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <p className="text-xs font-semibold">Detected skills</p>
              <div className="mt-3 flex min-h-8 flex-wrap gap-1.5">
                {detected ? RESUME_LINES.flatMap((line) => line.skills ?? []).map((skill) => (
                  <motion.span key={skill} layoutId={`skill-${skill}`} transition={spring} className={cn("rounded-full border px-2.5 py-1 text-[11px]", matched && JOB.some((j) => j.skill === skill) ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-sky-300")}>
                    {skill}
                  </motion.span>
                )) : <span className="text-[11px] text-muted-foreground">Waiting for extraction…</span>}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <p className="flex items-center gap-2 text-xs font-semibold"><Target size={13} aria-hidden /> Job requirements <span className="ml-auto font-mono text-[10px] font-normal text-muted-foreground">sample</span></p>
              <ul className="mt-3 space-y-1.5">
                {JOB.map((item, i) => {
                  const isMatch = item.priority === null;
                  return (
                    <motion.li key={item.skill} initial={false} animate={matched && !motionOff ? { x: [8, 0], opacity: [0, 1] } : undefined} transition={{ delay: i * 0.08 }} className="flex items-center justify-between rounded-lg px-2 py-1 text-[12px]">
                      <span>{item.skill}</span>
                      {matched && (isMatch ? (
                        <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Matched</span>
                      ) : (
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", item.priority === "High" ? "bg-red-500/10 text-red-600 dark:text-red-400" : item.priority === "Medium" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>Missing · {item.priority}</span>
                      ))}
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            {step >= 4 && (
              <motion.div initial={motionOff ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border bg-background/70 p-4">
                <p className="text-xs font-semibold">Report areas</p>
                <ul className="mt-2 grid grid-cols-2 gap-1.5">
                  {REPORT_AREAS.map((area) => <li key={area} className="rounded-lg bg-muted/60 px-2 py-1.5 text-[11px] text-muted-foreground">{area}<span className="block font-mono text-[10px]">score from model</span></li>)}
                </ul>
              </motion.div>
            )}
          </div>
        </div>
      </LayoutGroup>
    </div>
  );
}
