// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit this file to update
//  the site — no component changes needed.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Dhruv Gupta",
  handle: "dhruv",
  roles: [
    "AI Engineer",
    "LLM Researcher",
    "RAG & Agents Builder",
    "Data Scientist",
    "Econometrics × ML",
    "Full-Stack Developer",
  ],
  status: "Incoming @ Accenture · AI & Data",
  location: "Kharagpur, India",
  email: "dhruvpahariya692@gmail.com",
  github: "https://github.com/dhruvgupta-14",
  githubUser: "dhruvgupta-14",
  linkedin: "https://www.linkedin.com/in/dhruvgupta1404/",
  resume: "/Dhruv_Gupta_Resume.pdf",
  intro:
    "I build LLM systems and work with data — from Indic LLM benchmarks and multi-agent RAG apps to econometric models of inflation.",
  about: [
    "I build LLM systems and work with data. I'm a B.S. (Hons.) Economics student at IIT Kharagpur (class of 2027) with a micro-specialization in Artificial Intelligence and Applications, and an incoming AI & Data hire at Accenture.",
    "In summer 2026 I was a research intern under Prof. Ritesh Sarkhel, building the data and labelling pipelines for an Indic LLM benchmark. Outside research I build agentic and RAG systems — like a multi-agent agricultural assistant on Google ADK, Pinecone and FastAPI — and I work across the MERN stack and TypeScript.",
    "My economics training adds time series, ARCH/GARCH and causal inference, which shapes how I evaluate models: ablations, leakage-safe splits and honest baselines.",
  ],
  focus: [
    {
      icon: "brain",
      title: "LLM research & evaluation",
      text: "Benchmark curation, model-ensemble labelling, chrF++ and LLM-as-judge pipelines.",
    },
    {
      icon: "bot",
      title: "RAG & multi-agent systems",
      text: "Google ADK, A2A, LangGraph, Pinecone and pgvector — with verified citations.",
    },
    {
      icon: "network",
      title: "ML on real-world data",
      text: "Graph features, leakage-safe evaluation and ablations that isolate real lift.",
    },
    {
      icon: "trend",
      title: "Econometrics & quant",
      text: "Time series, ARCH/GARCH, HMM regimes and portfolio optimisation.",
    },
  ],
  stats: [
    { value: 78882, decimals: 0, suffix: "", label: "benchmark rows standardized" },
    { value: 5.08, decimals: 2, suffix: "M", label: "transactions in AML graph" },
    { value: 500, decimals: 0, suffix: "+", label: "DSA problems solved" },
    { value: 8.31, decimals: 2, suffix: "", label: "CGPA · IIT Kharagpur" },
  ],
};

export const experience = [
  {
    role: "Research Intern",
    org: "Dept. of Computer Science & Engineering, IIT Kharagpur",
    mentor: "Under Prof. Ritesh Sarkhel",
    period: "Jun 2026 — Jul 2026",
    place: "Kharagpur · On-site",
    summary:
      "Standardized and difficulty-stratified an Indic LLM benchmark corpus with reproducible labelling pipelines and per-category quality documentation.",
    bullets: [
      "Standardized 78,882 rows from 51 source datasets into a unified 14-field JSONL schema spanning 6 categories and 43 language pairs.",
      "Built a majority-vote ensemble (Mistral-7B, Llama-3.1-8B, Gemma-2-9B) that labelled 13,505 rows: 5,460 accuracy, 4,946 chrF++, 3,099 LLM-judge.",
      "Automated labelling across 14 reproducible notebooks with seeded sampling, checkpoint-resume for GPU runs, and per-row audit logs.",
    ],
    metrics: [
      { v: "78,882", l: "rows" },
      { v: "51", l: "datasets" },
      { v: "43", l: "language pairs" },
    ],
    tags: ["LLMs", "Mistral-7B", "Llama-3.1-8B", "Gemma-2-9B", "chrF++", "LLM-as-judge", "JSONL", "Python"],
  },
  {
    role: "Secretary Web",
    org: "Technology Students' Gymkhana, IIT Kharagpur",
    period: "Oct 2024 — Apr 2025",
    place: "Kharagpur",
    summary:
      "Owned the frontend and UX of the Technology Students' Gymkhana website, which serves 8,000+ students at IIT Kharagpur.",
    bullets: [
      "Redesigned navigation and fixed usability issues across the TSG website.",
      "Built the frontend of the Society Selection Portal, replacing Google Forms, and the Alumni Connect portal for sharing opportunities.",
    ],
    metrics: [{ v: "8,000+", l: "students served" }],
    tags: ["React", "Frontend", "UX", "Tailwind CSS"],
  },
  {
    role: "Senior Executive Member",
    org: "Gopali Youth Welfare Society",
    period: "May 2024 — May 2025",
    place: "IIT Kharagpur",
    summary:
      "Worked on education and welfare initiatives while building the technology behind the society's member management.",
    bullets: [
      "Developed the website frontend and 14+ RESTful API endpoints, using MVC architecture, for the Admin Panel's member management module.",
      "Led the Freshers' Introductory Seminar and supported events including Aashayein.",
    ],
    metrics: [{ v: "14+", l: "REST endpoints" }],
    tags: ["Node.js", "Express.js", "REST", "MVC", "Frontend"],
  },
];

