import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Button } from '@/components/ui/button';

// Sizes from docs/05-design-system.md §6: md 44px, lg 52px, xl 56px; all buttons are pills.
describe('Button', () => {
  test('asChild renders the child link with primary (amber) styling and pill radius', () => {
    render(
      <Button asChild>
        <a href="#x">Go</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link.className).toContain('bg-primary');
    expect(link.className).toContain('text-primary-foreground');
    expect(link.className).toContain('rounded-full');
  });

  test.each([
    ['md', 'h-11'],
    ['lg', 'h-13'],
    ['xl', 'h-14'],
  ] as const)('size %s has height class %s', (size, cls) => {
    render(<Button size={size}>Send</Button>);
    expect(screen.getByRole('button', { name: 'Send' }).className).toContain(cls);
  });

  test('default size is md (44px minimum tap target)', () => {
    render(<Button>Send</Button>);
    expect(screen.getByRole('button', { name: 'Send' }).className).toContain('h-11');
  });

  test('outline-light variant is for navy backgrounds', () => {
    render(<Button variant="outline-light">Call</Button>);
    expect(screen.getByRole('button', { name: 'Call' }).className).toContain('text-white');
  });
});
