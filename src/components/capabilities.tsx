"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { capabilities } from "@/content/capabilities";
import overlayData from "@/content/capabilities-overlay.json";

type XY = [number, number];

type CapBeat = {
  robot: XY;
  route: XY[];
  cone: XY[];
  ring: XY[][];
  lidar_origin: XY;
  scans: (XY | null)[][];
  stair_edge: XY[];
  people: {
    family: { head: XY; foot: XY };
    unknown: { head: XY; foot: XY };
  };
  cat_box: XY[];
  curtain_box: XY[];
  post: XY;
};

const OVERLAY = overlayData as unknown as Record<string, CapBeat>;
const KEYS = ["b1", "b2", "b3", "b4", "b5", "b6"] as const;
const GREEN = "#7FD8A0";
const RED = "#E5484D";
const TEXT = "#EDEDEB";
const GREY = "#A1A1A6";

const project = ([u, v]: XY): [number, number] => [u * 1440, v * 900];

const pointList = (points: XY[]) =>
  points
    .filter(Boolean)
    .map((point) => project(point).map((value) => value.toFixed(1)).join(","))
    .join(" ");

function clipRoute(route: XY[], limit: number) {
  const kept: XY[] = [];
  for (let index = 0; index < route.length; index += 1) {
    const current = route[index];
    const x = current[0] * 1440;
    if (x >= limit) {
      kept.push(current);
    } else if (index > 0 && route[index - 1][0] * 1440 >= limit) {
      const previous = route[index - 1];
      const previousX = previous[0] * 1440;
      const amount = (previousX - limit) / (previousX - x);
      kept.push([limit / 1440, previous[1] + (current[1] - previous[1]) * amount]);
      break;
    } else if (kept.length) {
      break;
    }
  }
  return kept;
}

function bounds(points: XY[]) {
  const xs = points.map((point) => point[0] * 1440);
  const ys = points.map((point) => point[1] * 900);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
}

function Label({
  x,
  y,
  text,
  tone,
  anchor = "start",
  size,
}: {
  x: number;
  y: number;
  text: string;
  tone: "g" | "r" | "m";
  anchor?: "start" | "middle";
  size: number;
}) {
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const measured = textRef.current?.getBBox();
    if (!measured) return;
    setBox({
      x: measured.x - 6,
      y: measured.y - 3,
      width: measured.width + 12,
      height: measured.height + 6,
    });
  }, [x, y, text, size, anchor]);

  return (
    <g>
      {box ? <rect className="cap-tagbg" x={box.x} y={box.y} width={box.width} height={box.height} rx={2} /> : null}
      <text ref={textRef} className={`cap-lbl ${tone}`} x={x} y={y} textAnchor={anchor} style={{ fontSize: size }}>
        {text}
      </text>
    </g>
  );
}