// category: "llm" | "ml" | "quant"
// links: add { github: "...", demo: "..." } per project when repos are public.
export const projects = [
  {
    slug: "research-paper-assistant",
    title: "Research Paper Assistant",
    context: "All Things Agentic Hackathon · Google",
    period: "Aug — Sep 2026",
    category: "llm",
    aim: "A RAG assistant that answers questions from uploaded papers and verifies every citation against the retrieved evidence.",
    metrics: [
      { v: "183→1ms", l: "retrieval latency" },
      { v: "5,000", l: "chunks indexed" },
      { v: "5", l: "agent tools" },
    ],
    bullets: [
      "Section-aware RAG pipeline with Gemini embeddings and pgvector HNSW, cutting latency from 183ms to 1ms across 5,000 chunks.",
      "Google ADK agent with 5 tools powered by Gemini 3.5 Flash, enforcing paper-level retrieval scope through before_tool_callback.",
      "Citation verification that validates markers against retrieval records and strips unsupported citations before streaming.",
    ],
    stack: ["RAG", "Google ADK", "Gemini 3.5 Flash", "Gemini Embeddings", "pgvector", "HNSW", "Python"],
    links: {},
  },
  {
    slug: "graph-aml-detection",
    title: "Graph-Based Anti-Money Laundering Detection",
    context: "Reverie Hacks 2026",
    period: "Jul — Aug 2026",
    category: "ml",
    aim: "Quantify whether graph-derived features improve AML detection over a tabular baseline, using controlled ablation and leakage-safe evaluation.",
    metrics: [
      { v: "0.5054", l: "AUPRC" },
      { v: "+20%", l: "graph lift" },
      { v: "−24%", l: "analyst alerts" },
    ],
    bullets: [
      "Graph-based detection pipeline over 5.08M transactions and 515K accounts, achieving 0.5054 AUPRC with LightGBM.",
      "87 features across transaction, account-history and lagged graph-structural signals, using D-1 snapshots to prevent leakage.",
      "3-arm ablation isolating a +0.0833 AUPRC (+20%) graph lift — cutting alerts by 24% (50,256 → 38,312/day) at 90% recall.",
    ],
    stack: ["LightGBM", "Graph Features", "Pandas", "NumPy", "Python"],
    links: {},
  },
  {
    slug: "agri-multi-agent",
    title: "Multi-Agent Agricultural Assistant",
    context: "Self Project",
    period: "Dec 2025 — Jan 2026",
    category: "llm",
    aim: "A multi-agent assistant answering Indian farmers' market, weather and government-scheme queries from text, voice, image and PDF input.",
    metrics: [
      { v: "4", l: "agents" },
      { v: "24", l: "tools" },
      { v: "453+", l: "commodities" },
    ],
    bullets: [
      "4-agent system on Google ADK and A2A, routing market, weather and policy queries via agent-card matching with MongoDB persistence.",
      "RAG on Pinecone with all-MiniLM-L6-v2 embeddings and 24 tools spanning CEDA Agmarknet's 453+ commodities and Open-Meteo forecasts.",
      "FastAPI gateway translating REST to A2A JSON-RPC/SSE, moving Gemini captioning, PDF extraction and API keys server-side.",
    ],
    stack: ["RAG", "Multi-agent", "Google ADK", "A2A", "Pinecone", "FastAPI", "MongoDB", "Gemini"],
    links: {},
  },
  {
    slug: "regime-portfolio",
    title: "Dynamic Regime-Switching Portfolio Optimizer",
    context: "Self Project",
    period: "Mar — Apr 2026",
    category: "quant",
    aim: "Does conditioning Markowitz optimization on the market regime give a better-calibrated allocation than full-history estimates?",
    metrics: [
      { v: "0.54", l: "max Sharpe" },
      { v: "16.86%", l: "return" },
      { v: "2,472", l: "trading days" },
    ],
    bullets: [
      "Two-state HMM (hmmlearn) labels Calm/Crash regimes, feeding an SLSQP Markowitz optimizer (SciPy) exposed through Streamlit.",
      "Feature pipeline over 10 years of daily prices — 2,472 trading days across 6 NSE large-caps — deriving log returns and rolling volatility.",
      "Max-Sharpe allocation of 0.54 with 16.86% return and 18.21% volatility across 2,252 regime-matching days at a 7% risk-free rate.",
    ],
    stack: ["hmmlearn", "SciPy", "Streamlit", "Pandas", "NumPy"],
    links: {},
  },
  {
    slug: "inflation-garch",
    title: "Inflation Targeting & CPI Volatility",
    context: "Econometrics Coursework · Prof. Krittika Banerjee",
    period: "Sep — Nov 2025",
    category: "quant",
    aim: "Did India's 2016 inflation-targeting regime cause a structural break in CPI volatility — separate from crisis-driven variance shifts?",
    metrics: [
      { v: "351", l: "monthly CPI obs." },
      { v: "+144%", l: "GFC variance" },
      { v: "−48%", l: "COVID-19 variance" },
    ],
    bullets: [
      "Hand-built AR(1)-ARCH/GARCH maximum-likelihood estimator in NumPy/SciPy, supporting variance-equation regressors unsupported by statsmodels and arch.",
      "Modelled 351 monthly CPI observations (1996–2025) across 4 specifications, isolating policy effects from GFC and COVID-19 shocks.",
      "Quantified structural breaks in baseline inflation variance: +144% for the 2008 crisis (p < 0.001) and −48% for COVID-19 (p = 0.007).",
    ],
    stack: ["NumPy", "SciPy", "MLE", "ARCH/GARCH", "Time Series"],
    links: {},
  },
];

