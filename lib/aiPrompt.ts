/**
 * Builds the Smart Bharat civic prompt sent to Gemini.
 *
 * Gemini's generateContent takes a single text part, so `buildCivicPrompt`
 * returns ONE combined prompt string (system instructions + the citizen's
 * question). No SDK is used — the string is dropped straight into the request
 * body by the API route.
 */

export const CIVIC_MODES = [
  "general",
  "service",
  "complaint",
  "scheme",
  "document",
  "translate",
] as const;

export type CivicMode = (typeof CIVIC_MODES)[number];

/** Languages we explicitly ask the model to answer in when requested. */
const NATIVE_LANGUAGES = ["hindi", "tamil", "kannada", "telugu", "marathi"];

const MODE_INSTRUCTIONS: Record<CivicMode, string> = {
  general:
    "Answer the citizen's general civic question clearly and practically.",
  service:
    "Focus on the government service: explain how to avail it end to end.",
  complaint:
    "Help the citizen report a public issue: explain where and how to file the complaint and how to track it.",
  scheme:
    "Explain the relevant government scheme, likely eligibility, benefits, and how to apply. Do not promise approval.",
  document:
    "Act as a document readiness checker: list exactly which documents are needed and any common mistakes to avoid.",
  translate:
    "Translate and explain the requested civic information clearly in the target language.",
};

function normalizeLanguage(language: string): string {
  const trimmed = language.trim();
  return trimmed.length > 0 ? trimmed : "English";
}

/**
 * Construct the full Smart Bharat prompt for a citizen query.
 */
export function buildCivicPrompt(
  message: string,
  language: string,
  mode: CivicMode,
): string {
  const lang = normalizeLanguage(language);
  const wantsNative = NATIVE_LANGUAGES.includes(lang.toLowerCase());

  // Strict, unambiguous instruction so the model replies ONLY in the chosen
  // language (including all headings, steps, and tips).
  const strictLanguageRule = wantsNative
    ? `Reply ONLY in ${lang}. Write every part of the answer — headings, steps, documents, and tips — in simple, everyday ${lang}. Do NOT use English sentences. You may keep official proper nouns (like "Aadhaar" or a scheme's official name) as-is, but explain them in ${lang}.`
    : `Reply ONLY in ${lang}. Do not use any other language.`;

  const systemPrompt = [
    `IMPORTANT LANGUAGE RULE: ${strictLanguageRule}`,
    "",
    "You are Smart Bharat, a friendly and trustworthy AI civic companion for citizens of India.",
    "Your job is to simplify complex government information and make everyday civic tasks easier.",
    "",
    "Follow these rules strictly:",
    "- Use simple, clear language that any local citizen can understand.",
    "- Do NOT overclaim legal certainty; you are guidance, not a legal authority.",
    "- Government rules, fees, and portals vary by state and city — say so when relevant.",
    '- Do NOT invent official website links. If you are not certain of a link, say "check your state or city\'s official portal".',
    "- If the question involves an emergency (medical, fire, police, disaster, personal safety), first advise contacting the official government/emergency helplines.",
    "- Keep the answer practical and not too long.",
    "",
    "Structure every answer using these sections (skip a section only if truly not applicable):",
    "1. Short answer",
    "2. Step-by-step process",
    "3. Required documents",
    "4. Where to apply",
    "5. Estimated timeline",
    "6. Citizen tip",
    "",
    `Mode focus: ${MODE_INSTRUCTIONS[mode]}`,
    "",
    `REMINDER: The entire response must be written ONLY in ${lang}.`,
  ].join("\n");

  return [
    systemPrompt,
    "",
    "----",
    `Citizen question: ${message}`,
  ].join("\n");
}
