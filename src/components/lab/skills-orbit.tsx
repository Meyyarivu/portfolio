"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Billboard, Float, PerformanceMonitor, RoundedBox, Text } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useScenePalette, type ScenePalette } from "@/lib/lab-hooks";

const FONT = "/fonts/CabinetGrotesk-Medium.ttf";

type Props = {
  skills: string[];
  categoryKey: string;
  active: boolean;
  reduced: boolean;
  dragTarget: RefObject<HTMLElement | null>;
  onHover: (skill: string | null) => void;
};

export default function SkillsOrbit({ skills, categoryKey, active, reduced, dragTarget, onHover }: Props) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      flat
      dpr={dpr}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      camera={{ position: [0, 2.6, 10.5], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <OrbitScene key={categoryKey} skills={skills} reduced={reduced} dragTarget={dragTarget} onHover={onHover} />
    </Canvas>
  );
}

function OrbitScene({ skills, reduced, dragTarget, onHover }: Omit<Props, "active" | "categoryKey">) {
  const palette = useScenePalette();
  const ring = useRef<THREE.Group>(null);
  const drag = useRef({ down: false, lastX: 0, velocity: 0 });
  const [hovered, setHovered] = useState<number | null>(null);

  // Drag anywhere on the stage to spin the ring; it keeps some momentum after release.
  useEffect(() => {
    const element = dragTarget.current;
    if (!element) return;
    const down = (event: PointerEvent) => {
      drag.current.down = true;
      drag.current.lastX = event.clientX;
      element.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!drag.current.down) return;
      const dx = event.clientX - drag.current.lastX;
      drag.current.lastX = event.clientX;
      drag.current.velocity = dx * 0.004;
      if (ring.current) ring.current.rotation.y += dx * 0.008;
    };
    const up = () => (drag.current.down = false);
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
    };
  }, [dragTarget]);

  useFrame((_, delta) => {
    if (!ring.current) return;
    const state = drag.current;
    if (!state.down) {
      state.velocity = THREE.MathUtils.damp(state.velocity, 0, 2.5, delta);
      const idle = reduced || hovered !== null ? 0 : 0.18 * delta;
      ring.current.rotation.y += state.velocity + idle;
    }
  });

  const radius = skills.length > 6 ? 2.45 : 2.1;

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[3, 6, 5]} intensity={palette.dark ? 1 : 1.6} color={palette.keyLight} />
      <pointLight position={[-4, 1, 3]} intensity={palette.dark ? 14 : 6} color={palette.rimLight} distance={14} />
      <group rotation={[0.12, 0, 0]}>
        <Hub palette={palette} reduced={reduced} />
        <group ref={ring}>
          {skills.map((skill, index) => {
            const angle = (index / skills.length) * Math.PI * 2;
            return (
              <SkillChip
                key={skill}
                label={skill}
                index={index}
                position={[Math.sin(angle) * radius, Math.sin(index * 1.7) * 0.35, Math.cos(angle) * radius]}
                palette={palette}
                reduced={reduced}
                hovered={hovered === index}
                onHover={(on) => {
                  setHovered(on ? index : null);
                  onHover(on ? skill : null);
                  document.body.style.cursor = on ? "pointer" : "";
                }}
              />
            );
          })}
        </group>
      </group>
    </>
  );
}

function Hub({ palette, reduced }: { palette: ScenePalette; reduced: boolean }) {
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (reduced) return;
    if (outer.current) outer.current.rotation.z += delta * 0.25;
    if (inner.current) {
      inner.current.rotation.x += delta * 0.3;
      inner.current.rotation.y += delta * 0.4;
    }
  });
  return (
    <group>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={palette.core} emissive={palette.core} emissiveIntensity={palette.dark ? 0.9 : 0.25} flatShading metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh ref={outer} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.05, 0.012, 8, 96]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.3, 0.006, 6, 160]} />
        <meshBasicMaterial color={palette.edge} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

function SkillChip({ label, index, position, palette, reduced, hovered, onHover }: { label: string; index: number; position: [number, number, number]; palette: ScenePalette; reduced: boolean; hovered: boolean; onHover: (on: boolean) => void }) {
  const group = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  const width = useMemo(() => Math.max(1.1, label.length * 0.12 + 0.55), [label]);

  // Staggered pop-in when the category changes, then a hover lift.
  useFrame((state, delta) => {
    if (!group.current) return;
    if (born.current === null) born.current = state.clock.elapsedTime;
    const age = state.clock.elapsedTime - born.current - index * 0.06;
    const target = reduced ? (hovered ? 1.12 : 1) : age < 0 ? 0 : hovered ? 1.15 : 1;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, target, reduced ? 100 : 8, delta));
  });

  const chip = (
    <Billboard>
      <group
        ref={group}
        scale={reduced ? 1 : 0}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <RoundedBox args={[width, 0.46, 0.12]} radius={0.08} smoothness={4}>
          <meshStandardMaterial
            color={hovered ? palette.accent : palette.panel}
            emissive={hovered ? palette.accent : palette.panel}
            emissiveIntensity={hovered ? (palette.dark ? 0.6 : 0.25) : palette.dark ? 0.35 : 0.55}
            roughness={0.4}
            metalness={0.1}
          />
        </RoundedBox>
        <Text font={FONT} fontSize={0.18} position={[0, 0, 0.065]} color={hovered ? "#ffffff" : palette.text} anchorX="center" anchorY="middle">
          {label}
        </Text>
      </group>
    </Billboard>
  );

  return (
    <group position={position} scale={0.78}>
      {reduced ? chip : <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>{chip}</Float>}
    </group>
  );
}
