// Run with: npm test (node --test). No dependencies needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGameUrl } from "../src/game-url.ts";

const TOKEN = "test-header.test-payload.test-signature";

test("the token travels after '#', which browsers never send to a server", () => {
  const url = new URL(buildGameUrl("https://coho.mabus.ai", TOKEN));
  assert.equal(url.search, "", "nothing in the query string");
  assert.equal(new URLSearchParams(url.hash.slice(1)).get("matrixToken"), TOKEN);
  // What a server would see in its request line: path + query only.
  assert.ok(!(url.pathname + url.search).includes(TOKEN));
});

test("a base with a path or an old fragment keeps one clean fragment", () => {
  assert.equal(
    buildGameUrl("https://example.org/game#old", "a.b.c"),
    "https://example.org/game#matrixToken=a.b.c",
  );
});

test("the token is URL-encoded", () => {
  const url = buildGameUrl("https://example.org/", "a+b/c=");
  assert.ok(url.endsWith("#matrixToken=a%2Bb%2Fc%3D"));
});
