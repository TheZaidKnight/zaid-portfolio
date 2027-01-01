export interface Focus {
  id: "mern" | "ai" | "qa";
  title: string;
  description: string;
  skills: string[];
}

export interface Stat {
  value: string;
  label: string;
}

export interface Social {
  id: "github" | "linkedin" | "email";
  label: string;
  href: string;
  display: string;
}

export interface ExperienceEntry {
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface EducationEntry {
  institution: string;
  qualification: string;
  location: string;
  period: string;
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
  url?: string;
}

export const profile = {
  name: "Zaid Masood",
  handle: "TheZaidKnight",
  roles: ["Full-Stack Engineer", "AI & NLP Integration", "Quality Assurance"],
  /** One plain sentence for visitors who don't write code. */
  pitch:
    "I build web products end to end and add AI that does real work, from reviewing legal contracts to forecasting revenue.",
  coreStack: ["Next.js", "TypeScript", "AI/RAG", "AWS", "Docker"],
  availability: "Available for opportunities",
  bio: "Building intelligent, scalable applications with the MERN stack, weaving in AI & LLM-powered capabilities, and shipping with confidence backed by rigorous QA.",
};

export const focuses: Focus[] = [
  {
    id: "mern",
    title: "MERN Stack",
    description:
      "Architecting full-stack applications from the ground up — responsive React UIs, RESTful Node/Express APIs, and flexible MongoDB data models. Clean code, scalable patterns.",
    skills: ["React", "Node.js", "Express", "MongoDB", "PostgreSQL", "Supabase", "TypeScript", "Next.js", "Redux"],
  },
  {
    id: "ai",
    title: "AI & NLP",
    description:
      "Integrating large language models and retrieval-augmented generation pipelines into production products. Building intelligent assistants, semantic search, and NLP microservices.",
    skills: ["LangGraph", "LangChain", "OpenAI", "RAG", "Qdrant", "Vector DBs", "Python", "FastAPI"],
  },
  {
    id: "qa",
    title: "Quality Assurance",
    description:
      "Ensuring every release is bulletproof through automated end-to-end, integration, and unit testing. Advocating for quality as a first-class engineering concern.",
    skills: ["Jest", "Playwright", "RTL", "CI/CD", "GitHub Actions", "Postman"],
  },
];

export const stats: Stat[] = [
  { value: "2025–Present", label: "Professional Experience" },
  { value: "3", label: "Flagship Projects" },
  { value: "AI/ML", label: "Integration Focus" },
  { value: "100%", label: "Test Coverage Goal" },
];

export const socials: Social[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/TheZaidKnight",
    display: "TheZaidKnight",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/zaid-masood-473855265",
    display: "Zaid Masood",
  },
  {
    id: "email",
    label: "Email",
    href: "mailto:zaidmasood144@gmail.com",
    display: "zaidmasood144@gmail.com",
  },
];

/** Roles held, newest first. */
export const experience: ExperienceEntry[] = [
  {
    role: "Software Engineer",
    organization: "Jelly AI",
    location: "Islamabad, PK",
    period: "Sept 2026 – Present",
    highlights: [
      "Take direct product ownership of client-facing AI automations, conversational agents, and workflow integrations.",
      "Architect full-stack modules in Python and Node.js to bridge LLM endpoints with persistent database systems.",
      "Execute daily AI-assisted development workflows, maintain code quality, and debug live deployments.",
    ],
  },
  {
    role: "Software Engineering Intern",
    organization: "Quantum Edge LLC, SEAL Lab",
    location: "Hybrid",
    period: "July 2025 – Aug 2025",
    highlights: [
      "Developed interactive simulation and software components using modern engineering workflows and design patterns.",
      "Collaborated with cross-functional team members on feature implementation, state management, and UI logic.",
      "Executed systematic debugging, performance profiling, and test coverage across agile development cycles using Git.",
    ],
  },
];

export const education: EducationEntry[] = [
  {
    institution: "National University of Computing and Emerging Sciences (FAST-NUCES)",
    qualification: "Bachelor of Science in Software Engineering",
    location: "Islamabad, PK",
    period: "Aug 2022 – June 2026",
  },
  {
    institution: "Army Public School and College System",
    qualification: "O/A-Levels",
    location: "Bahawalpur, PK",
    period: "Aug 2018 – June 2022",
  },
];

/** Certifications earned. The drawer shows this section once it has entries. */
export const certifications: Certification[] = [];