function Corners({ box, color, length }: { box: readonly [number, number, number, number]; color: string; length: number }) {
  const [x0, y0, x1, y1] = box;
  const corners: [number, number, number, number][] = [
    [x0, y0, 1, 1],
    [x1, y0, -1, 1],
    [x0, y1, 1, -1],
    [x1, y1, -1, -1],
  ];
  return (
    <>
      {corners.map(([x, y, dx, dy]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x},${y + dy * length}V${y}H${x + dx * length}`}
          stroke={color}
          strokeWidth={1.6}
          fill="none"
        />
      ))}
    </>
  );
}

function personBox(head: XY, foot: XY, scale: number) {
  const [hx, hy] = project(head);
  const [fx, fy] = project(foot);
  const width = 34 * scale;
  return [Math.min(hx, fx) - width, hy - width * 0.9, Math.max(hx, fx) + width, fy + width * 0.5] as const;
}

function BeatOverlay({ index, beat, scale, active }: { index: number; beat: CapBeat; scale: number; active: boolean }) {
  const [rx, ry] = project(beat.robot);
  const size = 11 * scale;
  const route =
    index === 2
      ? beat.route.slice(-2)
      : index > 2 && index < 5
        ? beat.route.slice(-3)
        : index === 5
          ? clipRoute(beat.route, 640)
          : beat.route;

  return (
    <g className={active ? "cap-layer on" : "cap-layer"}>
      <polyline
        points={pointList(route)}
        fill="none"
        stroke={index === 5 ? GREEN : TEXT}
        strokeOpacity={index === 5 ? 0.95 : 0.45}
        strokeWidth={2}
        className="cap-dash"
      />
      {index === 0 ? (
        <>
          <Label x={project(beat.post)[0] - 4} y={project(beat.post)[1] + 46} text="The Post" tone="m" size={size} />
          <line x1={rx + 40 * scale} y1={ry - 40 * scale} x2={rx + 70 * scale} y2={ry - 70 * scale} stroke={GREEN} strokeWidth={1.2} />
          <Label x={rx + 76 * scale} y={ry - 72 * scale} text="On guard" tone="g" size={size} />
        </>
      ) : null}
      {index === 1 ? <Lidar beat={beat} size={size} /> : null}
      {index === 2 ? <Cliff beat={beat} rx={rx} ry={ry} scale={scale} size={size} /> : null}
      {index === 3 || index === 4 ? <Cone beat={beat} index={index} rx={rx} ry={ry} /> : null}
      {index === 3 ? (
        <>
          <Corners box={bounds(beat.cat_box)} color={GREY} length={12 * scale} />
          <Label x={bounds(beat.cat_box)[0]} y={bounds(beat.cat_box)[3] + 20} text="Pet · Ignored" tone="m" size={size} />
          <Corners box={bounds(beat.curtain_box)} color={GREY} length={12 * scale} />
          <Label x={bounds(beat.curtain_box)[2] + 10} y={bounds(beat.curtain_box)[3] - 12} text="Curtain · Ignored" tone="m" size={size} />
          <Label x={rx - 40} y={ry + 64} text="Night camera" tone="g" size={size} />
        </>
      ) : null}
      {index === 4 || index === 5
        ? (["family", "unknown"] as const).map((name) => {
            if (index === 5 && name === "family") return null;
            const color = name === "family" ? GREEN : RED;
            const box = personBox(beat.people[name].head, beat.people[name].foot, scale);
            return (
              <g key={name}>
                <Corners box={box} color={color} length={12 * scale} />
                <Label x={box[0]} y={box[3] + 20} text={name === "family" ? "Family" : "Unknown"} tone={name === "family" ? "g" : "r"} size={size} />
              </g>
            );
          })
        : null}
      {index === 5 ? (
        <>
          <circle className="cap-pulse" cx={rx} cy={ry} r={46} fill="none" stroke={RED} strokeWidth={1.6} />
          <Label x={rx - 10} y={ry + 78} text="Siren · Light bar" tone="r" size={size} />
          <Label
            x={(project(beat.route[1])[0] + project(beat.route[2])[0]) / 2 + 40 * scale}
            y={project(beat.route[1])[1] + 26 * scale}
            text="← Back to the Post"
            tone="g"
            anchor="middle"
            size={size}
          />
        </>
      ) : null}
    </g>
  );
}

function Lidar({ beat, size }: { beat: CapBeat; size: number }) {
  const [ox, oy] = project(beat.lidar_origin);
  const live = beat.scans[2] ?? [];
  return (
    <>
      {beat.scans.map((scan, scanIndex) =>
        scan.map((point, pointIndex) => {
          if (!point || pointIndex % 2 !== 0) return null;
          const [x, y] = project(point);
          return <circle key={`${scanIndex}-${pointIndex}`} cx={x} cy={y} r={1.5} fill={GREEN} fillOpacity={scanIndex === 2 ? 0.95 : 0.55} />;
        }),
      )}
      <g className="cap-sweep" style={{ transformOrigin: `${ox}px ${oy}px` }}>
        {live.slice(0, 40).map((point, index) => {
          if (!point) return null;
          const [x, y] = project(point);
          return <line key={index} x1={ox} y1={oy} x2={x} y2={y} stroke={GREEN} strokeOpacity={0.22} strokeWidth={1} />;
        })}
      </g>
      {beat.ring.map((ring, index) => (
        <polyline key={index} points={pointList(ring)} fill="none" stroke={GREEN} strokeOpacity={index ? 0.35 : 0.8} strokeWidth={1.2} />
      ))}
      <Label x={ox - 30} y={oy + 70} text="360° lidar" tone="g" size={size} />
    </>
  );
}

function Cliff({ beat, rx, ry, scale, size }: { beat: CapBeat; rx: number; ry: number; scale: number; size: number }) {
  const [a, b] = beat.stair_edge.map(project);
  return (
    <>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={2.2} />
      {[-1, 1].map((side) => (
        <circle key={side} cx={rx + side * 26 * scale} cy={a[1] + 6 * scale} r={3.2 * scale} fill={RED} />
      ))}
      <Label x={b[0] + 14} y={b[1] + 4} text="Edge · Stop" tone="r" size={size} />
      <Label x={rx + 44} y={ry - 36} text="Cliff sensors" tone="g" size={size} />
    </>
  );
}

function Cone({ beat, index, rx, ry }: { beat: CapBeat; index: number; rx: number; ry: number }) {
  const id = `cap-cone-${index}`;
  const origin = project(beat.cone[0]);
  const left = project(beat.cone[1]);
  const right = project(beat.cone[beat.cone.length - 1]);
  return (
    <>
      <defs>
        <radialGradient id={id} cx={rx} cy={ry} r={index === 3 ? 420 : 330} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={GREEN} stopOpacity={0.34} />
          <stop offset="1" stopColor={GREEN} stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon points={pointList(beat.cone)} fill={`url(#${id})`} />
      {[left, right].map((end) => (
        <line key={`${end[0]}-${end[1]}`} x1={origin[0]} y1={origin[1]} x2={end[0]} y2={end[1]} stroke={GREEN} strokeOpacity={0.5} strokeWidth={1} />
      ))}
    </>
  );
}

function readLayout(beat: number) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const narrow = width < 600;
  const scale = narrow ? (height * 0.62) / 900 : Math.max(width / 1440, height / 900);
  let offsetX = (width - 1440 * scale) / 2;
  let offsetY = (height - 900 * scale) / 2;
  if (narrow) {
    const robotX = OVERLAY[KEYS[beat]].robot[0] * 1440;
    const focus = beat === 4 ? 0.69 * 1440 : robotX;
    offsetX = Math.min(0, Math.max(width - 1440 * scale, width * 0.5 - focus * scale));
    offsetY = 0;
  }
  return { scale, offsetX, offsetY, labelScale: narrow ? 1 / scale : 1, narrow, width, height };
}

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [labelScale, setLabelScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const rect = section.getBoundingClientRect();
      const span = section.offsetHeight - window.innerHeight;
      const progress = Math.min(0.9999, Math.max(0, span <= 0 ? 0 : -rect.top / span));
      const next = Math.min(5, Math.floor(progress * 6));
      const layout = readLayout(next);
      setBeat((current) => (current === next ? current : next));
      setLabelScale((current) => (Math.abs(current - layout.labelScale) < 0.001 ? current : layout.labelScale));
      setNarrow((current) => (current === layout.narrow ? current : layout.narrow));
      if (worldRef.current) {
        worldRef.current.style.transform = `translate(${layout.offsetX}px, ${layout.offsetY}px) scale(${layout.scale})`;
      }
      if (phoneRef.current) {
        if (layout.narrow) {
          phoneRef.current.style.left = "24px";
          phoneRef.current.style.top = "24px";
          phoneRef.current.style.right = "auto";
        } else {
          phoneRef.current.style.left = "auto";
          phoneRef.current.style.right = `${Math.max(24, layout.width * 0.04)}px`;
          phoneRef.current.style.top = `${Math.max(24, layout.height * 0.07)}px`;
        }
      }
    };
    const onMotion = () => setReduced(motion.matches);
    onMotion();
    apply();
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    motion.addEventListener("change", onMotion);
    return () => {
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <section className={reduced ? "floor is-static" : "floor"} id="capabilities" ref={sectionRef}>
      <div className="floor-stage">
        <div className="cap-world" id="cap-world" ref={worldRef}>
          {KEYS.map((key, index) => (
            // Pre-encoded plates. next/image would recompress them.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={key}
              className={index === beat ? "cap-plate on" : "cap-plate"}
              src={`/capabilities/real/${key}.webp`}
              alt=""
            />
          ))}
          <svg className="cap-ov" viewBox="0 0 1440 900">
            {KEYS.map((key, index) => (
              <BeatOverlay key={key} index={index} beat={OVERLAY[key]} scale={labelScale} active={index === beat} />
            ))}
          </svg>
        </div>
        <div className="cap-scrim" />
        <div className={beat === 5 ? "cap-phone on" : "cap-phone"} ref={phoneRef}>
          <div className="cap-phone-h">
            <span>
              <i />
              Stillward
            </span>
            <span>now</span>
          </div>
          <div className="cap-phone-t">Unknown person at the entry</div>
          <div className="cap-phone-s">Front door · Away mode</div>
        </div>
        <div className={narrow ? "cap-copy is-narrow" : "cap-copy"}>
          {capabilities.steps.map((step, index) => (
            <div className={index === beat ? "cap-beat on" : "cap-beat"} key={step.id}>
              <div className="cap-eyebrow">{step.eyebrow}</div>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
        <div className="cap-steps" aria-hidden="true">
          {KEYS.map((key, index) => (
            <i key={key} className={index <= beat ? "on" : ""} />
          ))}
        </div>
      </div>
    </section>
  );
}
