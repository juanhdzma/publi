import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { THEME_COLOR } from '../config.ts';

const themeCss = readFileSync(new URL('../styles/theme.css', import.meta.url), 'utf8');

const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function oklchToHex(L: number, C: number, H: number) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const hex = rgb.map((c) => Math.round(Math.min(1, Math.max(0, gamma(c))) * 255).toString(16).padStart(2, '0'));
  return `#${hex.join('')}`;
}

function themeHex(token: string) {
  const match = themeCss.match(new RegExp(`--color-${token}:\\s*oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`));
  assert.ok(match, `--color-${token} not found in theme.css`);
  return oklchToHex(Number(match[1]), Number(match[2]), Number(match[3]));
}

test('THEME_COLOR.light matches --color-paper', () => {
  assert.equal(THEME_COLOR.light, themeHex('paper'));
});

test('THEME_COLOR.dark matches --color-paper-dark', () => {
  assert.equal(THEME_COLOR.dark, themeHex('paper-dark'));
});
