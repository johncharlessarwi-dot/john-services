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
}
