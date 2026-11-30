"use client";

import { useEffect, useId, useRef, useState } from "react";
import { home } from "@/content/home";
import { activeTurnIndex, turnCrossfade, turnFrame } from "./turn-motion";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

const ANGLES = home.turn.angles;

/** Scroll progress for the studio turn. At the top of the page the section rests on three-quarter, the concept frame. */
export function turnScrollTop(index: number, offsetTop: number, sectionHeight: number, vh: number) {
  const steps = ANGLES.length - 1;
  const target = index >= steps ? 0.999 : index / steps + 0.08;
  const start = vh * 1.85;
  const end = -sectionHeight * 0.15;
  const rectTop = start - target * (start - end);
  return offsetTop - rectTop;
}

function progressFor(section: HTMLElement) {
  const rect = section.getBoundingClientRect();
  const vh = window.innerHeight;
  const start = vh * 1.85;
  const end = -rect.height * 0.15;
  const range = start - end;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, (start - rect.top) / range));
}

export function Turn() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const reducedRef = useRef(false);
  const narrowRef = useRef(false);
  const pinnedRef = useRef<number | null>(null);
  const [opacities, setOpacities] = useState<number[]>(() => turnCrossfade(0.4, ANGLES.length));
  const [active, setActive] = useState(1);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 800px)");

    const paint = (index: number) => {
      setOpacities(ANGLES.map((_, item) => (item === index ? 1 : 0)));
      setActive(index);
    };

    const applyScroll = () => {
      if (reducedRef.current) return;
      pinnedRef.current = null;
      const progress = progressFor(section);
      const fade = turnCrossfade(progress, ANGLES.length);
      const pose = turnFrame(progress, narrowRef.current, ANGLES.length);
      const labeled = pose.shots.findIndex((shot) => shot.label > 0.45);
      setOpacities(fade);
      setActive(labeled >= 0 ? labeled : activeTurnIndex(fade));
    };

    const sync = () => {
      reducedRef.current = motion.matches;
      narrowRef.current = narrow.matches;
      if (motion.matches) paint(1);
      else applyScroll();
    };

    sync();
    motion.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    window.addEventListener("scroll", applyScroll, { passive: true });
    window.addEventListener("resize", applyScroll);
    return () => {
      motion.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
      window.removeEventListener("scroll", applyScroll);
      window.removeEventListener("resize", applyScroll);
    };
  }, []);

  function choose(index: number) {
    const section = sectionRef.current;
    const show = () => {
      setOpacities(ANGLES.map((_, item) => (item === index ? 1 : 0)));
      setActive(index);
    };
    if (!section || reducedRef.current) {
      pinnedRef.current = index;
      show();
      return;
    }
    const top = turnScrollTop(index, section.offsetTop, section.offsetHeight, window.innerHeight);
    if (top < 0) {
      pinnedRef.current = index;
      show();
      return;
    }
    pinnedRef.current = null;
    window.scrollTo({ top, behavior: "smooth" });
  }

  return (
    <section className="band turn" id="stillward" ref={sectionRef} aria-labelledby={titleId}>
      <div className="wrap center">
        <Eyebrow label={home.turn.eyebrow} center />
        <h2 id={titleId}>{home.turn.title}</h2>
        <div className="stage" aria-live="polite">
          {ANGLES.map((angle, index) => (
            <ResponsiveImage
              key={angle.id}
              pictureClassName="stage-shot"
              pictureStyle={{ opacity: opacities[index] ?? 0 }}
              className="stage-img"
              base={`/assets/turn/${angle.id}`}
              alt=""
              width={2560}
              height={1440}
              priority={index === 0}
            />
          ))}
          <span className="sr-only">{ANGLES[active].alt}</span>
        </div>
        <div className="rail" role="tablist" aria-label="Angles">
          {ANGLES.map((angle, index) => {
            const on = index === active;
            return (
              <button
                key={angle.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={on ? "on" : undefined}
                onClick={() => choose(index)}
              >
                <ResponsiveImage
                  base={`/assets/turn/thumb/${angle.id}`}
                  alt=""
                  width={448}
                  height={252}
                />
                <span className="mono">{angle.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
