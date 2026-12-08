import { useEffect, useRef } from "react";

// Custom cursor: precise dot + lagging gradient ring.
//  - grows over anything clickable
//  - morphs into a text caret over inputs
//  - ripple on click
// Only enabled for mouse/trackpad (pointer: fine); touch devices keep native behaviour.
const INTERACTIVE = "a, button, [role='button'], label, select, summary, .cursor-pointer, .cursor-crosshair";
const TEXT = "input, textarea, [contenteditable='true']";

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    root.classList.add("has-custom-cursor");

    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let state = "default";
    let visible = false;
    let raf = 0;

    const setVisible = (v) => {
      visible = v;
      dot.style.opacity = ring.style.opacity = v ? "1" : "0";
    };

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        lag.x = pos.x;
        lag.y = pos.y;
        setVisible(true);
      }
      refresh(e.target);
    };

    const refresh = (target) => {
      const t = target instanceof Element ? target : null;
      const next = t?.closest(TEXT) ? "text" : t?.closest(INTERACTIVE) ? "hover" : "default";
      if (next !== state) {
        state = next;
        dot.dataset.state = ring.dataset.state = state;
      }
    };

    // content can scroll under a still mouse: re-check what's beneath it
    const onScroll = () => {
      if (visible) refresh(document.elementFromPoint(pos.x, pos.y));
    };

    const onDown = (e) => {
      ring.dataset.down = "1";
      if (reduce) return;
      const r = document.createElement("span");
      r.className = "cursor-ripple";
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      r.addEventListener("animationend", () => r.remove(), { once: true });
    };
    const onUp = () => delete ring.dataset.down;
    const onLeave = () => setVisible(false);

    const tick = () => {
      const k = reduce ? 1 : 0.2;
      lag.x += (pos.x - lag.x) * k;
      lag.y += (pos.y - lag.y) * k;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
