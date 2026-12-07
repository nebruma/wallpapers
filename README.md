<p align="center">
  <img src="assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

<h1 align="center">Nebruma Wallpapers</h1>

Desktop, ultrawide and mobile wallpapers generated from [`@nebruma/palette`](https://github.com/nebruma/palette) and the Nebruma arches emblem, in both **Nebruma Dark** (`#0d0c16`) and **Nebruma Light** (`#f5f3fa`).

## Included wallpapers

| Variant | Resolution | Dark | Light |
| --- | --- | --- | --- |
| Desktop 4K | `3840 × 2160` | [PNG](png/nebruma-dark-desktop-4k.png) · [SVG](svg/nebruma-dark-desktop-4k.svg) | [PNG](png/nebruma-light-desktop-4k.png) · [SVG](svg/nebruma-light-desktop-4k.svg) |
| Ultrawide | `3440 × 1440` | [PNG](png/nebruma-dark-ultrawide.png) · [SVG](svg/nebruma-dark-ultrawide.svg) | [PNG](png/nebruma-light-ultrawide.png) · [SVG](svg/nebruma-light-ultrawide.svg) |
| Mobile | `1290 × 2796` | [PNG](png/nebruma-dark-mobile.png) · [SVG](svg/nebruma-dark-mobile.svg) | [PNG](png/nebruma-light-mobile.png) · [SVG](svg/nebruma-light-mobile.svg) |
| Minimal 4K (no logo) | `3840 × 2160` | [PNG](png/nebruma-dark-minimal-4k.png) · [SVG](svg/nebruma-dark-minimal-4k.svg) | [PNG](png/nebruma-light-minimal-4k.png) · [SVG](svg/nebruma-light-minimal-4k.svg) |

## Develop

Requires Node.js ≥ 20 and Python 3 with Pillow (`PIL`) to rasterise the PNGs.

```sh
npm install
npm run build   # regenerate svg/ and png/
npm test        # validate dimensions and headers
```

## Licence

MIT
