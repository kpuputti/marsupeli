import { describe, it, expect } from 'vitest';
import { shade } from '../../game/src/art/figures.js';

describe('art port', () => {
  it('shades colours', () => {
    expect(shade('#808080', 0.5)).toBe('#404040');
  });
});
