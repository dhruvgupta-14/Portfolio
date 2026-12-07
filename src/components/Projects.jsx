import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bot, Network, TrendingUp } from "lucide-react";
import { profile, projectFilters, projects } from "../data/profile";
import SectionHeading from "./SectionHeading";
import { GithubIcon } from "./Icons";

const CAT = {
  llm: { label: "LLMs & Agents", Icon: Bot, cls: "text-pink border-pink/30 bg-pink/10" },
  ml: { label: "ML & Data", Icon: Network, cls: "text-cyan border-cyan/30 bg-cyan/10" },
  quant: { label: "Quant & Econ", Icon: TrendingUp, cls: "text-amber border-amber/30 bg-amber/10" },
};

function ProjectCard({ p, index }) {
  const cat = CAT[p.category];
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="panel glow-card group flex flex-col p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${cat.cls}`}>
          <cat.Icon className="h-3 w-3" /> {cat.label}
        </span>
        <span className="font-mono text-[11px] text-dim">{p.period}</span>
      </div>

      <h3 className="mt-4 text-xl leading-snug font-semibold text-ink transition-colors group-hover:text-violet">{p.title}</h3>
      <p className="mt-1 font-mono text-xs text-cyan/80">{p.context}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted italic">{p.aim}</p>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {p.metrics.map((m) => (
          <div key={m.l} className="rounded-lg border border-line bg-bg/60 px-2 py-2.5 text-center">
            <p className="font-mono text-base font-bold text-gradient sm:text-lg">{m.v}</p>
            <p className="mt-0.5 text-[10px] leading-tight text-dim">{m.l}</p>
          </div>
        ))}
      </div>

      <ul className="mt-5 space-y-2">
        {p.bullets.map((b) => (
          <li key={b} className="flex gap-2.5 text-[13px] leading-relaxed text-ink/80">
            <span className="mt-0.5 font-mono text-violet">›</span>
            {b}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-5">
        <div className="flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span key={s} className="rounded-md border border-line bg-panel-2 px-2 py-0.5 font-mono text-[11px] text-muted">
              {s}
            </span>
          ))}
        </div>
        {(p.links.github || p.links.demo) && (
          <div className="mt-4 flex gap-4 border-t border-line pt-4 font-mono text-xs">
            {p.links.github && (
              <a href={p.links.github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-muted hover:text-ink">
                <GithubIcon className="h-4 w-4" /> source
              </a>
            )}
            {p.links.demo && (
              <a href={p.links.demo} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-muted hover:text-cyan">
                live demo <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("all");
  const list = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="03" title="Projects" kicker="retrieval results · top_k=5" />

      <div className="mb-8 flex flex-wrap items-center gap-2">
        {projectFilters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`relative rounded-lg px-3.5 py-1.5 font-mono text-xs transition-colors ${
              filter === f.id ? "text-bg" : "text-muted hover:text-ink"
            }`}
          >
            {filter === f.id && (
              <motion.span layoutId="proj-filter" className="absolute inset-0 rounded-lg bg-linear-to-r from-violet to-cyan" />
            )}
            <span className="relative">{f.label}</span>
          </button>
        ))}
        <span className="ml-auto hidden font-mono text-xs text-dim sm:block">
          {list.length} result{list.length !== 1 && "s"} · sorted by relevance
        </span>
      </div>

      <motion.div layout className="grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <ProjectCard key={p.slug} p={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="mt-10 text-center">
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel/60 px-5 py-2.5 font-mono text-sm text-muted transition hover:border-violet/50 hover:text-ink"
        >
          <GithubIcon className="h-4 w-4" /> more on github.com/{profile.githubUser}
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
