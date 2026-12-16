---
title: Tint status colors by mixing with the background
date: 2026-12-14
scope: styling
status: Superseded by [generate-status-color-scales-from-a-seed-per-mode](2026-12-16-generate-status-color-scales-from-a-seed-per-mode.md)
---

# Tint status colors by mixing with the background

## Context

Status badges filled their backgrounds and borders with `bg-<tone>/NN` and `border-<tone>/NN`. Tailwind compiles those to the tone mixed with `transparent`, so the tint changes with whatever is behind it: a badge on a card, a popover or a selected row is a different color than on the page. The designer asked for opaque tints alongside new desktop-theme tones, and proposed nine derived variables per mode (`--<tone>-muted`, `--<tone>-border`, `--destructive-muted-hover`), each computed with `oklch(from var(--<tone>) L calc(c * k) h)`.

## Decision

`src/index.css` defines two functional utilities, `bg-tint-*` and `border-tint-*`. `bg-tint-success/12` is `color-mix(in oklab, var(--success) 12%, var(--background))`: the same `/NN` form as an opacity class, but opaque. They take any color token, need no new variables and follow light and dark through `--background`.

The badge's status variants use them; the destructive button keeps its translucent `bg-destructive/NN` for now. The borders approximate the designer's lightness targets for the desktop tones (`/30` light, `/35` dark). The fills are as strong as WCAG AA allows: each tone's text must keep 4.5:1 on its own fill. The fill is `/8` in light mode (lightness about 0.96, slightly stronger than the designer's 0.97) and `/20` in dark mode (about 0.32). At `/8` the light success and warning fills sit at 4.54:1, so a light link badge cannot darken on hover without failing; it underlines instead. The dark hover is `/24`, the most that keeps destructive above 4.5:1.

## Alternatives considered

**The designer's derived variables.** Each tone gets the same lightness, and each value becomes a plain Figma variable. Rejected to keep the token set small: nine variables in each mode of every theme for what is one formula.

**Utilities that apply the designer's formula** (`oklch(from … 0.97 calc(c * 0.18) h)`, with an `@variant dark` block). This matches the designer's values exactly, but has no `/NN` amount, so every new strength needs a new utility.

**`brightness-*` and other filters.** They act on the whole element, text included, and scale RGB rather than mixing toward the background, so a saturated tone gets brighter instead of paler.

**Keeping `bg-<tone>/NN`.** It needs no code, but it stays translucent.

## Consequences

The tints are opaque and written in a familiar form. Mixing keeps each tone's own lightness, so the four tones are not exactly equally light as in the designer's formula, and chroma drops with the percentage. A tint is always mixed with `--background`, so on a card it is slightly lighter than the card itself. Figma has no variable for a tint; the designer stores the mixed hex as a solid paint (see `docs/figma.md`). Tailwind's `/NN` gives whole percentages only.

## Revisit when

The design needs tints that match exactly across tones, or Figma needs to bind tints to variables.
