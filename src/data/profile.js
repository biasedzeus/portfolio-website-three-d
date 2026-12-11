// Single source of truth for site copy that isn't project-specific.

export const EMAIL = "bhanusinghwebdev@gmail.com";

export const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/bhanu-singh107/" },
  { name: "GitHub", href: "https://github.com/biasedzeus" },
  { name: "AngelList", href: "https://angel.co/u/bhanu-pratap-singh-chauhan-2" },
];

export const NAV_LINKS = [
  { name: "Work", hash: "#work" },
  { name: "Engineering", hash: "#engineering" },
  { name: "About", hash: "#about" },
  { name: "Contact", hash: "#contact" },
];

export const HERO_FACTS = [
  { label: "Experience", value: "5+ years" },
  { label: "Platforms shipped", value: "20+" },
  { label: "Based in", value: "India, remote" },
  { label: "Status", value: "Open to roles", available: true },
];

export const ENGINEERING = [
  {
    title: "Rich-text editor core",
    body: "Built editor components from scratch on ProseMirror and Tiptap: inline formatting, nested node schemas and the groundwork for collaborative editing. Shipped as part of an internal UI library.",
  },
  {
    title: "Dynamic form renderer",
    body: "A form engine that generates validated React forms directly from SQL schemas. It replaced hand-built forms across GraniteStack's enterprise products.",
  },
  {
    title: "Shared component platform",
    body: "Owned a shared package used by several teams. Led the performance work, standardised patterns between teams and improved the developer experience.",
    stat: { value: "2,000+", label: "live clients" },
  },
  {
    title: "AI workflow architecture",
    body: "Led a team of 6 engineers on the frontend architecture for VFX AI, covering technical direction, state management with Redux and RxJS, and delivery.",
    stat: { value: "6", label: "engineers led" },
  },
];

export const EXPERTISE = [
  "Full stack product builds",
  "Frontend architecture",
  "APIs, databases & auth",
  "AI & retrieval (RAG)",
  "Editors & document models",
  "Component libraries",
  "Technical leadership",
];

export const TOOLKIT = [
  { name: "React, Next.js", group: "Core" },
  { name: "TypeScript", group: "Core" },
  { name: "ProseMirror, Tiptap", group: "Editors" },
  { name: "Redux, RxJS", group: "State" },
  { name: "Node, NestJS, GraphQL, REST", group: "API" },
  { name: "PostgreSQL, Prisma", group: "Data" },
  { name: "LLM APIs, RAG", group: "AI" },
  { name: "AWS, CI/CD, Webpack", group: "Infra" },
];

export const STATS = [
  { value: "5+", label: "Years in production" },
  { value: "20+", label: "Platforms shipped" },
  { value: "2k+", label: "Live clients on shared code" },
  { value: "6", label: "Engineers led" },
];
