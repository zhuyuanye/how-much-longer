import { computeLatestStart } from './computeLatestStart';
import { addLocalMinutes } from './time';
import type { Routine } from './types';

/**
 * Resolve which local calendar date the next morning routine belongs to.
 * If today's latest-start window is already over, roll the service date forward.
 */
export function resolveServiceDate(routine: Routine, now: Date): Date {
  const todayLatestStart = computeLatestStart(routine, now).latestStart;

  if (todayLatestStart.getTime() < now.getTime()) {
    return addLocalMinutes(now, 24 * 60);
  }

  return new Date(now.getTime());
}
