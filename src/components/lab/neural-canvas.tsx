"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { buildNetwork, mulberry32 } from "@/components/lab/network-data";
import { useScenePalette, type ScenePalette } from "@/lib/lab-hooks";
import { useDotTexture } from "@/components/lab/dot-texture";

const NODE_COUNT = 150;
const PULSE_COUNT = 34;
const PARTICLE_COUNT = 650;

type Props = {
  eventSource?: RefObject<HTMLElement | null>;
  /** When false the render loop stops (scene off screen). */
  active: boolean;
  /** Reduced motion: render a still frame that only updates on interaction. */
  reduced: boolean;
};

export default function NeuralCanvas({ eventSource, active, reduced }: Props) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      flat
      // eventSource lets the whole hero (including the text above the canvas) drive the scene.
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={dpr}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      camera={{ position: [0, 0, 7.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
      <NeuralScene reduced={reduced} />
    </Canvas>
  );
}

function NeuralScene({ reduced }: { reduced: boolean }) {
  const palette = useScenePalette();
  const network = useMemo(() => buildNetwork(NODE_COUNT), []);
  const rig = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  // Fit the sphere to narrow canvases (portrait tablets, small windows).
  const fit = useThree((state) => Math.min(1, state.viewport.width / 6.4));

  useFrame((state, delta) => {
    const group = rig.current;
    if (!group) return;
    const { x, y } = state.pointer;
    const spin = reduced ? 0 : state.clock.elapsedTime * 0.06;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, spin + x * 0.55, 3, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -y * 0.35, 3, delta);
    if (light.current) {
      light.current.position.x = THREE.MathUtils.damp(light.current.position.x, x * 4, 4, delta);
      light.current.position.y = THREE.MathUtils.damp(light.current.position.y, y * 3, 4, delta);
    }
  });

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[4, 5, 6]} intensity={palette.dark ? 0.6 : 1.4} color={palette.keyLight} />
      <pointLight ref={light} position={[0, 0, 4]} intensity={palette.dark ? 18 : 10} distance={12} color={palette.rimLight} />
      <group ref={rig} scale={fit}>
        <Core palette={palette} reduced={reduced} />
        <Edges network={network} palette={palette} hovered={hovered} />
        <Nodes network={network} palette={palette} hovered={hovered} onHover={setHovered} />
        {!reduced && <Pulses network={network} palette={palette} />}
      </group>
      <Particles palette={palette} reduced={reduced} />
    </>
  );
}

function Core({ palette, reduced }: { palette: ScenePalette; reduced: boolean }) {
  const shell = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (reduced || !shell.current) return;
    shell.current.rotation.x += delta * 0.12;
    shell.current.rotation.y -= delta * 0.18;
  });
  return (
    <group>
      <mesh ref={shell}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshBasicMaterial color={palette.core} wireframe transparent opacity={palette.dark ? 0.45 : 0.35} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={palette.core} emissive={palette.core} emissiveIntensity={palette.dark ? 1.6 : 0.5} roughness={0.3} metalness={0.2} toneMapped={!palette.dark} />
      </mesh>
    </group>
  );
}

const tmpObject = new THREE.Object3D();
const tmpColor = new THREE.Color();

function Nodes({ network, palette, hovered, onHover }: { network: ReturnType<typeof buildNetwork>; palette: ScenePalette; hovered: number | null; onHover: (index: number | null) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const highlighted = useMemo(() => new Set(hovered === null ? [] : [hovered, ...network.neighbors[hovered]]), [hovered, network]);

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const base = new THREE.Color(palette.node);
    const alt = new THREE.Color(palette.nodeAlt);
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = network.positions[i * 3 + 1];
      const scale = i === hovered ? 2.4 : highlighted.has(i) ? 1.6 : 1;
      tmpObject.position.set(network.positions[i * 3], y, network.positions[i * 3 + 2]);
      tmpObject.scale.setScalar(scale);
      tmpObject.updateMatrix();
      instanced.setMatrixAt(i, tmpObject.matrix);
      tmpColor.copy(base).lerp(alt, (y + 2.3) / 4.6);
      if (highlighted.has(i)) tmpColor.set(palette.pulse);
      instanced.setColorAt(i, tmpColor);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }, [network, palette, hovered, highlighted]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, NODE_COUNT]}
      onPointerMove={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        if (event.instanceId !== undefined && event.instanceId !== hovered) onHover(event.instanceId);
      }}
      onPointerOut={() => onHover(null)}
    >
      <sphereGeometry args={[0.045, 12, 12]} />
      <meshStandardMaterial roughness={0.35} metalness={0.1} emissive={palette.dark ? palette.node : "#000000"} emissiveIntensity={palette.dark ? 0.6 : 0} toneMapped={!palette.dark} />
    </instancedMesh>
  );
}

