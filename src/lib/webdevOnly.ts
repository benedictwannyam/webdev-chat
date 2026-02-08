const WEBDEV_KEYWORDS = [
  "html", "css", "javascript", "typescript", "react", "next", "node",
  "express", "nestjs", "tailwind", "api", "rest", "graphql", "sql",
  "postgres", "mysql", "mongodb", "prisma", "auth", "jwt", "cookie",
  "cors", "deployment", "vercel", "nginx", "docker", "git", "github",
  "frontend", "backend", "fullstack", "websocket", "http", "https",
];

export function isLikelyWebDevQuestion(text: string) {
  const t = text.toLowerCase();
  // quick reject for extremely short non-technical prompts
  if (t.trim().length < 6) return false;

  // keyword hit
  if (WEBDEV_KEYWORDS.some((k) => t.includes(k))) return true;

  // common dev patterns
  const looksLikeCode =
    t.includes("```") ||
    /(\bconst\b|\bfunction\b|\bimport\b|\bexport\b|\bclass\b|\bdiv\b|\bconsole\.log\b)/.test(t) ||
    /(\berror\b|\bexception\b|\bstack\b|\bundefined\b|\bnull\b)/.test(t);

  return looksLikeCode;
}

export const WEBDEV_REFUSAL =
  "I can only help with web development topics (HTML/CSS/JS, frameworks, backend, APIs, databases, deployment). " +
  "Rephrase your question as a web dev problem (stack + error + what you tried), and I’ll help.";
