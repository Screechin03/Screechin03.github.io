// ============================================================
// All résumé content lives here — edit this file to update the site.
// Source: Indradeep_Mandal_Resume.pdf + GitHub repos.
// ============================================================

export const profile = {
  firstName: "Indradeep",
  lastName: "Mandal",
  initials: "IM",
  tagline: "Software Engineer · Voice AI & Backend Systems",
  roles: ["software engineer", "voice-AI builder", "backend architect", "systems thinker"],
  intro:
    "Final-year CSE at IIIT Kalyani (CGPA 9.36) building production voice-AI agents, multi-agent LLM workflows and microservice backends.",
  email: "indradeepmandal18@gmail.com",
  availability: "Open to full-time SDE roles — graduating May 2027.",
  cvUrl: "/Indradeep_Mandal_Resume.pdf",
};

export const marqueeSkills = ["Voice AI", "LangGraph", "Python", "TypeScript", "Microservices", "Kafka", "PostgreSQL", "AWS", "Next.js"];
export const marqueeTaglines = ["veni, vidi, shipped", "festina lente", "ars longa, vita brevis", "open to SDE roles"];

/** Manifesto: plain strings, plus highlighted phrases that carry a footnote ("scholium"). */
export const manifesto: Array<string | { mark: string; note: string }> = [
  "I'm a ",
  { mark: "software engineer who ships", note: "Production voice-AI agents at Grazitti and a 10+ microservice platform at Wisit Labs — before graduating." },
  " and a student who never stopped building. I turn messy, real-time problems into ",
  { mark: "systems that hold up", note: "Outboxes, retries and dead-letter queues; HMAC, RBAC and row-level security." },
  " — from a two-second voice loop to an LLM cost dashboard — and I care about the ",
  { mark: "details nobody notices", note: "Warm transfers that never drop a caller. Idempotency checks that never duplicate a case." },
  " until they're missing.",
];

/** Vitruvius: every building must be useful, sturdy and beautiful. */
export const triad = [
  {
    latin: "Utilitas", english: "Useful", icon: "compass", tone: "var(--laurel)",
    body: "Start from the real problem — a citizen's complaint, a caller on hold, a hotel guest's order — and work backwards.",
    tags: ["Product thinking", "API design", "Developer experience"],
  },
  {
    latin: "Firmitas", english: "Sturdy", icon: "column", tone: "var(--tyrian)",
    body: "Idempotency, retries, dead-letter queues, circuit breakers and RLS — systems that survive real traffic.",
    tags: ["Distributed systems", "Security", "Observability"],
  },
  {
    latin: "Venustas", english: "Delightful", icon: "star", tone: "var(--red)",
    body: "Then make it feel effortless: low-latency voice, clean interfaces and flows people actually enjoy.",
    tags: ["Latency", "UX", "Craft"],
  },
] as const;

export const stats = [
  { value: 10, suffix: "+", label: "Microservices", caption: "architected behind one API gateway" },
  { value: 13, suffix: "", label: "Speech providers", caption: "integrated into one voice agent" },
  { value: 424, suffix: "", label: "LLM models", caption: "priced in one cost dashboard" },
  { value: 2, suffix: "s", label: "Voice latency", caption: "end to end on WebRTC" },
];

export const education = { school: "IIIT Kalyani", degree: "B.Tech CSE", cgpa: "9.36", gradYear: 2027 };

export const fasti = {
  domus: "India · IIIT Kalyani, West Bengal",
  honores: "Finalist, UDBHAV 2025 Inter-IIIT National Hackathon — the only finalist team from IIIT Kalyani.",
};

export const toolkit = ["Python", "TypeScript", "C++", "Go", "LangGraph", "Pipecat", "AWS", "PostgreSQL", "Redis", "Kafka", "RabbitMQ", "Next.js", "Docker"];

export const learning = ["real-time voice AI agents", "multi-agent LLM workflows", "event-driven microservices", "a LeetCode problem a day"];

/** Career path, oldest → newest. `office` is the Roman "cursus honorum" rank used as flavour text. */
export type Office = {
  start: number;
  end: number | null; // null = present
  office: string;
  short: string; // label on the milestone under the column
  role: string;
  company: string;
  description: string;
  highlights: string[];
  tags: string[];
};

