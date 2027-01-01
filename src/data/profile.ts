export interface Focus {
  id: "ai" | "frontend" | "backend" | "data" | "cloud";
  title: string;
  description: string;
  skills: string[];
  /** The ones to show first in bold. Each must also be in `skills`. */
  strongest: string[];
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
  /** The company's website. */
  url?: string;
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
  roles: ["Full-Stack & AI Engineer", "QA Automation"],
  /** One plain sentence for visitors who don't write code. */
  pitch:
    "I build web apps with AI features, from Next.js front ends to FastAPI and PostgreSQL back ends, and test them with Playwright and Jest.",
  coreStack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Supabase", "AWS", "Docker", "Playwright", "Jest"],
  availability: "Available for opportunities",
  bio: "Full-stack and AI engineer who builds web apps with Next.js, TypeScript, Node.js and FastAPI on PostgreSQL, tests them with Playwright and Jest, and adds AI features with LangGraph and RAG.",
};

export const focuses: Focus[] = [
  {
    id: "ai",
    title: "AI & ML",
    description: "Agents and retrieval over real documents.",
    skills: ["RAG", "LangGraph", "LangChain", "OpenAI", "TensorFlow"],
    strongest: ["RAG", "LangGraph"],
  },
  {
    id: "frontend",
    title: "Frontend",
    description: "Responsive, typed interfaces.",
    skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Redux"],
    strongest: ["Next.js", "TypeScript"],
  },
  {
    id: "backend",
    title: "Backend",
    description: "REST and async APIs.",
    skills: ["FastAPI", "Node.js", "Express", "Python", "MERN Stack"],
    strongest: ["FastAPI", "Node.js"],
  },
  {
    id: "data",
    title: "Data",
    description: "Relational and vector stores.",
    skills: ["PostgreSQL", "Supabase", "MongoDB", "ChromaDB", "Qdrant"],
    strongest: ["PostgreSQL", "Supabase"],
  },
  {
    id: "cloud",
    title: "Cloud & QA",
    description: "Containers, pipelines, tests and access rules. Projects built in the AWS Sandbox, backed by three AWS certifications.",
    skills: ["Playwright", "Jest", "Docker", "GitHub Actions", "CI/CD", "React Testing Library", "API Testing", "Postman", "RBAC & RLS Security", "AWS", "Vercel"],
    strongest: ["Playwright", "Jest", "Docker"],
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
    organization: "JellyWorks (formerly Jelly AI)",
    location: "Islamabad, PK",
    period: "Sept 2026 – Present",
    highlights: [
      "Own client-facing AI automations, conversational agents and workflow integrations.",
      "Build full-stack modules in Python and Node.js that connect language models to databases.",
      "Maintain code quality and debug live deployments, using AI-assisted development tools daily.",
    ],
  },
  {
    role: "Co-founder",
    organization: "Virobyte",
    location: "Pakistan",
    period: "Oct 2025 – Present",
    highlights: [
      "Own marketing and operations, winning client projects and delivering them.",
      "Co-founded the agency, which builds web and mobile apps, AI agents and WhatsApp automation.",
    ],
    url: "https://www.virobyte.com/",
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
