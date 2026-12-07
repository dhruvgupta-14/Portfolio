import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Brain, Network, TrendingUp } from "lucide-react";
import { profile } from "../data/profile";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";

const ICONS = { brain: Brain, bot: Bot, network: Network, trend: TrendingUp };

/* ---------- causal self-attention heatmap over a sentence ---------- */
const TOKENS = ["<s>", "I", "build", "LLM", "systems", "with", "data"];
const HEADS = [
  { name: "head 0 · previous-token", bias: (i, j) => (j === i - 1 ? 3.2 : 0) },
  { name: "head 1 · attention-sink", bias: (i, j) => (j === 0 ? 2.6 : 0) },
  { name: "head 2 · self", bias: (i, j) => (j === i ? 2.8 : 0) },
  { name: "head 3 · semantic", bias: (i, j) => ((TOKENS[i] === "systems" && TOKENS[j] === "LLM") || (TOKENS[i] === "data" && TOKENS[j] === "build") ? 3.4 : 0) },
];

function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function attention(h) {
  return TOKENS.map((_, i) => {
    const logits = TOKENS.map((__, j) => (j > i ? -Infinity : rand(h * 97 + i * 13 + j) * 1.6 + HEADS[h].bias(i, j)));
    const max = Math.max(...logits);
    const exps = logits.map((l) => (l === -Infinity ? 0 : Math.exp(l - max)));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / sum);
  });
}

function AttentionMap() {
  const [head, setHead] = useState(0);
  const [hover, setHover] = useState(null);
  const [paused, setPaused] = useState(false);
  const maps = useMemo(() => HEADS.map((_, h) => attention(h)), []);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setHead((h) => (h + 1) % HEADS.length), 2800);
    return () => clearInterval(id);
  }, [paused]);

  const A = maps[head];

  return (
    <div
      className="panel glow-card p-5 font-mono text-xs"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHover(null);
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-dim">attention.visualize(layer=11)</span>
        <span className="text-violet">{HEADS[head].name}</span>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <div className="flex flex-col gap-1 pt-[52px]">
          {TOKENS.map((t, i) => (
            <div
              key={t}
              className={`flex h-7 items-center justify-end pr-2 transition-colors sm:h-8 ${
                hover?.[0] === i ? "text-cyan" : "text-muted"
              }`}
            >
              {t}
            </div>
          ))}
        </div>

        <div>
          <div className="flex h-[48px] gap-1">
            {TOKENS.map((t, j) => (
              <div key={t} className="relative w-7 sm:w-8">
                <span
                  className={`absolute bottom-1 left-1/2 origin-bottom-left -rotate-45 whitespace-nowrap transition-colors ${
                    hover?.[1] === j ? "text-cyan" : "text-muted"
                  }`}
                >
                  {t}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex flex-col gap-1">
            {A.map((row, i) => (
              <div key={i} className="flex gap-1">
                {row.map((w, j) => {
                  const masked = j > i;
                  return (
                    <motion.div
                      key={j}
                      onMouseEnter={() => !masked && setHover([i, j])}
                      animate={{ opacity: masked ? 1 : 0.12 + w * 0.88 }}
                      transition={{ duration: 0.6 }}
                      className={`h-7 w-7 rounded-[5px] sm:h-8 sm:w-8 ${
                        masked
                          ? "border border-dashed border-line/70 bg-transparent"
                          : "cursor-crosshair bg-linear-to-br from-violet to-pink"
                      } ${hover?.[0] === i && hover?.[1] === j ? "ring-1 ring-cyan" : ""}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex min-h-5 items-center justify-between text-[11px]">
        {hover ? (
          <span>
            <span className="text-muted">attn(</span>
            <span className="text-cyan">{TOKENS[hover[0]]}</span>
            <span className="text-muted"> → </span>
            <span className="text-pink">{TOKENS[hover[1]]}</span>
            <span className="text-muted">) = </span>
            <span className="text-ink">{A[hover[0]][hover[1]].toFixed(3)}</span>
          </span>
        ) : (
          <span className="text-dim">hover a cell · dashed = causal mask</span>
        )}
        <div className="flex gap-1">
          {HEADS.map((_, h) => (
            <button
              key={h}
              onClick={() => setHead(h)}
              className={`h-1.5 w-5 rounded-full transition ${h === head ? "bg-violet" : "bg-line hover:bg-dim"}`}
              aria-label={`attention head ${h}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="01" title="About" kicker="model card · README.md" />

      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0">
          {profile.about.map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className="mb-5 text-base leading-relaxed text-muted sm:text-lg">{p}</p>
            </Reveal>
          ))}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {profile.focus.map((f, i) => {
              const Icon = ICONS[f.icon];
              return (
                <Reveal key={f.title} delay={0.1 + i * 0.08}>
                  <div className="panel glow-card h-full p-4">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-violet/30 bg-violet/10 text-violet">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="font-medium text-ink">{f.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal delay={0.15} className="min-w-0 lg:sticky lg:top-24">
          <AttentionMap />
        </Reveal>
      </div>
    </section>
  );
}