export const cursus: Office[] = [
  {
    start: 2023, end: 2027, office: "Discipulus", short: "B.Tech",
    role: "B.Tech, Computer Science",
    company: "IIIT Kalyani",
    description: "Indian Institute of Information Technology Kalyani — CGPA 9.36 / 10.",
    highlights: ["CGPA 9.36 / 10", "DSA, OOP, DBMS, Operating Systems, Computer Networks", "Graduating May 2027"],
    tags: ["C++", "DSA", "Systems"],
  },
  {
    start: 2025, end: 2025, office: "Tiro", short: "Hackathon",
    role: "Hackathon Finalist",
    company: "UDBHAV 2025 · Inter-IIIT National",
    description: "Built Zameen-mitra, a blockchain land registry with tamper-proof ownership records — the only finalist team from IIIT Kalyani.",
    highlights: ["Solidity smart contracts with Hardhat & Ganache", "MetaMask wallet authentication", "Next.js front-end"],
    tags: ["Solidity", "Hardhat", "Next.js"],
  },
  {
    start: 2025, end: 2026, office: "Quaestor", short: "Wisit Labs",
    role: "Software Engineer & Technical Architect",
    company: "Wisit Labs · Freelance",
    description: "Hotel guest-experience SaaS: architected 10+ microservices behind one API gateway, serving three apps.",
    highlights: ["Event-driven orders on RabbitMQ with a Postgres outbox and DLQ", "HMAC-signed requests, circuit breakers, rate limiting", "RBAC across 20+ modules behind 7 feature flags"],
    tags: ["Microservices", "RabbitMQ", "PostgreSQL"],
  },
  {
    start: 2026, end: 2026, office: "Praetor", short: "Grazitti",
    role: "Software Development Engineer Intern",
    company: "Grazitti Interactive",
    description: "Agentic AI platform: a production real-time multilingual voice AI agent on Pipecat over Twilio, SIP and WebRTC.",
    highlights: ["~2 s latency on WebRTC with 13 speech providers", "Warm transfer via Twilio, Amazon Connect & Salesforce", "LLM cost dashboard: Kafka → PostgreSQL → React, 424 models"],
    tags: ["Python", "Pipecat", "AWS"],
  },
];

export type Skill = { name: string; latin: string; level: number; years: number; note: string; tools: string[] };

export const skills: Skill[] = [
  { name: "Voice AI", latin: "Vox", level: 92, years: 1, note: "Real-time multilingual agents on Pipecat over Twilio, SIP and WebRTC with 13 speech providers.", tools: ["Pipecat", "Deepgram", "ElevenLabs"] },
  { name: "LLM Agents", latin: "Consilium", level: 88, years: 1, note: "Multi-agent workflows with LangGraph, Langfuse tracing and AWS Bedrock.", tools: ["LangGraph", "Langfuse", "Bedrock"] },
  { name: "Backend", latin: "Fabrica", level: 92, years: 2, note: "Microservices behind an API gateway; REST APIs in Node.js, Express and Python.", tools: ["Node.js", "Express", "Python"] },
  { name: "Event-driven", latin: "Nuntius", level: 85, years: 1, note: "Kafka and RabbitMQ pipelines with outboxes, retries and dead-letter queues.", tools: ["Kafka", "RabbitMQ", "Outbox"] },
  { name: "Databases", latin: "Thesaurus", level: 88, years: 2, note: "PostgreSQL migrations with row-level security, plus Redis, MongoDB and Firestore.", tools: ["PostgreSQL", "Redis", "MongoDB"] },
  { name: "Cloud & DevOps", latin: "Caelum", level: 80, years: 1, note: "AWS Lambda, Amazon Connect and Bedrock; Docker and CI/CD with GitHub Actions.", tools: ["AWS", "Docker", "Actions"] },
  { name: "Frontend", latin: "Forma", level: 82, years: 2, note: "React and Next.js apps with Redux and Tailwind; Flutter for mobile.", tools: ["React", "Next.js", "Flutter"] },
  { name: "DSA", latin: "Ratio", level: 86, years: 3, note: "C++ problem solving, sharpened on LeetCode.", tools: ["C++", "LeetCode", "Algorithms"] },
];

