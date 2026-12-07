import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { skillClusters } from "../data/profile";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";

// Skills rendered as a fake 2-D embedding projection: each cluster is a
// "semantic neighbourhood", points are laid out on a jittered sunflower spiral.
const W = 640;
const H = 420;
const CENTERS = [
  [175, 125], // ai
  [345, 205], // ml
  [520, 110], // languages
  [520, 315], // econ
  [140, 315], // web
  [335, 348], // infra
];

function jitter(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

export default function Skills() {
  const [active, setActive] = useState(null);
  const [hovered, setHovered] = useState(null);

  const points = useMemo(
    () =>
      skillClusters.flatMap((c, ci) => {
        const [cx, cy] = CENTERS[ci];
        return c.items.map((name, i) => {
          const a = i * 2.39996 + ci;
          const r = 15 * Math.sqrt(i + 0.6);
          return {
            name,
            cluster: c.id,
            color: c.color,
            x: cx + Math.cos(a) * r * 1.25 + jitter(ci * 31 + i) * 10,
            y: cy + Math.sin(a) * r + jitter(ci * 17 + i * 3) * 10,
            cx,
            cy,
          };
        });
      }),
    []
  );

  const shown = active ? skillClusters.filter((c) => c.id === active) : skillClusters;

  return (
    <section id="skills" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="04" title="Skills" kicker="skills.embeddings → 2D projection" />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Reveal className="min-w-0">
          <div className="panel glow-card relative overflow-hidden p-4 sm:p-5">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-dim">
              <span>umap(n_neighbors=15, metric="cosine")</span>
              <span>{points.length} vectors · d=768</span>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" onMouseLeave={() => setHovered(null)}>
              <defs>
                {skillClusters.map((c) => (
                  <radialGradient key={c.id} id={`halo-${c.id}`}>
                    <stop offset="0" stopColor={c.color} stopOpacity="0.16" />
                    <stop offset="1" stopColor={c.color} stopOpacity="0" />
                  </radialGradient>
                ))}
              </defs>

              {/* axes */}
              <line x1="24" y1={H - 20} x2={W - 10} y2={H - 20} stroke="#1d2233" />
              <line x1="24" y1="10" x2="24" y2={H - 20} stroke="#1d2233" />
              <text x={W - 10} y={H - 6} textAnchor="end" className="fill-dim font-mono text-[10px]">
                umap_1 →
              </text>
              <text x="8" y="14" className="fill-dim font-mono text-[10px]">
                ↑ umap_2
              </text>

              {skillClusters.map((c, ci) => {
                const [cx, cy] = CENTERS[ci];
                const dim = active && active !== c.id;
                return (
                  <g
                    key={c.id}
                    style={{ opacity: dim ? 0.15 : 1, transition: "opacity .35s" }}
                    className="cursor-pointer"
                    onClick={() => setActive((a) => (a === c.id ? null : c.id))}
                  >
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={78}
                      fill={`url(#halo-${c.id})`}
                      animate={{ r: [72, 82, 72] }}
                      transition={{ duration: 5 + ci, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <text x={cx} y={cy - 62} textAnchor="middle" fill={c.color} className="font-mono text-[11px] font-bold tracking-wider uppercase">
                      {c.label}
                    </text>
                  </g>
                );
              })}

              {points.map((p, i) => {
                const dim = active && active !== p.cluster;
                const isHover = hovered?.name === p.name;
                return (
                  <g key={p.name} style={{ opacity: dim ? 0.12 : 1, transition: "opacity .35s" }}>
                    <line x1={p.cx} y1={p.cy} x2={p.x} y2={p.y} stroke={p.color} strokeOpacity={isHover ? 0.6 : 0.12} />
                    <motion.circle
                      cx={p.x}
                      cy={p.y}
                      fill={p.color}
                      initial={{ r: 0 }}
                      whileInView={{ r: isHover ? 6.5 : 4 }}
                      viewport={{ once: false }}
                      transition={{ delay: isHover ? 0 : i * 0.012, type: "spring", stiffness: 260, damping: 18 }}
                      onMouseEnter={() => setHovered(p)}
                      className="cursor-pointer"
                      style={{ filter: `drop-shadow(0 0 ${isHover ? 8 : 4}px ${p.color})` }}
                    />
                  </g>
                );
              })}

              {hovered &&
                (() => {
                  const tw = hovered.name.length * 7.2 + 18;
                  const tx = Math.max(4, Math.min(W - tw - 4, hovered.x + 10));
                  const ty = Math.max(4, hovered.y - 30);
                  return (
                    <g pointerEvents="none">
                      <rect x={tx} y={ty} width={tw} height="22" rx="5" fill="#0b0d14" stroke={hovered.color} strokeOpacity="0.7" />
                      <text x={tx + 9} y={ty + 15} className="fill-ink font-mono text-[11px]">
                        {hovered.name}
                      </text>
                    </g>
                  );
                })()}
            </svg>
            <p className="mt-1 font-mono text-[11px] text-dim">hover a point · click a cluster to filter</p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="min-w-0">
          <div className="flex h-full flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setActive(null)}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                  !active ? "border-ink/40 text-ink" : "border-line text-dim hover:text-ink"
                }`}
              >
                all
              </button>
              {skillClusters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActive((a) => (a === c.id ? null : c.id))}
                  className="flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition"
                  style={{
                    borderColor: active === c.id ? c.color : "#1d2233",
                    color: active === c.id ? c.color : "#8f95ab",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                  {c.label}
                </button>
              ))}
            </div>

            <div className="panel flex-1 space-y-4 overflow-hidden p-4">
              <AnimatePresence mode="popLayout">
                {shown.map((c) => (
                  <motion.div
                    key={c.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="mb-2 font-mono text-[11px] tracking-wider uppercase" style={{ color: c.color }}>
                      {c.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.items.map((s) => (
                        <span
                          key={s}
                          onMouseEnter={() => setHovered(points.find((p) => p.name === s))}
                          onMouseLeave={() => setHovered(null)}
                          className="cursor-default rounded-md border border-line bg-bg/60 px-2 py-0.5 text-xs text-ink/85 transition hover:border-current"
                          style={{ color: hovered?.name === s ? c.color : undefined }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
