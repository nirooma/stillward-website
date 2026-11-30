import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONTACT_EMAIL, contactHref } from "./site.ts";

describe("contact address", () => {
  it("builds every mailto from the one constant", () => {
    assert.equal(CONTACT_EMAIL, "hello@example.com");
    const href = contactHref();
    assert.ok(href.startsWith(`mailto:${CONTACT_EMAIL}?`));
    assert.equal(href.includes(CONTACT_EMAIL), true);
    assert.equal(contactHref("Stillward terms").includes("Stillward%20terms"), true);
  });
});
