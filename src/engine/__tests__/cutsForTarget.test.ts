import { cutsForTarget } from '../cutsForTarget';
import { parseClock } from '../time';
import { expectLocalClock, routine, serviceDate, task } from './helpers';

describe('cutsForTarget', () => {
  it('目标已可行 -> cuts 为空，resultingStart = 原 latestStart', () => {
    const result = cutsForTarget(
      routine({
        tasks: [task({ id: 'fixed', durationMinutes: 60 })],
      }),
      parseClock('07:59', serviceDate),
      serviceDate,
    );

    expect(result.achievable).toBe(true);
    expect(result.cuts).toEqual([]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 0);
    expect(result.lateByMinutes).toBe(0);
  });

  it('按 sacrificeOrder 升序贪心，凑够即停（最小前缀）', () => {
    const original = routine({
      tasks: [
        task({
          id: 'breakfast',
          durationMinutes: 15,
          flexibility: { kind: 'compressible', minMinutes: 10 },
          sacrificeOrder: 1,
        }),
        task({
          id: 'commute',
          durationMinutes: 30,
          flexibility: { kind: 'swappable', altName: 'taxi', altMinutes: 20 },
          sacrificeOrder: 0,
        }),
        task({
          id: 'outfit',
          durationMinutes: 15,
          flexibility: { kind: 'skippable' },
          sacrificeOrder: 2,
        }),
      ],
    });

    const result = cutsForTarget(original, parseClock('08:12', serviceDate), serviceDate);

    expect(result.achievable).toBe(true);
    expect(result.cuts).toEqual([
      { taskId: 'commute', action: 'swap', toName: 'taxi', toMinutes: 20, savedMinutes: 10 },
      { taskId: 'breakfast', action: 'compress', toMinutes: 10, savedMinutes: 5 },
    ]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 15);
    expect(original.tasks[1]?.durationMinutes).toBe(30);
    expect(original.tasks[1]?.flexibility).toEqual({
      kind: 'swappable',
      altName: 'taxi',
      altMinutes: 20,
    });
  });

  it('sacrificeOrder 相同时按任务顺序应用', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({
            id: 'tea',
            durationMinutes: 5,
            flexibility: { kind: 'skippable' },
            sacrificeOrder: 0,
          }),
          task({
            id: 'breakfast',
            durationMinutes: 10,
            flexibility: { kind: 'skippable' },
            sacrificeOrder: 0,
          }),
          task({ id: 'commute', durationMinutes: 20 }),
        ],
      }),
      parseClock('08:40', serviceDate),
      serviceDate,
    );

    expect(result.cuts).toEqual([
      { taskId: 'tea', action: 'skip', savedMinutes: 5 },
      { taskId: 'breakfast', action: 'skip', savedMinutes: 10 },
    ]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 40);
  });

  it('compress 砍法：省 = 当前时长 - minMinutes', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({
            id: 'shower',
            durationMinutes: 15,
            flexibility: { kind: 'compressible', minMinutes: 5 },
          }),
          task({ id: 'walk', durationMinutes: 15 }),
        ],
      }),
      parseClock('08:38', serviceDate),
      serviceDate,
    );

    expect(result.cuts).toEqual([
      { taskId: 'shower', action: 'compress', toMinutes: 5, savedMinutes: 10 },
    ]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 40);
  });

  it('swap 砍法：省 = 当前时长 - altMinutes', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({
            id: 'commute',
            durationMinutes: 20,
            flexibility: { kind: 'swappable', altName: 'taxi', altMinutes: 8 },
          }),
          task({ id: 'walk', durationMinutes: 20 }),
        ],
      }),
      parseClock('08:32', serviceDate),
      serviceDate,
    );

    expect(result.cuts).toEqual([
      { taskId: 'commute', action: 'swap', toName: 'taxi', toMinutes: 8, savedMinutes: 12 },
    ]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 32);
  });

  it('swap 是最后一刀时应用替换并刚好达到目标', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({
            id: 'breakfast',
            durationMinutes: 10,
            flexibility: { kind: 'compressible', minMinutes: 5 },
            sacrificeOrder: 0,
          }),
          task({
            id: 'commute',
            durationMinutes: 30,
            flexibility: { kind: 'swappable', altName: 'taxi', altMinutes: 15 },
            sacrificeOrder: 1,
          }),
        ],
      }),
      parseClock('08:40', serviceDate),
      serviceDate,
    );

    expect(result.achievable).toBe(true);
    expect(result.cuts).toEqual([
      { taskId: 'breakfast', action: 'compress', toMinutes: 5, savedMinutes: 5 },
      { taskId: 'commute', action: 'swap', toName: 'taxi', toMinutes: 15, savedMinutes: 15 },
    ]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 40);
  });

  it('skip 砍法：省 = 整段时长', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({
            id: 'breakfast',
            durationMinutes: 12,
            flexibility: { kind: 'skippable' },
          }),
          task({ id: 'commute', durationMinutes: 20 }),
        ],
      }),
      parseClock('08:40', serviceDate),
      serviceDate,
    );

    expect(result.cuts).toEqual([{ taskId: 'breakfast', action: 'skip', savedMinutes: 12 }]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 40);
  });

  it('砍光仍不可达 -> achievable=false，lateByMinutes = 目标 - 砍光后最晚点', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({ id: 'fixed', durationMinutes: 50 }),
          task({
            id: 'snack',
            durationMinutes: 5,
            flexibility: { kind: 'skippable' },
          }),
        ],
      }),
      parseClock('08:30', serviceDate),
      serviceDate,
    );

    expect(result.achievable).toBe(false);
    expect(result.cuts).toEqual([{ taskId: 'snack', action: 'skip', savedMinutes: 5 }]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 10);
    expect(result.lateByMinutes).toBe(20);
  });

  it('ignores fixed and flexible tasks that do not save minutes', () => {
    const result = cutsForTarget(
      routine({
        tasks: [
          task({ id: 'fixed', durationMinutes: 10 }),
          task({
            id: 'already-min',
            durationMinutes: 10,
            flexibility: { kind: 'compressible', minMinutes: 10 },
          }),
          task({
            id: 'slower-swap',
            durationMinutes: 10,
            flexibility: { kind: 'swappable', altName: 'walk', altMinutes: 15 },
          }),
          task({
            id: 'empty',
            durationMinutes: 0,
            flexibility: { kind: 'skippable' },
          }),
        ],
      }),
      parseClock('08:41', serviceDate),
      serviceDate,
    );

    expect(result.achievable).toBe(false);
    expect(result.cuts).toEqual([]);
    expectLocalClock(result.resultingStart, 2026, 5, 12, 8, 30);
    expect(result.lateByMinutes).toBe(11);
  });
});
