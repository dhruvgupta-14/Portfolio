import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2, Minimize2, Terminal as TerminalIcon, X } from "lucide-react";
import { education, experience, profile, projects, skillClusters } from "../data/profile";
import { SECTIONS } from "./Navbar";
import { buildIndex, retrieve } from "../lib/rag";

const PROMPT_USER = "dhruv@kgp";

/* ─────────────── helpers ─────────────── */
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const open = (url) => window.open(url, "_blank", "noopener");

const HELP = [
  ["help", "list commands"],
  ["whoami", "short bio"],
  ["ask <question>", "query my profile with a tiny RAG index"],
  ["experience", "work & research"],
  ["projects", "list projects · project <n> for details"],
  ["skills", "tech stack by cluster"],
  ["education", "degree, cgpa, coursework"],
  ["contact", "ways to reach me"],
  ["neofetch", "system info"],
  ["ls / cat <file>", "browse the portfolio as files"],
  ["goto <section>", "scroll to a section"],
  ["open <github|linkedin|resume|email>", "open a link"],
  ["sudo hire-me", "¯\\_(ツ)_/¯"],
  ["clear · history · exit", "terminal utilities"],
];

const FILES = {
  "about.md": "whoami",
  "experience.log": "experience",
  "projects/": "projects",
  "skills.json": "skills",
  "education.md": "education",
  "contact.txt": "contact",
  "resume.pdf": "open resume",
};

const NEOFETCH_ART = [
  "   o---o---o    ",
  "  / \\ / \\ / \\   ",
  " o---o---o---o  ",
  "  \\ / \\ / \\ /   ",
  "   o---o---o    ",
  "                ",
  "   d h r u v    ",
];

