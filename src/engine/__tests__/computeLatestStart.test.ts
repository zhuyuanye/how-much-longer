import { computeLatestStart } from '../computeLatestStart';
import { expectLocalClock, localDate, routine, serviceDate, task } from './helpers';

describe('computeLatestStart', () => {
  it('全 FIXED 无弹性 -> latestStart = 终点 - Σ时长', () => {
    const result = computeLatestStart(
      routine({
        tasks: [
          task({ id: 'wash', durationMinutes: 10 }),
          task({ id: 'commute', durationMinutes: 20 }),
        ],
      }),
      serviceDate,
    );

    expectLocalClock(result.latestStart, 2026, 5, 12, 8, 30);
    expect(result.bindingConstraint).toBe('deadline');
    expect(result.feasible).toBe(true);
  });

  it('departsAt 锚点比 deadline 更早绑定时，取锚点约束', () => {
    const result = computeLatestStart(
      routine({
        tasks: [
          task({ id: 'prep', durationMinutes: 20 }),
          task({ id: 'bus', durationMinutes: 30, departsAt: '08:10' }),
        ],
      }),
      serviceDate,
    );

    expectLocalClock(result.latestStart, 2026, 5, 12, 7, 50);
    expect(result.bindingConstraint).toEqual({ taskId: 'bus' });
    expect(result.feasible).toBe(true);
  });

  it('多个 departsAt -> 取 min，bindingConstraint 指向最紧的那个', () => {
    const result = computeLatestStart(
      routine({
        deadline: '11:00',
        tasks: [
          task({ id: 'prep', durationMinutes: 10 }),
          task({ id: 'bus', durationMinutes: 20, departsAt: '08:00' }),
          task({ id: 'train', durationMinutes: 30, departsAt: '08:30' }),
          task({ id: 'walk', durationMinutes: 10 }),
        ],
      }),
      serviceDate,
    );

    expectLocalClock(result.latestStart, 2026, 5, 12, 7, 50);
    expect(result.bindingConstraint).toEqual({ taskId: 'bus' });
    expect(result.feasible).toBe(true);
  });

  it('arrivalBuffer 与 relaxationBuffer 同时从终点扣除', () => {
    const result = computeLatestStart(
      routine({
        arrivalBufferMinutes: 5,
        relaxationBufferMinutes: 5,
        tasks: [task({ id: 'commute', durationMinutes: 20 })],
      }),
      serviceDate,
    );

    expectLocalClock(result.latestStart, 2026, 5, 12, 8, 30);
  });

  it('空 routine（零任务）-> latestStart = 终点', () => {
    const result = computeLatestStart(routine(), serviceDate);

    expectLocalClock(result.latestStart, 2026, 5, 12, 9, 0);
    expect(result.bindingConstraint).toBe('deadline');
    expect(result.feasible).toBe(true);
  });

  it('跨午夜 deadline（如凌晨班次）-> 服务日语义正确', () => {
    const result = computeLatestStart(
      routine({
        deadline: '00:30',
        tasks: [task({ id: 'night-commute', durationMinutes: 40 })],
      }),
      localDate(2026, 5, 13, 12, 0),
    );

    expectLocalClock(result.latestStart, 2026, 5, 12, 23, 50);
  });

  it('DST 切换当天 -> 用本地时间字段构造，不因毫秒加减偏移', () => {
    const date = localDate(2026, 2, 8, 12, 0);
    const result = computeLatestStart(
      routine({
        deadline: '03:30',
        tasks: [task({ id: 'dst-task', durationMinutes: 90 })],
      }),
      date,
    );
    const expected = new Date(2026, 2, 8, 3, 30 - 90, 0, 0);

    expect(result.latestStart.getTime()).toBe(expected.getTime());
  });

  it('原计划就来不及 -> feasible=false', () => {
    const result = computeLatestStart(
      routine({
        tasks: [task({ id: 'late-bus', durationMinutes: 30, departsAt: '08:45' })],
      }),
      serviceDate,
    );

    expect(result.feasible).toBe(false);
    expectLocalClock(result.latestStart, 2026, 5, 12, 8, 30);
  });
});
