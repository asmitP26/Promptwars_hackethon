/**
 * Central content + configuration for Smart Bharat.
 * Keeping copy here makes the UI easy to update and localize later.
 */

export const SITE = {
  name: "Smart Bharat",
  subtitle: "AI-Powered Civic Companion",
  tagline:
    "Smarter access to government services, public issue reporting, and personalized citizen assistance.",
  description:
    "Smart Bharat is a GenAI-powered civic platform that helps citizens access government services, ask civic questions, report public issues, track complaints, and discover schemes they are eligible for.",
} as const;

export type NavLink = {
  label: string;
  href: string;
};

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "Ask AI", href: "#ask-ai" },
  { label: "Report Issue", href: "#report-issue" },
  { label: "Track Complaints", href: "#track-complaints" },
  { label: "Find Schemes", href: "#find-schemes" },
  { label: "Documents", href: "#document-checker" },
];

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type CTA = {
  label: string;
  href: string;
  variant: ButtonVariant;
};

export const HERO_CTAS: CTA[] = [
  { label: "Ask Civic AI", href: "#ask-ai", variant: "primary" },
  { label: "Report an Issue", href: "#report-issue", variant: "secondary" },
  { label: "Find Schemes", href: "#find-schemes", variant: "ghost" },
];

export type FeatureAccent = "saffron" | "green" | "navy";

export type Feature = {
  title: string;
  description: string;
  icon: string;
  accent: FeatureAccent;
};

export const FEATURES: Feature[] = [
  {
    title: "AI Civic Assistant",
    description:
      "Ask everyday questions about government processes and get clear, step-by-step answers in plain language.",
    icon: "🤖",
    accent: "saffron",
  },
  {
    title: "Report Public Issues",
    description:
      "Flag potholes, broken streetlights, garbage, and water problems with location details in seconds.",
    icon: "📢",
    accent: "green",
  },
  {
    title: "Track Complaints",
    description:
      "Follow the status of every complaint you raise, from submission to resolution, in one place.",
    icon: "📍",
    accent: "navy",
  },
  {
    title: "Government Scheme Finder",
    description:
      "Discover central and state schemes you may be eligible for based on your profile and needs.",
    icon: "🎯",
    accent: "saffron",
  },
  {
    title: "Multilingual Support",
    description:
      "Interact in your preferred Indian language with accessible, easy-to-read civic guidance.",
    icon: "🌐",
    accent: "green",
  },
  {
    title: "Document Readiness Checker",
    description:
      "Know exactly which documents you need before visiting an office, so you never make a wasted trip.",
    icon: "📄",
    accent: "navy",
  },
];

export type QuickAction = {
  question: string;
  icon: string;
};

export const QUICK_ACTIONS: QuickAction[] = [
  { question: "How do I get a birth certificate?", icon: "📄" },
  { question: "What documents are needed for voter ID?", icon: "🗳️" },
  { question: "How can I report a broken streetlight?", icon: "💡" },
  { question: "Which schemes am I eligible for?", icon: "🎯" },
];

export type FooterColumn = {
  title: string;
  links: NavLink[];
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Platform",
    links: [
      { label: "Civic AI Assistant", href: "#ask-ai" },
      { label: "Report an Issue", href: "#report-issue" },
      { label: "Track Complaints", href: "#track-complaints" },
      { label: "Scheme Finder", href: "#find-schemes" },
    ],
  },
  {
    title: "Citizens",
    links: [
      { label: "Getting Started", href: "#home" },
      { label: "Document Checker", href: "#document-checker" },
      { label: "Supported Languages", href: "#features" },
      { label: "Accessibility", href: "#impact" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Mission", href: "#about" },
      { label: "How It Works", href: "#features" },
      { label: "Privacy", href: "#about" },
      { label: "Contact", href: "#about" },
    ],
  },
];
