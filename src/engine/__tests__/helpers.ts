import type { Routine, Task } from '../types';

export const serviceDate = new Date(2026, 5, 12, 12, 0, 0, 0);

export function localDate(
  year: number,
  monthIndex: number,
  day: number,
  hours: number,
  minutes: number,
): Date {
  return new Date(year, monthIndex, day, hours, minutes, 0, 0);
}

export function task(overrides: Partial<Task> & Pick<Task, 'id'>): Task {
  return {
    name: overrides.id,
    durationMinutes: 10,
    flexibility: { kind: 'fixed' },
    sacrificeOrder: 0,
    ...overrides,
  };
}

export function routine(overrides: Partial<Routine> = {}): Routine {
  return {
    id: 'routine',
    deadline: '09:00',
    arrivalBufferMinutes: 0,
    relaxationBufferMinutes: 0,
    tasks: [],
    ...overrides,
  };
}

export function expectLocalClock(
  value: Date,
  year: number,
  monthIndex: number,
  day: number,
  hours: number,
  minutes: number,
): void {
  expect(value.getFullYear()).toBe(year);
  expect(value.getMonth()).toBe(monthIndex);
  expect(value.getDate()).toBe(day);
  expect(value.getHours()).toBe(hours);
  expect(value.getMinutes()).toBe(minutes);
  expect(value.getSeconds()).toBe(0);
  expect(value.getMilliseconds()).toBe(0);
}
