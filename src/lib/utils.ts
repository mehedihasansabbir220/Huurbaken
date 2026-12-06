import { createCn } from 'cn/config';

/**
 * Class merger that knows our custom type scale (docs/05-design-system.md §2).
 * Without this, `cn('text-small', 'text-white/60')` treats text-small as a color and drops it.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['display', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'eyebrow', 'label'] },
      ],
    },
  },
});
