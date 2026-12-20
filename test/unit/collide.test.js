import { describe, it, expect } from 'vitest';
import { moveAndSlide, overlaps, findPath, isFree } from '../../game/src/engine/collide.js';

const bounds = { x: 0, y: 0, w: 100, h: 100 };

describe('collision', () => {
  it('detects overlapping boxes', () => {
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false);
  });
  it('stops at a wall and slides along it', () => {
    const wall = [{ x: 50, y: 0, w: 10, h: 100 }];
    const r = moveAndSlide(40, 50, 20, 5, 10, 4, wall, bounds);
    expect(r.x).toBeLessThanOrEqual(45);
    expect(r.hitX).toBe(true);
    expect(r.y).toBeCloseTo(55);
  });
  it('keeps you inside the room', () => {
    const r = moveAndSlide(10, 50, -30, 0, 10, 4, [], bounds);
    expect(r.x).toBeGreaterThanOrEqual(5);
    expect(r.x).toBeLessThan(7);
  });
  it('does not tunnel through thin walls when fast', () => {
    const r = moveAndSlide(20, 50, 60, 0, 10, 4, [{ x: 40, y: 0, w: 1, h: 100 }], bounds);
    expect(r.x).toBeLessThanOrEqual(35);
  });
  it('slips around a corner that is only a pixel off', () => {
    const r = moveAndSlide(30, 50.2, 10, 0, 10, 4, [{ x: 36, y: 40, w: 10, h: 6.5 }], bounds);
    expect(r.x).toBeGreaterThan(30);
  });
  it('finds a path around an obstacle', () => {
    const solids = [{ x: 40, y: 0, w: 10, h: 80 }];
    const p = findPath(20, 50, 80, 50, 10, 4, solids, bounds);
    expect(p).not.toBeNull();
    expect(p.some(([, y]) => y >= 80)).toBe(true);
    expect(isFree(...p.at(-1), 10, 4, solids, bounds)).toBe(true);
  });
  it('a free goal that cannot be reached gives no path', () => {
    const wall = [{ x: 0, y: 60, w: 200, h: 6 }];
    expect(findPath(20, 40, 50, 90, 10, 4, wall, bounds)).toBeNull();
  });
  it('a goal inside furniture next to a closed pocket leads as close as possible', () => {
    // the goal is inside the block; its nearest free cells are in a closed pocket above it
    const solids = [{ x: 40, y: 40, w: 40, h: 30 }, { x: 30, y: 20, w: 4, h: 22 }, { x: 86, y: 20, w: 4, h: 22 }, { x: 30, y: 16, w: 60, h: 4 }];
    const p = findPath(20, 90, 60, 50, 10, 4, solids, bounds);
    expect(p).not.toBeNull();
    expect(isFree(...p.at(-1), 10, 4, solids, bounds)).toBe(true);
  });
  it('a character sticking out of the room steps back in instead of freezing', () => {
    const r = moveAndSlide(bounds.x + bounds.w - 2, 50, -1, 0, 14, 4, [], bounds);
    expect(r.x).toBeLessThanOrEqual(bounds.x + bounds.w - 7);
  });
});
