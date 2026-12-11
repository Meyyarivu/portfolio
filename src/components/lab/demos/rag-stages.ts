// StudyMate AI's pipeline, as documented in the project's README.
export const RAG_STAGES = [
  { id: "upload", short: "PDF upload", title: "PDF upload", body: "The student selects one or more PDF files: lecture notes, chapters, or handouts." },
  { id: "extract", short: "Text extraction", title: "Text extraction", body: "pypdf reads each page and keeps its source filename and page number, so answers can cite where they came from." },
  { id: "chunk", short: "Chunking", title: "Chunking", body: "Long pages are divided into smaller overlapping sections so ideas are not lost at chunk boundaries." },
  { id: "embed", short: "Embeddings", title: "Embeddings", body: "Sentence Transformers (all-MiniLM-L6-v2) converts each chunk into a vector that represents its meaning." },
  { id: "store", short: "ChromaDB", title: "Vector storage", body: "ChromaDB stores the embeddings, text, metadata, and the active document-set ID locally." },
  { id: "retrieve", short: "Retrieval", title: "Semantic retrieval", body: "A question is embedded the same way and matched with the most relevant chunks in the vector database." },
  { id: "generate", short: "Groq LLM", title: "LLM generation", body: "Groq (llama-3.3-70b-versatile) receives only the retrieved context and the instructions for the selected study tool." },
  { id: "answer", short: "Cited answer", title: "Answer with citations", body: "The result includes numbered references to the supporting PDF files and pages." },
];
