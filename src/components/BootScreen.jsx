import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const LINES = [
  { t: "[init ] dhruv-os 27.0 - booting inference runtime", s: "" },
  { t: "[tok  ] loading tokenizer (vocab=50,257)", s: "ok" },
  { t: "[load ] loading weights: dhruv-gupta.iitkgp.safetensors", s: "ok" },
  { t: "[gpu  ] allocating KV cache on cuda:0", s: "ok" },
  { t: "[rag  ] building pgvector HNSW index over projects", s: "5 docs" },
  { t: "[agent] spawning agents → research · data · econ · web", s: "ok" },
  { t: "[eval ] sanity checks: AUPRC · chrF++ · Sharpe", s: "pass" },
  { t: "[ready] serving portfolio on :2027", s: "" },
];

const SHARDS = 4;
const BAR = 28;

export default function BootScreen({ onDone }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => Math.min(100, p + Math.random() * 3.2 + 0.8));
    }, 45);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const t = setTimeout(onDone, 550);
    return () => clearTimeout(t);
  }, [progress, onDone]);

  useEffect(() => {
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [onDone]);

  const pct = Math.floor(progress);
  const visible = Math.min(LINES.length, Math.floor(progress / (100 / LINES.length)) + 1);
  const shard = Math.min(SHARDS, Math.floor((progress / 100) * SHARDS) + 1);
  const filled = Math.round((progress / 100) * BAR);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg px-4"
      exit={{ opacity: 0, scale: 1.03, filter: "blur(10px)" }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      onClick={onDone}
    >
      <div className="scanlines pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/10 blur-3xl" />

      <div className="relative w-full max-w-2xl font-mono text-[12px] sm:text-sm">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs text-dim">dhruv-os · v27.0 · build 2026.12</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="text-gradient">DHRUV</span>
              <span className="text-ink">.ai</span>
            </h1>
          </div>
          <span className="text-xs text-dim">cuda:0 · fp16</span>
        </div>

        <div className="panel overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-pink/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint/80" />
            <span className="ml-3 text-xs text-dim">~/boot.log</span>
          </div>

          <div className="min-h-[230px] space-y-1.5 p-4 sm:p-5">
            {LINES.slice(0, visible).map((l, i) => (
              <motion.div
                key={l.t}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
                className="flex justify-between gap-4"
              >
                <span className={i === LINES.length - 1 ? "text-cyan" : "text-ink/85"}>{l.t}</span>
                {l.s && <span className="shrink-0 text-mint">{l.s}</span>}
              </motion.div>
            ))}
            <span className="caret" />
          </div>

          <div className="border-t border-line px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted">
                Loading checkpoint shards: {shard}/{SHARDS}
              </span>
              <span className="whitespace-pre text-violet">
                |{"█".repeat(filled)}
                <span className="text-line">{"░".repeat(BAR - filled)}</span>| {String(pct).padStart(3, " ")}%
              </span>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-dim">press any key or click to skip</p>
      </div>
    </motion.div>
  );
}
