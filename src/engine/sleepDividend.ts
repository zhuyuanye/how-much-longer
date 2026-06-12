import { diffMinutes } from './time';

/**
 * 睡眠红利 = latestStart − now，clamp 到 ≥0。打开 App 那一刻看到的数字。
 * 零基线、零 onboarding（Eng Review 已定）。
 *
 *  - 返回分钟数，向下取整。
 *  - now ≥ latestStart 时返回 0（UI 据此显示「该起了/现在起刚好」的负红利态）。
 */
export function sleepDividend(latestStart: Date, now: Date): number {
  const mins = diffMinutes(latestStart, now);
  return Math.max(0, mins);
}
