// `features` doubles as the "What I built" list in the case-study panel.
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
    id: "granitestack",
    title: "GraniteStack",
    category: "Enterprise platform builder",
    summary: "An award-winning platform builder that turns manual workflows into software.",
    description:
      "An award-winning no-code platform that turns manual business workflows into production software, with visual node workspaces and a schema-driven form engine.",
    role: "Software Engineer",
    dates: "Oct 2022 to Jan 2025",
    site_URL: "https://www.granitestack.com/",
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
