export type PortfolioProject = {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  category?: string;
  sourceUrl?: string;
  sourceUrlPlaceholder?: string;
  liveUrl?: string;
  liveLabel?: string;
  image?: string;
  /** Real screenshots of the project, used by the gallery's image transitions. */
  gallery?: { src: string; alt: string }[];
  placeholder?: boolean;
  status?: string;
  overview?: string;
  problem?: string;
  solution?: string;
  workflow?: string[];
  features?: string[];
  contributions?: string[];
  learnings?: string;
};

// Technology tags below were checked against each repository's source and manifests.
export const PROJECTS: PortfolioProject[] = [
  {
    slug: "rag-chatbot",
    title: "RAG Chatbot",
    description: "A Retrieval-Augmented Generation chatbot that answers questions using relevant information retrieved from documents. The project focuses on document ingestion, text chunking, embeddings, vector search, and context-grounded responses.",
    technologies: ["Python", "LangChain", "FastAPI", "ChromaDB", "Hugging Face embeddings", "Streamlit", "Docker"],
    sourceUrl: "https://github.com/Meyyarivu/RAG_CHATBOT",
    overview: "A document question-answering application built around a retrieval-augmented generation pipeline.",
    problem: "General-purpose language models may not know the contents of a user's documents, and unsupported answers can be difficult to verify.",
    solution: "The app ingests and chunks documents, embeds their content using the local Hugging Face sentence-transformers model, retrieves relevant context through a vector store, and uses that context in a response pipeline.",
    workflow: ["Ingest and extract document text", "Split source text into chunks", "Generate embeddings with sentence-transformers/all-MiniLM-L6-v2", "Store and search vectors with ChromaDB (or FAISS)", "Provide retrieved context to the RAG response pipeline"],
    features: ["Document ingestion and text extraction", "Text chunking and embedding generation", "ChromaDB and FAISS vector-store support", "FastAPI backend and Streamlit interface", "Pluggable Ollama and OpenAI LLM providers", "Retrieved source transparency"],
    learnings: "The repository demonstrates how document preparation, embeddings, vector search, and a pluggable LLM pipeline fit together in a source-grounded Q&A application.",
  },
  {
    slug: "ai-ecommerce-recommendation",
    title: "AI E-commerce Recommendation System",
    description: "An AI-based e-commerce application designed to improve product discovery and provide relevant product recommendations through a modern shopping experience.",
    technologies: ["React", "Axios", "Python", "Flask", "Pandas", "Scikit-learn", "TF-IDF", "Cosine similarity"],
    sourceUrl: "https://github.com/Meyyarivu/AI-based-e-commerce-recommendation-system",
    liveUrl: "https://ai-based-e-commerce-recommendation.vercel.app/",
    overview: "A React shopping interface backed by a Flask API and a content-based product recommendation model.",
    problem: "Shoppers need a way to find products related to an item they are interested in.",
    solution: "The source combines product name, category, and description, vectorizes that text with scikit-learn's TF-IDF implementation, and ranks other products using cosine similarity. The React app calls the Flask recommendations endpoint through Axios.",
    workflow: ["Load product data with Pandas", "Combine product name, category, and description", "Create TF-IDF vectors", "Rank products by cosine similarity", "Fetch recommendations in the React interface through the Flask API"],
    features: ["Product search input", "Content-based recommendations", "Flask product and recommendation endpoints", "React interface connected to the API with Axios"],
    learnings: "This project connects a text-based recommendation workflow with a separate web frontend and API, and demonstrates how product descriptions can be used for similarity-based discovery.",
  },
  {
    slug: "nlp-ticket-classifier",
    title: "NLP Support Ticket Classifier",
    description: "An NLP-based support ticket classification system designed to categorize incoming support requests and help route them to the appropriate department.",
    technologies: ["Python", "NLP", "Streamlit", "Scikit-learn", "Pandas", "NumPy", "TF-IDF", "Logistic Regression"],
    sourceUrl: "https://github.com/Meyyarivu/SmartTriage-AI-Support-Classifier",
    overview: "A Streamlit application that classifies support tickets into categories and supports triage workflows.",
    problem: "Incoming support requests need to be categorized so they can be routed to the appropriate department.",
    solution: "The app preprocesses ticket text and uses a TF-IDF vectorizer with Logistic Regression to predict a category. It also includes confidence-based review handling and model diagnostics.",
    workflow: ["Prepare ticket subject and body text", "Convert text to features with TF-IDF", "Predict a ticket category with Logistic Regression", "Display results and model diagnostics in Streamlit"],
    features: ["Ticket categorization", "Confidence-based human review fallback", "Priority tagging", "Batch CSV upload and result download", "Accuracy, precision, recall, F1, and confusion-matrix diagnostics"],
    learnings: "The implementation explores text preprocessing, model training and evaluation, confidence-based triage, and a lightweight interactive interface. No model accuracy claim is made here.",
  },
  {
    slug: "codelens",
    title: "CodeLens",
    description: "CodeLens is a modern, full-stack AI code reviewer built with Next.js 14, TypeScript, and Groq Cloud API running open-weights Llama 3.3 70B. Paste or upload any source code file to automatically detect bugs, security vulnerabilities, performance bottlenecks, and code quality issues. Review actionable suggestions and inspect a full refactored rewrite in a side-by-side Monaco diff view.",
    technologies: ["Next.js 14", "TypeScript", "Groq Cloud API", "Llama 3.3 70B", "Monaco Editor"],
    category: "AI/ML",
    sourceUrl: "https://github.com/Meyyarivu/code_lens",
    status: "Completed",
    overview: "A full-stack AI code reviewer for analyzing source code and presenting suggested refactors.",
    problem: "Reviewing code for bugs, security vulnerabilities, performance bottlenecks, and code quality issues can require careful manual inspection.",
    solution: "CodeLens uses Groq Cloud API with Llama 3.3 70B to review pasted or uploaded source code, return actionable suggestions, and present a refactored rewrite in a side-by-side Monaco diff view.",
    workflow: ["Paste code or upload a source code file", "Run automated code review", "Inspect detected issues and actionable suggestions", "Compare the refactored rewrite in a side-by-side Monaco diff"],
    features: ["Detect bugs", "Identify security vulnerabilities", "Find performance bottlenecks", "Review code quality issues", "Provide actionable suggestions", "Compare a full refactored rewrite in a side-by-side Monaco diff view"],
  },
  {
    slug: "naazhi",
    title: "Naazhi – AI-Powered Intelligent Assistant",
    description: "Naazhi is an AI-powered application built to provide intelligent conversations through LLM integration, secure authentication, persistent chat history, and scalable backend infrastructure.",
    technologies: ["Next.js", "TypeScript", "Groq LLM API", "PostgreSQL", "ChromaDB", "Multilingual E5 Embeddings", "Redis", "Better Auth", "Azure"],
    category: "AI/ML Engineering | Full-Stack Development",
    liveUrl: "https://naazhi.app",
    liveLabel: "Live Project",
    contributions: [
      "Integrated Groq LLM for AI-powered conversations.",
      "Implemented authentication and user-specific data access.",
      "Developed persistent chat history using PostgreSQL.",
      "Worked on ChromaDB vector database infrastructure.",
      "Explored multilingual semantic search using E5 embeddings.",
      "Developed API architecture for multiple client applications.",
    ],
  },
  {
    slug: "rag-study-assistant",
    title: "AI-Powered RAG Study Assistant",
    description: "StudyMate AI is a retrieval-augmented generation (RAG) study assistant built with Python and Streamlit. It turns uploaded PDF material into a searchable knowledge space for grounded questions, summaries, quizzes, and study notes, with citations back to the source pages.",
    technologies: ["Python", "Streamlit", "pypdf", "Sentence Transformers", "ChromaDB", "Groq API", "Llama 3.3 70B", "pytest"],
    category: "AI/ML",
    sourceUrl: "https://github.com/Meyyarivu/AI-Powered-RAG-Study-Assistant",
    liveUrl: "https://studymate-ai-8aufgte8bk7hfgrtnxzses.streamlit.app/",
    gallery: [
      { src: "/projects/studymate/home.png", alt: "StudyMate AI home interface with PDF upload and knowledge-base controls" },
      { src: "/projects/studymate/ask-anything.png", alt: "StudyMate AI answering a question from uploaded documents with numbered citations" },
      { src: "/projects/studymate/summary.png", alt: "StudyMate AI document summary with the selected summary length" },
      { src: "/projects/studymate/quiz.png", alt: "StudyMate AI practice quiz generated from uploaded documents" },
    ],
    overview: "StudyMate AI helps students work with long lecture notes, chapters, and handouts by organizing uploaded PDFs in a semantic vector database and retrieving relevant passages before asking an LLM to respond.",
    problem: "Finding one important detail in long study material takes time, preparing notes manually is repetitive, and revision periods are often limited.",
    solution: "The app extracts text page by page, splits it into overlapping chunks, embeds each chunk with Sentence Transformers, and stores it in ChromaDB. Questions are embedded and matched with the most relevant chunks, and Groq receives only that retrieved context to generate answers with numbered citations.",
    workflow: ["Upload one or more PDFs", "Extract text page by page with pypdf, keeping filenames and page numbers", "Split pages into overlapping chunks", "Embed chunks with sentence-transformers/all-MiniLM-L6-v2", "Store embeddings, text, and metadata in ChromaDB", "Retrieve the most relevant chunks for a question", "Generate a grounded answer with Groq (llama-3.3-70b-versatile) and cite the source pages"],
    features: ["Multi-PDF upload and processing", "Semantic search across documents", "Grounded answers with filename and page citations", "Simple, Detailed, and Exam Notes answer styles", "Summaries, practice quizzes, and downloadable study notes", "Automated backend tests with pytest"],
  },
  {
    slug: "ai-resume-analyzer",
    title: "AI Resume Analyzer",
    description: "ATS Pulse compares a resume with a target job description. It extracts PDF text on the server, requests role-specific feedback from a configured Groq model, and displays the returned scores, keyword gaps, strengths, and suggestions. Scores are estimates and do not predict an employer's decision.",
    technologies: ["Next.js 16", "TypeScript", "Tailwind CSS v4", "Groq API", "unpdf", "Magic UI"],
    category: "AI/ML | Full-Stack",
    sourceUrl: "https://github.com/Meyyarivu/ai-resume-analyser",
    liveUrl: "https://ai-resume-analyser-lilac-seven.vercel.app",
    overview: "ATS Pulse is an AI resume analysis tool that helps job seekers see how a resume lines up with a specific job description.",
    problem: "Job seekers often can't tell which skills and keywords a job description expects, or how well their resume communicates them.",
    solution: "The resume PDF is validated and its text extracted on the server with unpdf. The text and job description are sent to a configured Groq model with the resume isolated from instructions, and the structured response is shown as a dashboard. The app does not fabricate results when a key is missing or the response is invalid.",
    workflow: ["Upload a text-based resume PDF and paste a job description", "Validate the PDF signature and extract text on the server", "Send the resume and job description to the configured Groq model", "Display returned scores, keyword gaps, strengths, and suggested rewrites"],
    features: ["Server-side PDF extraction with signature validation and scanned-document detection", "Scores across impact, formatting, keyword optimization, and seniority alignment", "Matched and missing keywords grouped by priority", "Before-and-after bullet rewrite suggestions", "Professional summary optimizer", "Markdown and PDF report export", "Server-only API key and prompt-injection isolation"],
  },
];

/** Order used by the interactive gallery on the home page. Projects not listed follow in data order. */
export const FEATURED_ORDER = ["codelens", "ai-resume-analyzer", "rag-study-assistant", "naazhi"];

export function getFeaturedProjects() {
  const rank = (slug: string) => {
    const index = FEATURED_ORDER.indexOf(slug);
    return index === -1 ? FEATURED_ORDER.length : index;
  };
  return [...PROJECTS].sort((a, b) => rank(a.slug) - rank(b.slug));
}

export function getProject(slug: string) {
  return PROJECTS.find((project) => project.slug === slug);
}
