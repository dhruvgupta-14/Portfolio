import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Download, Mail, Send, Sparkles } from "lucide-react";
import { profile } from "../data/profile";
import { buildDraft, gmailUrl, mailtoUrl, MAX_MESSAGE, MAX_NAME, outlookUrl, plainText } from "../lib/contact";
import { copyText } from "../lib/clipboard";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { GithubIcon, LinkedinIcon } from "./Icons";

function useStream(text, speed = 18) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (!text) {
      setOut("");
      return;
    }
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
  "Hi! I'm Dhruv's inbox agent. Write your message and I'll draft the email for you, ready to send from Gmail, Outlook or your mail app.";

function Bubble({ children, ai = true, live = false }) {
  return ai ? (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-cyan font-mono text-xs font-bold text-bg">
        AI
      </div>
      <div
        aria-live={live ? "polite" : undefined}
        className="min-h-12 min-w-0 rounded-xl rounded-tl-sm border border-line bg-bg/60 px-4 py-3 text-sm leading-relaxed text-ink/90"
      >
        {children}
      </div>
    </div>
  ) : (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-xl rounded-tr-sm bg-violet/15 px-4 py-3 text-sm break-words whitespace-pre-wrap text-ink">
        {children}
      </p>
    </div>
  );
}

const btnPrimary = "rounded-md bg-linear-to-r from-violet to-cyan px-3 py-1.5 font-medium text-bg";
const btnGhost = "rounded-md border border-line px-3 py-1.5 text-muted transition hover:border-violet/50 hover:text-ink";

export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState(null); // { subject, body } once the visitor hits send
  const [sentText, setSentText] = useState("");
  const [draftCopied, setDraftCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const started = useRef(false);
  const [greet, setGreet] = useState("");
  const greeting = useStream(greet);

  // phones have a real mail app, desktops usually don't, so lead with what works
  const touch = useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);

  const who = name.trim().split(/\s+/)[0];
  const replyText = draft
    ? `Draft ready${who ? `, ${who}` : ""}! Send it from your own inbox, everything is already filled in:`
    : "";
  const reply = useStream(replyText);
  const replyDone = draft && reply.length >= replyText.length;

  const canSend = message.trim().length > 0;

  const onSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    setDraft(buildDraft({ name, message }));
    setSentText(message.trim());
    setDraftCopied(false);
  };

  const copyDraft = async () => {
    if (await copyText(plainText(profile.email, draft))) setDraftCopied(true);
  };

  const copyEmail = async () => {
    if (await copyText(profile.email)) {
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1600);
    }
  };

  let sendOptions = [];
  if (draft) {
    const gmail = { key: "gmail", label: "Gmail", href: gmailUrl(profile.email, draft), external: true };
    const outlook = { key: "outlook", label: "Outlook", href: outlookUrl(profile.email, draft), external: true };
    const app = { key: "mailto", label: "Mail app", href: mailtoUrl(profile.email, draft), external: false };
    sendOptions = touch ? [app, gmail, outlook] : [gmail, outlook, app];
  }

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
              <span className="hidden text-dim sm:inline">· temperature=0.7</span>
              <span className="ml-auto flex items-center gap-1.5 text-mint">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-mint" /> online
              </span>
            </div>

            <div className="space-y-4 p-5">
              <Bubble>
                {greeting}
                {greeting.length < GREETING.length && <span className="caret" />}
              </Bubble>

              {draft && (
                <>
                  <Bubble ai={false}>{sentText}</Bubble>
                  <Bubble live>
                    {reply}
                    {!replyDone && <span className="caret" />}
                    {replyDone && (
                      <span className="mt-3 flex flex-wrap gap-2 font-mono text-xs" data-testid="send-options">
                        {sendOptions.map((o, i) => (
                          <a
                            key={o.key}
                            href={o.href}
                            target={o.external ? "_blank" : undefined}
                            rel={o.external ? "noreferrer" : undefined}
                            className={i === 0 ? btnPrimary : btnGhost}
                          >
                            {o.label}
                            {i === 0 && " →"}
                          </a>
                        ))}
                        <button type="button" onClick={copyDraft} className={btnGhost}>
                          {draftCopied ? "Copied ✓" : "Copy"}
                        </button>
                      </span>
                    )}
                    {replyDone && draftCopied && (
                      <span className="mt-2 block font-mono text-[11px] text-dim">
                        paste it into any email to <span className="text-cyan">{profile.email}</span>
                      </span>
                    )}
                  </Bubble>
                </>
              )}

              <form onSubmit={onSubmit} className="space-y-3 pt-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={MAX_NAME}
                  placeholder="your name (optional)"
                  autoComplete="name"
                  aria-label="Your name"
                  className="w-full rounded-lg border border-line bg-bg/70 px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-dim focus:border-violet/60 focus:outline-none"
                />
                <div className="relative">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit(e);
                    }}
                    maxLength={MAX_MESSAGE}
                    rows={4}
                    required
                    aria-label="Your message"
                    placeholder="> Hey Dhruv, we're hiring for an AI engineer role…"
                    className="w-full resize-none rounded-lg border border-line bg-bg/70 px-3.5 py-3 pr-14 font-mono text-sm text-ink placeholder:text-dim focus:border-violet/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!canSend}
                    className="absolute right-3 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-r from-violet to-cyan text-bg transition disabled:opacity-30"
                    aria-label="Draft email"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex justify-between gap-3 font-mono text-[11px] text-dim">
                  <span>ctrl/⌘ + enter · sends from your own inbox</span>
                  <span className={message.length > MAX_MESSAGE * 0.9 ? "text-amber" : ""}>
                    {message.length}/{MAX_MESSAGE}
                  </span>
                </div>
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
                  onClick={copyEmail}
                  className="flex shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 font-mono text-[11px] text-muted transition hover:text-ink"
                >
                  {emailCopied ? <Check className="h-3.5 w-3.5 text-mint" /> : <Copy className="h-3.5 w-3.5" />}
                  {emailCopied ? "copied" : "copy"}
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
