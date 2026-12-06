import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Logo } from '@/components/brand/Logo';

describe('Logo', () => {
  test('is an accessible image named Huurbaken', () => {
    render(<Logo />);
    const img = screen.getByRole('img', { name: 'Huurbaken' });
    expect(img.tagName.toLowerCase()).toBe('svg');
  });

  test('color variant draws the wordmark in navy', () => {
    const { container } = render(<Logo />);
    expect(container.querySelector('[data-part="wordmark"]')?.getAttribute('fill')).toBe('#0E2A3B');
  });

  test('white variant draws the wordmark in white and keeps the amber light', () => {
    const { container } = render(<Logo variant="white" />);
    expect(container.querySelector('[data-part="wordmark"]')?.getAttribute('fill')).toBe('#FFFFFF');
    expect(container.querySelector('[data-part="light"]')?.getAttribute('fill')).toBe('#F4A83A');
  });

  test('mark variant has no wordmark', () => {
    const { container } = render(<Logo variant="mark" />);
    expect(container.querySelector('[data-part="wordmark"]')).toBeNull();
    expect(container.querySelector('[data-part="house"]')).not.toBeNull();
  });
});
