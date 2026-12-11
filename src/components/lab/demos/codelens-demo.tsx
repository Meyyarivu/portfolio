"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bug, Gauge, ShieldAlert, Sparkles } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "@/components/aceternity/3d-card";
import { DemoStepper, IllustrativeNote } from "@/components/lab/demos/demo-ui";
import { cn } from "@/lib/utils";

// A hand-written sample snippet showing the four issue categories CodeLens reports.
const ORIGINAL = [
  "async function getUser(db, id) {",
  '  const rows = await db.query("SELECT * FROM users WHERE id = " + id);',
  "  const user = rows[0];",
  "  for (let i = 0; i < user.orders.length; i++) {",
  "    total = total + user.orders[i].price;",
  "  }",
  "  return { name: user.name, total };",
  "}",
];

const REFACTORED = [
  "async function getUser(db, id) {",
  '  const rows = await db.query("SELECT name, orders FROM users WHERE id = $1", [id]);',
  "  const user = rows[0];",
  "  if (!user) return null;",
  "  const total = user.orders.reduce((sum, order) => sum + order.price, 0);",
  "  return { name: user.name, total };",
  "}",
];

const ISSUES = [
  { line: 2, kind: "Security", icon: ShieldAlert, tone: "text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10", text: "Query is built by string concatenation, which allows SQL injection. Use a parameterised query." },
  { line: 2, kind: "Performance", icon: Gauge, tone: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10", text: "SELECT * reads every column, but only name and orders are used." },
  { line: 4, kind: "Bug", icon: Bug, tone: "text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/10", text: "rows[0] is undefined when no user matches, so user.orders throws." },
  { line: 5, kind: "Quality", icon: Sparkles, tone: "text-blue-600 dark:text-sky-400 border-blue-500/30 bg-blue-500/10", text: "total is never declared (an implicit global). A reduce expresses the sum directly." },
];

const STEPS = [
  { title: "Paste or upload code", body: "CodeLens accepts pasted code or an uploaded source file and sends it for review." },
  { title: "Review flags issues", body: "The model looks for bugs, security vulnerabilities, performance bottlenecks, and code-quality issues, and returns actionable suggestions." },
  { title: "Compare the refactor", body: "A full refactored rewrite is shown next to the original in a side-by-side Monaco diff view." },
];

export function CodeLensDemo() {
  const [step, setStep] = useState(0);
  const motionOff = useReducedMotion();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-5">
        <DemoStepper steps={STEPS} step={step} onStep={setStep} />
        <IllustrativeNote>Hand-written sample code showing the kinds of issue CodeLens reports. It is not real CodeLens output.</IllustrativeNote>
      </div>

      <CardContainer containerClassName="py-0" className="w-full" intensity={40}>
        <CardBody className="h-auto w-full">
          <CardItem translateZ={20} className="w-full overflow-hidden rounded-2xl border border-border bg-[#0d1117] text-[#c9d1d9] shadow-2xl shadow-blue-950/20">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 font-mono text-[11px] text-white/50">{step === 2 ? "Original ↔ Refactored" : "user-service.js"}</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {step < 2 ? (
                <motion.pre key="code" initial={motionOff ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={motionOff ? undefined : { opacity: 0 }} className="overflow-x-auto p-4 font-mono text-[11.5px] leading-6 sm:text-xs">
                  {ORIGINAL.map((line, i) => {
                    const flagged = step === 1 && ISSUES.some((issue) => issue.line === i + 1);
                    return (
                      <motion.div
                        key={i}
                        initial={motionOff || step > 0 ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className={cn("-mx-4 flex px-4 transition-colors", flagged && "bg-red-500/15")}
                      >
                        <span className="mr-4 w-4 shrink-0 select-none text-right text-white/30">{i + 1}</span>
                        <span className="whitespace-pre">{line}</span>
                      </motion.div>
                    );
                  })}
                </motion.pre>
              ) : (
                <motion.div key="diff" initial={motionOff ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={motionOff ? undefined : { opacity: 0 }} className="grid font-mono text-[11px] leading-6">
                  <DiffColumn lines={ORIGINAL} other={REFACTORED} tone="removed" />
                  <DiffColumn lines={REFACTORED} other={ORIGINAL} tone="added" />
                </motion.div>
              )}
            </AnimatePresence>
          </CardItem>

          {step === 1 && (
            <CardItem translateZ={60} className="mt-3 grid w-full gap-2 sm:grid-cols-2">
              {ISSUES.map((issue, i) => (
                <motion.div
                  key={issue.kind}
                  initial={motionOff ? false : { opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.1 + i * 0.12 }}
                  className={cn("rounded-xl border p-3 text-xs backdrop-blur", issue.tone)}
                >
                  <p className="flex items-center gap-1.5 font-semibold"><issue.icon size={13} aria-hidden /> {issue.kind} · line {issue.line}</p>
                  <p className="mt-1 leading-5 text-foreground/80">{issue.text}</p>
                </motion.div>
              ))}
            </CardItem>
          )}
        </CardBody>
      </CardContainer>
    </div>
  );
}

function DiffColumn({ lines, other, tone }: { lines: string[]; other: string[]; tone: "removed" | "added" }) {
  return (
    <div className={cn("min-w-0 overflow-x-auto p-3", tone === "removed" && "border-b border-white/10")}>
      <p className="mb-1 select-none text-[10px] uppercase tracking-wider text-white/40">{tone === "removed" ? "Original" : "Refactored"}</p>
      {lines.map((line, i) => {
        const changed = !other.includes(line);
        return (
          <div key={i} className={cn("-mx-3 flex w-max min-w-[calc(100%+1.5rem)] px-3", changed && (tone === "removed" ? "bg-red-500/15" : "bg-emerald-500/15"))}>
            <span className={cn("mr-2 w-3 shrink-0 select-none", tone === "removed" ? "text-red-400" : "text-emerald-400")}>{changed ? (tone === "removed" ? "−" : "+") : " "}</span>
            <span className="whitespace-pre">{line}</span>
          </div>
        );
      })}
    </div>
  );
}
