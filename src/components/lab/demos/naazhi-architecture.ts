// Naazhi's components, taken from the project's tech stack and contribution list.
// "involvement" reflects the wording of each contribution; Redis and Azure are listed in the
// stack without a stated role, so no role is claimed for them.

export type ArchNode = {
  id: string;
  label: string;
  group: "client" | "app" | "data" | "ai" | "cloud";
  position: [number, number, number];
  role: string;
  contribution?: string;
  involvement: "Built" | "Contributed" | "Explored" | "In the stack";
};

export const ARCH_NODES: ArchNode[] = [
  { id: "clients", label: "Client apps", group: "client", position: [-3.4, 0, 0], role: "Multiple client applications consume the same backend API.", contribution: "Developed API architecture for multiple client applications.", involvement: "Built" },
  { id: "next", label: "Next.js · TypeScript", group: "app", position: [-1, 0, 0], role: "The application and API layer that connects clients to authentication, storage, and the LLM.", contribution: "Developed API architecture for multiple client applications.", involvement: "Built" },
  { id: "auth", label: "Better Auth", group: "app", position: [1.2, 1.55, -0.3], role: "Authentication and user-specific data access.", contribution: "Implemented authentication and user-specific data access.", involvement: "Built" },
  { id: "groq", label: "Groq LLM API", group: "ai", position: [1.6, 0.45, 0.6], role: "Generates the AI-powered conversation responses.", contribution: "Integrated Groq LLM for AI-powered conversations.", involvement: "Built" },
  { id: "postgres", label: "PostgreSQL", group: "data", position: [1.6, -0.65, 0.4], role: "Persists each user's chat history.", contribution: "Developed persistent chat history using PostgreSQL.", involvement: "Built" },
  { id: "redis", label: "Redis", group: "data", position: [1.2, -1.65, -0.3], role: "Part of Naazhi's backend stack.", involvement: "In the stack" },
  { id: "chroma", label: "ChromaDB", group: "ai", position: [3.3, 0.9, -0.5], role: "Vector database infrastructure.", contribution: "Worked on ChromaDB vector database infrastructure.", involvement: "Contributed" },
  { id: "e5", label: "Multilingual E5", group: "ai", position: [3.5, -0.5, -0.6], role: "Multilingual embeddings for semantic search.", contribution: "Explored multilingual semantic search using E5 embeddings.", involvement: "Explored" },
];

export const ARCH_EDGES: [string, string][] = [
  ["clients", "next"],
  ["next", "auth"],
  ["next", "groq"],
  ["next", "postgres"],
  ["next", "redis"],
  ["next", "chroma"],
  ["e5", "chroma"],
];

export const AZURE_NOTE = "Azure is listed as Naazhi's cloud platform; the dashed boundary marks the backend services.";
