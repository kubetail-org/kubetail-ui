---
title: Let a theme point a status color at another step
date: 2026-12-29
scope: styling
status: Accepted
---

# Let a theme point a status color at another step

## Context

[Generate status color scales from a seed per mode](2026-12-16-generate-status-color-scales-from-a-seed-per-mode.md) makes each seed one step of its scale, the step from 300 to 800 closest to its lightness, and points `--<tone>` at that step. This ADR replaces that last part.

Kubetail Desktop's dark destructive seed, `#f87171`, lands on 400. Its foreground was a near-black, unlike light mode and the default theme, where text on destructive is white. White on 400 gives about 2.9:1, so a white foreground needs a darker destructive, such as 600 (`#c34146`).

## Decision

Each theme in `scripts/gen-status-scales.ts` may set `steps`, the step `--<tone>` points at per tone and mode where it isn't the seed's. The seed still builds the scale and stays at its own step. Kubetail Desktop sets `steps: { destructive: { dark: 600 } }`, and its dark `--destructive-foreground` is white.

## Alternatives considered

**Move the seed to the step's color.** Seeding dark destructive with 600's color points `--destructive` at 600, but the seed leaves 400, which takes the scale's recipe instead of `#f87171` (`#ef7675`). Choosing where `--<tone>` points shouldn't change the scale.

**Make every seed the 500 and give each tone a step.** "Pick the 500" is easier to explain, but a 500 can't reproduce the design's colors. Desktop light and dark warning have nearly the same 500 and different 300s (`#eab308` and `#fbbf24`), and amber's and blue's 500s can't hold their tones' chroma in sRGB. With the recipe retuned, design colors still moved by up to about 3 (OKLab × 100), and each tone would need a step anyway.

## Consequences

Moving `--<tone>` is one setting and leaves every step's color alone. `--<tone>` is no longer always the seed, so the seed hex in the script isn't always the tone's color: the generated comment on `--<tone>` gives the step's hex.

Text that uses `text-<tone>` follows the step. Kubetail Desktop's dark destructive badge text, 600 on 950, is 3.04:1, below WCAG AA. The script reports it.