function Edges({ network, palette, hovered }: { network: ReturnType<typeof buildNetwork>; palette: ScenePalette; hovered: number | null }) {
  const all = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const array = new Float32Array(network.edges.length * 6);
    network.edges.forEach(([a, b], i) => {
      array.set(network.positions.subarray(a * 3, a * 3 + 3), i * 6);
      array.set(network.positions.subarray(b * 3, b * 3 + 3), i * 6 + 3);
    });
    geometry.setAttribute("position", new THREE.BufferAttribute(array, 3));
    return geometry;
  }, [network]);

  const focus = useMemo(() => {
    if (hovered === null) return null;
    const geometry = new THREE.BufferGeometry();
    const list = network.neighbors[hovered];
    const array = new Float32Array(list.length * 6);
    list.forEach((j, i) => {
      array.set(network.positions.subarray(hovered * 3, hovered * 3 + 3), i * 6);
      array.set(network.positions.subarray(j * 3, j * 3 + 3), i * 6 + 3);
    });
    geometry.setAttribute("position", new THREE.BufferAttribute(array, 3));
    return geometry;
  }, [hovered, network]);

  const blending = palette.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  return (
    <>
      <lineSegments geometry={all}>
        <lineBasicMaterial color={palette.edge} transparent opacity={palette.edgeOpacity} blending={blending} depthWrite={false} />
      </lineSegments>
      {focus && (
        <lineSegments geometry={focus}>
          <lineBasicMaterial color={palette.pulse} transparent opacity={0.95} blending={blending} depthWrite={false} />
        </lineSegments>
      )}
    </>
  );
}

/** Signals that hop node-to-node along the network edges (a random walk). */
function Pulses({ network, palette }: { network: ReturnType<typeof buildNetwork>; palette: ScenePalette }) {
  const texture = useDotTexture();
  const points = useRef<THREE.Points>(null);
  const state = useMemo(() => {
    const rand = mulberry32(11);
    return Array.from({ length: PULSE_COUNT }, () => {
      const from = Math.floor(rand() * NODE_COUNT);
      const options = network.neighbors[from];
      return { from, to: options[Math.floor(rand() * options.length)], t: rand(), speed: 0.35 + rand() * 0.5, rand };
    });
  }, [network]);
  const positions = useMemo(() => new Float32Array(PULSE_COUNT * 3), []);

  useFrame((_, delta) => {
    const geometry = points.current?.geometry;
    if (!geometry) return;
    const p = network.positions;
    state.forEach((pulse, i) => {
      pulse.t += delta * pulse.speed;
      if (pulse.t >= 1) {
        pulse.t = 0;
        pulse.from = pulse.to;
        const options = network.neighbors[pulse.from];
        pulse.to = options[Math.floor(pulse.rand() * options.length)];
      }
      const a = pulse.from * 3;
      const b = pulse.to * 3;
      positions[i * 3] = p[a] + (p[b] - p[a]) * pulse.t;
      positions[i * 3 + 1] = p[a + 1] + (p[b + 1] - p[a + 1]) * pulse.t;
      positions[i * 3 + 2] = p[a + 2] + (p[b + 2] - p[a + 2]) * pulse.t;
    });
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={texture} color={palette.pulse} size={0.12} sizeAttenuation transparent depthWrite={false} blending={palette.dark ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </points>
  );
}

function Particles({ palette, reduced }: { palette: ScenePalette; reduced: boolean }) {
  const texture = useDotTexture();
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const rand = mulberry32(3);
    const array = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = 3.2 + rand() * 4;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      array[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      array[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return array;
  }, []);

  useFrame((state, delta) => {
    if (reduced || !points.current) return;
    points.current.rotation.y += delta * 0.015;
    points.current.rotation.x = THREE.MathUtils.damp(points.current.rotation.x, state.pointer.y * 0.08, 2, delta);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={texture} color={palette.particle} size={0.05} sizeAttenuation transparent opacity={palette.particleOpacity} depthWrite={false} />
    </points>
  );
}
