"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor, RoundedBox, Text } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mulberry32 } from "@/components/lab/network-data";
import { useDotTexture } from "@/components/lab/dot-texture";
import { useScenePalette, type ScenePalette } from "@/lib/lab-hooks";
import { RAG_STAGES } from "@/components/lab/demos/rag-stages";

const FONT = "/fonts/CabinetGrotesk-Medium.ttf";
const SPACING = 2.3;
const stageX = (index: number) => (index - (RAG_STAGES.length - 1) / 2) * SPACING;
const stageY = (index: number) => Math.sin(index * 0.9) * 0.25;

export default function RagScene({ step, active, reduced }: { step: number; active: boolean; reduced: boolean }) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas flat dpr={dpr} frameloop={!active ? "never" : reduced ? "demand" : "always"} camera={{ position: [0, 0.5, 9.5], fov: 38 }} gl={{ antialias: true, alpha: true }} aria-hidden>
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Pipeline step={step} reduced={reduced} />
    </Canvas>
  );
}

function Pipeline({ step, reduced }: { step: number; reduced: boolean }) {
  const palette = useScenePalette();
  const rig = useRef<THREE.Group>(null);

  // Pan the pipeline so the active stage sits in the centre, with a gentle pointer tilt.
  useFrame((state, delta) => {
    if (!rig.current) return;
    const speed = reduced ? 100 : 3;
    rig.current.position.x = THREE.MathUtils.damp(rig.current.position.x, -stageX(step), speed, delta);
    rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, state.pointer.x * 0.12, 3, delta);
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, 0.08 - state.pointer.y * 0.06, 3, delta);
  });

  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(RAG_STAGES.map((_, i) => new THREE.Vector3(stageX(i), stageY(i), 0))),
    [],
  );

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[2, 5, 5]} intensity={palette.dark ? 1 : 1.5} color={palette.keyLight} />
      <pointLight position={[0, 1, 3]} intensity={palette.dark ? 16 : 6} distance={12} color={palette.rimLight} />
      <group ref={rig}>
        <Track curve={curve} palette={palette} step={step} />
        {!reduced && <FlowParticles curve={curve} palette={palette} step={step} />}
        {RAG_STAGES.map((stage, i) => (
          <Station key={stage.id} index={i} step={step} palette={palette} reduced={reduced} label={stage.short} />
        ))}
      </group>
    </>
  );
}

function Track({ curve, palette, step }: { curve: THREE.CatmullRomCurve3; palette: ScenePalette; step: number }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 200, 0.012, 6, false), [curve]);
  const done = useMemo(() => {
    const t = step / (RAG_STAGES.length - 1);
    if (t <= 0) return null;
    const points = curve.getPoints(200).slice(0, Math.max(2, Math.round(200 * t) + 1));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.025, 8, false);
  }, [curve, step]);
  return (
    <>
      <mesh geometry={geometry}>
        <meshBasicMaterial color={palette.edge} transparent opacity={0.25} />
      </mesh>
      {done && (
        <mesh geometry={done}>
          <meshBasicMaterial color={palette.accent} toneMapped={false} />
        </mesh>
      )}
    </>
  );
}

/** Data particles that travel along the completed part of the pipeline. */
function FlowParticles({ curve, palette, step }: { curve: THREE.CatmullRomCurve3; palette: ScenePalette; step: number }) {
  const texture = useDotTexture();
  const count = 40;
  const points = useRef<THREE.Points>(null);
  const offsets = useMemo(() => { const r = mulberry32(5); return Array.from({ length: count }, () => r()); }, []);
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const point = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const geometry = points.current?.geometry;
    if (!geometry) return;
    const limit = step / (RAG_STAGES.length - 1);
    offsets.forEach((offset, i) => {
      const t = limit <= 0 ? 0 : ((state.clock.elapsedTime * 0.08 + offset) % 1) * limit;
      curve.getPointAt(t, point);
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y + Math.sin(offset * 40 + state.clock.elapsedTime) * 0.06;
      positions[i * 3 + 2] = point.z + Math.cos(offset * 30) * 0.08;
    });
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points} visible={step > 0}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={texture} color={palette.pulse} size={0.09} transparent depthWrite={false} blending={palette.dark ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </points>
  );
}

function Station({ index, step, palette, reduced, label }: { index: number; step: number; palette: ScenePalette; reduced: boolean; label: string }) {
  const group = useRef<THREE.Group>(null);
  const state = index === step ? "active" : index < step ? "done" : "todo";
  useFrame((frame, delta) => {
    if (!group.current) return;
    const target = state === "active" ? 1.25 : 1;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, target, reduced ? 100 : 6, delta));
    if (!reduced && state === "active") group.current.rotation.y = Math.sin(frame.clock.elapsedTime * 0.8) * 0.35;
    else group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, 0, 4, delta);
  });

  const color = state === "todo" ? palette.panelEdge : palette.accent;
  const opacity = state === "todo" ? 0.55 : 1;
  const props = { color, opacity, palette, active: state === "active", reduced };

  return (
    <group position={[stageX(index), stageY(index), 0]}>
      <group ref={group}>
        {index === 0 && <PdfStack {...props} />}
        {index === 1 && <PageLines {...props} />}
        {index === 2 && <Chunks {...props} />}
        {index === 3 && <EmbeddingCloud {...props} />}
        {index === 4 && <VectorDb {...props} />}
        {index === 5 && <Retrieval {...props} />}
        {index === 6 && <LlmCore {...props} />}
        {index === 7 && <AnswerCard {...props} />}
      </group>
      <Text font={FONT} position={[0, -0.95, 0]} fontSize={0.17} color={state === "todo" ? palette.mutedText : palette.text} anchorX="center" anchorY="top" maxWidth={2}>
        {label}
      </Text>
    </group>
  );
}

