import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { capabilities } from "./capabilities.ts";

describe("capabilities copy", () => {
  it("keeps the six floor-plan beats and leaves specs out", () => {
    assert.deepEqual(
      capabilities.steps.map((step) => step.title),
      [
        "Leaves the Post.",
        "Maps every room in the dark.",
        "Stops at the edge.",
        "Knows what matters.",
        "Family or stranger.",
        "Only when it matters.",
      ],
    );
    const text = JSON.stringify(capabilities);
    for (const banned of ["dB", "loud", "87", "CBS", "price", "$", "Hz", "certif"]) {
      assert.equal(text.toLowerCase().includes(banned.toLowerCase()), false, banned);
    }
    assert.equal(text.includes("360°"), true);
  });
});