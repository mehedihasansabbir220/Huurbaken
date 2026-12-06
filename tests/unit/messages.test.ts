import { describe, expect, test } from 'vitest';
import nl from '@/messages/nl.json';
import en from '@/messages/en.json';

type Tree = { [key: string]: string | Tree | Tree[] | string[] };

function flatten(tree: unknown, prefix = ''): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (tree !== null && typeof tree === 'object') {
    for (const [k, v] of Object.entries(tree as Tree)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v !== null && typeof v === 'object') flatten(v, key).forEach((val, k2) => out.set(k2, val));
      else out.set(key, v);
    }
  }
  return out;
}

const nlKeys = flatten(nl);
const enKeys = flatten(en);

describe('translation files', () => {
  test('nl.json and en.json have exactly the same keys', () => {
    const missingInEn = [...nlKeys.keys()].filter((k) => !enKeys.has(k));
    const missingInNl = [...enKeys.keys()].filter((k) => !nlKeys.has(k));
    expect({ missingInEn, missingInNl }).toEqual({ missingInEn: [], missingInNl: [] });
  });

  test.each([
    ['nl', nlKeys],
    ['en', enKeys],
  ])('%s has no empty or non-string values', (_locale, keys) => {
    const bad = [...keys.entries()].filter(([, v]) => typeof v !== 'string' || v.trim() === '').map(([k]) => k);
    expect(bad).toEqual([]);
  });

  test('has real content (more than a skeleton)', () => {
    expect(nlKeys.size).toBeGreaterThan(20);
  });
});
