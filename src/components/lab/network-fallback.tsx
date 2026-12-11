import { buildNetwork } from "@/components/lab/network-data";

const network = buildNetwork(110, 2.1, 3, 7);
const tilt = 0.45;

// Simple orthographic projection of the same network the WebGL scene renders.
const projected = Array.from({ length: network.positions.length / 3 }, (_, i) => {
  const x = network.positions[i * 3];
  const y = network.positions[i * 3 + 1];
  const z = network.positions[i * 3 + 2];
  const ry = y * Math.cos(tilt) - z * Math.sin(tilt);
  const rz = y * Math.sin(tilt) + z * Math.cos(tilt);
  return { x: 50 + x * 21, y: 50 - ry * 21, depth: (rz + 2.3) / 4.6 };
});

/**
 * Static, lightweight stand-in for the neural sphere: used on phones, with reduced
 * data, while the 3D bundle loads, and when WebGL is unavailable.
 */
export function NetworkFallback({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lab-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="22" fill="url(#lab-core)" className="text-blue-500" />
      <g className="text-blue-500 dark:text-sky-400">
        {network.edges.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={projected[a].x} y1={projected[a].y} x2={projected[b].x} y2={projected[b].y} stroke="currentColor" strokeOpacity={0.12 + Math.min(projected[a].depth, projected[b].depth) * 0.25} strokeWidth={0.18} />
        ))}
        {projected.map((point, i) => (
          <circle key={i} cx={point.x} cy={point.y} r={0.45 + point.depth * 0.75} fill="currentColor" fillOpacity={0.35 + point.depth * 0.6} />
        ))}
      </g>
    </svg>
  );
}
