import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

for (const file of ["index.tsx", "services.tsx"]) {
  const source = readFileSync(join(root, "..", "pages", file), "utf8");

  test(file + " provides keyboard skip navigation to a focusable main landmark", () => {
    assert.match(source, /href="#main-content"/);
    assert.match(source, /<main id="main-content" tabIndex=\{-1\}[^>]*>/);
  });

  test(file + " provides a search description and social preview metadata", () => {
    assert.match(source, /<meta name="description" content="[^"]{40,}"/);
    assert.match(source, /<meta property="og:title" content="[^"]+"/);
    assert.match(source, /<meta property="og:description" content="[^"]{40,}"/);
    assert.match(source, /<meta property="og:type" content="website"/);
  });
}
