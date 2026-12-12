---
title: Ship themes as opt-in CSS overrides
date: 2026-12-12
scope: styling
status: Accepted
---

# Ship themes as opt-in CSS overrides

## Context

The Figma library's `Theme` collection has, besides _Light_ and _Dark_, the modes _Kubetail Desktop Light_ and _Kubetail Desktop Dark_. Kubetail's desktop app and other projects need those colors and fonts in code, without copying them by hand. Until now `src/index.css` held the only theme, as variables on `:root`/`.light` and `.dark`.

## Decision

Each extra theme is one file in `src/themes/`, starting with `src/themes/desktop.css`. It sets the same variables as `src/index.css` on the same selectors (`:root, .light` and `.dark`), with every value written out. It sets no fonts. The build copies the files to `dist/themes/` and `package.json` exports them as `@kubetail/ui/themes/*.css`. A project opts in by importing the file after `@kubetail/ui`; the later rule wins because the selectors match. Light and dark still switch with the `.dark` class.

Fonts stay the app's choice, as they already were for the default theme. The Figma modes' `font/sans` and `font/mono` values (Roboto Flex, Roboto Mono) are documented in the README rather than set by the theme.

## Alternatives considered

**Scope each theme under a class or attribute** (`[data-theme='desktop']`, combined with `.dark`). Lets one page switch themes at runtime and Storybook preview every theme. Rejected for now: no app switches between Kubetail themes at runtime, and every selector would need a light and a dark compound form.

**List only the values that differ from the default theme.** Smaller, but the file would no longer read as a copy of one Figma mode, and a change to `src/index.css` would leak into the desktop theme unnoticed.

**Let each app keep its own copy.** This is what Kstack does with its modes. Rejected for Kubetail's own themes, since the point is that they stay in one place.

**Set the fonts in the theme file** (`--font-sans`, `--font-mono`), so one import matches Figma fully. Rejected: the library can't load the fonts, so it can only guess the family name the app registers (Fontsource's `'Roboto Flex Variable'`, Google Fonts' `'Roboto Flex'`, or whatever a desktop app bundles), and a wrong guess silently falls back to system fonts. The app that loads a font is the one place that knows its name.

## Consequences

Importing the file is the whole setup, and the default theme is unchanged for everyone else. Import order matters: a theme imported before `@kubetail/ui` has no effect. A variable added to `src/index.css` needs a value in every theme file, matching the rule that a new `Theme` variable gets a value in every Figma mode. The theme alone does not match Figma's typography; each app sets `--font-sans` and `--font-mono` itself.

## Revisit when

An app needs to switch between Kubetail themes at runtime, or Storybook needs to show them side by side.
