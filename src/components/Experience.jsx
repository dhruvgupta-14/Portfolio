import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";
import { experience } from "../data/profile";
import SectionHeading from "./SectionHeading";

export default function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="02" title="Experience" kicker="training_log · checkpoints" />

      <div className="relative">
        {/* timeline rail */}
        <div className="absolute top-2 bottom-2 left-[11px] w-px bg-linear-to-b from-violet via-cyan/50 to-transparent md:left-[calc(220px+11px)]" />

        <div className="space-y-10">
          {experience.map((job, i) => (
            <motion.div
              key={job.role + job.org}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="relative grid gap-4 pl-10 md:grid-cols-[220px_1fr] md:gap-10 md:pl-0"
            >
              {/* node */}
              <span className="absolute top-1.5 left-0 flex h-6 w-6 items-center justify-center md:left-[220px]">
                <span className="absolute h-6 w-6 rounded-full bg-violet/20 blur-[2px]" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-violet shadow-[0_0_12px] shadow-violet" />
              </span>

              <div className="font-mono text-xs md:pt-1.5 md:pr-10 md:text-right">
                <p className="text-cyan">ckpt_{String(experience.length - i).padStart(2, "0")}</p>
                <p className="mt-1 flex items-center gap-1.5 text-muted md:justify-end">
                  <Calendar className="h-3 w-3" /> {job.period}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-dim md:justify-end">
                  <MapPin className="h-3 w-3" /> {job.place}
                </p>
              </div>

              <div className="panel glow-card p-5 sm:p-6 md:ml-10">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-ink">{job.role}</h3>
                    <p className="mt-0.5 text-sm text-violet">{job.org}</p>
                    {job.mentor && <p className="mt-0.5 font-mono text-xs text-dim">{job.mentor}</p>}
                  </div>
                  <div className="flex gap-2">
                    {job.metrics.map((m) => (
                      <div key={m.l} className="rounded-lg border border-line bg-bg/60 px-2.5 py-1.5 text-right">
                        <p className="font-mono text-sm font-semibold text-cyan">{m.v}</p>
                        <p className="text-[10px] text-dim">{m.l}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted italic">{job.summary}</p>

                <ul className="mt-4 space-y-2.5">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-sm leading-relaxed text-ink/85">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-cyan" />
                      {b}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {job.tags.map((t) => (
                    <span key={t} className="rounded-md border border-line bg-panel-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
