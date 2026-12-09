import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  FLOOR_CLIP,
  labelScreenWidth,
  personBox,
  placeCopy,
  placeLabel,
  pointInFloor,
  project,
  stageLayout,
  type OverlayBeat,
} from "./capabilities-layout.ts";

const overlay = JSON.parse(readFileSync(new URL("../content/capabilities-overlay.json", import.meta.url), "utf8")) as Record<string, OverlayBeat>;
const plates = ["b1", "b2", "b3", "b4", "b5", "b6"].map((key) => overlay[key]);

function screenBox(worldLeft: number, worldRight: number, offsetX: number, scale: number) {
  return { left: offsetX + worldLeft * scale, right: offsetX + worldRight * scale };
}

describe("capabilities stage layout", () => {
  it("keeps the lidar wedge inside the apartment", () => {
    assert.equal(pointInFloor(679.7, 334.7), true);
    assert.equal(pointInFloor(380, 205), false);
    assert.equal(pointInFloor(420, 210), false);
    assert.equal(pointInFloor(700, 820), false);
    const polygon = FLOOR_CLIP.split(" ").map((pair) => pair.split(",").map(Number));
    assert.equal(polygon.length >= 8, true);
    const scans = (overlay.b2 as OverlayBeat & { scans: ([number, number] | null)[][] }).scans.flat().filter(Boolean) as [number, number][];
    for (const point of scans) {
      const [x, y] = project(point);
      assert.equal(pointInFloor(x, y), true);
    }
  });

  it("sizes the phone plate to the house and leaves the copy 24px under the fade", () => {
    for (const beat of [0, 1, 3, 5]) {
      const layout = stageLayout(beat, 390, 788, 390, 844, plates);
      assert.ok(Math.abs(layout.contentBottom - 844 * 0.62) < 1, `beat ${beat} plate ${layout.contentBottom}`);
      const copy = placeCopy(layout.contentBottom, 180, 788);
      assert.equal(copy.top, layout.contentBottom + 24);
      assert.equal(copy.bottom, null);
    }
  });

  it("pins the copy when the plate already fills the stage", () => {
    const copy = placeCopy(700, 200, 760);
    assert.equal(copy.top, null);
    assert.equal(copy.bottom, 64);
  });

  it("keeps a tight phone copy 24px under the fade", () => {
    const copy = placeCopy(459, 187, 684);
    assert.equal(copy.top, 483);
    assert.equal(copy.bottom, null);
    assert.equal(copy.flow, false);
  });

  it("caps short phones at 54svh and lets the dashes follow the copy", () => {
    for (const beat of [0, 1, 3, 5]) {
      const layout = stageLayout(beat, 360, 684, 360, 740, plates);
      assert.ok(Math.abs(layout.contentBottom - 740 * 0.54) < 1, `beat ${beat} plate ${layout.contentBottom}`);
    }
    const flow = placeCopy(400, 180, 684, true);
    assert.equal(flow.flow, true);
    assert.equal(flow.top, null);
    assert.equal(flow.stepsTop, null);
    const tall = stageLayout(1, 1440, 836, 1440, 900, plates);
    assert.equal(tall.narrow, false);
    assert.equal(tall.scale, Math.max(1440 / 1440, 836 / 900));
  });

  it("keeps the desktop alert off the unknown frame at 1024 and 1920", () => {
    for (const [width, height, stageH] of [
      [1024, 768, 704],
      [1440, 900, 836],
      [1920, 1080, 1016],
    ] as const) {
      const layout = stageLayout(5, width, stageH, width, height, plates);
      const frame = personBox(plates[5].people.unknown.head, plates[5].people.unknown.foot, 1);
      const screen = {
        left: layout.offsetX + frame.left * layout.scale,
        right: layout.offsetX + frame.right * layout.scale,
        top: layout.offsetY + frame.top * layout.scale,
        bottom: layout.offsetY + frame.bottom * layout.scale,
      };
      const right = layout.phone.right ?? 24;
      const phone = { left: width - right - 300, top: layout.phone.top, right: width - right, bottom: layout.phone.top + 96 };
      const overlaps = phone.left < screen.right && phone.right > screen.left && phone.top < screen.bottom && phone.bottom > screen.top;
      assert.equal(overlaps, false, `alert overlaps unknown at ${width}`);
      assert.ok(layout.phone.top >= 24);
    }
  });

  it("keeps both recognition labels on screen at 390 and 360", () => {
    for (const [width, height, stageH] of [
      [390, 844, 788],
      [360, 740, 684],
    ] as const) {
      const layout = stageLayout(4, width, stageH, width, height, plates);
      const focus = personBox(plates[4].people.family.head, plates[4].people.family.foot, layout.labelScale);
      const unknown = personBox(plates[4].people.unknown.head, plates[4].people.unknown.foot, layout.labelScale);
      const family = screenBox(focus.left - 6, focus.left + labelScreenWidth("FAMILY") / layout.scale, layout.offsetX, layout.scale);
      const stranger = screenBox(unknown.left - 6, unknown.left + labelScreenWidth("UNKNOWN") / layout.scale, layout.offsetX, layout.scale);
      assert.ok(family.left >= 11.5, `family left ${family.left} at ${width}`);
      assert.ok(stranger.right <= width - 11.5, `unknown right ${stranger.right} at ${width}`);
      assert.ok(family.right <= width - 11.5);
      assert.ok(stranger.left >= 11.5);
      const cap = height < 760 ? 0.54 : 0.62;
      assert.ok(layout.contentBottom <= height * cap + 1, `plate ${layout.contentBottom} above ${cap}svh`);
    }
  });

  it("keeps the beat 6 alert inside the plate and off the unknown frame", () => {
    for (const [width, height, stageH] of [
      [390, 844, 788],
      [360, 740, 684],
    ] as const) {
      const layout = stageLayout(5, width, stageH, width, height, plates);
      const phone = layout.phone;
      assert.ok(phone.left !== null && phone.width !== null);
      assert.ok(phone.top >= 12);
      assert.ok(phone.left >= 12);
      assert.ok(phone.left + phone.width <= width - 12);
      assert.ok(phone.width <= width * 0.88 + 0.5);
      assert.ok(layout.unknown);
      const frame = {
        left: layout.offsetX + layout.unknown.left * layout.scale,
        right: layout.offsetX + layout.unknown.right * layout.scale,
        top: layout.offsetY + layout.unknown.top * layout.scale,
        bottom: layout.offsetY + layout.unknown.bottom * layout.scale,
      };
      const overlaps = phone.left < frame.right && phone.left + phone.width > frame.left && phone.top < frame.bottom && phone.top + 96 > frame.top;
      assert.equal(overlaps, false, `alert overlaps unknown at ${width}`);
    }
  });

  it("flips a label that crosses the right edge and pulls one back from the left", () => {
    const frame = { left: 20, top: 10, right: 300, bottom: 400 };
    const flipped = placeLabel({ x: 280, y: 40, anchor: "start", width: 80, height: 12, ascent: 9, frame });
    assert.equal(flipped.anchor, "end");
    assert.ok(flipped.x - 80 >= frame.left);
    assert.ok(flipped.x <= frame.right);
    const shifted = placeLabel({ x: 4, y: 40, anchor: "start", width: 70, height: 12, ascent: 9, frame });
    assert.equal(shifted.anchor, "start");
    assert.ok(shifted.x - 6 >= frame.left - 0.1);
  });
});
