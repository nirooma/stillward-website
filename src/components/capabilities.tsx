"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { capabilities } from "@/content/capabilities";
import overlayData from "@/content/capabilities-overlay.json";
import { FLOOR_CLIP, framesEqual, placeCopy, placeLabel, stageLayout, type Frame } from "@/components/capabilities-layout";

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
  frame,
}: {
  x: number;
  y: number;
  text: string;
  tone: "g" | "r" | "m";
  anchor?: "start" | "middle";
  size: number;
  frame: Frame | null;
}) {
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [placed, setPlaced] = useState<{ x: number; y: number; anchor: "start" | "middle" | "end" }>({ x, y, anchor });

  useLayoutEffect(() => {
    const measured = textRef.current?.getBBox();
    if (!measured || measured.width === 0) return;
    const ascent = placed.y - measured.y;
    const next = placeLabel({ x, y, anchor, width: measured.width, height: measured.height, ascent, frame });
    const left = next.anchor === "end" ? next.x - measured.width : next.anchor === "middle" ? next.x - measured.width / 2 : next.x;
    const nextBox = { x: left - 6, y: next.y - ascent - 3, width: measured.width + 12, height: measured.height + 6 };
    setBox((current) =>
      current &&
      Math.abs(current.x - nextBox.x) < 0.4 &&
      Math.abs(current.y - nextBox.y) < 0.4 &&
      Math.abs(current.width - nextBox.width) < 0.4
        ? current
        : nextBox,
    );
    setPlaced((current) =>
      Math.abs(current.x - next.x) < 0.4 && Math.abs(current.y - next.y) < 0.4 && current.anchor === next.anchor ? current : next,
    );
  }, [x, y, text, size, anchor, frame, placed]);

  return (
    <g>
      {box ? <rect className="cap-tagbg" x={box.x} y={box.y} width={box.width} height={box.height} rx={2} /> : null}
      <text ref={textRef} className={`cap-lbl ${tone}`} x={placed.x} y={placed.y} textAnchor={placed.anchor} style={{ fontSize: size }}>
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

function BeatOverlay({
  index,
  beat,
  scale,
  active,
  frame,
}: {
  index: number;
  beat: CapBeat;
  scale: number;
  active: boolean;
  frame: Frame | null;
}) {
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
          <Label x={project(beat.post)[0] - 4} y={project(beat.post)[1] + 46} text="The Post" tone="m" size={size} frame={frame} />
          <line x1={rx + 40 * scale} y1={ry - 40 * scale} x2={rx + 70 * scale} y2={ry - 70 * scale} stroke={GREEN} strokeWidth={1.2} />
          <Label x={rx + 76 * scale} y={ry - 72 * scale} text="On guard" tone="g" size={size} frame={frame} />
        </>
      ) : null}
      {index === 1 ? <Lidar beat={beat} size={size} frame={frame} /> : null}
      {index === 2 ? <Cliff beat={beat} rx={rx} ry={ry} scale={scale} size={size} frame={frame} /> : null}
      {index === 3 || index === 4 ? <Cone beat={beat} index={index} rx={rx} ry={ry} /> : null}
      {index === 3 ? (
        <>
          <Corners box={bounds(beat.cat_box)} color={GREY} length={12 * scale} />
          <Label x={bounds(beat.cat_box)[0]} y={bounds(beat.cat_box)[3] + 20} text="Pet · Ignored" tone="m" size={size} frame={frame} />
          <Corners box={bounds(beat.curtain_box)} color={GREY} length={12 * scale} />
          <Label x={bounds(beat.curtain_box)[2] + 10} y={bounds(beat.curtain_box)[3] - 12} text="Curtain · Ignored" tone="m" size={size} frame={frame} />
          <Label x={rx - 40} y={ry + 64} text="Night camera" tone="g" size={size} frame={frame} />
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
                <Label
                  x={box[0]}
                  y={box[3] + 20}
                  text={name === "family" ? "Family" : "Unknown"}
                  tone={name === "family" ? "g" : "r"}
                  size={size}
                  frame={frame}
                />
              </g>
            );
          })
        : null}
      {index === 5 ? (
        <>
          <circle className="cap-pulse" cx={rx} cy={ry} r={46} fill="none" stroke={RED} strokeWidth={1.6} />
          <Label x={rx - 10} y={ry + 78} text="Siren · Light bar" tone="r" size={size} frame={frame} />
          <Label
            x={(project(beat.route[1])[0] + project(beat.route[2])[0]) / 2 + 40 * scale}
            y={project(beat.route[1])[1] + 26 * scale}
            text="← Back to the Post"
            tone="g"
            anchor="middle"
            size={size}
            frame={frame}
          />
        </>
      ) : null}
    </g>
  );
}

function Lidar({ beat, size, frame }: { beat: CapBeat; size: number; frame: Frame | null }) {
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
      <g clipPath="url(#cap-floor)">
        <g className="cap-sweep" style={{ transformOrigin: `${ox}px ${oy}px` }}>
          {live.slice(0, 40).map((point, index) => {
            if (!point) return null;
            const [x, y] = project(point);
            return <line key={index} x1={ox} y1={oy} x2={x} y2={y} stroke={GREEN} strokeOpacity={0.22} strokeWidth={1} />;
          })}
        </g>
      </g>
      {beat.ring.map((ring, index) => (
        <polyline key={index} points={pointList(ring)} fill="none" stroke={GREEN} strokeOpacity={index ? 0.35 : 0.8} strokeWidth={1.2} />
      ))}
      <Label x={ox - 30} y={oy + 70} text="360° lidar" tone="g" size={size} frame={frame} />
    </>
  );
}