export type Seal = { label: string; rotate: number; tone: string };

export const softSkills: Seal[] = [
  { label: "Ownership", rotate: -8, tone: "#a8432a" },
  { label: "Team player", rotate: 6, tone: "#b8892f" },
  { label: "Clear communicator", rotate: -4, tone: "#5a2346" },
  { label: "Fast learner", rotate: 9, tone: "#5d7445" },
  { label: "Hackathon grit", rotate: -10, tone: "#a8432a" },
  { label: "Calm under pressure", rotate: 4, tone: "#3b3229" },
];

export const techOrbit = [
  "C++", "Python", "TypeScript", "Go", "Java", "Solidity", "SQL", "LangGraph", "Langfuse", "Pipecat",
  "Deepgram", "ElevenLabs", "Twilio", "WebRTC", "Kafka", "RabbitMQ", "Redis", "PostgreSQL",
  "MongoDB", "Docker", "AWS", "Next.js", "React", "Flutter",
];

export type Project = {
  title: string;
  meta: string;
  blurb: string;
  stack: string[];
  color: string;
  label: string;
  repo?: string;
  live?: string;
};

export const projects: Project[] = [
  {
    title: "EchoVote",
    meta: "Civic tech · MMXXV",
    blurb: "Every citizen complaint becomes a public, trackable ticket — GitHub issues for governance, with officers, deadlines and an audit trail.",
    stack: ["Next.js", "Express 5", "Supabase", "RLS"],
    color: "#b8892f",
    label: "Civitas",
    repo: "https://github.com/Screechin03/echovote",
  },
  {
    title: "Diet Recommender",
    meta: "Machine learning · MMXXVI",
    blurb: "Content-based diet recommendations with scikit-learn, served by FastAPI behind a Next.js front-end.",
    stack: ["scikit-learn", "FastAPI", "Next.js", "Docker"],
    color: "#5d7445",
    label: "Salus",
    repo: "https://github.com/Screechin03/Diet-Recommendation-System",
    live: "https://diet-recommendation-system-gray.vercel.app",
  },
  {
    title: "Boulevard (EcoNest)",
    meta: "MERN · MMXXV",
    blurb: "Short-stay property rentals: listings, real-time availability, bookings, reviews, host dashboard and Razorpay payments.",
    stack: ["React", "Express", "MongoDB", "Razorpay"],
    color: "#a8432a",
    label: "Domus",
    repo: "https://github.com/Screechin03/EcoNest",
    live: "https://econest-frontend.onrender.com/",
  },
  {
    title: "Zameen-mitra",
    meta: "Blockchain · MMXXV",
    blurb: "Blockchain land registry: tamper-proof ownership history, transparent property transfers and public access to verified documents — UDBHAV 2025 finalist.",
    stack: ["Solidity", "Hardhat", "MetaMask", "Next.js"],
    color: "#5a2346",
    label: "Terra",
    repo: "https://github.com/Screechin03/Evaltrons",
  },
];

export const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/indradeep-mandal-574686290/" },
  { label: "GitHub", href: "https://github.com/Screechin03" },
  { label: "LeetCode", href: "https://leetcode.com/u/indradeepmandal18/" },
  { label: "Instagram", href: "https://www.instagram.com/screechingensign_03/" },
];

/** Coins for the Trevi-fountain contact. */
export const coins = [
  { id: "aureus", name: "Aureus", metal: "gold", intent: "An opportunity", prompt: "A role, an internship, a project…", subject: "A gold coin from your portfolio — an opportunity" },
  { id: "denarius", name: "Denarius", metal: "silver", intent: "Let's build together", prompt: "An idea, a hackathon, a collab…", subject: "A silver coin from your portfolio — let's build together" },
  { id: "as", name: "As", metal: "bronze", intent: "Just saying hello", prompt: "A hello, a question, a kind word…", subject: "A bronze coin from your portfolio — just saying hello" },
] as const;

export type CoinId = (typeof coins)[number]["id"];
