import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Download, Mail, Send, Sparkles } from "lucide-react";
import { profile } from "../data/profile";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { GithubIcon, LinkedinIcon } from "./Icons";

function useStream(text, speed = 18) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (!text) return setOut("");
    let i = 0;
    setOut("");
    const id = setInterval(() => {
      i += 1 + Math.floor(Math.random() * 3);
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return out;
}

const GREETING =
  "Hi! I'm Dhruv's inbox agent. Drop a prompt — a role, a collaboration idea, or just hello — and I'll route it straight to his email.";

export default function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(null);
  const [copied, setCopied] = useState(false);
  const started = useRef(false);
  const [greet, setGreet] = useState("");
  const greeting = useStream(greet);
  const reply = useStream(sent ? `Routing your message to ${profile.email} … opening your mail client. Thanks${sent ? `, ${sent}` : ""}! ✦` : "");

  const onSubmit = (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    const who = name.trim() || "there";
    setSent(who);
    const subject = encodeURIComponent(`Portfolio — hello from ${name.trim() || "a visitor"}`);
    const body = encodeURIComponent(`${msg.trim()}\n\n— ${name.trim() || "sent from your portfolio"}`);
    setTimeout(() => {
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    }, 1300);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  const links = [
    { label: "LinkedIn", sub: "dhruvgupta1404", href: profile.linkedin, Icon: LinkedinIcon },
    { label: "GitHub", sub: profile.githubUser, href: profile.github, Icon: GithubIcon },
    { label: "Resume", sub: "PDF · 1 page", href: profile.resume, Icon: Download },
  ];

  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-5 py-28">
      <SectionHeading index="06" title="Contact" kicker="POST /v1/chat/completions" />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal className="min-w-0">
          <motion.div
            className="panel glow-card overflow-hidden"
            onViewportEnter={() => {
              if (!started.current) {
                started.current = true;
                setGreet(GREETING);
              }
            }}
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-3 font-mono text-xs">
              <Sparkles className="h-3.5 w-3.5 text-violet" />
              <span className="text-ink">dhruv-inbox-agent</span>
              <span className="text-dim">· temperature=0.7</span>
              <span className="ml-auto flex items-center gap-1.5 text-mint">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-mint" /> online
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-cyan font-mono text-xs font-bold text-bg">
                  AI
                </div>
                <p className="min-h-12 rounded-xl rounded-tl-sm border border-line bg-bg/60 px-4 py-3 text-sm leading-relaxed text-ink/90">
                  {greeting}
                  {greeting.length < GREETING.length && <span className="caret" />}
                </p>
              </div>

              {sent && (
                <>
                  <div className="flex justify-end">
                    <p className="max-w-[85%] rounded-xl rounded-tr-sm bg-violet/15 px-4 py-3 text-sm whitespace-pre-wrap text-ink">
                      {msg}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-cyan font-mono text-xs font-bold text-bg">
                      AI
                    </div>
                    <p className="rounded-xl rounded-tl-sm border border-line bg-bg/60 px-4 py-3 text-sm text-ink/90">
                      {reply}
                      <span className="caret" />
                    </p>
                  </div>
                </>
              )}

              <form onSubmit={onSubmit} className="space-y-3 pt-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="your name (optional)"
                  className="w-full rounded-lg border border-line bg-bg/70 px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-dim focus:border-violet/60 focus:outline-none"
                />
                <div className="relative">
                  <textarea
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit(e);
                    }}
                    rows={4}
                    placeholder="> Hey Dhruv, we're hiring for an AI engineer role…"
                    className="w-full resize-none rounded-lg border border-line bg-bg/70 px-3.5 py-3 pr-14 font-mono text-sm text-ink placeholder:text-dim focus:border-violet/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!msg.trim()}
                    className="absolute right-3 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-r from-violet to-cyan text-bg transition disabled:opacity-30"
                    aria-label="Send"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <p className="font-mono text-[11px] text-dim">ctrl/⌘ + enter to send · opens your email client</p>
              </form>
            </div>
          </motion.div>
        </Reveal>

        <div className="flex min-w-0 flex-col gap-4">
          <Reveal delay={0.08}>
            <div className="panel glow-card p-5">
              <p className="font-mono text-xs text-dim">email</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-2.5 text-ink hover:text-cyan">
                  <Mail className="h-5 w-5 shrink-0 text-violet" />
                  <span className="truncate text-sm sm:text-base">{profile.email}</span>
                </a>
                <button
                  onClick={copy}
                  className="flex shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 font-mono text-[11px] text-muted transition hover:text-ink"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-mint" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "copied" : "copy"}
                </button>
              </div>
            </div>
          </Reveal>

          {links.map((l, i) => (
            <Reveal key={l.label} delay={0.12 + i * 0.06}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="panel glow-card group flex items-center gap-4 p-5 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-bg/60 text-muted transition group-hover:text-cyan">
                  <l.Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-ink">{l.label}</p>
                  <p className="font-mono text-xs text-dim">{l.sub}</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-dim transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
              </a>
            </Reveal>
          ))}

          <Reveal delay={0.3}>
            <p className="px-1 font-mono text-xs leading-relaxed text-dim">
              <span className="text-mint">●</span> open to research collaborations, hackathons and interesting AI / data problems.
              <br />
              based in {profile.location}.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