function Cliff({
  beat,
  rx,
  ry,
  scale,
  size,
  frame,
}: {
  beat: CapBeat;
  rx: number;
  ry: number;
  scale: number;
  size: number;
  frame: Frame | null;
}) {
  const [a, b] = beat.stair_edge.map(project);
  return (
    <>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={2.2} />
      {[-1, 1].map((side) => (
        <circle key={side} cx={rx + side * 26 * scale} cy={a[1] + 6 * scale} r={3.2 * scale} fill={RED} />
      ))}
      <Label x={b[0] + 14} y={b[1] + 4} text="Edge · Stop" tone="r" size={size} frame={frame} />
      <Label x={rx + 44} y={ry - 36} text="Cliff sensors" tone="g" size={size} frame={frame} />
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

const PLATES = KEYS.map((key) => OVERLAY[key]);

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [labelScale, setLabelScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = section.getBoundingClientRect();
      const span = section.offsetHeight - window.innerHeight;
      const progress = Math.min(0.9999, Math.max(0, span <= 0 ? 0 : -rect.top / span));
      const next = Math.min(5, Math.floor(progress * 6));
      const layout = stageLayout(next, stage.clientWidth, stage.clientHeight, window.innerWidth, window.innerHeight, PLATES);
      setBeat((current) => (current === next ? current : next));
      setLabelScale((current) => (Math.abs(current - layout.labelScale) < 0.001 ? current : layout.labelScale));
      setNarrow((current) => (current === layout.narrow ? current : layout.narrow));
      setFrame((current) => (framesEqual(current, layout.frame) ? current : layout.frame));
      if (worldRef.current) {
        worldRef.current.style.transform = `translate(${layout.offsetX}px, ${layout.offsetY}px) scale(${layout.scale})`;
      }
      if (phoneRef.current) {
        phoneRef.current.style.left = layout.phone.left === null ? "auto" : `${layout.phone.left}px`;
        phoneRef.current.style.right = layout.phone.right === null ? "auto" : `${layout.phone.right}px`;
        phoneRef.current.style.top = `${layout.phone.top}px`;
        phoneRef.current.style.width = layout.phone.width === null ? "" : `${layout.phone.width}px`;
      }
      const copy = copyRef.current;
      const steps = stepsRef.current;
      const short = layout.narrow && window.innerHeight < 760;
      stage.classList.toggle("is-short", short);
      if (layout.narrow && copy) {
        const shown = copy.querySelectorAll(".cap-beat")[next] as HTMLElement | undefined;
        const copyHeight = shown?.offsetHeight ?? 0;
        const placed = placeCopy(layout.contentBottom, copyHeight, stage.clientHeight, short);
        stage.style.setProperty("--cap-fade", `${placed.fade}px`);
        copy.style.top = placed.top === null ? "" : `${placed.top}px`;
        copy.style.bottom = placed.bottom === null ? "" : `${placed.bottom}px`;
        copy.classList.toggle("is-bottom", placed.bottom !== null);
        if (steps) {
          steps.style.top = placed.stepsTop === null ? "" : `${placed.stepsTop}px`;
          steps.style.bottom = placed.stepsTop === null ? "" : "auto";
        }
      } else if (copy) {
        stage.style.removeProperty("--cap-fade");
        copy.style.top = "";
        copy.style.bottom = "";
        copy.classList.remove("is-bottom");
        if (steps) {
          steps.style.top = "";
          steps.style.bottom = "";
        }
      }
    };
    const onMotion = () => setReduced(motion.matches);
    let alive = true;
    onMotion();
    apply();
    document.fonts?.ready.then(() => {
      if (alive) apply();
    });
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    motion.addEventListener("change", onMotion);
    return () => {
      alive = false;
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <section className={reduced ? "floor is-static" : "floor"} id="capabilities" ref={sectionRef}>
      <div className="floor-stage" ref={stageRef}>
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
            <defs>
              <clipPath id="cap-floor" clipPathUnits="userSpaceOnUse">
                <polygon points={FLOOR_CLIP} />
              </clipPath>
            </defs>
            {KEYS.map((key, index) => (
              <BeatOverlay key={key} index={index} beat={OVERLAY[key]} scale={labelScale} active={index === beat} frame={narrow ? frame : null} />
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
        <div className="cap-lower">
          <div className={narrow ? "cap-copy is-narrow" : "cap-copy"} ref={copyRef}>
            {capabilities.steps.map((step, index) => (
              <div className={index === beat ? "cap-beat on" : "cap-beat"} key={step.id}>
                <div className="cap-eyebrow">{step.eyebrow}</div>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <div className="cap-steps" aria-hidden="true" ref={stepsRef}>
            {KEYS.map((key, index) => (
              <i key={key} className={index <= beat ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
