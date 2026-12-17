import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const base = process.argv[2] ?? "public";
const frames = new Set();
for (const name of ["key", "even", "odd", "fine"]) {
  const bytes = readFileSync(base + "/motion/" + name + ".bin");
  for (let n = 0; n < bytes.length;) {
    const id = bytes.readUInt8(n);
    const size = bytes.readUInt32LE(n + 1);
    n += 5;
    assert(id <= 120 && !frames.has(id));
    assert(n + size <= bytes.length);
    assert.equal(bytes.toString("ascii", n + 8, n + 12), "WEBP");
    assert.equal(bytes.readUInt32LE(n + 4) + 8, size);
    frames.add(id);
    n += size;
  }
}
assert.equal(frames.size, 121);
for (const f of [
  "images/handling.webp",
  "images/terminal.webp",
  "images/vessel.webp",
  "motion/truck.webp",
  "motion/overhead.webp",
  "mark.svg",
])
  assert(existsSync(base + "/" + f));
if (base === "out") {
  const doc = readFileSync("out/index.html", "utf8");
  assert(doc.includes("Freight") && doc.includes("Get a quote"));
  assert(!doc.includes("qa.html"));
  for (const [, file] of doc.matchAll(
    /(?:src|href)="(\/_next\/static\/[^"?]+)/g,
  ))
    assert(existsSync("out" + file));
}
console.log(
  "Passed. All 121 motion frames and local assets checked in " + base + ".",
);