export const projectFilters = [
  { id: "all", label: "All" },
  { id: "llm", label: "LLMs & Agents" },
  { id: "ml", label: "ML & Data" },
  { id: "quant", label: "Quant & Econometrics" },
];

export const skillClusters = [
  {
    id: "ai",
    label: "AI / LLMs",
    color: "#f472b6",
    items: ["LLMs", "RAG", "Multi-agent", "NLP", "LangChain", "LangGraph", "Hugging Face", "Gemini API", "Google ADK", "A2A"],
  },
  {
    id: "ml",
    label: "ML & Data",
    color: "#22d3ee",
    items: ["Scikit-learn", "LightGBM", "NumPy", "Pandas", "Matplotlib", "hmmlearn", "Statistics", "Linear Algebra"],
  },
  {
    id: "lang",
    label: "Languages",
    color: "#a78bfa",
    items: ["Python", "C++", "C", "JavaScript", "TypeScript", "SQL"],
  },
  {
    id: "econ",
    label: "Econometrics",
    color: "#fbbf24",
    items: ["Time Series", "ARCH/GARCH", "Causal Inference", "MLE", "Stata", "MS Excel"],
  },
  {
    id: "web",
    label: "Full-Stack",
    color: "#34d399",
    items: ["React", "Node.js", "Express.js", "FastAPI", "Tailwind CSS", "Prisma", "JWT", "bcrypt.js", "HTML", "CSS"],
  },
  {
    id: "infra",
    label: "Data & Infra",
    color: "#60a5fa",
    items: ["PostgreSQL", "MongoDB", "Pinecone", "pgvector", "Docker", "AWS", "Git", "GitHub", "Colab", "Claude Code", "LaTeX"],
  },
];

export const education = {
  college: {
    name: "Indian Institute of Technology Kharagpur",
    degree: "B.S. (Hons.) in Economics",
    minor: "Micro Specialization in Artificial Intelligence and Applications",
    period: "Aug 2023 — Apr 2027",
    cgpa: 8.31,
    activities: ["Secretary Web, TSG", "Senior Executive Member, Gopali Youth Welfare Society"],
  },
  school: [
    { exam: "Class XII · CBSE", year: "2022", school: "Little Angle Public School, Pichhore", score: "94.6%" },
    { exam: "Class X · CBSE", year: "2020", school: "Little Angle Public School, Pichhore", score: "83%" },
  ],
  coursework: [
    {
      area: "CS / AI",
      items: ["AI: Foundations & Applications", "Statistical Foundations for AI/ML", "Programming & Data Structures", "Database Systems"],
    },
    {
      area: "Maths",
      items: ["Probability & Statistics", "Linear Algebra", "Operations Research", "Advanced Calculus", "Theory of PDEs"],
    },
    {
      area: "Finance / Econ",
      items: ["Econometric Analysis", "Financial Institutions & Markets", "Mathematical Economics", "Econometric Data Analysis Lab"],
    },
    {
      area: "MOOCs",
      items: ["Machine Learning", "Operating Systems", "Computer Networks", "OOPs", "DSA (AlgoZenith)", "Full-Stack (100xDevs)"],
    },
  ],
};

export const achievements = [
  {
    title: "Incoming at Accenture — AI & Data",
    text: "Joining Accenture's AI & Data practice after graduating from IIT Kharagpur.",
  },
  {
    title: "Competitive department change",
    text: "Ranked among the top first-year students in the entire batch, earning a competitive department change.",
  },
  {
    title: "500+ DSA problems in C++",
    text: "Solved across LeetCode, AlgoZenith and GeeksforGeeks.",
  },
];
