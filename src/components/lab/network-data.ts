// Deterministic neural-network layout shared by the WebGL scene and its static fallback.
// Kept free of three.js imports so the fallback never pulls the 3D bundle.

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Network = {
  positions: Float32Array;
  edges: [number, number][];
  neighbors: number[][];
};

/** Nodes on a jittered Fibonacci sphere, each linked to its nearest neighbours. */
export function buildNetwork(count: number, radius = 2.1, links = 3, seed = 7): Network {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const r = radius * (0.9 + rand() * 0.2);
    positions[i * 3] = Math.cos(theta) * ring * r;
    positions[i * 3 + 1] = y * r;
    positions[i * 3 + 2] = Math.sin(theta) * ring * r;
  }

  const neighbors: number[][] = Array.from({ length: count }, () => []);
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const distances: [number, number][] = [];
    for (let j = 0; j < count; j++) {
      if (i === j) continue;
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      distances.push([dx * dx + dy * dy + dz * dz, j]);
    }
    distances.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < links; k++) {
      const j = distances[k][1];
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
      neighbors[i].push(j);
      neighbors[j].push(i);
    }
  }
  return { positions, edges, neighbors };
}
