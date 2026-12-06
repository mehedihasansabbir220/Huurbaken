import { describe, expect, test } from 'vitest';
import { cn } from '@/lib/utils';

// Our type scale (docs/05-design-system.md §2) adds custom text-* sizes. cn() must treat them
// as font sizes, not colors, or merging `text-small text-white/60` silently drops the size.
describe('cn()', () => {
  test.each(['display', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'eyebrow', 'label'])(
    'keeps text-%s next to a text color',
    (size) => {
      expect(cn(`text-${size}`, 'text-white/60')).toBe(`text-${size} text-white/60`);
    },
  );

  test('still dedupes two custom sizes (last wins)', () => {
    expect(cn('text-small', 'text-lead')).toBe('text-lead');
  });

  test('still dedupes two colors (last wins)', () => {
    expect(cn('text-navy-900', 'text-white')).toBe('text-white');
  });
});
