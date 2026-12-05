/** Layout math for the realistic capabilities stage. Coordinates are the 1440×900 plate. */

export type XY = [number, number];

export type OverlayBeat = {
  robot: XY;
  people: {
    family: { head: XY; foot: XY };
    unknown: { head: XY; foot: XY };
  };
};

export type Frame = { left: number; top: number; right: number; bottom: number };

export type StageLayout = {
  scale: number;
  offsetX: number;
  offsetY: number;
  labelScale: number;
  narrow: boolean;
  frame: Frame | null;
  contentBottom: number;
  phone: { left: number | null; right: number | null; top: number; width: number | null };
  unknown: Frame | null;
};

/**
 * Outer footprint of the beat-2 apartment. The rotating lidar wedge is clipped
 * to this so it cannot draw into the black void beside or below the cutaway.
 */
export const FLOOR_CLIP =
  "536,121 576,249 528,506 520,643 536,683 584,691 600,747 1136,747 1432,731 1376,434 1400,329 1376,313 1368,281 1344,273 1344,233 1392,121";

/** House pixels in each plate, excluding the empty black margin around the cutaway. */
export const PLATE_CONTENT: Frame[] = [
  { left: 576, top: 0, right: 1440, bottom: 900 },
  { left: 520, top: 120, right: 1440, bottom: 772 },
  { left: 0, top: 0, right: 1440, bottom: 900 },
  { left: 375, top: 0, right: 1440, bottom: 900 },
  { left: 0, top: 0, right: 1440, bottom: 900 },
  { left: 172, top: 8, right: 1420, bottom: 850 },
];

const PHONE_HEIGHT = 96;
const LABEL_PAD_X = 6;
const LABEL_PAD_Y = 3;

