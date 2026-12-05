import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALERT_CARD, beatIndex, boxesIntersect, planTags, routeProgress, scrollProgress, tagBox, tagFitsPlan } from "./floor-plan.ts";

describe("floor plan scroll mapping", () => {
  it("starts at the Post and finishes back on the Post", () => {
    assert.equal(routeProgress(0), 0);
    assert.equal(routeProgress(1), 1);
    assert.equal(beatIndex(0), 0);
    assert.equal(beatIndex(1), 5);
  });

  it("holds at the stair edge and at the front door", () => {
    assert.equal(routeProgress(0.36), routeProgress(0.46));
    assert.equal(routeProgress(0.4), 0.268);
    assert.equal(routeProgress(0.7), routeProgress(0.84));
    assert.equal(routeProgress(0.8), 0.713);
  });

  it("changes beats on the prototype boundaries", () => {
    assert.equal(beatIndex(0.13), 0);
    assert.equal(beatIndex(0.14), 1);
    assert.equal(beatIndex(0.35), 1);
    assert.equal(beatIndex(0.36), 2);
    assert.equal(beatIndex(0.46), 3);
    assert.equal(beatIndex(0.58), 4);
    assert.equal(beatIndex(0.7), 5);
  });

  it("keeps every label clear of the alert card at desktop and phone widths", () => {
    const card = { x: ALERT_CARD.x, y: ALERT_CARD.y, width: ALERT_CARD.width, height: ALERT_CARD.height };
    for (const planWidth of [644, 346]) {
      for (const tag of Object.values(planTags)) {
        const box = tagBox(tag, planWidth);
        assert.equal(boxesIntersect(box, card), false, `${tag.text} hits the alert at ${planWidth}px`);
        assert.equal(tagFitsPlan(box), true, `${tag.text} is clipped at ${planWidth}px`);
      }
    }
  });

  it("maps a sticky section from its viewport top", () => {
    assert.equal(scrollProgress(0, 1000), 0);
    assert.equal(scrollProgress(-500, 1000), 0.5);
    assert.equal(scrollProgress(-1000, 1000), 1);
    assert.equal(scrollProgress(40, 1000), 0);
  });
});
