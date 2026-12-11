"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Line, PerformanceMonitor, RoundedBox, Text } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useDotTexture } from "@/components/lab/dot-texture";
import { useScenePalette, type ScenePalette } from "@/lib/lab-hooks";
import { ARCH_EDGES, ARCH_NODES, type ArchNode } from "@/components/lab/demos/naazhi-architecture";

const FONT = "/fonts/CabinetGrotesk-Medium.ttf";
const byId = Object.fromEntries(ARCH_NODES.map((node) => [node.id, node]));

type Props = { selected: string; onSelect: (id: string) => void; active: boolean; reduced: boolean };

export default function ArchitectureScene({ selected, onSelect, active, reduced }: Props) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas flat dpr={dpr} frameloop={!active ? "never" : reduced ? "demand" : "always"} camera={{ position: [0, 0.4, 9.4], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Architecture selected={selected} onSelect={onSelect} reduced={reduced} />
    </Canvas>
  );
}

function Architecture({ selected, onSelect, reduced }: Omit<Props, "active">) {
  const palette = useScenePalette();
  const rig = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const focus = hovered ?? selected;

  useFrame((state, delta) => {
    if (!rig.current) return;
    rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, state.pointer.x * 0.25, 3, delta);
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, -state.pointer.y * 0.15, 3, delta);
  });

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[3, 5, 6]} intensity={palette.dark ? 1 : 1.5} color={palette.keyLight} />
      <pointLight position={[-3, 2, 4]} intensity={palette.dark ? 14 : 6} distance={14} color={palette.rimLight} />
      <group ref={rig} position={[-0.6, 0, 0]}>
        <AzureBoundary palette={palette} />
        {ARCH_EDGES.map(([a, b]) => (
          <Edge key={`${a}-${b}`} from={byId[a]} to={byId[b]} palette={palette} lit={focus === a || focus === b} reduced={reduced} />
        ))}
        {ARCH_NODES.map((node) => (
          <NodeBox
            key={node.id}
            node={node}
            palette={palette}
            selected={selected === node.id}
            hovered={hovered === node.id}
            onHover={(on) => {
              setHovered(on ? node.id : null);
              document.body.style.cursor = on ? "pointer" : "";
            }}
            onSelect={() => onSelect(node.id)}
          />
        ))}
      </group>
    </>
  );
}

function AzureBoundary({ palette }: { palette: ScenePalette }) {
  const points = useMemo(() => {
    const [x0, x1, y0, y1] = [-2.2, 4.6, -2.25, 2.25];
    return [[x0, y0, -0.9], [x1, y0, -0.9], [x1, y1, -0.9], [x0, y1, -0.9], [x0, y0, -0.9]] as [number, number, number][];
  }, []);
  return (
    <group>
      <Line points={points} color={palette.accent} lineWidth={1} dashed dashSize={0.18} gapSize={0.12} transparent opacity={0.55} />
      <Text font={FONT} position={[4.5, 2.05, -0.9]} fontSize={0.2} color={palette.accent} anchorX="right" anchorY="top">Azure</Text>
    </group>
  );
}

function Edge({ from, to, palette, lit, reduced }: { from: ArchNode; to: ArchNode; palette: ScenePalette; lit: boolean; reduced: boolean }) {
  const texture = useDotTexture();
  const pulse = useRef<THREE.Mesh>(null);
  const start = useMemo(() => new THREE.Vector3(...from.position), [from]);
  const end = useMemo(() => new THREE.Vector3(...to.position), [to]);
  const offset = useMemo(() => (from.id.length * 0.37 + to.id.length * 0.11) % 1, [from, to]);

  // A request pulse travelling along the connection.
  useFrame((state) => {
    if (!pulse.current) return;
    const t = reduced ? 0.5 : (state.clock.elapsedTime * (lit ? 0.7 : 0.35) + offset) % 1;
    pulse.current.position.lerpVectors(start, end, t);
  });

  return (
    <group>
      <Line points={[from.position, to.position]} color={lit ? palette.accent : palette.edge} lineWidth={lit ? 2.2 : 1} transparent opacity={lit ? 0.95 : 0.4} />
      <mesh ref={pulse}>
        <planeGeometry args={[0.16, 0.16]} />
        <meshBasicMaterial map={texture} color={palette.pulse} transparent depthWrite={false} opacity={lit ? 1 : 0.55} blending={palette.dark ? THREE.AdditiveBlending : THREE.NormalBlending} />
      </mesh>
    </group>
  );
}

const GROUP_TINT: Record<ArchNode["group"], keyof ScenePalette> = { client: "nodeAlt", app: "accent", data: "node", ai: "rimLight", cloud: "edge" };

function NodeBox({ node, palette, selected, hovered, onHover, onSelect }: { node: ArchNode; palette: ScenePalette; selected: boolean; hovered: boolean; onHover: (on: boolean) => void; onSelect: () => void }) {
  const group = useRef<THREE.Group>(null);
  const width = Math.max(1.25, node.label.length * 0.1 + 0.45);
  const tint = palette[GROUP_TINT[node.group]] as string;
  const lit = selected || hovered;

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, lit ? 1.12 : 1, 8, delta));
  });

  return (
    <group
      ref={group}
      position={node.position}
      onPointerOver={(event) => { event.stopPropagation(); onHover(true); }}
      onPointerOut={() => onHover(false)}
      onClick={(event) => { event.stopPropagation(); onSelect(); }}
    >
      <RoundedBox args={[width, 0.5, 0.22]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color={lit ? tint : palette.panel} emissive={lit ? tint : "#000000"} emissiveIntensity={lit ? (palette.dark ? 0.55 : 0.15) : 0} roughness={0.35} metalness={0.15} />
      </RoundedBox>
      <mesh position={[-width / 2 + 0.16, 0, 0.12]}>
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial color={node.involvement === "Explored" ? palette.warn : node.involvement === "In the stack" ? palette.mutedText : tint} />
      </mesh>
      <Text font={FONT} position={[0.06, 0, 0.12]} fontSize={0.17} color={lit ? "#ffffff" : palette.text} anchorX="center" anchorY="middle">
        {node.label}
      </Text>
    </group>
  );
}