export function pointInFloor(x: number, y: number) {
  const polygon = FLOOR_CLIP.split(" ").map((pair) => pair.split(",").map(Number) as XY);
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const [xi, yi] = polygon[index];
    const [xj, yj] = polygon[previous];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function project([u, v]: XY): XY {
  return [u * 1440, v * 900];
}

export function personBox(head: XY, foot: XY, labelScale: number): Frame {
  const [hx, hy] = project(head);
  const [fx, fy] = project(foot);
  const width = 34 * labelScale;
  return {
    left: Math.min(hx, fx) - width,
    top: hy - width * 0.9,
    right: Math.max(hx, fx) + width,
    bottom: fy + width * 0.5,
  };
}

/** Screen width of an uppercase mono label, including its backing pad. */
export function labelScreenWidth(text: string) {
  const em = 11;
  const glyphs = text.length * 0.62 * em + Math.max(0, text.length - 1) * 0.08 * em;
  return glyphs + LABEL_PAD_X * 2;
}

type Anchor = "start" | "middle" | "end";

function labelLeft(x: number, anchor: Anchor, width: number) {
  if (anchor === "end") return x - width;
  if (anchor === "middle") return x - width / 2;
  return x;
}

/**
 * Keep a label inside the visible plate. A label that grows into an edge flips
 * its anchor; one that still crosses is shifted until the backing sits on the inset.
 */
export function placeLabel(input: {
  x: number;
  y: number;
  anchor: Anchor;
  width: number;
  height: number;
  ascent: number;
  frame: Frame | null;
}): { x: number; y: number; anchor: Anchor } {
  const { width, height, ascent, frame } = input;
  if (!frame || width <= 0) return { x: input.x, y: input.y, anchor: input.anchor };

  let anchor = input.anchor;
  let x = input.x;
  let y = input.y;
  let left = labelLeft(x, anchor, width);
  let right = left + width;

  if (right + LABEL_PAD_X > frame.right && anchor !== "end") {
    anchor = "end";
    left = labelLeft(x, anchor, width);
    right = left + width;
  } else if (left - LABEL_PAD_X < frame.left && anchor === "end") {
    anchor = "start";
    left = labelLeft(x, anchor, width);
    right = left + width;
  }

  if (left - LABEL_PAD_X < frame.left) {
    const shift = frame.left + LABEL_PAD_X - left;
    x += shift;
    left += shift;
    right += shift;
  }
  if (right + LABEL_PAD_X > frame.right) {
    const shift = right + LABEL_PAD_X - frame.right;
    x -= shift;
  }

  const minBaseline = frame.top + LABEL_PAD_Y + ascent;
  const maxBaseline = frame.bottom - LABEL_PAD_Y - height + ascent;
  if (minBaseline <= maxBaseline) y = Math.min(maxBaseline, Math.max(minBaseline, y));
  else y = (minBaseline + maxBaseline) / 2;

  return { x, y, anchor };
}

function desktopPhone(beat: number, stageW: number, stageH: number, scale: number, offsetX: number, offsetY: number, plate: OverlayBeat) {
  let right = Math.max(24, stageW * 0.04);
  let top = Math.max(24, stageH * 0.07);
  const width = 300;
  if (beat === 5) {
    const frame = personBox(plate.people.unknown.head, plate.people.unknown.foot, 1);
    const screen = {
      left: offsetX + frame.left * scale,
      right: offsetX + frame.right * scale,
      top: offsetY + frame.top * scale,
      bottom: offsetY + frame.bottom * scale,
    };
    let left = stageW - right - width;
    const overlaps =
      left < screen.right + 12 && left + width > screen.left - 12 && top < screen.bottom + 12 && top + PHONE_HEIGHT > screen.top - 12;
    if (overlaps) {
      const beside = screen.left - 12 - width;
      const copyRight = Math.min(stageW * 0.34, 480);
      if (beside > copyRight + 12) {
        left = beside;
        right = stageW - left - width;
      } else if (screen.bottom + 12 + PHONE_HEIGHT < stageH - 16) {
        top = screen.bottom + 12;
      }
    }
  }
  return { left: null as number | null, right, top, width: null as number | null };
}

function clampOffset(offset: number, stageW: number, scale: number) {
  if (1440 * scale <= stageW) return (stageW - 1440 * scale) / 2;
  return Math.min(0, Math.max(stageW - 1440 * scale, offset));
}

function recognitionFocus(beat: OverlayBeat, scale: number) {
  const labelScale = 1 / scale;
  const family = personBox(beat.people.family.head, beat.people.family.foot, labelScale);
  const unknown = personBox(beat.people.unknown.head, beat.people.unknown.foot, labelScale);
  const [robotX] = project(beat.robot);
  const familyWidth = labelScreenWidth("FAMILY") / scale;
  const unknownWidth = labelScreenWidth("UNKNOWN") / scale;
  const labelLeftEdge = Math.min(family.left, unknown.left) - LABEL_PAD_X;
  const labelRightEdge = Math.max(family.left + familyWidth, unknown.left + unknownWidth);
  return {
    groupLeft: Math.min(family.left, unknown.left, robotX - 24 * labelScale),
    groupRight: Math.max(family.right, unknown.right, robotX + 24 * labelScale),
    labelLeft: labelLeftEdge,
    labelRight: labelRightEdge,
    family,
    unknown,
  };
}

function frameFor(offsetX: number, offsetY: number, scale: number, stageW: number, contentBottom: number, content: Frame): Frame {
  const inset = 12 / scale;
  const left = Math.max(-offsetX / scale, content.left) + inset;
  const right = Math.min((stageW - offsetX) / scale, content.right) - inset;
  const top = Math.max(-offsetY / scale, content.top) + inset;
  const bottom = Math.min((contentBottom - offsetY) / scale, content.bottom) - inset;
  return { left, top, right, bottom };
}

function placePhone(
  beat: number,
  stageW: number,
  scale: number,
  offsetX: number,
  offsetY: number,
  contentBottom: number,
  unknown: Frame | null,
) {
  const inset = 12;
  const maxWidth = Math.min(250, stageW * 0.88, stageW - inset * 2);
  let left = inset;
  let top = inset;
  let width = maxWidth;
  if (beat === 5 && unknown) {
    const screen = {
      left: offsetX + unknown.left * scale,
      right: offsetX + unknown.right * scale,
      top: offsetY + unknown.top * scale,
      bottom: offsetY + unknown.bottom * scale,
    };
    const hits = (x: number, y: number, w: number) =>
      x < screen.right + inset && x + w > screen.left - inset && y < screen.bottom + inset && y + PHONE_HEIGHT > screen.top - inset;
    const candidates: { left: number; top: number; width: number }[] = [];
    const beside = screen.left - inset - left;
    if (beside >= 160) candidates.push({ left, top, width: Math.min(maxWidth, beside) });
    candidates.push({ left, top: screen.bottom + inset, width: maxWidth });
    const rightSide = Math.max(inset, screen.right + inset);
    candidates.push({ left: rightSide, top, width: Math.min(maxWidth, stageW - inset - rightSide) });
    candidates.push({ left, top, width: maxWidth });
    const fit = candidates.find((candidate) => candidate.width >= 140 && candidate.left >= inset && !hits(candidate.left, candidate.top, candidate.width));
    if (fit) {
      left = fit.left;
      top = fit.top;
      width = fit.width;
    }
  }
  width = Math.min(width, stageW * 0.88, stageW - inset * 2);
  left = Math.max(inset, Math.min(left, stageW - inset - width));
  const lowest = Math.max(inset, contentBottom - PHONE_HEIGHT - inset);
  top = Math.max(inset, Math.min(top, lowest));
  return { left, top, width };
}

/** Cover-fit on desktop. On a phone, scale the house itself to at most 62svh and park the story subjects in frame. */
export function stageLayout(
  beat: number,
  stageW: number,
  stageH: number,
  viewportW: number,
  viewportH: number,
  plates: OverlayBeat[],
): StageLayout {
  const narrow = viewportW <= 600;
  const plate = plates[Math.min(5, Math.max(0, beat))];
  if (!narrow) {
    const scale = Math.max(stageW / 1440, stageH / 900);
    const offsetX = (stageW - 1440 * scale) / 2;
    const offsetY = (stageH - 900 * scale) / 2;
    const phone = desktopPhone(beat, stageW, stageH, scale, offsetX, offsetY, plate);
    return {
      scale,
      offsetX,
      offsetY,
      labelScale: 1,
      narrow,
      frame: null,
      contentBottom: stageH,
      phone,
      unknown: null,
    };
  }

  const content = PLATE_CONTENT[Math.min(5, Math.max(0, beat))];
  const contentH = Math.max(1, content.bottom - content.top);
  const maxH = Math.min(stageH, viewportH * (viewportH < 760 ? 0.54 : 0.62));
  let scale = maxH / contentH;
  if (beat === 4) {
    // The family and unknown labels are at opposite ends of the entry. Zoom out
    // until both sit inside a 12px inset. The plate stays under its height cap.
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const focus = recognitionFocus(plate, scale);
      const span = (focus.labelRight - focus.labelLeft) * scale;
      if (span <= stageW - 24) break;
      scale *= (stageW - 24) / span;
    }
    scale = Math.max(scale, Math.min(maxH / contentH, 0.32));
  }
  const offsetY = -content.top * scale;
  const contentBottom = offsetY + content.bottom * scale;
  const robotX = project(plate.robot)[0];
  let offsetX = clampOffset(stageW * 0.5 - robotX * scale, stageW, scale);

  if (beat === 4) {
    const focus = recognitionFocus(plate, scale);
    const marginFor = (left: number, right: number) => {
      const span = (right - left) * scale;
      if (span + 48 <= stageW) return 24;
      if (span + 24 <= stageW) return Math.max(12, (stageW - span) / 2);
      return Math.max(0, (stageW - span) / 2);
    };
    const groupSpan = (focus.groupRight - focus.groupLeft) * scale;
    const useLabels = groupSpan + 48 > stageW;
    const left = useLabels ? focus.labelLeft : focus.groupLeft;
    const right = useLabels ? focus.labelRight : focus.groupRight;
    const margin = marginFor(left, right);
    const span = (right - left) * scale;
    let next = stageW / 2 - ((left + right) / 2) * scale;
    const leftEdge = next + left * scale;
    if (leftEdge < margin) next += margin - leftEdge;
    if (next + right * scale > stageW - margin) next -= next + right * scale - (stageW - margin);
    if (span >= stageW) next = (stageW - span) / 2 - left * scale;
    const clamped = clampOffset(next, stageW, scale);
    const labelsFit = (value: number) => {
      const screenLeft = value + focus.labelLeft * scale;
      const screenRight = value + focus.labelRight * scale;
      return screenLeft >= -1 && screenRight <= stageW + 1;
    };
    offsetX = labelsFit(clamped) ? clamped : next;
  }

  const unknown = beat === 5 ? personBox(plate.people.unknown.head, plate.people.unknown.foot, 1 / scale) : null;
  const phone = placePhone(beat, stageW, scale, offsetX, offsetY, contentBottom, unknown);
  return {
    scale,
    offsetX,
    offsetY,
    labelScale: 1 / scale,
    narrow,
    frame: frameFor(offsetX, offsetY, scale, stageW, contentBottom, content),
    contentBottom,
    phone: { left: phone.left, right: null, top: phone.top, width: phone.width },
    unknown,
  };
}

/**
 * Copy sits 24px under the plate fade. On a short phone the dashes follow the
 * copy in normal flow. On a taller phone they stay at the bottom when that
 * leaves 20px clear, and move up only when it would not.
 */
export function placeCopy(contentBottom: number, copyHeight: number, stageH: number, short = false) {
  const top = contentBottom + 24;
  const bottom = top + copyHeight;
  if (short) {
    return { top: null as number | null, bottom: null as number | null, fade: contentBottom, stepsTop: null as number | null, flow: true };
  }
  if (bottom <= stageH - 2) {
    const stepsAtBottom = stageH - 28;
    const stepsTop = stepsAtBottom - bottom >= 20 ? null : bottom + 20;
    return { top, bottom: null as number | null, fade: contentBottom, stepsTop, flow: false };
  }
  const pinnedTop = Math.max(16, stageH - 64 - copyHeight);
  return { top: null as number | null, bottom: 64, fade: Math.min(contentBottom, pinnedTop), stepsTop: null as number | null, flow: false };
}

export function framesEqual(a: Frame | null, b: Frame | null) {
  if (a === b) return true;
  if (!a || !b) return false;
  return Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.right - b.right) < 0.5 && Math.abs(a.bottom - b.bottom) < 0.5;
}