/* ─────────────── component ─────────────── */
export default function Terminal({ open: isOpen, setOpen }) {
  const index = useMemo(buildIndex, []);
  const [lines, setLines] = useState(() => [
    { k: "accent", t: `dhruv-os 27.0 (tty1) - ${new Date().toDateString()}` },
    { k: "muted", t: "type `help` for commands, or `ask <anything>` - e.g. ask what RAG systems has he built?" },
  ]);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const [max, setMax] = useState(false);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    // Esc closes the terminal even when focus is elsewhere on the page
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const out = (...ls) => ls.map((l) => (typeof l === "string" ? { k: "out", t: l } : l));

  function run(raw) {
    const cmdline = raw.trim();
    const [cmd, ...rest] = cmdline.split(/\s+/);
    const arg = rest.join(" ");
    const c = (cmd || "").toLowerCase();

    switch (c) {
      case "":
        return [];
      case "help":
        return out(
          { k: "accent", t: "available commands:" },
          ...HELP.map(([n, d]) => ({ k: "out", t: `  ${n.padEnd(38)}${d}` }))
        );
      case "whoami":
      case "about":
        go("about");
        return out(
          { k: "accent", t: `${profile.name} - ${profile.roles[0]}` },
          ...profile.about,
          { k: "muted", t: `status: ${profile.status}` }
        );
      case "experience":
        go("experience");
        return out(
          ...experience.flatMap((e) => [
            { k: "accent", t: `▸ ${e.role} @ ${e.org}` },
            { k: "muted", t: `  ${e.period} · ${e.place}` },
            ...e.bullets.map((b) => `  • ${b}`),
          ])
        );
      case "projects":
        go("projects");
        return out(
          ...projects.map((p, i) => ({ k: "out", t: `  [${i + 1}] ${p.title.padEnd(48)} ${p.metrics[0].v} ${p.metrics[0].l}` })),
          { k: "muted", t: "  → project <n> for details" }
        );
      case "project": {
        const p = projects[parseInt(arg, 10) - 1];
        if (!p) return out({ k: "err", t: `usage: project <1-${projects.length}>` });
        return out(
          { k: "accent", t: `${p.title} - ${p.context} (${p.period})` },
          { k: "muted", t: p.aim },
          ...p.bullets.map((b) => `  • ${b}`),
          { k: "muted", t: `  stack: ${p.stack.join(" · ")}` }
        );
      }
      case "skills":
        go("skills");
        return out(...skillClusters.map((c) => ({ k: "out", t: `  ${c.label.padEnd(14)} ${c.items.join(", ")}` })));
      case "education":
        go("education");
        return out(
          { k: "accent", t: education.college.name },
          `  ${education.college.degree} · ${education.college.minor}`,
          `  ${education.college.period} · CGPA ${education.college.cgpa}/10`,
          ...education.school.map((s) => `  ${s.exam} (${s.year}) - ${s.score}`)
        );
      case "contact":
        go("contact");
        return out(
          `  email     ${profile.email}`,
          `  linkedin  ${profile.linkedin}`,
          `  github    ${profile.github}`,
          { k: "muted", t: "  → open email | open linkedin | open github" }
        );
      case "ask": {
        if (!arg) return out({ k: "err", t: "usage: ask <question>   e.g. ask econometrics" });
        const hits = retrieve(index, arg, 3);
        if (!hits.length)
          return out(
            { k: "muted", t: `embedding query… retrieved 0 chunks` },
            { k: "err", t: "no relevant context found - try: ask rag · ask research · ask garch · ask accenture" }
          );
        return out(
          { k: "muted", t: `embedding query… retrieved top-${hits.length} chunks (bm25 · k1=1.2, b=0.75)` },
          ...hits.flatMap((h) => [
            { k: "accent", t: `  [${h.score.toFixed(2)}] ${h.d.id}` },
            `        ${h.d.text.length > 230 ? h.d.text.slice(0, 230) + "…" : h.d.text}`,
          ])
        );
      }
      case "neofetch":
        return out(
          ...NEOFETCH_ART.map((a, i) => {
            const info = [
              `${PROMPT_USER}`,
              "──────────────",
              `os      dhruv-os 27.0 (iitkgp)`,
              `role    AI Engineer · LLMs · RAG · Agents`,
              `next    ${profile.status.replace("Incoming @ ", "")}`,
              `cgpa    ${education.college.cgpa}/10`,
              `langs   python · c++ · typescript · sql`,
            ][i];
            return { k: i === 0 ? "accent" : "out", t: `${a}  ${info ?? ""}` };
          })
        );
      case "ls":
        return out({ k: "out", t: Object.keys(FILES).join("   ") });
      case "cat": {
        const f = FILES[arg] || FILES[arg + "/"];
        if (!f) return out({ k: "err", t: `cat: ${arg || "<file>"}: No such file - try ls` });
        return run(f);
      }
      case "cd":
      case "goto": {
        const s = arg.replace(/[/.~]/g, "").toLowerCase();
        if (!s || s === "home" || s === "top") {
          go("top");
          return out({ k: "muted", t: "→ top" });
        }
        if (!SECTIONS.includes(s)) return out({ k: "err", t: `no such section: ${arg}. sections: ${SECTIONS.join(", ")}` });
        go(s);
        return out({ k: "muted", t: `→ #${s}` });
      }
      case "open": {
        const map = {
          github: profile.github,
          linkedin: profile.linkedin,
          resume: profile.resume,
          email: `mailto:${profile.email}`,
          mail: `mailto:${profile.email}`,
        };
        const url = map[arg.toLowerCase()];
        if (!url) return out({ k: "err", t: "usage: open <github|linkedin|resume|email>" });
        if (url.startsWith("mailto:")) window.location.href = url;
        else open(url);
        return out({ k: "muted", t: `opening ${arg}…` });
      }
      case "github":
      case "linkedin":
      case "resume":
        return run(`open ${c}`);
      case "sudo":
        if (arg.toLowerCase().replace(/\s/g, "") === "hire-me" || arg.toLowerCase() === "hire me") {
          setTimeout(() => go("contact"), 900);
          return out(
            { k: "muted", t: "[sudo] password for recruiter: ••••••••" },
            { k: "ok", t: "✓ access granted. loading candidate: dhruv-gupta…" },
            { k: "ok", t: "✓ LLMs · RAG · agents · econometrics - all tests passing" },
            { k: "accent", t: "→ routing you to #contact" }
          );
        }
        return out({ k: "err", t: `${PROMPT_USER.split("@")[0]} is not in the sudoers file. This incident will be reported.` });
      case "rm":
        return out({ k: "err", t: "rm: permission denied - model weights are read-only 😉" });
      case "echo":
        return out(arg);
      case "date":
        return out(new Date().toString());
      case "history":
        return out(...hist.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`));
      case "pwd":
        return out("/home/dhruv/portfolio");
      case "exit":
        setTimeout(() => setOpen(false), 150);
        return out({ k: "muted", t: "logout" });
      default:
        return out({ k: "err", t: `command not found: ${cmd}. type \`help\`` });
    }
  }

  const submit = (e) => {
    e.preventDefault();
    const value = input;
    if (value.trim().toLowerCase() === "clear") {
      setLines([]);
    } else {
      const res = run(value);
      setLines((ls) => [...ls, { k: "in", t: value }, ...res]);
    }
    if (value.trim()) setHist((h) => [...h, value.trim()]);
    setHIdx(-1);
    setInput("");
  };

  const complete = () => {
    const parts = input.split(" ");
    const pool =
      parts.length === 1
        ? ["help", "whoami", "ask", "experience", "projects", "project", "skills", "education", "contact", "neofetch", "ls", "cat", "goto", "open", "sudo", "clear", "history", "exit"]
        : parts[0] === "cat"
          ? Object.keys(FILES)
          : parts[0] === "goto" || parts[0] === "cd"
            ? SECTIONS
            : parts[0] === "open"
              ? ["github", "linkedin", "resume", "email"]
              : parts[0] === "sudo"
                ? ["hire-me"]
                : [];
    const last = parts[parts.length - 1];
    const m = pool.filter((p) => p.startsWith(last));
    if (m.length === 1) {
      parts[parts.length - 1] = m[0];
      setInput(parts.join(" ") + (parts.length === 1 ? " " : ""));
    } else if (m.length > 1) {
      setLines((ls) => [...ls, { k: "in", t: input }, { k: "muted", t: m.join("   ") }]);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!hist.length) return;
      const i = hIdx === -1 ? hist.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(i);
      setInput(hist[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx === -1) return;
      const i = hIdx + 1;
      if (i >= hist.length) {
        setHIdx(-1);
        setInput("");
      } else {
        setHIdx(i);
        setInput(hist[i]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const color = { in: "text-ink", out: "text-ink/80", muted: "text-dim", accent: "text-violet", err: "text-pink", ok: "text-mint" };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="group fixed right-5 bottom-5 z-50 flex h-12 w-12 items-center justify-center rounded-xl border border-violet/40 bg-panel/90 text-violet shadow-lg shadow-violet/20 backdrop-blur transition hover:border-cyan/60 hover:text-cyan"
            aria-label="Open terminal"
          >
            <span className="absolute inset-0 animate-ping rounded-xl border border-violet/30 [animation-duration:2.5s]" />
            <TerminalIcon className="h-5 w-5" />
            <span className="pointer-events-none absolute right-14 rounded-md border border-line bg-panel px-2 py-1 font-mono text-[11px] whitespace-nowrap text-muted opacity-0 transition group-hover:opacity-100">
              open terminal <kbd className="text-cyan">`</kbd>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            data-testid="terminal"
            className={`fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-violet/30 bg-[#07080d]/95 shadow-2xl shadow-black/60 backdrop-blur-xl ${
              max
                ? "inset-3 sm:inset-8"
                : "inset-x-2 bottom-2 h-[62vh] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:h-[460px] sm:w-[640px]"
            }`}
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <button onClick={() => setOpen(false)} className="h-3 w-3 rounded-full bg-pink/80 hover:bg-pink" aria-label="Close" />
              <button onClick={() => setMax(false)} className="h-3 w-3 rounded-full bg-amber/80 hover:bg-amber" aria-label="Restore" />
              <button onClick={() => setMax((m) => !m)} className="h-3 w-3 rounded-full bg-mint/80 hover:bg-mint" aria-label="Maximize" />
              <span className="ml-3 font-mono text-xs text-dim">{PROMPT_USER}: ~/portfolio - zsh</span>
              <div className="ml-auto flex items-center gap-1 text-dim">
                <button onClick={() => setMax((m) => !m)} className="rounded p-1 hover:text-ink" aria-label="Toggle size">
                  {max ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => setOpen(false)} className="rounded p-1 hover:text-ink" aria-label="Close terminal">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={bodyRef}
              onClick={() => inputRef.current?.focus()}
              className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed"
            >
              {lines.map((l, i) =>
                l.k === "in" ? (
                  <div key={i} className="mt-2 break-words">
                    <span className="text-mint">{PROMPT_USER}</span>
                    <span className="text-dim">:</span>
                    <span className="text-violet">~</span>
                    <span className="text-dim">$ </span>
                    <span className="text-ink">{l.t}</span>
                  </div>
                ) : (
                  <div key={i} className={`break-words whitespace-pre-wrap ${color[l.k]}`}>
                    {l.t}
                  </div>
                )
              )}

              <form onSubmit={submit} className="mt-2 flex items-center">
                <span className="text-mint">{PROMPT_USER}</span>
                <span className="text-dim">:</span>
                <span className="text-violet">~</span>
                <span className="mr-2 text-dim">$</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  data-terminal-input
                  className="flex-1 bg-transparent text-ink caret-cyan outline-none"
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  aria-label="Terminal input"
                />
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
