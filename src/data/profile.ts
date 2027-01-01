export interface Focus {
  id: "frontend" | "backend" | "cloud" | "testing";
  title: string;
  description: string;
  skills: string[];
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
  /** Hidden when unset. */
  year?: string;
  url?: string;
}

/** Figures for the hero. All three can be checked in the Nexus CRM repository. */
export const proof = {
  projectId: "nexus-crm",
  figures: [
    { value: "18", label: "automated tests, across Playwright, Jest and Python" },
    { value: "6 of 6", label: "database tables protected by Row Level Security" },
    { value: "3", label: "CI checks on every pull request: lint, unit tests and build" },
  ],
};

export const profile = {
  name: "Zaid Masood",
  handle: "TheZaidKnight",
  roles: ["Full-Stack & Software Engineer", "QA Automation", "AI Integration"],
  /** One plain sentence for visitors who don't write code. */
  pitch:
    "I build web apps end to end, from Next.js front ends to FastAPI and PostgreSQL back ends, and test them with Playwright and Jest.",
  coreStack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Supabase", "AWS", "Docker", "Playwright", "Jest"],
  availability: "Available for opportunities",
  bio: "Full-stack and software engineer who builds web apps with Next.js, TypeScript, Node.js and FastAPI on PostgreSQL, tests them with Playwright and Jest, and adds AI features with LangGraph and RAG.",
};

export const focuses: Focus[] = [
  {
    id: "frontend",
    title: "Frontend & Full-Stack",
    description: "Responsive, typed interfaces, connected to the API and database behind them.",
    skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Redux", "MERN Stack"],
  },
  {
    id: "backend",
    title: "Backend & AI/RAG",
    description: "REST and async APIs, relational and vector databases, and features built on language models.",
    skills: [
      "FastAPI", "Node.js", "Express", "Python", "PostgreSQL", "Supabase", "MongoDB",
      "LangGraph", "LangChain", "RAG", "OpenAI", "Qdrant", "ChromaDB",
    ],
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    description: "Containerized services, pipelines that check every change before it merges, and projects built in the AWS Sandbox, backed by three AWS certifications.",
    skills: ["AWS", "Docker", "GitHub Actions", "CI/CD", "Vercel"],
  },
  {
    id: "testing",
    title: "Testing & QA",
    description: "End-to-end, unit and API tests, plus access rules enforced in the database.",
    skills: ["Playwright", "Jest", "React Testing Library", "API Testing", "Postman", "RBAC & RLS Security"],
  },
];

export const GITHUB_URL = "https://github.com/TheZaidKnight";

export const socials: Social[] = [
  {
    id: "github",
    label: "GitHub",
    href: GITHUB_URL,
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
      "Own client-facing AI automations, conversational agents and workflow integrations.",
      "Build full-stack modules in Python and Node.js that connect language models to databases.",
      "Maintain code quality and debug live deployments, using AI-assisted development tools daily.",
    ],
  },
  {
    role: "Software Engineering Intern",
    organization: "Quantum Edge LLC, SEAL Lab",
    location: "Hybrid",
    period: "July 2025 – Aug 2025",
    highlights: [
      "Built components for interactive simulations and other software.",
      "Worked with a cross-functional team on features, state management and UI logic.",
      "Handled debugging, performance profiling and test coverage in an agile team using Git.",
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

/** Certifications earned. */
export const certifications: Certification[] = [
  { title: "AWS Cloud Practitioner", issuer: "Amazon Web Services" },
  { title: "AWS Cloud Web Application Builder", issuer: "Amazon Web Services" },
  { title: "AWS Academy Graduate - Cloud Foundations", issuer: "Amazon Web Services" },
];
