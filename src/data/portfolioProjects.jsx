import vfxai from "../assets/shots/vfxai.webp";
import nyayasetu from "../assets/shots/nyayasetu.webp";
import lumen from "../assets/shots/lumen.webp";
import kestrel from "../assets/shots/kestrel.webp";
import halftone from "../assets/shots/halftone.webp";
import upframe from "../assets/shots/upframe.webp";
import granitestack from "../assets/shots/granitestack.webp";
import gethired from "../assets/shots/gethired.webp";

// Order here is the order of the film. `highlights` are its short notes; `features`
// and `note` appear in the project list below it. `ai` marks "Only the AI work".
export const portfolioProjects = [
  {
    id: "vfxai",
    title: "VFX AI",
    category: "AI video platform",
    summary: "Chat-driven video editing for creators and media teams.",
    description:
      "An AI video editing platform for media creators and enterprises. Users edit by chatting, reframe footage automatically and generate B-roll.",
    role: "Senior Software Engineer",
    dates: "Jan 2025 to present",
    site_URL: "https://www.vfxai.com/",
    ai: true,
    shot: { src: vfxai, width: 960, height: 509 },
    highlights: [
      "Led 6 engineers on the frontend architecture",
      "Rich-text editor core on ProseMirror and Tiptap",
      "Chat editing, where prompts become timeline operations",
    ],
    features: [
      "Led a team of 6 engineers to architect the frontend platform and rich-text editing engine",
      "Built core rich-text editor components from the ground up on ProseMirror and Tiptap",
      "VideoGPT conversational editing, where prompts become timeline operations",
      "Auto-captions, AI reframing and cross-platform publishing",
    ],
    note: "Modelling the edit as a structured document instead of loose component state keeps the chat, timeline and preview in sync.",
    techUsed: ["Next.js", "React", "TypeScript", "ProseMirror", "Tiptap", "Framer Motion", "Tailwind CSS"],
  },
  {
    id: "nyayasetu",
    title: "NyayaSetu",
    category: "AI legal-rights assistant",
    summary: "Plain-language answers about Indian law, in Hindi or English, every one tied to the exact section.",
    description:
      "Ordinary people in India ask about rent, police, wages, fraud or family problems, by typing or speaking, and get a short answer with the law that applies and the steps to take. They can also scan a notice or agreement and ask about it. Answers come only from official Acts and practical guides written from government pages.",
    role: "Design & engineering",
    dates: "2026",
    site_URL: "https://biasedzeus-nyayasetu.netlify.app/",
    ai: true,
    shot: { src: nyayasetu, width: 960, height: 600 },
    highlights: [
      "Search over 35 official Acts plus practical guides",
      "Checks that drop invented section numbers",
      "Scanned papers read by a vision model",
    ],
    features: [
      "Retrieval over 35 official Acts plus practical guides, fused keyword and stemmed search in Postgres",
      "A fast model re-picks the best sections from a 30-piece shortlist before each answer",
      "Citation checks drop invented section numbers; answers show a headline, the law and tick-off steps",
      "Scanned papers read by a vision model, Google sign-in with PKCE, Razorpay plans and an eval suite",
    ],
    note: "The model may only state what the retrieved sources say, and the server checks every cited section against them, so a confident-sounding but invented section never reaches the user.",
    techUsed: ["Next.js", "TypeScript", "Groq", "Vercel AI SDK", "Prisma", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "lumen",
    title: "Lumen",
    category: "AI docs assistant",
    summary: "Chat with your documents, with every claim linked to its source.",
    description:
      "Upload PDFs, notes and Markdown, then ask questions in plain language. Answers stream from the Claude API and cite the exact passages they came from.",
    role: "Design & engineering",
    dates: "2026",
    site_URL: "https://biasedzeus-ai-docs-assistant.netlify.app/",
    ai: true,
    shot: { src: lumen, width: 960, height: 600 },
    highlights: [
      "Upload PDFs, notes and Markdown, then ask in plain language",
      "Streamed answers that cite the exact passage",
      "Retrieval in Postgres, with no separate vector store",
    ],
    features: [
      "Document ingestion that chunks pages into passages for retrieval",
      "Postgres full-text search ranks passages by coverage before each answer",
      "Streaming answers from the Claude API with inline citations",
      "Sources panel that shows the passage behind every claim",
    ],
    note: "Retrieval runs in Postgres with tsvector and ts_rank_cd, so there is no separate vector store to run or keep in sync.",
    techUsed: ["Next.js", "TypeScript", "Claude API", "Prisma", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "kestrel",
    title: "Kestrel",
    category: "SaaS admin dashboard",
    summary: "An operations dashboard for an online store.",
    description:
      "Revenue analytics, customers, orders, inventory and team management for an online store, with role-based access and CSV export.",
    role: "Design & engineering",
    dates: "2026",
    site_URL: "https://biasedzeus-saas-admin-dashboard.netlify.app/",
    shot: { src: kestrel, width: 960, height: 371 },
    highlights: [
      "Revenue and orders compared period over period",
      "Searchable tables for orders, customers and products",
      "Admin and member roles, with CSV export",
    ],
    features: [
      "Revenue and order analytics with period-over-period comparisons",
      "Searchable, sortable data tables for orders, customers and products",
      "Admin and member roles, with protected demo accounts",
      "CSV export for orders and customers",
    ],
    note: "Every env var is validated with Zod at startup, so a misconfigured deploy fails loudly instead of half-working.",
    techUsed: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "TanStack Table", "Zod"],
  },
  {
    id: "halftone",
    title: "Halftone",
    category: "E-commerce store",
    summary: "A print shop for generative art, with Stripe checkout.",
    description:
      "A full stack store for generative art prints, with guest carts, an admin area and Stripe Checkout. The storefront and its REST API run in one Next.js app.",
    role: "Design & engineering",
    dates: "2026",
    site_URL: "https://biasedzeus-ecommerce-store.netlify.app/",
    shot: { src: halftone, width: 960, height: 600 },
    highlights: [
      "Every product image is art rendered from a seed",
      "Guest carts, an admin area and order management",
      "Stripe webhooks that never fulfil an order twice",
    ],
    features: [
      "REST API inside Next.js, with sessions kept in an HTTP-only cookie",
      "Guest carts, an admin area and order management",
      "Stripe Checkout with signed, idempotent webhooks",
      "Every product image is generative SVG art rendered from a seed",
    ],
    note: "Each Stripe event ID is recorded as it is processed, so a retried webhook can never fulfil an order twice.",
    techUsed: ["Next.js", "TypeScript", "Stripe", "Prisma", "PostgreSQL"],
  },
  {
    id: "upframe",
    title: "Upframe",
    category: "In-browser video enhancer",
    summary: "Upscale and smooth video on your own GPU, with nothing uploaded.",
    description:
      "Drop a video to make it up to 4× sharper and 2× smoother. Real-ESRGAN, Anime4K and RIFE frame interpolation run on the visitor's graphics chip through WebGPU and WebCodecs, so the video never leaves the device.",
    role: "Design & engineering",
    dates: "2026",
    site_URL: "https://upscalerr.netlify.app/",
    shot: { src: upframe, width: 960, height: 600 },
    highlights: [
      "Up to 4× sharper and 2× smoother, in the browser",
      "Decode and encode in a worker, streamed to disk",
      "No server: the video never leaves the device",
    ],
    features: [
      "Real-ESRGAN upscaling and RIFE frame interpolation on WebGPU through ONNX Runtime Web",
      "WebCodecs decode and hardware encode in a Web Worker, streamed to disk as MP4",
      "Before/after player, live progress in the tab title and a notification when it's done",
      "No server: a strict CSP blocks uploads, and models download once and stay cached",
    ],
    note: "Frames never leave the GPU, and GPU work is paced in short bursts, so the rest of the computer stays smooth while a video is processing.",
    techUsed: ["Next.js", "TypeScript", "WebGPU", "WebCodecs", "ONNX Runtime Web", "Tailwind CSS"],
  },
  {
    id: "granitestack",
    title: "GraniteStack",
    category: "Enterprise platform builder",
    summary: "An award-winning platform builder that turns manual workflows into software.",
    description:
      "An award-winning no-code platform that turns manual business workflows into production software, with visual node workspaces and a schema-driven form engine.",
    role: "Software Engineer",
    dates: "Oct 2022 to Jan 2025",
    site_URL: "https://www.granitestack.com/",
    shot: { src: granitestack, width: 960, height: 412 },
    highlights: [
      "A form engine that turns SQL schemas into validated React forms",
      "Node workspaces mapping databases and business logic",
      "Work that helped win 3 new clients",
    ],
    features: [
      "Dynamic form rendering engine converting SQL schemas into fully validated React forms",
      "ReactFlow node workspaces mapping database structures and business logic",
      "Multi-tenant state management and rendering performance with Redux and RxJS",
      "Platform enhancements that directly contributed to winning 3 new clients",
    ],
    note: "One renderer replaced hand-built forms across products. Validation rules live with the data and the UI follows them.",
    techUsed: ["React", "TypeScript", "ReactFlow", "Redux", "RxJS", "Formik", "Yup", "AWS"],
  },
  {
    id: "gethired",
    title: "GetHired",
    category: "AI career workspace, in progress",
    summary: "An AI workspace that turns one resume into targeted applications.",
    description:
      "A workspace that turns one resume into targeted job applications, with real-time PDF parsing and inline edit suggestions.",
    role: "Design & engineering",
    dates: "In development",
    site_URL: "https://get-hired-next.vercel.app/",
    ai: true,
    shot: { src: gethired, width: 960, height: 600 },
    highlights: [
      "PDF parsing with structure-aware editing",
      "Job matching with the gaps highlighted",
      "Suggestions anchored to the line they change",
    ],
    features: [
      "Real-time PDF parsing with structure-aware editing",
      "Job-description matching with highlighted gaps",
      "Conversational editing workspace with document analyser feedback",
      "Built for high-velocity applicants and career coaches",
    ],
    note: "Suggestions are anchored to positions in the parsed document, so each edit lands where it was proposed.",
    techUsed: ["React", "TypeScript", "OpenAI API", "PDF.js", "Tailwind CSS", "Express"],
  },
];
