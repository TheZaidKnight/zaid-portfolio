export interface Project {
  id: string;
  title: string;
  tagline: string;
  /** When it was built. Hidden when unset. */
  period?: string;
  description: string;
  /** The path of a request, from the front end to the data. */
  architecture: string[];
  /** What was built and what it achieved. */
  bullets: string[];
  /** How it is tested, secured and kept running. */
  reliability: string[];
  tags: string[];
  /** Public repository. Leave unset for closed-source projects. */
  repoUrl?: string;
  /** The project's public website. */
  liveUrl?: string;
  /** Screenshot under public/, such as /projects/docintel.png. A styled cover shows until the file exists. */
  image?: string;
}

export const projects: Project[] = [
  {
    id: "docintel",
    title: "DocIntel",
    tagline: "AI Contract Review Platform",
    period: "May 2026 – June 2026",
    description:
      "Reads PDF and Word contracts, scores their risk and answers questions about them.",
    architecture: ["Next.js", "FastAPI", "LangGraph agent", "ChromaDB"],
    bullets: [
      "Worked mainly on the frontend and UI in a team project, and contributed to the accuracy model",
      "Uses 90% fewer LLM requests per contract (1 instead of 10), cutting analysis from about 30 seconds to 8",
      "Answers questions through a RAG agent that cites the page behind each claim",
    ],
    reliability: [
      "Async endpoints with rate limits, timeouts and automatic retries",
      "Typed request validation and structured JSON logs",
      "Docker Compose setup with API health checks",
    ],
    tags: ["Next.js", "TypeScript", "FastAPI", "LangGraph", "ChromaDB", "Docker"],
    repoUrl: "https://github.com/TheZaidKnight/DocIntel",
    image: "/projects/docintel.png",
  },
  {
    id: "dentalos",
    title: "DentalOS",
    tagline: "Operations Platform for Dental Clinics",
    period: "July 2026",
    description:
      "A multi-tenant platform that many clinics share, with each clinic’s data kept separate. The source code is private.",
    architecture: ["Next.js", "Node.js + Express", "PostgreSQL on Supabase"],
    bullets: [
      "Built the responsive interface",
      "Developed Node.js REST microservices that sync data and trigger external notifications",
      "Designed normalized PostgreSQL schemas, tuned for throughput and consistency",
    ],
    reliability: [
      "Token-based authentication on the API",
      "Multi-tenant data model that keeps each clinic’s data separate",
    ],
    tags: ["Next.js", "Node.js", "Express", "PostgreSQL", "Supabase", "REST APIs"],
    liveUrl: "https://thedentalos.com/",
    image: "/projects/dentalos.png",
  },
  {
    id: "nexus-crm",
    title: "Nexus CRM",
    tagline: "Enterprise AI CRM with Forecasting",
    description:
      "Tracks customer relationships, forecasts revenue and analyzes customer sentiment.",
    architecture: ["Next.js", "Server Actions + API routes", "Supabase PostgreSQL", "Flask AI service"],
    bullets: [
      "Built multi-tenant workspaces with separate system and workspace roles",
      "Developed a Flask service for TensorFlow revenue forecasts and sentiment scoring of customer notes",
      "Recorded sign-ups, invitations and role changes in a database audit log",
    ],
    reliability: [
      "18 automated tests: 3 Playwright end-to-end, 11 Jest and 4 Python API tests",
      "GitHub Actions runs lint, Jest and a production build on every pull request",
      "Role-based access (RBAC), with Row Level Security on all 6 tables",
    ],
    tags: ["Next.js", "TypeScript", "Supabase", "Flask", "TensorFlow", "Playwright", "Jest"],
    repoUrl: "https://github.com/TheZaidKnight/crm-ai-dashboard",
    image: "/projects/nexus-crm.png",
  },
  {
    id: "sqalify",
    title: "SQAlify",
    tagline: "Game That Teaches Software Testing",
    period: "Sept 2025 – June 2026",
    description:
      "A Unity game that teaches software quality assurance through nine playable levels. Our final year project, built by a team of three.",
    architecture: ["Player input", "Level engine", "World & quiz systems", "JSON save data"],
    bullets: [
      "Built World 1, Black Box Nexus: levels on exploratory, input/output and boundary value testing",
      "Built the item shop, where players spend earned coins on cosmetic items",
      "Shared the UI, menus, quizzes, BuggBoard task tracker, testing and debugging with my two teammates",
    ],
    reliability: [
      "Automated white-box tests for coverage and complexity logic, with Unity Test Runner and NUnit",
      "Test cases for login, scoring, level unlocks and saved progress",
      "User testing with 20 software engineering students: 85% said the white-box levels made coverage and complexity significantly easier to grasp than whiteboard exercises",
    ],
    tags: ["Unity", "C#", "NUnit", "Figma", "Git"],
    image: "/projects/sqalify.png",
  },
];
