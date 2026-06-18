export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  bullets: string[];
  tags: string[];
  tagColors: ("cyan" | "violet" | "default")[];
  githubUrl: string;
  liveUrl?: string;
  accentColor: "cyan" | "violet";
}

export const projects: Project[] = [
  {
    id: "project-alpha",
    title: "Project Alpha",
    tagline: "AI-Powered Web Platform",
    description:
      "A full-stack SaaS platform integrating a RAG-based AI assistant with a modern MERN stack backend and React frontend.",
    bullets: [
      "Built REST API with Node.js / Express, secured via JWT auth",
      "Implemented RAG pipeline with LangChain + Pinecone vector DB",
      "Designed responsive UI with React, TailwindCSS, and Framer Motion",
      "Automated E2E tests with Cypress, CI/CD via GitHub Actions",
    ],
    tags: ["React", "Node.js", "MongoDB", "LangChain", "Pinecone", "Cypress"],
    tagColors: ["cyan", "cyan", "default", "violet", "violet", "default"],
    githubUrl: "https://github.com/TheZaidKnight",
    accentColor: "cyan",
  },
  {
    id: "project-beta",
    title: "Project Beta",
    tagline: "Real-Time Collaboration Tool",
    description:
      "A WebSocket-powered collaborative workspace with intelligent auto-suggestions powered by an embedded NLP microservice.",
    bullets: [
      "Real-time sync via Socket.IO with conflict-resolution strategies",
      "NLP suggestion engine using OpenAI API + custom fine-tuning",
      "Role-based access control with granular permission management",
      "100% unit test coverage via Jest & React Testing Library",
    ],
    tags: ["Next.js", "Socket.IO", "PostgreSQL", "OpenAI", "TypeScript", "Jest"],
    tagColors: ["cyan", "default", "default", "violet", "cyan", "default"],
    githubUrl: "https://github.com/TheZaidKnight",
    accentColor: "violet",
  },
  {
    id: "project-gamma",
    title: "Project Gamma",
    tagline: "Intelligent QA Automation Suite",
    description:
      "An end-to-end quality assurance framework combining AI-driven test generation with Playwright-based browser automation.",
    bullets: [
      "AI test-case generator using GPT-4 to produce Playwright scripts",
      "Custom reporter dashboard aggregating test results in real time",
      "Integrated with Jira & GitHub PRs for automated defect logging",
      "Reduced manual QA effort by ~60% across a 50k LOC codebase",
    ],
    tags: ["Python", "Playwright", "FastAPI", "GPT-4", "Docker", "GitHub Actions"],
    tagColors: ["default", "cyan", "default", "violet", "default", "default"],
    githubUrl: "https://github.com/TheZaidKnight",
    accentColor: "cyan",
  },
];
