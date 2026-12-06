import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

// Values below are copied from docs/02-brand-identity.md and docs/05-design-system.md.
const css = fs.readFileSync(path.resolve(__dirname, '../../src/app/globals.css'), 'utf8');

const rootBlock = css.match(/:root\s*{([^}]*)}/)?.[1] ?? '';
const themeBlock = [...css.matchAll(/@theme(?:\s+inline)?\s*{([^}]*)}/g)].map((m) => m[1]).join('\n');

function cssVar(block: string, name: string): string | undefined {
  const m = block.match(new RegExp(`${name}\\s*:\\s*([^;]+);`));
  return m?.[1].trim();
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('brand theme tokens in globals.css', () => {
  test.each([
    ['--primary', '#F4A83A'],
    ['--primary-foreground', '#0E2A3B'],
    ['--secondary', '#0E2A3B'],
    ['--secondary-foreground', '#FFFFFF'],
    ['--background', '#FFFFFF'],
    ['--foreground', '#16222B'],
    ['--muted', '#F7F3EC'],
    ['--muted-foreground', '#5E6B74'],
    ['--border', '#E3DED4'],
    ['--ring', '#1D6B68'],
    ['--destructive', '#B3261E'],
    ['--radius', '0.75rem'],
  ])('%s is %s', (name, value) => {
    expect(cssVar(rootBlock, name)?.toUpperCase()).toBe(value.toUpperCase());
  });

  test.each([
    ['--color-navy-900', '#0E2A3B'],
    ['--color-teal-600', '#1D6B68'],
    ['--color-amber-400', '#F4A83A'],
    ['--color-amber-500', '#E08E1B'],
    ['--color-sand-50', '#F7F3EC'],
  ])('brand color %s is %s', (name, value) => {
    expect(cssVar(themeBlock, name)?.toUpperCase()).toBe(value);
  });

  test('fluid type scale matches the design system', () => {
    expect(cssVar(themeBlock, '--text-h1')).toBe('clamp(2.25rem, 1.6rem + 3.2vw, 3.75rem)');
    expect(cssVar(themeBlock, '--text-h2')).toBe('clamp(1.75rem, 1.3rem + 2vw, 2.75rem)');
    expect(cssVar(themeBlock, '--text-body')).toBe('clamp(1rem, 0.94rem + 0.3vw, 1.125rem)');
  });

  test('CTA label on amber passes WCAG AA', () => {
    const fg = cssVar(rootBlock, '--primary-foreground')!;
    const bg = cssVar(rootBlock, '--primary')!;
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  test('body text on background passes WCAG AA', () => {
    expect(contrast(cssVar(rootBlock, '--foreground')!, cssVar(rootBlock, '--background')!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(cssVar(rootBlock, '--muted-foreground')!, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  });
});
