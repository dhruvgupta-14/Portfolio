import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Download, Mail, MapPin, Terminal } from "lucide-react";
import { profile } from "../data/profile";
import { GithubIcon, LinkedinIcon } from "./Icons";

/* ---------- typewriter that "streams tokens" ---------- */
function useTypewriter(words, { type = 60, erase = 28, hold = 1500 } = {}) {
  const [text, setText] = useState("");
  const [i, setI] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[i % words.length];
    let t;
    if (!deleting && text === word) t = setTimeout(() => setDeleting(true), hold);
    else if (deleting && text === "") {
      setDeleting(false);
      setI((n) => n + 1);
    } else {
      // add 1–3 chars at a time, like tokens arriving from a stream
      const step = deleting ? 1 : Math.min(word.length - text.length, 1 + Math.floor(Math.random() * 3));
      t = setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + step)),
        deleting ? erase : type + Math.random() * 70
      );
    }
    return () => clearTimeout(t);
  }, [text, deleting, i, words, type, erase, hold]);

  return text;
}

/* ---------- count-up number ---------- */
function Counter({ value, decimals = 0, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const dur = 1600;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* ---------- live "training run" card ---------- */
const EPOCHS = 60;
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function TrainingCard() {
  const [epoch, setEpoch] = useState(1);

  const { train, val } = useMemo(() => {
    const r = mulberry32(2027);
    const train = [];
    const val = [];
    for (let e = 0; e < EPOCHS; e++) {
      const base = 2.3 * Math.exp(-e / 12) + 0.16;
      train.push(base + (r() - 0.5) * 0.12 * Math.exp(-e / 30));
      val.push(base + 0.09 + (r() - 0.5) * 0.16 * Math.exp(-e / 40));
    }
    return { train, val };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setEpoch((e) => (e >= EPOCHS + 25 ? 1 : e + 1)), 110);
    return () => clearInterval(id);
  }, []);

  const shown = Math.min(epoch, EPOCHS);
  const W = 320;
  const H = 120;
  const x = (i) => (i / (EPOCHS - 1)) * W;
  const y = (v) => H - (v / 2.6) * H;
  const path = (arr) =>
    arr
      .slice(0, shown)
      .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");
  const trainPath = path(train);
  const lastX = x(shown - 1);
  const lastY = y(train[shown - 1]);
  const loss = train[shown - 1];
  const acc = Math.min(0.97, 0.41 + 0.56 * (1 - Math.exp(-shown / 13)));

  return (
    <div className="panel glow-card overflow-hidden font-mono text-xs shadow-2xl shadow-violet/10">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-pink/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint/80" />
        <span className="ml-2 text-dim">train.py — dhruv-gupta</span>
        <span className="ml-auto flex items-center gap-1.5 text-mint">
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-mint" />
          {shown < EPOCHS ? "training" : "converged"}
        </span>
      </div>

      <div className="p-4">
        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            ["epoch", `${String(shown).padStart(2, "0")}/${EPOCHS}`, "text-ink"],
            ["loss", loss.toFixed(4), "text-pink"],
            ["val_acc", acc.toFixed(3), "text-cyan"],
          ].map(([k, v, c]) => (
            <div key={k} className="rounded-lg border border-line bg-bg/60 px-2.5 py-2">
              <p className="text-[10px] text-dim">{k}</p>
              <p className={`mt-0.5 text-sm ${c}`}>{v}</p>
            </div>
          ))}
        </div>

        <svg viewBox={`0 0 ${W} ${H + 8}`} className="h-32 w-full overflow-visible">
          <defs>
            <linearGradient id="lossFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#a78bfa" stopOpacity="0.35" />
              <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lossStroke" x1="0" x2="1">
              <stop offset="0" stopColor="#f472b6" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#1d2233" strokeDasharray="3 4" />
          ))}
          <path d={path(val)} fill="none" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="4 3" />
          {shown > 1 && <path d={`${trainPath} L${lastX},${H} L0,${H} Z`} fill="url(#lossFill)" />}
          <path d={trainPath} fill="none" stroke="url(#lossStroke)" strokeWidth="2" strokeLinecap="round" />
          <circle cx={lastX} cy={lastY} r="3.5" fill="#f472b6" />
          <circle cx={lastX} cy={lastY} r="8" fill="#f472b6" fillOpacity="0.2" />
        </svg>
        <div className="mt-1 flex gap-4 text-[10px] text-dim">
          <span>
            <span className="text-pink">━</span> train_loss
          </span>
          <span>
            <span className="text-cyan">┅</span> val_loss
          </span>
          <span className="ml-auto">lr=3e-4 · bs=32</span>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-lg border border-line bg-bg/70 p-3 leading-relaxed">
          <span className="text-dim">{"{"}</span>
          {"\n  "}
          <span className="text-violet">"model"</span>: <span className="text-mint">"dhruv-gupta"</span>,
          {"\n  "}
          <span className="text-violet">"base"</span>: <span className="text-mint">"IIT KGP · B.S. Econ"</span>,
          {"\n  "}
          <span className="text-violet">"finetune"</span>: <span className="text-mint">"AI & Applications"</span>,
          {"\n  "}
          <span className="text-violet">"next"</span>: <span className="text-mint">"Accenture · AI & Data"</span>,
          {"\n  "}
          <span className="text-violet">"skills"</span>: [<span className="text-amber">"LLMs"</span>,{" "}
          <span className="text-amber">"RAG"</span>, <span className="text-amber">"Agents"</span>,{" "}
          <span className="text-amber">"Econometrics"</span>]{"\n"}
          <span className="text-dim">{"}"}</span>
        </pre>
      </div>
    </div>
  );
}

