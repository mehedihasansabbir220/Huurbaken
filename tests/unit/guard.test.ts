import { beforeEach, describe, expect, test } from 'vitest';
import { __resetGuard, checkGuard } from '@/lib/lead/guard';

const T0 = 1_700_000_000_000;
const ok = (ip: string, now: number) => checkGuard({ honeypot: '', startedAt: now - 10_000, ip, now });

describe('checkGuard', () => {
  beforeEach(() => __resetGuard());

  test('a normal human submit passes', () => {
    expect(ok('1.1.1.1', T0)).toEqual({ ok: true });
  });

  test('a filled honeypot is rejected', () => {
    expect(checkGuard({ honeypot: 'https://spam.example', startedAt: T0 - 10_000, ip: '1.1.1.1', now: T0 })).toEqual({
      ok: false,
      reason: 'honeypot',
    });
  });

  test('submitting 2 seconds after render is too fast', () => {
    expect(checkGuard({ honeypot: '', startedAt: T0 - 2000, ip: '1.1.1.1', now: T0 })).toEqual({
      ok: false,
      reason: 'too_fast',
    });
  });

  test('a missing or future startedAt counts as too fast', () => {
    expect(checkGuard({ honeypot: '', startedAt: Number.NaN, ip: '1.1.1.1', now: T0 }).ok).toBe(false);
    expect(checkGuard({ honeypot: '', startedAt: T0 + 60_000, ip: '1.1.1.1', now: T0 }).ok).toBe(false);
  });

  test('the 6th submit from one IP within 10 minutes is rate limited', () => {
    for (let i = 0; i < 5; i++) expect(ok('2.2.2.2', T0 + i * 1000).ok).toBe(true);
    expect(ok('2.2.2.2', T0 + 6000)).toEqual({ ok: false, reason: 'rate_limited' });
  });

  test('other IPs are not affected by one IP hitting the limit', () => {
    for (let i = 0; i < 6; i++) ok('3.3.3.3', T0 + i);
    expect(ok('4.4.4.4', T0 + 10).ok).toBe(true);
  });

  test('the same IP may submit again once the 10-minute window has passed', () => {
    for (let i = 0; i < 5; i++) ok('5.5.5.5', T0 + i);
    expect(ok('5.5.5.5', T0 + 10 * 60_000 + 10).ok).toBe(true);
  });

  test('bot rejections do not use up the rate limit', () => {
    for (let i = 0; i < 10; i++) checkGuard({ honeypot: 'x', startedAt: T0 - 10_000, ip: '6.6.6.6', now: T0 + i });
    expect(ok('6.6.6.6', T0 + 20).ok).toBe(true);
  });

  test('a custom limit can be passed (e2e servers raise it; production keeps 5)', () => {
    for (let i = 0; i < 8; i++) {
      expect(checkGuard({ honeypot: '', startedAt: T0 - 10_000, ip: '7.7.7.7', now: T0 + i, limit: 8 }).ok).toBe(true);
    }
    expect(checkGuard({ honeypot: '', startedAt: T0 - 10_000, ip: '7.7.7.7', now: T0 + 9, limit: 8 })).toEqual({
      ok: false,
      reason: 'rate_limited',
    });
  });
});
