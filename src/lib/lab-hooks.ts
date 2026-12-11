"use client";

import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  };
}

/** Reactive matchMedia. Returns `serverValue` during SSR and hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

const noopSubscribe = () => () => {};

/** False during SSR and hydration, true afterwards. Use for values the server can't know. */
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/**
 * Devices where a live WebGL scene is not worth the battery: touch-first phones and
 * small screens, or browsers that ask for reduced data.
 */
export function useLowPowerDevice() {
  const coarseSmall = useMediaQuery("(pointer: coarse) and (max-width: 820px)");
  const saveData = useMediaQuery("(prefers-reduced-data: reduce)");
  return coarseSmall || saveData;
}

export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

/**
 * Tracks whether an element is near the viewport. `visited` latches true the first
 * time it comes near, so heavy scenes mount once and then only pause when off screen.
 */
export function useNearViewport(ref: RefObject<Element | null>, rootMargin = "200px") {
  const [state, setState] = useState({ visible: false, visited: false });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setState((prev) => ({ visible: entry.isIntersecting, visited: prev.visited || entry.isIntersecting })),
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return state;
}

export type ScenePalette = {
  dark: boolean;
  background: string;
  node: string;
  nodeAlt: string;
  edge: string;
  edgeOpacity: number;
  pulse: string;
  particle: string;
  particleOpacity: number;
  core: string;
  keyLight: string;
  rimLight: string;
  ambient: number;
  text: string;
  mutedText: string;
  panel: string;
  panelEdge: string;
  accent: string;
  warn: string;
};

const DARK: ScenePalette = {
  dark: true,
  background: "#0b0d12",
  node: "#7cc4ff",
  nodeAlt: "#a78bfa",
  edge: "#5aa9ff",
  edgeOpacity: 0.28,
  pulse: "#e0f2fe",
  particle: "#93c5fd",
  particleOpacity: 0.55,
  core: "#3b82f6",
  keyLight: "#60a5fa",
  rimLight: "#c084fc",
  ambient: 0.35,
  text: "#f4f4f5",
  mutedText: "#a1a1aa",
  panel: "#252a37",
  panelEdge: "#3a4152",
  accent: "#60a5fa",
  warn: "#fbbf24",
};

const LIGHT: ScenePalette = {
  dark: false,
  background: "#ffffff",
  node: "#2563eb",
  nodeAlt: "#7c3aed",
  edge: "#3b82f6",
  edgeOpacity: 0.22,
  pulse: "#1d4ed8",
  particle: "#60a5fa",
  particleOpacity: 0.5,
  core: "#1d4ed8",
  keyLight: "#ffffff",
  rimLight: "#a5b4fc",
  ambient: 0.9,
  text: "#18181b",
  mutedText: "#52525b",
  panel: "#ffffff",
  panelEdge: "#d4d4d8",
  accent: "#2563eb",
  warn: "#d97706",
};

/** Colours and lighting for 3D scenes, matched to the active theme. */
export function useScenePalette(): ScenePalette {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? DARK : LIGHT;
}
