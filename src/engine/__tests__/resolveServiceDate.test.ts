import { resolveServiceDate } from '../resolveServiceDate';
import { expectLocalClock, localDate, routine, task } from './helpers';

describe('resolveServiceDate', () => {
  const morningRoutine = routine({
    deadline: '09:00',
    tasks: [task({ id: 'morning', durationMinutes: 60 })],
  });

  it('now before today latest start -> returns today', () => {
    const result = resolveServiceDate(morningRoutine, localDate(2026, 5, 12, 7, 59));

    expectLocalClock(result, 2026, 5, 12, 7, 59);
  });

  it('now after today latest start -> returns tomorrow', () => {
    const result = resolveServiceDate(morningRoutine, localDate(2026, 5, 12, 14, 47));

    expectLocalClock(result, 2026, 5, 13, 14, 47);
  });

  it('now exactly at today latest start -> returns today', () => {
    const result = resolveServiceDate(morningRoutine, localDate(2026, 5, 12, 8, 0));

    expectLocalClock(result, 2026, 5, 12, 8, 0);
  });
});
