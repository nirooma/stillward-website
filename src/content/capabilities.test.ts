import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { capabilities } from "./capabilities.ts";

describe("capabilities copy", () => {
  it("keeps the four pillars and leaves specs out", () => {
    assert.deepEqual(
      capabilities.pillars.map((pillar) => pillar.title),
      ["Knows what matters.", "Sees in the dark.", "Family or stranger.", "Only when it matters."],
    );
    const text = JSON.stringify(capabilities);
    for (const banned of ["dB", "loud", "87", "CBS", "price", "$", "Hz", "certif"]) {
      assert.equal(text.toLowerCase().includes(banned.toLowerCase()), false, banned);
    }
    assert.equal("image" in capabilities.pillars[0], false);
  });
});
