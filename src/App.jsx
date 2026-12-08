import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import BootScreen from "./components/BootScreen";
import NeuralBackground from "./components/NeuralBackground";
import CursorGlow from "./components/CursorGlow";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Terminal from "./components/Terminal";
import { profile } from "./data/profile";

export default function App() {
  const [booted, setBooted] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const finishBoot = useCallback(() => setBooted(true), []);
  const openTerminal = useCallback(() => setTermOpen(true), []);

  // lock scroll while booting
  useEffect(() => {
    document.body.style.overflow = booted ? "" : "hidden";
  }, [booted]);

  // ` toggles the terminal (ignored during boot and while typing in other inputs)
  useEffect(() => {
    if (!booted) return;
    const onKey = (e) => {
      if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const typing = t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (typing && !t.hasAttribute("data-terminal-input")) return;
      e.preventDefault();
      setTermOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booted]);

  // spotlight: feed pointer position to the hovered .glow-card(s) as --mx / --my.
  // Only cards under the pointer show the spotlight, so only those are measured
  // (measuring every card on every move forced a layout per card).
  useEffect(() => {
    let raf = 0;
    const onMove = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (let el = target?.closest(".glow-card"); el; el = el.parentElement?.closest(".glow-card")) {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <AnimatePresence>{!booted && <BootScreen key="boot" onDone={finishBoot} />}</AnimatePresence>

      {/* backdrop layers */}
      <NeuralBackground />
      <div aria-hidden="true" className="grid-overlay pointer-events-none fixed inset-0 z-0" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute -right-40 -bottom-40 h-[520px] w-[520px] rounded-full bg-cyan/10 blur-[120px]" />
      </div>
      <CursorGlow />
      <Cursor />

      {booted && (
        <div className="relative z-10">
          <Navbar onOpenTerminal={openTerminal} />
          <main>
            <Hero onOpenTerminal={openTerminal} />
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Education />
            <Contact />
          </main>

          <footer className="border-t border-line/60 py-8">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 font-mono text-xs text-dim sm:flex-row">
              <p>
                © {new Date().getFullYear()} {profile.name} · built with React, Vite & Framer Motion
              </p>
              <p>
                press <kbd className="rounded border border-line px-1.5 text-cyan">`</kbd> to open the terminal ·{" "}
                <span className="text-mint">inference: ok</span>
              </p>
            </div>
          </footer>

          <Terminal open={termOpen} setOpen={setTermOpen} />
        </div>
      )}
    </>
  );
}
