import { certifications, education, experience, focuses, profile, socials } from "@/data/profile";
import { projects } from "@/data/projects";
import { embed, geminiKey } from "./gemini";

export interface Chunk {
  id: string;
  title: string;
  text: string;
  /** Extra words visitors may use for this topic. Searched, but never shown or sent to the model. */
  keywords: string;
}

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

/** Everything the assistant knows, built from src/data so it never drifts from the site. */
export const CHUNKS: Chunk[] = [
  {
    id: "overview",
    title: `About ${profile.name}`,
    text: `${profile.name} (${profile.handle}). Roles: ${profile.roles.join(", ")}. Core tools: ${profile.coreStack.join(", ")}. ${profile.availability}. ${profile.bio}`,
    keywords: "who summary introduction background overview strengths hire",
  },
  {
    id: "contact",
    title: "Contact and availability",
    text: `${profile.availability}. Ways to get in touch:\n${list(
      socials.map(({ label, href }) => `${label}: ${href.replace("mailto:", "")}`)
    )}`,
    keywords: "hire hiring available freelance contract reach message interview recruit job opening links",
  },
  ...focuses.map(({ id, title, description, skills }) => ({
    id: `skills-${id}`,
    title: `Skills: ${title}`,
    text: `${description}\nTools: ${skills.join(", ")}.`,
    keywords: {
      ai: "tech stack technologies llm artificial intelligence machine learning agents chatbot",
      frontend: "tech stack technologies frontend full-stack web javascript ui",
      backend: "tech stack technologies api server backend",
      data: "tech stack technologies database sql vector storage",
      cloud: "tech stack technologies deploy deployment hosting infrastructure pipeline containers qa sqa quality assurance tests testing e2e unit automation security approach",
    }[id],
  })),
  {
    id: "experience-summary",
    title: "Work history",
    text: list(experience.map(({ role, organization, period }) => `${role}, ${organization} (${period})`)),
    keywords: "experience jobs work worked career employer company current currently employment years how long",
  },
  ...experience.map(({ role, organization, location, period, highlights }) => ({
    id: `experience-${organization}`,
    title: `${role} at ${organization}`,
    text: `${role} at ${organization}, ${location}, ${period}.\n${list(highlights)}`,
    keywords: "experience job work worked role employer company career",
  })),
  {
    id: "projects-summary",
    title: "All projects",
    text: list(projects.map(({ title, tagline, description }) => `${title}, ${tagline}: ${description}`)),
    keywords: "portfolio built build work showcase best favourite flagship",
  },
  ...projects.map((project) => ({
    id: `project-${project.id}`,
    title: `Project: ${project.title}`,
    text: [
      `${project.title}, ${project.tagline}${project.period ? ` (${project.period})` : ""}. ${project.description}`,
      `Architecture: ${project.architecture.join(" -> ")}.`,
      list(project.bullets),
      `Reliability and testing:\n${list(project.reliability)}`,
      `Built with: ${project.tags.join(", ")}.`,
      project.repoUrl && `Source code: ${project.repoUrl}`,
      project.liveUrl && `Website: ${project.liveUrl}`,
    ]
      .filter(Boolean)
      .join("\n"),
    keywords: "project built build app application code demo architecture testing qa",
  })),
  {
    id: "education",
    title: "Education",
    text: list(
      education.map(
        ({ qualification, institution, location, period }) =>
          `${qualification}, ${institution}, ${location} (${period})`
      )
    ),
    keywords: "degree university college school study studied graduate graduated qualification",
  },
  {
    id: "certifications",
    title: "Certifications",
    text: certifications.length
      ? list(certifications.map(({ title, issuer, year }) => `${title}, ${issuer}${year ? ` (${year})` : ""}`))
      : "No certifications are listed in the portfolio.",
    keywords: "certificate certified credential course aws cloud",
  },
];

/* ── Keyword search (BM25) ── */

const STOPWORDS = new Set(
  "a an and are about any as at be been by can could did do does for from had has have he her him his how i in is it its me my of on or she so tell than that the their them there they this to us was we were what when where which who why will with would you your zaid masood s".split(" ")
);

/** Lowercase words without common endings, so "testing" and "tests" both match "test". */
function tokenize(text: string) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((word) => !STOPWORDS.has(word))
    .map((word) => (word.length > 4 ? word.replace(/(ing|ed|es|s)$/, "") : word));
}

const DOCS = CHUNKS.map(({ title, text, keywords }) => {
  const counts = new Map<string, number>();
  // The title counts twice, as it says best what a chunk is about.
  const tokens = tokenize(`${title} ${title} ${text} ${keywords}`);
  tokens.forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));
  return { counts, length: tokens.length };
});
const AVERAGE_LENGTH = DOCS.reduce((sum, { length }) => sum + length, 0) / DOCS.length;

function keywordScores(query: string) {
  const terms = [...new Set(tokenize(query))];
  const rarity = terms.map((term) => {
    const matches = DOCS.filter(({ counts }) => counts.has(term)).length;
    return Math.log(1 + (DOCS.length - matches + 0.5) / (matches + 0.5));
  });
  return DOCS.map(({ counts, length }) =>
    terms.reduce((score, term, i) => {
      const count = counts.get(term) ?? 0;
      return score + (rarity[i] * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * length) / AVERAGE_LENGTH));
    }, 0)
  );
}

/* ── Meaning search (embeddings) ── */

let chunkVectors: Promise<number[][]> | null = null;

/** Embeds the portfolio once per server instance, and tries again later if that fails. */
function loadChunkVectors() {
  chunkVectors ??= embed(CHUNKS.map(({ title, text }) => `title: ${title} | text: ${text}`)).catch((error) => {
    chunkVectors = null;
    throw error;
  });
  return chunkVectors;
}

async function semanticScores(query: string) {
  const [vectors, [target]] = await Promise.all([
    loadChunkVectors(),
    embed([`task: search result | query: ${query}`]),
  ]);
  return vectors.map((vector) => vector.reduce((sum, value, i) => sum + value * target[i], 0));
}

/** Spreads scores over 0 to 1, so the two kinds can be added up. */
function normalize(scores: number[]) {
  const min = Math.min(...scores);
  const range = Math.max(...scores) - min;
  return scores.map((score) => (range > 0 ? (score - min) / range : 0));
}

/**
 * Finds the chunks that best match a question, by meaning and by keywords.
 * Without an API key, or while embeddings are unavailable, keywords alone decide.
 */
export async function retrieve(query: string, topK = 5): Promise<Chunk[]> {
  let scores = normalize(keywordScores(query));
  if (geminiKey()) {
    try {
      const semantic = normalize(await semanticScores(query));
      scores = scores.map((score, i) => score * 0.35 + semantic[i] * 0.65);
    } catch (error) {
      console.warn("[chat] Embeddings unavailable, using keyword search only.", error);
    }
  }
  return CHUNKS.map((chunk, i) => ({ chunk, score: scores[i] }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ chunk }) => chunk);
}
