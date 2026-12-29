# Figma

How the [kubetail-ui Figma library](https://www.figma.com/design/KoHFVSSKfENrqPidIkJfpO/kubetail-ui) maps to the code in this repo. The library is a port of `src/elements/` (components) and `src/index.css` (tokens). Files that use the library, such as Kstack's, document their own side: [Kstack's `docs/figma.md`](https://github.com/kstackhq/kstack/blob/main/docs/figma.md).

## Source links and sync lines

- **Each component links to its source file on `main`**, such as `https://github.com/kubetail-org/kubetail-ui/blob/main/src/elements/button.tsx`.
- **Its description ends with the commit the design last matched:**

  ```
  Synced with src/elements/button.tsx @ 0ebc0bb
  ```

  The SHA is the last commit that changed that file when the component was synced, not the commit the sync happened at.

- **The Cover names the commit the whole library was synced from** (`0ebc0bb`).
- **`git log <sha>..main -- <path>` lists the changes since.** Any output means the design may be behind the code. Re-syncing a component updates its line; re-syncing the whole library updates the Cover too.
- **A component changed by a pull request gets its new sync line once the pull request merges.** The merged commit does not exist before then.

## Tokens

- **The library's `Theme` collection mirrors `src/index.css`**: its _Light_ mode is `:root`, its _Dark_ mode is `.dark`. Kubetail's files use these two modes.
- **_Kubetail Desktop Light_ and _Kubetail Desktop Dark_ mirror `src/themes/desktop.css`**: its `:root` and `.dark` blocks, with each color's Figma hex in a comment. Their `font/sans` and `font/mono` (Roboto Flex, Roboto Mono) have no counterpart in the file: the app sets its fonts, as the README shows.
- **No `Theme` variable carries alpha.** A translucent color in the code is a paint at reduced opacity; see [Translucent colors](#translucent-colors).
- **A color changed in `src/index.css` is changed by hand** in the matching mode.
- **The status colors are scales generated from one seed per tone and mode.** See [Status scales](#status-scales).

## Translucent colors

Each Tailwind form has one Figma encoding:

| Tailwind                                                                     | Figma                                                             |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `<token>/NN` on a theme token, such as `ring-foreground/10` or `bg-muted/50` | The paint is bound to the token's variable, at NN% paint opacity. |
| `opacity-NN`                                                                 | Layer opacity.                                                    |

Back to code:

- A paint bound to a variable, below 100%, is the variable's class with `/NN`: `color/muted` at 50% is `bg-muted/50`.
- Layer opacity is `opacity-NN`.

The plugin API reports a bound variable's own alpha as the paint's opacity. Read the variable's value to tell the two apart: since no `Theme` variable carries alpha, opacity on a paint bound to one is the `/NN`.

## Status scales

- **`destructive`, `success`, `warning` and `info` each have a Tailwind-style scale per mode**, `--<tone>-50` to `--<tone>-950`, defined in each theme's `:root` from a light seed and in its `.dark` from a dark seed. Both run from pale (50) to deep (950), so a step's color differs between modes.
- **`scripts/gen-status-scales.ts` writes them from those seeds** (`pnpm gen:status-scales`), between `@generated status-scales` comments, and gives each step's hex in a comment. Don't edit those lines by hand: change the seed in the script and run it. `pnpm lint` fails if a block is out of date.
- **The seed is one of the steps:** the step from 300 to 800 whose lightness is closest to it, and `--<tone>` points at it in that mode, unless the theme's `steps` in the script names another step. Kubetail Desktop's dark destructive is seeded at 400 but points at 600. The other steps have a fixed lightness and share of the seed's chroma, so 50, 100 and 200 (light) and 900 and 950 (dark) are the Kubetail Desktop badge tints: fill, hover and border; border and fill.
- **`src/index.css` and `src/themes/desktop.css` use the same `success`, `warning` and `info` seeds** (the desktop design's); only `destructive` differs. The default theme's destructive has the same seed in both modes.
- **`Theme` mirrors each step as `<tone>/<step>`**, such as `success/50`, with the `:root` hex in light modes and the `.dark` hex in dark modes, and `color/<tone>` per mode as the step `--<tone>` points at. When a seed changes, copy the new hex values from the comments.
- **The badge reads steps through Tailwind classes:** `bg-<tone>-50 border-<tone>-200` in light mode and `dark:bg-<tone>-950 dark:border-<tone>-900` in dark mode. A link badge underlines on hover in both modes.
- **The Figma badge binds `badge/<tone>/fill`, `badge/<tone>/border` and `badge/<tone>/text`**, since one paint can't switch steps between modes. Each aliases the step the badge uses in that mode (fill 50 or 950, border 200 or 900; success and warning text 700 in light modes and the step `--<tone>` points at in dark ones), and its WEB code syntax is the classes, such as `bg-success-50 dark:bg-success-950`. They are the only `Theme` variables without a CSS variable.
- **The Kstack modes' scales come from the same script's math, seeded with the status colors those modes already had.**

## Icons

**The library's icons are Lucide**, synced from the `lucide-react` version in `pnpm-lock.yaml` (1.89.0). An icon's description names that version instead of a source file. When the lockfile moves to a new version, the icons are re-synced from it: each icon's geometry is replaced inside its existing vector, so instances keep their overrides.

The icons Lucide has dropped (brand icons such as `github` and `slack`, `fingerprint`, `rail-symbol`) stay in the library as they were, and so do the kit's extras (`star-filled`, `Ellipsis`, logos).

## Descriptions

- **Write a description through `descriptionMarkdown`.** Writing `description` stores `'` and `<` as HTML entities.
- **Put JSX in backticks** (`` `<Button variant="ghost">` ``), or Markdown reads it as HTML.

## Kstack's modes

- **`Theme`'s _Kstack Light_ and _Kstack Dark_ modes are Kstack's**, as is the `font/sans` variable the library's sans text styles are bound to. `font/sans` is Inter in _Light_ and _Dark_, and Roboto Flex in Kstack's.
- **Kubetail's files use _Light_ and _Dark_, or the _Kubetail Desktop_ modes.**
- **An edit to `Theme` keeps the Kstack modes.** Don't delete or rename them, and give a new variable a value in them too. Kstack's own side is in [its `docs/figma.md`](https://github.com/kstackhq/kstack/blob/main/docs/figma.md#tokens).

## Syncing

**An agent never decides which side wins; it asks the user.** The sync line shows when the code moved, but nothing shows when a Figma component was edited. Before overwriting a Figma component from code, or code from a design, the agent names the components it will change and the direction, and waits for an answer.

An edit to the library reaches other files only once a person publishes it.

## Code Connect

Code Connect needs Figma's Organization or Enterprise plan; the team is on Professional. The source links and sync lines stand in for it.
