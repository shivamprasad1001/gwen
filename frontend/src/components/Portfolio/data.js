export const LINKS = {
  github: "https://github.com/shivamprasad1001",
  yoloRepo: "https://github.com/shivamprasad1001/yolo-custom-trainer",
  gwenLive: "https://gwen-xi.vercel.app",
  gwenRepo: "https://github.com/shivamprasad1001/gwen",
  // Placeholders - replace with real values
  email: "hello@shivamprasad1001.in",
  linkedin: "https://www.linkedin.com/in/shivamprasad1001",
  resume: "/resume.pdf",
};

export const PRODUCTS = [
  {
    name: "Gwen",
    tag: "Production RAG assistant",
    problem: "Portfolio visitors need specific answers about skills and work, not generic chat.",
    built: "RAG assistant with hybrid search, reranking and semantic caching. Curated knowledge base with per-query retrieval.",
    stack: ["FastAPI", "React", "Pinecone", "MongoDB", "Gemini", "Groq", "Docker", "Nginx", "VPS"],
    links: [
      { label: "Live", href: LINKS.gwenLive },
      { label: "Repo", href: LINKS.gwenRepo },
    ],
  },
  {
    name: "YOLOv8 Custom Object Detector",
    tag: "Trained and deployed detector",
    problem: "Off-the-shelf detectors miss custom real-world objects from phone photos.",
    built: "Collected own smartphone dataset, annotated in Label Studio, trained and evaluated YOLOv8, shipped Telegram bot for real-time inference.",
    stack: ["Python", "PyTorch", "YOLOv8", "Label Studio", "Telegram Bot API"],
    metric: "99.0% mAP@0.5 | 97.7% precision | 96.9% recall",
    links: [{ label: "Repo", href: LINKS.yoloRepo }],
  },
  {
    name: "Mini-GPT",
    tag: "Transformer built from scratch",
    problem: "Learn how language models work below the API surface.",
    built: "1.2M-parameter decoder-only transformer in PyTorch, trained on TinyStories. Own tokenizer, training loop and sampling.",
    stack: ["Python", "PyTorch"],
    links: [],
  },
  {
    name: "OrchestratorFlow",
    tag: "Multi-agent code generation",
    problem: "Single-pass LLM output fails on multi-step coding tasks with no review loop.",
    built: "Five-agent code generation system in LangGraph with LangSmith tracing and human-in-the-loop review. Presented at NGAISL2026.",
    stack: ["Python", "LangGraph", "LangSmith"],
    metric: "88% task success | 73.5% fewer runtime errors | Paper Under Review",
    links: [],
  },
];

export const METHOD = [
  { step: "Data", detail: "Collect and annotate own datasets with Label Studio." },
  { step: "Train", detail: "Train with PyTorch, YOLOv8 and fine-tuning." },
  { step: "Evaluate", detail: "Score with mAP, PR curves and LangSmith traces." },
  { step: "Deploy", detail: "Ship with Docker, Nginx, VPS and Vercel." },
];

export const SKILLS = [
  { group: "AI/ML and LLMs", items: "PyTorch, YOLOv8, RAG pipelines, LangChain, LangGraph, Gemini API, Groq API, vector embeddings" },
  { group: "MLOps and Infrastructure", items: "Docker, Nginx, VPS, Vercel, Git, GitHub, Linux" },
  { group: "Databases and Languages", items: "Python, JavaScript, TypeScript, FastAPI, React, MongoDB, PostgreSQL, SQL" },
];
