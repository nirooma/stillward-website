/** Scroll mapping for the capabilities floor plan. Matches the prototype beats. */

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function lerp(start: number, end: number, amount: number) {
  return start + (end - start) * clamp01(amount);
}

/**
 * Scene progress 0–1 to distance along the night route.
 * Holds at the stair edge and at the front door.
 */
export function routeProgress(progress: number) {
  const scene = clamp01(progress);
  if (scene <= 0.14) return lerp(0, 0.055, scene / 0.14);
  if (scene <= 0.36) return lerp(0.055, 0.268, (scene - 0.14) / 0.22);
  if (scene <= 0.46) return 0.268;
  if (scene <= 0.58) return lerp(0.268, 0.44, (scene - 0.46) / 0.12);
  if (scene <= 0.7) return lerp(0.44, 0.713, (scene - 0.58) / 0.12);
  if (scene <= 0.84) return 0.713;
  return lerp(0.713, 1, (scene - 0.84) / 0.16);
}

/** Which of the six beats is on screen. */
export function beatIndex(progress: number) {
  const scene = clamp01(progress);
  if (scene < 0.14) return 0;
  if (scene < 0.36) return 1;
  if (scene < 0.46) return 2;
  if (scene < 0.58) return 3;
  if (scene < 0.7) return 4;
  return 5;
}

/** Sticky-section scroll progress. `top` is the section's viewport top. */
export function scrollProgress(top: number, span: number) {
  return clamp01(-top / Math.max(1, span));
}

export type PlanPoint = { x: number; y: number };

function addLine(points: PlanPoint[], x1: number, y1: number, x2: number, y2: number, steps: number) {
  for (let index = 0; index <= steps; index += 1) {
    const amount = index / steps;
    points.push({ x: x1 + (x2 - x1) * amount, y: y1 + (y2 - y1) * amount });
  }
}

/** Sparse wall and furniture samples the lidar reveals. */
export function lidarPoints() {
  const points: PlanPoint[] = [];
  addLine(points, 70, 60, 500, 60, 14);
  addLine(points, 70, 60, 70, 350, 10);
  addLine(points, 70, 350, 200, 350, 5);
  addLine(points, 320, 350, 500, 350, 6);
  addLine(points, 500, 60, 500, 170, 4);
  addLine(points, 500, 250, 500, 350, 3);
  addLine(points, 70, 350, 70, 450, 3);
  addLine(points, 350, 350, 670, 350, 8);
  addLine(points, 350, 450, 670, 450, 8);
  addLine(points, 670, 350, 850, 350, 5);
  addLine(points, 850, 350, 850, 410, 2);
  addLine(points, 850, 470, 850, 550, 2);
  addLine(points, 850, 550, 670, 550, 5);
  addLine(points, 70, 450, 160, 450, 3);
  addLine(points, 240, 450, 350, 450, 3);
  addLine(points, 70, 450, 70, 590, 4);
  addLine(points, 70, 590, 350, 590, 7);
  addLine(points, 350, 450, 350, 590, 4);
  addLine(points, 92, 100, 92, 270, 5);
  addLine(points, 92, 100, 156, 100, 2);
  addLine(points, 200, 150, 410, 150, 6);
  addLine(points, 200, 280, 410, 280, 6);
  return points;
}

/** Phone alert, in the same units as the plan. It must stay clear of every tag. */
export const ALERT_CARD = { x: 680, y: 80, width: 176, height: 92 };

export type PlanTag = {
  text: string;
  x: number;
  y: number;
  anchor: "start" | "end";
  desktop: number;
  mobile: number;
};

/**
 * World-space anchors for every plan label. Font sizes are CSS pixels, so a
 * narrower plan makes the same type occupy more of the drawing.
 */
export const planTags: Record<string, PlanTag> = {
  living: { text: "LIVING", x: 88, y: 84, anchor: "start", desktop: 11, mobile: 10 },
  stairs: { text: "STAIRS", x: 548, y: 84, anchor: "start", desktop: 11, mobile: 10 },
  hall: { text: "HALL", x: 430, y: 408, anchor: "start", desktop: 11, mobile: 10 },
  entry: { text: "ENTRY", x: 690, y: 376, anchor: "start", desktop: 11, mobile: 10 },
  bedroom: { text: "BEDROOM", x: 88, y: 478, anchor: "start", desktop: 11, mobile: 10 },
  post: { text: "THE POST", x: 96, y: 368, anchor: "start", desktop: 11, mobile: 10 },
  cliff: { text: "CLIFF SENSORS · EDGE", x: 488, y: 162, anchor: "end", desktop: 12, mobile: 11 },
  curtain: { text: "IGNORED", x: 368, y: 116, anchor: "start", desktop: 12, mobile: 11 },
  pet: { text: "IGNORED", x: 332, y: 244, anchor: "start", desktop: 12, mobile: 11 },
  family: { text: "FAMILY", x: 386, y: 358, anchor: "start", desktop: 12, mobile: 11 },
  unknown: { text: "UNKNOWN", x: 888, y: 413, anchor: "end", desktop: 12, mobile: 11 },
  charging: { text: "CHARGING", x: 172, y: 396, anchor: "start", desktop: 12, mobile: 11 },
};

const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 640;
/** IBM Plex Mono advance, plus the 0.16em tracking on the plan labels. */
const ADVANCE = 0.6 + 0.16;

export type Box = { x: number; y: number; width: number; height: number };

/** A label's box at a rendered plan width. The box includes the line above the baseline. */
export function tagBox(tag: PlanTag, planWidth: number): Box {
  const scale = planWidth / VIEW_WIDTH;
  const font = planWidth >= 500 ? tag.desktop : tag.mobile;
  const width = (tag.text.length * ADVANCE * font) / scale;
  const height = font / scale;
  const x = tag.anchor === "end" ? tag.x - width : tag.x;
  return { x, y: tag.y - height * 0.82, width, height };
}

export function boxesIntersect(a: Box, b: Box) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function tagFitsPlan(box: Box) {
  return box.x >= 2 && box.y >= 2 && box.x + box.width <= VIEW_WIDTH - 2 && box.y + box.height <= VIEW_HEIGHT - 2;
}

export const NIGHT_ROUTE = `M125 400
              C 180 400, 220 400, 260 400
              C 260 400, 260 330, 260 300
              C 260 240, 210 190, 250 160
              C 300 120, 390 140, 420 200
              C 440 230, 460 210, 486 210
              C 460 210, 440 230, 420 200
              C 390 140, 300 120, 250 160
              C 210 190, 260 240, 260 300
              C 260 330, 260 400, 260 400
              C 400 400, 560 400, 740 400
              C 780 400, 790 430, 790 455
              C 790 430, 780 400, 740 400
              C 560 400, 400 400, 260 400
              C 220 400, 180 400, 125 400`;
