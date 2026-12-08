import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, Terminal, X } from "lucide-react";
import { profile } from "../data/profile";

export const SECTIONS = ["about", "experience", "projects", "skills", "education", "contact"];

export default function Navbar({ onOpenTerminal }) {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Mobile menu: scroll only after the menu has finished closing. Starting a smooth
  // hash-scroll while the menu animates out got cancelled on slower devices.
  const pendingScroll = useRef(null);
  const scrollToPending = () => {
    const id = pendingScroll.current;
    pendingScroll.current = null;
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-line/70 bg-bg/70 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#top" className="group font-mono text-base font-bold tracking-tight">
          <span className="text-violet">&gt;_ </span>
          <span className="text-ink">{profile.handle}</span>
          <span className="text-cyan">.ai</span>
          <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-cyan/80" />
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((id, i) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`relative rounded-md px-3 py-2 font-mono text-xs transition-colors ${
                  active === id ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span className="text-violet/80">0{i + 1}.</span>
                {id}
                {active === id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-2 -bottom-0.5 h-px bg-linear-to-r from-violet via-cyan to-pink"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={onOpenTerminal}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted transition hover:border-cyan/50 hover:text-cyan"
            title="Open terminal ( ` )"
          >
            <Terminal className="h-3.5 w-3.5" />
            <kbd className="text-[10px]">`</kbd>
          </button>
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-lg border border-violet/50 bg-violet/10 px-3 py-1.5 font-mono text-xs text-violet transition hover:bg-violet/20"
          >
            <Download className="h-3.5 w-3.5" /> resume
          </a>
        </div>

        <button
          className="rounded-lg border border-line p-2 text-ink md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence onExitComplete={scrollToPending}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-line bg-bg/95 backdrop-blur-xl md:hidden"
          >
            <ul className="space-y-1 px-5 py-4 font-mono text-sm">
              {SECTIONS.map((id, i) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      pendingScroll.current = id;
                      setOpen(false);
                    }}
                    className="block rounded-md px-2 py-2 text-muted hover:bg-panel hover:text-ink"
                  >
                    <span className="text-violet">0{i + 1}.</span> {id}
                  </a>
                </li>
              ))}
              <li className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setOpen(false);
                    onOpenTerminal();
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-line py-2 text-cyan"
                >
                  <Terminal className="h-4 w-4" /> terminal
                </button>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-violet/50 bg-violet/10 py-2 text-violet"
                >
                  <Download className="h-4 w-4" /> resume
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
