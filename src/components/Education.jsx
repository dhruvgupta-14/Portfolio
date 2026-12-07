import { motion } from "framer-motion";
import { Award, BookOpen, GraduationCap, School } from "lucide-react";
import { achievements, education } from "../data/profile";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";

function CgpaRing({ value, max = 10 }) {
  const R = 42;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="cgpa" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="#1d2233" strokeWidth="7" />
        <motion.circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke="url(#cgpa)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          whileInView={{ strokeDashoffset: C * (1 - value / max) }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-bold text-ink">{value}</span>
        <span className="font-mono text-[10px] text-dim">/ {max} CGPA</span>
      </div>
    </div>
  );
}

export default function Education() {
  const { college, school, coursework } = education;

  return (
    <section id="education" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="05" title="Education" kicker="pretraining corpus · dataset card" />

      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <Reveal className="min-w-0">
          <div className="panel glow-card h-full p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <CgpaRing value={college.cgpa} />
              <div>
                <p className="flex items-center gap-2 font-mono text-xs text-cyan">
                  <GraduationCap className="h-4 w-4" /> {college.period}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-ink">{college.name}</h3>
                <p className="mt-1 text-violet">{college.degree}</p>
                <p className="text-sm text-muted">{college.minor}</p>
              </div>
            </div>

            <div className="mt-7 border-t border-line pt-6">
              <p className="mb-4 flex items-center gap-2 font-mono text-xs text-dim">
                <BookOpen className="h-3.5 w-3.5" /> relevant coursework
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {coursework.map((g) => (
                  <div key={g.area}>
                    <p className="mb-2 font-mono text-[11px] tracking-wider text-pink uppercase">{g.area}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {g.items.map((c) => (
                        <span key={c} className="rounded-md border border-line bg-bg/60 px-2 py-0.5 text-xs text-ink/80">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col gap-5">
          {school.map((s, i) => (
            <Reveal key={s.exam} delay={0.08 * (i + 1)}>
              <div className="panel glow-card flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="flex items-center gap-2 font-mono text-xs text-cyan">
                    <School className="h-3.5 w-3.5" /> {s.year}
                  </p>
                  <h4 className="mt-1.5 font-medium text-ink">{s.exam}</h4>
                  <p className="text-sm text-muted">{s.school}</p>
                </div>
                <span className="font-mono text-2xl font-bold text-gradient">{s.score}</span>
              </div>
            </Reveal>
          ))}

          <Reveal delay={0.25}>
            <div className="panel glow-card p-5">
              <p className="mb-4 flex items-center gap-2 font-mono text-xs text-amber">
                <Award className="h-4 w-4" /> achievements.log
              </p>
              <ul className="space-y-4">
                {achievements.map((a) => (
                  <li key={a.title} className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber shadow-[0_0_10px] shadow-amber" />
                    <div>
                      <p className="text-sm font-medium text-ink">{a.title}</p>
                      <p className="text-xs leading-relaxed text-muted">{a.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
