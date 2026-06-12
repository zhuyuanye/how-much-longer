import {
  computeLatestStart,
  cutsForTarget,
  resolveServiceDate,
  sleepDividend,
  parseClock,
  clockToMinutes,
  diffMinutes,
  formatClock,
} from '../index';

describe('engine public exports', () => {
  it('re-exports the public engine API', () => {
    expect(computeLatestStart).toEqual(expect.any(Function));
    expect(cutsForTarget).toEqual(expect.any(Function));
    expect(resolveServiceDate).toEqual(expect.any(Function));
    expect(sleepDividend).toEqual(expect.any(Function));
    expect(parseClock).toEqual(expect.any(Function));
    expect(clockToMinutes).toEqual(expect.any(Function));
    expect(diffMinutes).toEqual(expect.any(Function));
    expect(formatClock).toEqual(expect.any(Function));
  });
});