/* ---------- hero ---------- */
const fade = (d) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: d, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero({ onOpenTerminal }) {
  const role = useTypewriter(profile.roles);

  return (
    <section id="top" className="relative flex min-h-screen flex-col justify-center pt-28 pb-10">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0">
          <motion.div
            {...fade(0.1)}
            className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/5 px-3 py-1 font-mono text-xs text-mint"
          >
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-mint" />
            {profile.status}
          </motion.div>

          <motion.p {...fade(0.2)} className="mt-6 font-mono text-sm text-cyan">
            <span className="text-violet">&gt;&gt;&gt;</span> import dhruv; dhruv.whoami()
          </motion.p>

          <motion.h1 {...fade(0.3)} className="mt-3 text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="glitch text-gradient" data-text={profile.name}>
              {profile.name}
            </span>
          </motion.h1>

          <motion.div {...fade(0.4)} className="mt-4 h-9 font-mono text-xl text-ink/90 sm:text-2xl">
            <span className="text-dim">→ </span>
            {role}
            <span className="caret" />
          </motion.div>

          <motion.p {...fade(0.5)} className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {profile.intro} B.S. Economics @ <span className="text-ink">IIT Kharagpur</span> with a micro-specialization
            in <span className="text-ink">AI & Applications</span>.
          </motion.p>

          <motion.div {...fade(0.6)} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group flex items-center gap-2 rounded-xl bg-linear-to-r from-violet to-cyan px-5 py-3 font-medium text-bg shadow-lg shadow-violet/25 transition hover:shadow-cyan/30"
            >
              View projects
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-line bg-panel/60 px-5 py-3 font-medium text-ink transition hover:border-violet/60"
            >
              <Download className="h-4 w-4" /> Resume
            </a>
            <button
              onClick={onOpenTerminal}
              className="flex items-center gap-2 rounded-xl px-4 py-3 font-mono text-sm text-muted transition hover:text-cyan"
            >
              <Terminal className="h-4 w-4" /> open terminal
              <kbd className="rounded border border-line px-1.5 text-[10px]">`</kbd>
            </button>
          </motion.div>

          <motion.div {...fade(0.7)} className="mt-8 flex items-center gap-5 text-muted">
            <a href={profile.github} target="_blank" rel="noreferrer" className="transition hover:text-ink" aria-label="GitHub">
              <GithubIcon />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="transition hover:text-ink" aria-label="LinkedIn">
              <LinkedinIcon />
            </a>
            <a href={`mailto:${profile.email}`} className="transition hover:text-ink" aria-label="Email">
              <Mail className="h-5 w-5" />
            </a>
            <span className="h-4 w-px bg-line" />
            <span className="flex items-center gap-1.5 font-mono text-xs">
              <MapPin className="h-3.5 w-3.5" /> {profile.location}
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 30, rotate: 1 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="animate-float min-w-0"
        >
          <TrainingCard />
        </motion.div>
      </div>

      <div className="mt-16 w-full">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 md:grid-cols-4">
          {profile.stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
              className="panel glow-card px-4 py-4"
            >
              <p className="font-mono text-2xl font-bold text-ink sm:text-3xl">
                <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-xs text-muted">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
