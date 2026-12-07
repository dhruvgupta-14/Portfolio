# dhruv.ai — portfolio

AI/data-themed personal portfolio built with **React + Vite**, **Tailwind CSS v4** and **Framer Motion**.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the build locally
```

## Edit content

All text lives in [`src/data/profile.js`](src/data/profile.js): bio, experience, projects, skills, education, links.
To add GitHub / demo links to a project, fill its `links: { github: "...", demo: "..." }`.

Resume: replace `public/Dhruv_Gupta_Resume.pdf` (keep the name or update `profile.resume`).

## What's inside

| Piece | File |
| --- | --- |
| Boot sequence ("loading checkpoint shards") | `components/BootScreen.jsx` |
| Animated neural-network background | `components/NeuralBackground.jsx` |
| Hero with token-streaming typewriter + live training-loss card | `components/Hero.jsx` |
| Causal self-attention heatmap | `components/About.jsx` |
| Experience as training checkpoints | `components/Experience.jsx` |
| Filterable project cards with metrics | `components/Projects.jsx` |
| Skills as a 2-D embedding projection | `components/Skills.jsx` |
| Chat-style contact (opens mail client) | `components/Contact.jsx` |
| Terminal (press <kbd>`</kbd>) with `ask` mini-RAG | `components/Terminal.jsx`, `lib/rag.js` |

Terminal commands: `help`, `whoami`, `ask <question>`, `projects`, `project <n>`, `skills`, `experience`,
`education`, `contact`, `neofetch`, `ls`, `cat <file>`, `goto <section>`, `open <github|linkedin|resume|email>`,
`sudo hire-me`, `history`, `clear`, `exit`. Tab completes, ↑/↓ walk history.

## Deploy

`npm run build` and upload `dist/` — or import the repo on Vercel / Netlify (framework: Vite, output: `dist`).
