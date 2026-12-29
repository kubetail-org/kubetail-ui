---
title: Generate status color scales from a seed per mode
date: 2026-12-16
scope: styling
status: Accepted
amended_by: 2026-12-29-let-a-theme-point-a-status-color-at-another-step.md
---

# Generate status color scales from a seed per mode

## Context

Status badges took their opaque fills and borders from special-purpose variables, `--<tone>-fill`, `--<tone>-fill-hover` and `--<tone>-border`, each written as `oklch(from var(--<tone>) L calc(c * K) h)` per mode and theme. Every new role (a hover, a stronger fill for an alert) meant a new variable in each mode of every theme and in Figma. CSS cannot tell how much chroma sRGB holds at a lightness, so the light destructive and info tints had smaller `K` values fitted by hand, and Figma's hex values were rendered and copied by hand whenever a tone changed. The default theme defined only `--destructive`, so `text-success`, `text-warning` and `text-info` had no color there.

The Kubetail Desktop design picks its dark-mode tones (`#57d362`, `#fbbf24`, `#f87171`, `#60a5fa`) on their own, with hues a few degrees off the light tones, and gives its tints a fixed lightness and a share of the tone's chroma: fill `L 0.97 c×0.18`, hover `L 0.93 c×0.3` and border `L 0.86 c×0.45` in light mode, fill `L 0.27 c×0.22` and border `L 0.4 c×0.4` in dark mode. The dark tints are muted, far from the gamut's edge.

## Decision

Each status tone has a Tailwind-style scale, `--<tone>-50` to `--<tone>-950`, mapped to `--color-<tone>-<step>` in `@theme inline` so classes such as `bg-success-50` work. Each mode has a scale of its own, from its own seed: `:root` holds the light seed's and `.dark` the dark seed's. Both run from pale (`50`) to deep (`950`), so components still pick steps per mode with `dark:`.

`scripts/gen-status-scales.ts` writes the scales from a light and a dark seed per tone and theme, as literal `oklch()` values with a hex comment, between `@generated status-scales` markers in `src/index.css` and `src/themes/desktop.css`. The seed becomes the step from `300` to `800` closest to its lightness, and `--<tone>` points at it. Every other step has a fixed lightness, Tailwind v4's with `100`, `200` and `900` moved to the design's tint lightnesses, and a fixed share of the seed's chroma, with the seed's hue. A step sRGB can't hold gets the most chroma it can, so no tint needs a hand-fitted share. `pnpm lint` runs the script with `--check`, and the script prints each tone's text contrast on its badge fill in both modes.

The badge uses `50`/`200` in light mode and `950`/`900` in dark mode, which give the design's tints. Link badges underline on hover in both modes: the scale has no step at the design's dark hover lightness.

## Alternatives considered

**One scale for both modes, from one seed** (this ADR's first version). Tailwind's palette works that way, and Figma would need one hex per step. But `--<tone>` in dark mode had to be the mirrored step of the light seed's scale, which can't give the design's dark tones, and a Tailwind-like scale is saturated at `900` and `950`, where the design's dark tints are muted.

**One scale from two seeds**, the light tints from the light seed and the dark ones from the dark seed. Fixed across modes, but the hue would wander along a scale (info by ten degrees) and the steps between the seeds would have no clear rule.

**Relative color syntax in CSS** (`--color-success-50: oklch(from var(--success) 0.97 calc(c * K) h)`). A theme would change one variable and the scale would follow at runtime, but CSS can't fit a step into sRGB, so strong tones clip and shift hue at the ends. Figma variables can't hold the expression either, so every hex would still be rendered by hand.

**`color-mix()` toward white and black.** Stays close to gamut, but mixing in OKLab drifts hue and keeps chroma falling linearly, so pale steps go grey, and Figma has the same problem.

**A per-mode scale ordered from the background (Radix-style, step 1 nearest it).** Components would need no `dark:` classes, but the steps would not read like Tailwind's.

**A color library such as `culori`.** It would replace about forty lines of OKLab math in the script, for a new dependency used only at authoring time.

**Keeping the special-purpose variables.** No tooling, but each new role costs a variable per mode and theme and a hand-fitted `K`.

## Consequences

Changing a tone is one edit and a script run, and every step stays in sRGB. Components can use any of the 44 steps per mode without new variables, but a step's color differs between modes, so Figma holds each step per mode. The generated lines must not be edited by hand; `pnpm lint` catches it if they are. The steps don't match Tailwind's colors. The default theme's destructive seed (the shadcn red, the same in both modes) gives 3.4:1 on its light fill and 4.1:1 on its dark fill, below WCAG AA.

## Revisit when

A design needs a tint at a lightness no step has (such as the dark hover), or Tailwind's own palette is adopted for status colors.
