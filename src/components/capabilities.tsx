"use client";

import { useEffect, useRef } from "react";
import { capabilities } from "@/content/capabilities";
import { ALERT_CARD, beatIndex, lidarPoints, NIGHT_ROUTE, planTags, routeProgress, scrollProgress } from "./floor-plan";

const POINTS = lidarPoints();

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const route = section.querySelector<SVGPathElement>("[data-route]");
    const routeDone = section.querySelector<SVGPathElement>("[data-route-done]");
    const robot = section.querySelector<SVGGElement>("[data-robot]");
    const rot = section.querySelector<SVGGElement>("[data-robot-rot]");
    if (!route || !routeDone || !robot || !rot) return;

    const length = route.getTotalLength();
    const beats = [...section.querySelectorAll<HTMLElement>("[data-beat]")];
    const dots = [...section.querySelectorAll<SVGCircleElement>("[data-lidar]")];
    const ring = section.querySelector<SVGCircleElement>("[data-ring]");
    const walls = section.querySelector<SVGGElement>("[data-walls]");
    const bar = section.querySelector<HTMLElement>("[data-progress]");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const opacity = (name: string, value: number) => {
      section.querySelectorAll(`[data-part="${name}"]`).forEach((node) => {
        node.setAttribute("opacity", String(value));
      });
    };
    const wash = section.querySelector<SVGRectElement>("[data-part='wash']");
    const lamp = section.querySelector<SVGRectElement>("[data-part='lamp']");

    let frame = 0;
    let current = 0;
    let target = 0;
    let reduced = motion.matches;

    const angleAt = (along: number) => {
      const delta = 2;
      const before = route.getPointAtLength(Math.max(0, along * length - delta));
      const after = route.getPointAtLength(Math.min(length, along * length + delta));
      return (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
    };

    const draw = (progress: number) => {
      const scene = reduced ? 1 : progress;
      const beat = beatIndex(scene);
      beats.forEach((el, index) => el.classList.toggle("on", reduced || index === beat));
      const along = routeProgress(scene);
      const point = route.getPointAtLength(along * length);
      robot.setAttribute("transform", `translate(${point.x} ${point.y})`);
      rot.setAttribute("transform", `rotate(${angleAt(along)})`);
      routeDone.setAttribute("d", NIGHT_ROUTE);
      routeDone.style.strokeDasharray = `${along * length} ${length}`;
      if (bar) bar.style.width = `${scene * 100}%`;

      const lidar = reduced ? 1 : scene < 0.14 ? 0 : scene < 0.36 ? (scene - 0.14) / 0.22 : 1;
      walls?.setAttribute("opacity", String(lidar));
      if (ring) {
        ring.setAttribute("cx", String(point.x));
        ring.setAttribute("cy", String(point.y));
        ring.setAttribute("opacity", !reduced && scene >= 0.14 && scene < 0.36 ? "0.7" : "0");
      }
      dots.forEach((dot, index) => {
        const appear = index / dots.length;
        const show = !reduced && lidar > 0 && lidar < 1 && lidar > appear;
        dot.setAttribute("opacity", show ? "0.85" : "0");
      });

      opacity("cliff", reduced || (scene >= 0.34 && scene <= 0.5) ? 1 : 0);
      opacity("pet-label", reduced || (scene >= 0.46 && scene < 0.58) ? 1 : 0);
      opacity("curtain-label", reduced || (scene >= 0.46 && scene < 0.58) ? 1 : 0);
      opacity("family", reduced || scene >= 0.58 ? 1 : 0);
      opacity("unknown", reduced || scene >= 0.64 ? 1 : 0);
      opacity("phone", reduced || scene >= 0.7 ? 1 : 0);
      const siren = reduced || (scene >= 0.76 && scene <= 0.9);
      if (wash) wash.style.opacity = siren ? (reduced ? "0.08" : "0.16") : "0";
      opacity("lamp-red", siren ? 1 : 0);
      lamp?.setAttribute("fill", siren ? "#F7F4F0" : "#F4F4F2");
      opacity("charging", reduced || scene >= 0.96 ? 1 : 0);
    };

    const tick = () => {
      if (reduced) return;
      const rect = section.getBoundingClientRect();
      target = scrollProgress(rect.top, section.offsetHeight - window.innerHeight);
      current += (target - current) * 0.18;
      if (Math.abs(target - current) < 0.0004) current = target;
      draw(current);
      frame = window.requestAnimationFrame(tick);
    };

    const applyMode = () => {
      reduced = motion.matches;
      window.cancelAnimationFrame(frame);
      if (reduced) {
        current = 1;
        draw(1);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };

    applyMode();
    motion.addEventListener("change", applyMode);
    return () => {
      motion.removeEventListener("change", applyMode);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="floor" id="capabilities" ref={sectionRef}>
      <div className="floor-stage">
        <div className="floor-wrap">
          <div className="floor-copy">
            <div className="floor-beats">
              {capabilities.steps.map((step, index) => (
                <div className={index === 0 ? "floor-beat on" : "floor-beat"} data-beat="" key={step.id} aria-hidden="true">
                  <div className="bar" />
                  <div className="mono">{step.eyebrow}</div>
                  <h2>{step.title}</h2>
                  <p>{step.body}</p>
                </div>
              ))}
            </div>
            <p className="floor-note">{capabilities.note}</p>
            <ol className="sr-only">
              {capabilities.steps.map((step) => (
                <li key={step.id}>
                  {step.eyebrow}. {step.title} {step.body}
                </li>
              ))}
            </ol>
          </div>
          <div className="floor-plan-slot">
            <div className="floor-plan-frame">
              <div className="floor-plan-label mono">{capabilities.planLabel}</div>
              <svg className="floor-plan" viewBox="0 0 900 640" role="img" aria-label={capabilities.planLabelLong}>
                <defs>
                  <pattern id="floor-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#2A2930" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect x="70" y="60" width="430" height="290" fill="#121116" />
                <rect x="500" y="60" width="170" height="290" fill="#101014" />
                <rect x="70" y="350" width="600" height="100" fill="#121116" />
                <rect x="670" y="350" width="180" height="200" fill="#121116" />
                <rect x="70" y="450" width="280" height="140" fill="#121116" />
                <rect x="500" y="60" width="170" height="290" fill="url(#floor-hatch)" opacity="0.7" />
                <g className="stair">
                  <line x1="508" y1="88" x2="662" y2="88" />
                  <line x1="508" y1="116" x2="662" y2="116" />
                  <line x1="508" y1="144" x2="662" y2="144" />
                  <line x1="508" y1="172" x2="662" y2="172" />
                  <line x1="508" y1="200" x2="662" y2="200" />
                  <line x1="508" y1="228" x2="662" y2="228" />
                  <line x1="508" y1="256" x2="662" y2="256" />
                  <line x1="508" y1="284" x2="662" y2="284" />
                  <line x1="508" y1="312" x2="662" y2="312" />
                  <line x1="508" y1="340" x2="662" y2="340" />
                </g>
                <g className="furn">
                  <rect x="92" y="100" width="64" height="170" rx="2" />
                  <rect x="200" y="150" width="210" height="130" rx="1" />
                  <rect x="250" y="185" width="90" height="55" rx="1" />
                  <rect x="200" y="60" width="160" height="8" fill="#1A1920" stroke="#2C2B31" strokeWidth="1" />
                  <rect x="206" y="68" width="8" height="52" fill="#2A2930" />
                  <rect x="346" y="68" width="8" height="52" fill="#2A2930" />
                  <rect x="86" y="372" width="78" height="56" rx="2" fill="#18171C" stroke="#3A3940" strokeWidth="1.2" />
                  <line x1="86" y1="400" x2="164" y2="400" stroke="#3A3940" strokeWidth="1" />
                </g>
                <text className="room-tag" x={planTags.living.x} y={planTags.living.y}>Living</text>
                <text className="room-tag" x={planTags.stairs.x} y={planTags.stairs.y}>Stairs</text>
                <text className="room-tag" x={planTags.hall.x} y={planTags.hall.y}>Hall</text>
                <text className="room-tag" x={planTags.entry.x} y={planTags.entry.y}>Entry</text>
                <text className="room-tag" x={planTags.bedroom.x} y={planTags.bedroom.y}>Bedroom</text>
                <text className="room-tag" x={planTags.post.x} y={planTags.post.y}>The Post</text>
                <g className="wall">
                  <path d="M70 60 H670 V350 H850 V550 H670 V450 H350 V590 H70 V60" />
                  <path d="M70 350 H200" />
                  <path d="M320 350 H500" />
                  <path d="M500 60 V170" />
                  <path d="M500 250 V350" />
                  <path d="M670 350 V380" />
                  <path d="M670 430 V450" />
                  <path d="M70 450 H160" />
                  <path d="M240 450 H350" />
                  <path d="M350 450 V350" />
                </g>
                <g className="wall-live" data-walls="" opacity="0">
                  <path d="M70 60 H670 V350 H850 V550 H670 V450 H350 V590 H70 V60" />
                  <path d="M70 350 H200" />
                  <path d="M320 350 H500" />
                  <path d="M500 60 V170" />
                  <path d="M500 250 V350" />
                  <path d="M670 350 V380" />
                  <path d="M670 430 V450" />
                  <path d="M70 450 H160" />
                  <path d="M240 450 H350" />
                  <path d="M350 450 V350" />
                </g>
                <path d="M850 410 V470" stroke="#8A8A8F" strokeWidth="2.2" fill="none" />
                <path data-route="" className="route" d={NIGHT_ROUTE} />
                <path data-route-done="" className="route-done" d={NIGHT_ROUTE} style={{ strokeDasharray: "0 10000" }} />
                <g>
                  {POINTS.map((point, index) => (
                    <circle key={index} className="lidar-dot" data-lidar="" cx={point.x} cy={point.y} r="1.3" opacity="0" />
                  ))}
                </g>
                <circle data-ring="" r="46" fill="none" stroke="#EDEDEB" strokeWidth="0.8" strokeDasharray="1.5 5" opacity="0" />
                <g data-part="cliff" opacity="0">
                  <line className="cliff" x1="500" y1="170" x2="500" y2="250" />
                  <line className="cliff" x1="496" y1="170" x2="500" y2="170" />
                  <line className="cliff" x1="496" y1="250" x2="500" y2="250" />
                  <text className="cliff-lbl" x={planTags.cliff.x} y={planTags.cliff.y} textAnchor={planTags.cliff.anchor}>Cliff sensors · Edge</text>
                </g>
                <g transform="translate(300 220)">
                  <path className="pict" d="M-10 8 c-8 0-12 -6-8 -12 c2 -8 10 -8 14 -4 c2-6 8-8 12-2 c4 2 4 8 0 12 c-2 6-10 8-18 6z" />
                  <line data-part="pet-label" className="leader" x1="8" y1="4" x2="28" y2="18" opacity="0" />
                  <text data-part="pet-label" className="ignore" x={planTags.pet.x - 300} y={planTags.pet.y - 220} opacity="0">Ignored</text>
                </g>
                <g data-part="curtain-label" opacity="0">
                  <line className="leader" x1="360" y1="108" x2="350" y2="78" />
                  <text className="ignore" x={planTags.curtain.x} y={planTags.curtain.y}>Ignored</text>
                </g>
                <g data-part="family" transform="translate(400 400)" opacity="0">
                  <rect x="-14" y="-36" width="28" height="56" fill="none" stroke="#7FD8A0" strokeWidth="1.2" />
                  <path className="pict" d="M0 -24 c4 0 7 3 7 7 s-3 7 -7 7 s-7 -3 -7 -7 s3 -7 7 -7z M-8 -8 h16 v4 l-2 20 h-12 l-2 -20z" />
                  <text className="tag tag-f" x={planTags.family.x - 400} y={planTags.family.y - 400}>Family</text>
                </g>
                <g data-part="unknown" transform="translate(790 455)" opacity="0">
                  <rect x="-14" y="-36" width="28" height="56" fill="none" stroke="#E5484D" strokeWidth="1.2" />
                  <path className="pict" d="M0 -24 c4 0 7 3 7 7 s-3 7 -7 7 s-7 -3 -7 -7 s3 -7 7 -7z M-8 -8 h16 v4 l-2 20 h-12 l-2 -20z" />
                  <text className="tag tag-u" x={planTags.unknown.x - 790} y={planTags.unknown.y - 455} textAnchor={planTags.unknown.anchor}>Unknown</text>
                </g>
                <rect data-part="wash" className="wash" x="670" y="350" width="180" height="200" />
                <g data-part="phone" transform={`translate(${ALERT_CARD.x} ${ALERT_CARD.y})`} opacity="0">
                  <rect className="alert-card" x="0" y="0" width="176" height="92" rx="12" />
                  <text className="phone-txt" x="16" y="26" fontSize="10" fontWeight="500">Stillward</text>
                  <text className="phone-sub" x="130" y="26" fontSize="9">now</text>
                  <text className="phone-txt" x="16" y="50" fontSize="12" fontWeight="500">Unknown person</text>
                  <text className="phone-txt" x="16" y="66" fontSize="12" fontWeight="500">at the entry</text>
                  <text className="phone-sub" x="16" y="82" fontSize="10">Front door · Away mode</text>
                </g>
                <text data-part="charging" className="charge" x={planTags.charging.x} y={planTags.charging.y} opacity="0">Charging</text>
                <g data-robot="" transform="translate(125 400)">
                  <g data-robot-rot="" transform="rotate(0)">
                    <rect x="-17" y="-14" width="8" height="10" rx="1.5" fill="#1A1A1C" />
                    <rect x="-17" y="4" width="8" height="10" rx="1.5" fill="#1A1A1C" />
                    <rect x="9" y="-14" width="8" height="10" rx="1.5" fill="#1A1A1C" />
                    <rect x="9" y="4" width="8" height="10" rx="1.5" fill="#1A1A1C" />
                    <rect x="-15" y="-11" width="30" height="22" rx="2" fill="#161618" />
                    <path d="M-12 -9 L10 -9 L14 -4 L14 4 L10 9 L-12 9 L-14 4 L-14 -4 Z" fill="#E8E7E4" stroke="#C8C7C3" strokeWidth="0.6" />
                    <rect x="-6" y="-5" width="8" height="10" rx="1" fill="#D4D3D0" stroke="#B8B7B3" strokeWidth="0.5" />
                    <rect data-part="lamp" x="13.2" y="-5.5" width="1.8" height="11" rx="0.4" fill="#F4F4F2" />
                    <circle data-part="lamp-red" cx="14.1" cy="-4.6" r="0.7" fill="#E5484D" opacity="0" />
                    <circle data-part="lamp-red" cx="14.1" cy="4.6" r="0.7" fill="#E5484D" opacity="0" />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </div>
        <div className="floor-progress" aria-hidden="true">
          <i data-progress="" />
        </div>
      </div>
    </section>
  );
}
