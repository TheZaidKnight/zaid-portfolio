export interface Project {
  id: string;
  title: string;
  tagline: string;
  /** When it was built. Hidden when unset. */
  period?: string;
  description: string;
  bullets: string[];
  tags: string[];
  tagColors: ("cyan" | "violet" | "default")[];
  /** Public repository. Leave unset for closed-source projects. */
  repoUrl?: string;
  /** The project's public website. */
  liveUrl?: string;
  /** Screenshot under public/, such as /projects/docintel.png. A styled cover shows until the file exists. */
  image?: string;
  accentColor: "cyan" | "violet";
}

export const projects: Project[] = [
  {
    id: "docintel",
    title: "DocIntel",
    tagline: "Agentic AI Legal Contract Platform",
    period: "May 2026 – June 2026",
    description:
      "An agentic AI platform that benchmarks contract clauses and detects risk in legal contracts.",
    bullets: [
      "Architected a production-grade Agentic AI platform orchestrating specialized autonomous worker agents",
      "Engineered an advanced RAG pipeline pairing OpenAI embeddings with a Qdrant vector database to benchmark contract clauses",
      "Deployed custom asynchronous FastAPI endpoints inside Docker, achieving >90% risk detection accuracy",
    ],
    tags: ["LangGraph", "Python", "FastAPI", "React", "Qdrant", "Docker"],
    tagColors: ["violet", "default", "cyan", "cyan", "violet", "default"],
    repoUrl: "https://github.com/TheZaidKnight/DocIntel.git",
    image: "/projects/docintel.png",
    accentColor: "cyan",
  },
  {
    id: "dentalos",
    title: "DentalOS",
    tagline: "Multi-Tenant Operations Platform",
    period: "July 2026",
    description:
      "A multi-tenant operations platform with responsive views, RESTful microservices, and a normalized PostgreSQL data model.",
    bullets: [
      "Engineered dynamic responsive views and secure token-based authentication",
      "Developed RESTful backend microservices in Node.js, establishing automated data synchronization and external notification hooks",
      "Designed and optimized normalized relational schemas in PostgreSQL, ensuring high database throughput and consistency",
    ],
    tags: ["Node.js", "Express", "PostgreSQL", "Supabase", "REST APIs"],
    tagColors: ["cyan", "cyan", "default", "violet", "default"],
    liveUrl: "https://thedentalos.com/",
    image: "/projects/dentalos.png",
    accentColor: "violet",
  },
  {
    id: "nexus-crm",
    title: "Nexus CRM",
    tagline: "AI-Powered CRM Dashboard",
    description:
      "A multi-tenant customer relationship management dashboard with AI-powered revenue forecasting and customer sentiment analysis.",
    bullets: [
      "Built multi-tenant workspaces with role-based access control, Supabase Row Level Security, and database-backed audit logs",
      "Developed a Python/Flask AI microservice for TensorFlow revenue forecasting and NLP sentiment analysis, proxied through authenticated Next.js API routes",
      "Covered the app with Jest unit tests and Playwright E2E tests, with GitHub Actions running lint, unit tests, and production builds",
    ],
    tags: ["Next.js", "Supabase", "TensorFlow", "TypeScript", "Flask", "Playwright"],
    tagColors: ["cyan", "violet", "violet", "cyan", "default", "default"],
    repoUrl: "https://github.com/TheZaidKnight/crm-ai-dashboard.git",
    image: "/projects/nexus-crm.png",
    accentColor: "cyan",
  },
];
