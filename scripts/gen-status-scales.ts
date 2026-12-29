/**
 * Generates the status color scales (`--<tone>-50` … `--<tone>-950`) from two seed colors per tone,
 * one for light mode and one for dark mode.
 *
 *   node scripts/gen-status-scales.ts           # rewrite the generated blocks
 *   node scripts/gen-status-scales.ts --check   # exit 1 if a block is out of date
 *
 * To change a tone, edit its seed below and run the script. Each mode has a scale of its own: the
 * light seed's in `:root` and the dark seed's in `.dark`, both running from pale (50) to deep (950).
 * The seed becomes the step from 300 to 800 whose lightness is closest to it, and `--<tone>` points
 * at that step unless the theme's `steps` names another one. Every other step has a fixed lightness and a fixed share of the seed's chroma, with
 * the seed's hue, so the badge tints (50, 100 and 200 in light mode, 900 and 950 in dark mode) have
 * the same lightness in every tone. A step whose chroma sRGB can't hold gets the most it can.
 *
 * The script rewrites the lines between `@generated status-scales:<block> begin` and `end`
 * comments: `light` in `:root`, `dark` in `.dark` and, in `src/index.css`, `theme` in
 * `@theme inline`.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

type Tone = 'destructive' | 'success' | 'warning' | 'info';
type Oklch = { l: number; c: number; h: number };

const TONES: Tone[] = ['destructive', 'success', 'warning', 'info'];

type Seeds = Record<Tone, { light: string; dark: string }>;
type Steps = Partial<Record<Tone, { light?: number; dark?: number }>>;

/**
 * Seeds, as `oklch(L C H)` or `#rrggbb`, and the steps `--<tone>` points at where it isn't the seed.
 */
const THEMES: { file: string; seeds: Seeds; steps?: Steps }[] = [
  {
    file: 'src/index.css',
    seeds: {
      destructive: { light: 'oklch(0.6368 0.2078 25.3313)', dark: 'oklch(0.6368 0.2078 25.3313)' },
      success: { light: '#00811f', dark: '#57d362' },
      warning: { light: '#926700', dark: '#fbbf24' },
      info: { light: '#1d4ed8', dark: '#60a5fa' },
    },
  },
  {
    file: 'src/themes/desktop.css',
    seeds: {
      destructive: { light: '#c62828', dark: '#f87171' },
      success: { light: '#009b29', dark: '#57d362' },
      warning: { light: '#eab308', dark: '#fbbf24' },
      info: { light: '#1d4ed8', dark: '#60a5fa' },
    },
    // A darker destructive in dark mode, so its white foreground reads.
    steps: { destructive: { dark: 600 } },
  },
];

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/**
 * Lightness of each step: Tailwind v4's (the mean of its red and blue scales), with 100, 200 and 900
 * moved to the lightness of the Kubetail Desktop badge tints.
 */
// oxlint-disable-next-line approx-constant -- 0.434 is a lightness, not log10(e)
const LIGHTNESS = [0.97, 0.93, 0.86, 0.809, 0.706, 0.63, 0.562, 0.497, 0.434, 0.4, 0.27];

/**
 * Chroma of each step as a share of the seed's. 50, 100, 200, 900 and 950 are the Kubetail Desktop
 * badge tints (fill, hover and border in light mode; border and fill in dark mode); the steps
 * between ease toward the seed.
 */
const CHROMA = [0.18, 0.3, 0.45, 0.7, 0.9, 1, 1, 1, 0.7, 0.4, 0.22];

/** The steps a seed can become: 300 to 800. The others are tints. */
const SEED_STEPS = [3, 8];

const MARKER = '@generated status-scales';

/**
 * The step a badge's text takes where it isn't the seed, as in `src/elements/badge.tsx`: a light
 * warning or success seed is the bright dot color, too light for text.
 */
const BADGE_TEXT: Partial<Record<Tone, { light?: number; dark?: number }>> = {
  success: { light: 700 },
  warning: { light: 700 },
};

// Color math (https://bottosson.github.io/posts/oklab/)

function oklchToLinearSrgb({ l, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ];
}

function linearSrgbToOklch([r, g, b]: [number, number, number]): Oklch {
  const lc = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mc = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const sc = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * lc + 0.793617785 * mc - 0.0040720468 * sc;
  const a = 1.9779984951 * lc - 2.428592205 * mc + 0.4505937099 * sc;
  const bb = 0.0259040371 * lc + 0.7827717662 * mc - 0.808675766 * sc;
  const h = (Math.atan2(bb, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, bb), h: h < 0 ? h + 360 : h };
}

const toGamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

function inGamut(color: Oklch): boolean {
  return oklchToLinearSrgb(color).every((x) => x >= -1e-4 && x <= 1 + 1e-4);
}

function maxChroma(l: number, h: number): number {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut({ l, c: mid, h })) lo = mid;
    else hi = mid;
  }
  return lo;
}

function toHex(color: Oklch): string {
  return `#${oklchToLinearSrgb(color)
    .map((x) => Math.round(Math.min(1, Math.max(0, toGamma(x))) * 255))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')}`;
}

