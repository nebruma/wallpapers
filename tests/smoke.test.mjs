import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const expected = [
  ["nebruma-dark-desktop-4k", 3840, 2160],
  ["nebruma-dark-ultrawide", 3440, 1440],
  ["nebruma-dark-mobile", 1290, 2796],
  ["nebruma-dark-minimal-4k", 3840, 2160],
  ["nebruma-light-desktop-4k", 3840, 2160],
  ["nebruma-light-ultrawide", 3440, 1440],
  ["nebruma-light-mobile", 1290, 2796],
  ["nebruma-light-minimal-4k", 3840, 2160],
];

for (const [stem, w, h] of expected) {
  test(`${stem}: SVG and PNG exist and match dimensions`, () => {
    const svgPath = join(root, "svg", `${stem}.svg`);
    const pngPath = join(root, "png", `${stem}.png`);
    assert.ok(existsSync(svgPath), `missing ${svgPath}`);
    assert.ok(existsSync(pngPath), `missing ${pngPath}`);

    const svg = readFileSync(svgPath, "utf8");
    assert.match(svg, new RegExp(`viewBox="0 0 ${w} ${h}"`));
    assert.doesNotMatch(svg, /undefined|NaN/);

    const buf = readFileSync(pngPath);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "valid PNG header");
    assert.equal(buf.readUInt32BE(16), w, "PNG width");
    assert.equal(buf.readUInt32BE(20), h, "PNG height");
    assert.ok(statSync(pngPath).size > 10_000, "PNG is non-trivial");
  });
}
