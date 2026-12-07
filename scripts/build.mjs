// Generates Nebruma desktop, ultrawide and mobile wallpapers (SVG + PNG) from @nebruma/palette.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svgDir = join(root, "svg");
const pngDir = join(root, "png");
mkdirSync(svgDir, { recursive: true });
mkdirSync(pngDir, { recursive: true });

// Extract inner SVG defs & body from assets/logo.svg so it embeds cleanly inside wallpaper SVGs.
const logoSvg = readFileSync(join(root, "assets", "logo.svg"), "utf8");
const logoInner = logoSvg
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "")
  .replace(/<title[^>]*>.*?<\/title>\s*/s, "")
  .replace(/<desc[^>]*>.*?<\/desc>\s*/s, "");

// Deterministic PRNG for starfield so builds are reproducible.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VARIANTS = [
  { id: "desktop-4k", width: 3840, height: 2160, logoScale: 1.55, logoYRatio: 0.50, withLogo: true, stars: 160 },
  { id: "ultrawide", width: 3440, height: 1440, logoScale: 1.22, logoYRatio: 0.50, withLogo: true, stars: 140 },
  { id: "mobile", width: 1290, height: 2796, logoScale: 1.32, logoYRatio: 0.58, withLogo: true, stars: 120 },
  { id: "minimal-4k", width: 3840, height: 2160, logoScale: 0, logoYRatio: 0.50, withLogo: false, stars: 180 },
];

function buildSvg(f, v) {
  const c = f.colors;
  const dark = f.dark;
  const rng = mulberry32(v.width * 31 + v.height * 17 + (dark ? 1 : 2));

  const bgTop = dark ? c.crust : c.base;
  const bgMid = c.base;
  const bgBot = dark ? c.mantle : c.mantle;

  const glow1 = dark ? c.nebula : mix(c.nebula, c.base, 0.35);
  const glow2 = dark ? c.comet : mix(c.comet, c.base, 0.40);
  const glow3 = dark ? c.nova : mix(c.nova, c.base, 0.42);
  const glow4 = dark ? c.pink : mix(c.pink, c.base, 0.40);

  const gOpacity1 = dark ? "0.22" : "0.14";
  const gOpacity2 = dark ? "0.14" : "0.10";
  const gOpacity3 = dark ? "0.14" : "0.10";
  const gOpacity4 = dark ? "0.13" : "0.09";

  const starColors = [c.bright, c.sky, c.lavender, c.sun, c.pink, c.comet];
  const stars = [];
  for (let i = 0; i < v.stars; i++) {
    const x = (rng() * v.width).toFixed(1);
    const y = (rng() * v.height).toFixed(1);
    const r = (0.7 + rng() * 2.1).toFixed(2);
    const op = ((dark ? 0.16 : 0.12) + rng() * (dark ? 0.65 : 0.35)).toFixed(2);
    const col = starColors[Math.floor(rng() * starColors.length)];
    stars.push(`    <circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`);
  }

  // Subtle orbital arcs
  const cx = v.width / 2;
  const cy = v.height * v.logoYRatio;
  const r1 = Math.min(v.width, v.height) * 0.36;
  const r2 = Math.min(v.width, v.height) * 0.50;
  const ringColor = dark ? c.surface2 : c.surface2;
  const ringOpacity = dark ? "0.35" : "0.45";

  let logoBlock = "";
  if (v.withLogo) {
    const lw = 408 * v.logoScale;
    const lh = 434 * v.logoScale;
    const tx = (cx - lw / 2).toFixed(1);
    const ty = (cy - lh / 2).toFixed(1);
    logoBlock = `
  <g transform="translate(${tx} ${ty}) scale(${v.logoScale})">
    <svg x="-4" y="0" width="408" height="434" viewBox="-4 0 408 434" overflow="visible">
${logoInner}
    </svg>
  </g>`;
  }

  return `<!-- ${theme.name} ${f.name} wallpaper (${v.id}, ${v.width}x${v.height}). Palette v${version}. -->
<svg xmlns="http://www.w3.org/2000/svg" width="${v.width}" height="${v.height}" viewBox="0 0 ${v.width} ${v.height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="52%" stop-color="${bgMid}"/>
      <stop offset="100%" stop-color="${bgBot}"/>
    </linearGradient>
    <radialGradient id="nebula-a" cx="28%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${glow1}" stop-opacity="${gOpacity1}"/>
      <stop offset="100%" stop-color="${glow1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebula-b" cx="76%" cy="26%" r="44%">
      <stop offset="0%" stop-color="${glow2}" stop-opacity="${gOpacity2}"/>
      <stop offset="100%" stop-color="${glow2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebula-c" cx="55%" cy="68%" r="40%">
      <stop offset="0%" stop-color="${glow3}" stop-opacity="${gOpacity3}"/>
      <stop offset="100%" stop-color="${glow3}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebula-d" cx="46%" cy="${Math.round(v.logoYRatio * 100)}%" r="32%">
      <stop offset="0%" stop-color="${glow4}" stop-opacity="${gOpacity4}"/>
      <stop offset="100%" stop-color="${glow4}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${v.width}" height="${v.height}" fill="url(#bg)"/>
  <rect width="${v.width}" height="${v.height}" fill="url(#nebula-a)"/>
  <rect width="${v.width}" height="${v.height}" fill="url(#nebula-b)"/>
  <rect width="${v.width}" height="${v.height}" fill="url(#nebula-c)"/>
  <rect width="${v.width}" height="${v.height}" fill="url(#nebula-d)"/>
  <g fill="none" stroke="${ringColor}" stroke-width="1.5" opacity="${ringOpacity}">
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r1.toFixed(1)}" stroke-dasharray="6 10"/>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r2.toFixed(1)}" opacity="0.55"/>
  </g>
  <g>
${stars.join("\n")}
  </g>${logoBlock}
</svg>
`;
}