function luminance(color: Oklch): number {
  const [r, g, b] = oklchToLinearSrgb(color).map((x) => toLinear(Math.min(1, Math.max(0, toGamma(x)))));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Oklch, b: Oklch): number {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function parseColor(value: string): Oklch {
  const oklch = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value);
  if (oklch) return { l: Number(oklch[1]), c: Number(oklch[2]), h: Number(oklch[3]) };
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(value);
  if (hex) {
    const rgb = hex.slice(1).map((x) => toLinear(Number.parseInt(x, 16) / 255));
    return round(linearSrgbToOklch(rgb as [number, number, number]));
  }
  throw new Error(`Unrecognized seed color: ${value}`);
}

// Scales

const fix = (x: number) => Math.floor(x * 1e4) / 1e4;
const round = ({ l, c, h }: Oklch): Oklch => ({
  l: Math.round(l * 1e4) / 1e4,
  c: fix(c),
  h: Math.round(h * 1e4) / 1e4,
});

function seedIndex(seed: Oklch): number {
  let best = SEED_STEPS[0];
  for (let i = SEED_STEPS[0]; i <= SEED_STEPS[1]; i++) {
    if (Math.abs(LIGHTNESS[i] - seed.l) < Math.abs(LIGHTNESS[best] - seed.l)) best = i;
  }
  return best;
}

function scale(seed: Oklch): Oklch[] {
  const k = seedIndex(seed);
  return LIGHTNESS.map((l, i) => {
    if (i === k) return seed;
    return round({ l, c: Math.min(seed.c * CHROMA[i], maxChroma(l, seed.h)), h: seed.h });
  });
}

const num = (x: number) => String(Number(x.toFixed(4)));
const css = ({ l, c, h }: Oklch) => `oklch(${num(l)} ${num(c)} ${num(h)})`;

function blocks(seeds: Seeds, toneSteps: Steps = {}) {
  const light: string[] = [];
  const dark: string[] = [];
  const theme: string[] = [];
  const report: string[] = [];
  const last = STEPS.length - 1;
  for (const tone of TONES) {
    const ratios: string[] = [];
    for (const [mode, lines, fill] of [
      ['light', light, 0],
      ['dark', dark, last],
    ] as const) {
      const seed = parseColor(seeds[tone][mode]);
      const steps = scale(seed);
      const k = STEPS.indexOf(toneSteps[tone]?.[mode] ?? STEPS[seedIndex(seed)]);
      if (k < 0) throw new Error(`${tone} ${mode}: unknown step ${toneSteps[tone]?.[mode]}`);
      lines.push(`--${tone}: var(--${tone}-${STEPS[k]}); /* ${toHex(steps[k])} */`);
      steps.forEach((color, i) => lines.push(`--${tone}-${STEPS[i]}: ${css(color)}; /* ${toHex(color)} */`));
      const text = STEPS.indexOf(BADGE_TEXT[tone]?.[mode] ?? STEPS[k]);
      ratios.push(`${mode} ${STEPS[text]} on ${STEPS[fill]}: ${contrast(steps[text], steps[fill]).toFixed(2)}:1`);
    }
    theme.push(...STEPS.map((step) => `--color-${tone}-${step}: var(--${tone}-${step});`));
    const low = ratios.some((r) => Number(r.split(': ')[1].split(':')[0]) < 4.5);
    report.push(`  ${tone.padEnd(12)} ${ratios.join('   ')}${low ? '   below WCAG AA (4.5:1)' : ''}`);
  }
  return { blocks: { light, dark, theme }, report };
}

function replaceBlock(source: string, file: string, name: string, lines: string[]): string {
  const re = new RegExp(
    `([ \\t]*)(/\\* ${MARKER}:${name} begin \\*/\\n)[\\s\\S]*?([ \\t]*/\\* ${MARKER}:${name} end \\*/)`,
  );
  const match = re.exec(source);
  if (!match) {
    if (name === 'theme') return source;
    throw new Error(`${file}: no "${MARKER}:${name}" block`);
  }
  const indent = match[1];
  const body = lines.map((line) => `${indent}${line}\n`).join('');
  return source.replace(re, `$1$2${body}$3`);
}

const check = process.argv.includes('--check');
const root = path.resolve(import.meta.dirname, '..');
let stale = false;

for (const { file, seeds, steps } of THEMES) {
  const target = path.join(root, file);
  const before = readFileSync(target, 'utf8');
  const { blocks: generated, report } = blocks(seeds, steps);
  let after = before;
  for (const [name, lines] of Object.entries(generated)) after = replaceBlock(after, file, name, lines);
  if (after === before) {
    console.log(`${file}: up to date`);
  } else if (check) {
    console.error(`${file}: out of date, run \`pnpm gen:status-scales\``);
    stale = true;
  } else {
    writeFileSync(target, after);
    console.log(`${file}: updated`);
  }
  if (!check) console.log(report.join('\n'));
}

if (stale) process.exit(1);
