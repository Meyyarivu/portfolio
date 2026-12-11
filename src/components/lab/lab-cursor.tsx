"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/lab-hooks";

const INTERACTIVE = "a, button, [role='tab'], [data-cursor], input, textarea, select, summary";

/**
 * A soft follower ring that grows over interactive elements. Only for mouse users without
 * reduced motion; the native cursor is never hidden.
 */
export function LabCursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [active, setActive] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setShown(true);
      setActive(Boolean((event.target as Element | null)?.closest?.(INTERACTIVE)));
    };
    const leave = () => setShown(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = active ? 44 : 26;
  return (
    <motion.div
      aria-hidden
      className="lab-cursor-ring"
      data-active={active}
      style={{ x: sx, y: sy, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, opacity: shown ? 1 : 0 }}
    />
  );
}