const manifest = [];
for (const f of flavorList) {
  for (const v of VARIANTS) {
    const stem = `${theme.id}-${f.id}-${v.id}`;
    const svgPath = join(svgDir, `${stem}.svg`);
    writeFileSync(svgPath, buildSvg(f, v));
    manifest.push({
      stem,
      flavor: f.id,
      dark: f.dark,
      width: v.width,
      height: v.height,
      logoScale: v.logoScale,
      logoYRatio: v.logoYRatio,
      withLogo: v.withLogo,
      stars: v.stars,
      colors: f.colors,
      pngPath: join(pngDir, `${stem}.png`),
    });
  }
}

// Render crisp high-resolution PNGs with Python PIL (smooth radial nebula + starfield + composited high-res logo).
const pyScript = `
import json, math, sys
from PIL import Image, ImageDraw, ImageFilter

cfg = json.loads(sys.stdin.read())
logo_src = Image.open(cfg["logoPng"]).convert("RGBA")

def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def mulberry32(seed):
    a = seed & 0xffffffff
    def nxt():
        nonlocal a
        a = (a + 0x6d2b79f5) & 0xffffffff
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xffffffff
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xffffffff)) ^ t
        return ((t ^ (t >> 14)) & 0xffffffff) / 4294967296.0
    return nxt

def render_glow(w, h, cx_f, cy_f, r_f, color_hex, alpha_max):
    # Render at 1/8 scale for buttery-smooth, fast radial gradient, then bicubic upscale
    sw, sh = max(64, w // 8), max(64, h // 8)
    rgb = hex_rgb(color_hex)
    cx, cy = sw * cx_f, sh * cy_f
    rad = max(sw, sh) * r_f
    img = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    px = img.load()
    for y in range(sh):
        dy = y - cy
        for x in range(sw):
            dx = x - cx
            d = math.hypot(dx, dy) / rad
            if d < 1.0:
                falloff = (1.0 - d * d) ** 2
                a = int(round(255 * alpha_max * falloff))
                if a > 0:
                    px[x, y] = (rgb[0], rgb[1], rgb[2], a)
    return img.resize((w, h), Image.Resampling.BICUBIC)

for item in cfg["items"]:
    w, h = item["width"], item["height"]
    c = item["colors"]
    dark = item["dark"]

    # Vertical gradient base at small height, resized smoothly
    top = hex_rgb(c["crust"] if dark else c["base"])
    mid = hex_rgb(c["base"])
    bot = hex_rgb(c["mantle"])
    strip = Image.new("RGBA", (1, 256))
    spx = strip.load()
    for y in range(256):
        t = y / 255.0
        if t < 0.52:
            k = t / 0.52
            col = tuple(int(round(top[i] + (mid[i] - top[i]) * k)) for i in range(3))
        else:
            k = (t - 0.52) / 0.48
            col = tuple(int(round(mid[i] + (bot[i] - mid[i]) * k)) for i in range(3))
        spx[0, y] = (*col, 255)
    canvas = strip.resize((w, h), Image.Resampling.BICUBIC)

    # Radial nebula glows
    glows = [
        (0.28, 0.32, 0.50, c["nebula"], 0.22 if dark else 0.13),
        (0.76, 0.26, 0.44, c["comet"],  0.14 if dark else 0.09),
        (0.55, 0.68, 0.40, c["nova"],   0.14 if dark else 0.09),
        (0.48, item["logoYRatio"], 0.32, c["pink"], 0.14 if dark else 0.09),
    ]
    for gcx, gcy, gr, gcol, ga in glows:
        layer = render_glow(w, h, gcx, gcy, gr, gcol, ga)
        canvas = Image.alpha_composite(canvas, layer)

    # Subtle orbital rings + starfield
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = w / 2.0, h * item["logoYRatio"]
    r1 = min(w, h) * 0.36
    r2 = min(w, h) * 0.50
    rc = hex_rgb(c["surface2"])
    draw.ellipse((cx - r1, cy - r1, cx + r1, cy + r1), outline=(*rc, 85 if dark else 110), width=2)
    draw.ellipse((cx - r2, cy - r2, cx + r2, cy + r2), outline=(*rc, 48 if dark else 65), width=2)

    rng = mulberry32(w * 31 + h * 17 + (1 if dark else 2))
    star_palette = [hex_rgb(c[k]) for k in ("bright", "sky", "lavender", "sun", "pink", "comet")]
    for _ in range(item["stars"]):
        sx = rng() * w
        sy = rng() * h
        sr = 0.9 + rng() * 2.3
        op = int(round(255 * ((0.18 if dark else 0.12) + rng() * (0.65 if dark else 0.35))))
        sc = star_palette[int(rng() * len(star_palette))]
        draw.ellipse((sx - sr, sy - sr, sx + sr, sy + sr), fill=(*sc, op))
    canvas = Image.alpha_composite(canvas, overlay)

    if item["withLogo"]:
        target_h = int(round(434 * item["logoScale"]))
        lw, lh = logo_src.size
        target_w = int(round(lw * (target_h / lh)))
        resized = logo_src.resize((target_w, target_h), Image.Resampling.LANCZOS)
        lx = int(round(cx - target_w / 2))
        ly = int(round(cy - target_h / 2))
        canvas.alpha_composite(resized, (lx, ly))

    canvas.convert("RGB").save(item["pngPath"], "PNG", optimize=True)
`;

execFileSync("python3", ["-c", pyScript], {
  input: JSON.stringify({ logoPng: join(root, "assets", "logo.png"), items: manifest }),
  stdio: ["pipe", "inherit", "inherit"],
});

console.log(`wallpapers: wrote ${manifest.length} SVGs and ${manifest.length} PNGs (palette v${version})`);
