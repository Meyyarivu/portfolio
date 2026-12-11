// Small drawn diagrams of each project's concept, used where a project has no screenshot.
// They illustrate how the project works; they are not screenshots or real output.

const KIND: Record<string, "code" | "rag" | "resume" | "architecture" | "recommend" | "classify"> = {
  codelens: "code",
  "rag-chatbot": "rag",
  "rag-study-assistant": "rag",
  "ai-resume-analyzer": "resume",
  naazhi: "architecture",
  "ai-ecommerce-recommendation": "recommend",
  "nlp-ticket-classifier": "classify",
};

export function ConceptThumb({ slug }: { slug: string }) {
  const kind = KIND[slug] ?? "rag";
  return (
    <div className="relative size-full overflow-hidden bg-[radial-gradient(circle_at_70%_20%,oklch(0.62_0.17_255/0.18),transparent_60%),linear-gradient(135deg,var(--muted),transparent)]">
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full text-blue-600 dark:text-sky-400" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {kind === "code" && <CodeArt />}
          {kind === "rag" && <RagArt />}
          {kind === "resume" && <ResumeArt />}
          {kind === "architecture" && <ArchitectureArt />}
          {kind === "recommend" && <RecommendArt />}
          {kind === "classify" && <ClassifyArt />}
        </g>
      </svg>
      <span className="absolute bottom-2.5 left-3 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground backdrop-blur">Concept diagram</span>
    </div>
  );
}

function CodeArt() {
  const widths = [120, 170, 90, 150, 200, 110, 140];
  return (
    <>
      <rect x="40" y="22" width="240" height="136" rx="10" strokeOpacity="0.35" />
      <circle cx="56" cy="36" r="3" fill="currentColor" stroke="none" fillOpacity="0.4" />
      <circle cx="68" cy="36" r="3" fill="currentColor" stroke="none" fillOpacity="0.4" />
      {widths.map((w, i) => (
        <g key={i}>
          {(i === 2 || i === 4) && <rect x="48" y={50 + i * 14} width="224" height="12" rx="3" fill="currentColor" fillOpacity="0.12" stroke="none" />}
          <line x1="60" y1={56 + i * 14} x2={60 + w * 0.9} y2={56 + i * 14} strokeOpacity={i === 2 || i === 4 ? 0.9 : 0.35} strokeWidth="3" />
        </g>
      ))}
      <circle cx="262" cy="84" r="5" fill="currentColor" stroke="none" />
      <circle cx="262" cy="112" r="5" fill="currentColor" stroke="none" fillOpacity="0.6" />
    </>
  );
}

function RagArt() {
  return (
    <>
      <rect x="22" y="56" width="44" height="58" rx="5" strokeOpacity="0.6" />
      <line x1="30" y1="70" x2="58" y2="70" strokeOpacity="0.4" />
      <line x1="30" y1="80" x2="54" y2="80" strokeOpacity="0.4" />
      <line x1="30" y1="90" x2="58" y2="90" strokeOpacity="0.4" />
      {[0, 1, 2].map((i) => <rect key={i} x="92" y={52 + i * 24} width="34" height="16" rx="3" strokeOpacity="0.6" />)}
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={156 + (i % 5) * 9} cy={64 + Math.floor(i / 5) * 18 + (i % 2) * 5} r="2.6" fill="currentColor" stroke="none" fillOpacity={0.35 + (i % 3) * 0.2} />)}
      <ellipse cx="232" cy="66" rx="20" ry="6" strokeOpacity="0.7" />
      <path d="M212 66v42c0 3.3 9 6 20 6s20-2.7 20-6V66" strokeOpacity="0.7" />
      <circle cx="288" cy="88" r="14" strokeOpacity="0.9" />
      <path d="M66 85h22M126 85h24M204 85h6M254 88h18" strokeOpacity="0.45" strokeDasharray="3 4" />
    </>
  );
}

function ResumeArt() {
  return (
    <>
      <rect x="40" y="24" width="96" height="132" rx="8" strokeOpacity="0.6" />
      <circle cx="62" cy="48" r="9" strokeOpacity="0.5" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="54" y1={74 + i * 13} x2={i % 2 ? 110 : 122} y2={74 + i * 13} strokeOpacity={i === 1 || i === 4 ? 0.95 : 0.3} strokeWidth={i === 1 || i === 4 ? 3 : 2} />)}
      {[0, 1, 2, 3].map((i) => <rect key={i} x="196" y={40 + i * 28} width="86" height="18" rx="9" strokeOpacity={i < 2 ? 0.9 : 0.35} strokeDasharray={i < 2 ? undefined : "4 4"} />)}
      <path d="M124 87C160 87 160 49 196 49M124 126C162 126 160 77 196 77" strokeOpacity="0.6" />
    </>
  );
}

function ArchitectureArt() {
  const nodes = [[60, 90], [140, 50], [140, 130], [220, 40], [220, 90], [220, 140], [280, 90]];
  const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [4, 6], [3, 6]];
  return (
    <>
      <rect x="110" y="22" width="196" height="140" rx="14" strokeOpacity="0.2" strokeDasharray="5 5" />
      {links.map(([a, b]) => <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} strokeOpacity="0.45" />)}
      {nodes.map(([x, y], i) => <rect key={i} x={x - 14} y={y - 10} width="28" height="20" rx="6" fill="var(--background)" strokeOpacity="0.9" />)}
    </>
  );
}

function RecommendArt() {
  return (
    <>
      {[0, 1, 2].map((i) => <rect key={i} x={48 + i * 78} y="40" width="62" height="74" rx="8" strokeOpacity={i === 1 ? 0.9 : 0.4} />)}
      <path d="M110 140h100" strokeOpacity="0.4" />
      <circle cx="160" cy="140" r="6" fill="currentColor" stroke="none" />
      <path d="M79 114c0 20 81 26 81 26M241 114c0 20-81 26-81 26" strokeOpacity="0.5" strokeDasharray="3 4" />
    </>
  );
}

function ClassifyArt() {
  return (
    <>
      <rect x="36" y="62" width="86" height="56" rx="8" strokeOpacity="0.6" />
      <line x1="48" y1="80" x2="108" y2="80" strokeOpacity="0.4" />
      <line x1="48" y1="94" x2="96" y2="94" strokeOpacity="0.4" />
      {["Billing", "Technical", "HR", "General"].map((label, i) => (
        <g key={label}>
          <path d={`M122 90C170 90 170 ${36 + i * 36} 206 ${36 + i * 36}`} strokeOpacity={i === 1 ? 0.9 : 0.3} />
          <rect x="206" y={26 + i * 36} width="80" height="20" rx="10" strokeOpacity={i === 1 ? 0.9 : 0.35} />
        </g>
      ))}
    </>
  );
}