type PartProps = { color: string; opacity: number; palette: ScenePalette; active: boolean; reduced: boolean };

function Mat({ color, opacity, active, palette }: Pick<PartProps, "color" | "opacity" | "active" | "palette">) {
  return <meshStandardMaterial color={color} transparent opacity={opacity} emissive={active ? color : "#000000"} emissiveIntensity={active ? (palette.dark ? 0.7 : 0.2) : 0} roughness={0.4} metalness={0.15} />;
}

function PdfStack(p: PartProps) {
  return (
    <group rotation={[0, 0, 0.08]}>
      {[0, 1, 2].map((i) => (
        <RoundedBox key={i} args={[0.6, 0.8, 0.03]} radius={0.02} position={[i * 0.07, i * 0.07, -i * 0.12]}>
          <Mat {...p} color={i === 0 ? p.color : p.palette.panel} />
        </RoundedBox>
      ))}
    </group>
  );
}

function PageLines(p: PartProps) {
  return (
    <group>
      <RoundedBox args={[0.7, 0.9, 0.03]} radius={0.02}><meshStandardMaterial color={p.palette.panel} transparent opacity={p.opacity} /></RoundedBox>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-0.04 * (i % 2), 0.28 - i * 0.14, 0.03]}>
          <boxGeometry args={[0.46 - (i % 2) * 0.1, 0.035, 0.01]} />
          <Mat {...p} />
        </mesh>
      ))}
    </group>
  );
}

function Chunks(p: PartProps) {
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => (
        <RoundedBox key={i} args={[0.32, 0.22, 0.12]} radius={0.03} position={[(i % 2) * 0.4 - 0.2, 0.28 - Math.floor(i / 2) * 0.3, (i % 3) * 0.05]}>
          <Mat {...p} />
        </RoundedBox>
      ))}
    </group>
  );
}

function EmbeddingCloud(p: PartProps) {
  const points = useMemo(() => {
    const r = mulberry32(21);
    return Array.from({ length: 34 }, () => [(r() - 0.5) * 0.9, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9] as [number, number, number]);
  }, []);
  return (
    <group>
      {points.map((position, i) => (
        <mesh key={i} position={position}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <Mat {...p} color={i % 3 === 0 ? p.palette.nodeAlt : p.color} />
        </mesh>
      ))}
    </group>
  );
}

function VectorDb(p: PartProps) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.3 - i * 0.3, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.22, 32]} />
          <Mat {...p} />
        </mesh>
      ))}
    </group>
  );
}

const NEAREST = [2, 7, 11];

function Retrieval(p: PartProps) {
  const points = useMemo(() => {
    const r = mulberry32(8);
    return Array.from({ length: 16 }, () => [(r() - 0.5) * 1, (r() - 0.5) * 1, (r() - 0.5) * 0.6] as [number, number, number]);
  }, []);
  const lines = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NEAREST.flatMap((i) => [0, 0, 0, ...points[i]])), 3));
    return geometry;
  }, [points]);
  return (
    <group>
      <mesh><sphereGeometry args={[0.11, 16, 16]} /><Mat {...p} color={p.palette.warn} /></mesh>
      {points.map((position, i) => (
        <mesh key={i} position={position}>
          <sphereGeometry args={[NEAREST.includes(i) ? 0.055 : 0.035, 10, 10]} />
          <Mat {...p} color={NEAREST.includes(i) ? p.color : p.palette.panelEdge} />
        </mesh>
      ))}
      <lineSegments geometry={lines}><lineBasicMaterial color={p.color} transparent opacity={p.opacity} /></lineSegments>
    </group>
  );
}

function LlmCore(p: PartProps) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!p.reduced && mesh.current) mesh.current.rotation.y += delta * 0.6;
  });
  return (
    <group>
      <mesh ref={mesh}><icosahedronGeometry args={[0.42, 1]} /><meshBasicMaterial color={p.color} wireframe transparent opacity={p.opacity} /></mesh>
      <mesh><sphereGeometry args={[0.22, 24, 24]} /><Mat {...p} /></mesh>
    </group>
  );
}

function AnswerCard(p: PartProps) {
  return (
    <group>
      <RoundedBox args={[0.9, 0.7, 0.04]} radius={0.04}><meshStandardMaterial color={p.palette.panel} transparent opacity={p.opacity} /></RoundedBox>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.06, 0.2 - i * 0.13, 0.03]}><boxGeometry args={[0.62 - i * 0.12, 0.035, 0.01]} /><meshStandardMaterial color={p.palette.mutedText} transparent opacity={p.opacity} /></mesh>
      ))}
      {[0, 1].map((i) => (
        <RoundedBox key={i} args={[0.2, 0.1, 0.03]} radius={0.03} position={[-0.25 + i * 0.26, -0.22, 0.04]}><Mat {...p} /></RoundedBox>
      ))}
    </group>
  );
}
