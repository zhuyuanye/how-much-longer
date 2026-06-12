import type { Routine, LatestStartResult } from './types';
import { addLocalMinutes, parseClock } from './time';

/**
 * 倒推「最晚起床/出发时刻」。纯属 routine + 服务日（不接收 now —— 见 Eng Review：
 * latestStart 是 routine/日期 的属性，now 只在 sleepDividend 里用）。
 *
 * 算法：
 *  1. 终点 = parseClock(deadline, date) − arrivalBufferMinutes − relaxationBufferMinutes。
 *  2. 从最后一个任务往前倒推：latestStart = 终点 − Σ(各任务当前时长)。
 *  3. 对每个带 departsAt 的任务：它必须在 departsAt 出发，
 *     => 约束 = parseClock(departsAt, date) − Σ(该任务之前所有任务的时长)。
 *  4. latestStart = min(deadline 约束, 所有 departsAt 约束)。记录 bindingConstraint。
 *  5. feasible：能否在合理时间起床（latestStart 是有效时刻）。
 *
 * 边界：全 FIXED 无弹性；多个 departsAt 取 min；
 * arrivalBuffer + relaxationBuffer 同时生效；跨午夜/DST；空 routine（latestStart=终点）。
 */
export function computeLatestStart(routine: Routine, date: Date): LatestStartResult {
  const endpoint = addLocalMinutes(
    parseClock(routine.deadline, date),
    -(routine.arrivalBufferMinutes + routine.relaxationBufferMinutes),
  );

  const totalDuration = sumDurations(routine.tasks);
  let latestStart = addLocalMinutes(endpoint, -totalDuration);
  let bindingConstraint: LatestStartResult['bindingConstraint'] = 'deadline';

  let prefixDuration = 0;
  for (const task of routine.tasks) {
    if (task.departsAt) {
      const constraint = addLocalMinutes(parseClock(task.departsAt, date), -prefixDuration);
      if (constraint.getTime() < latestStart.getTime()) {
        latestStart = constraint;
        bindingConstraint = { taskId: task.id };
      }
    }

    prefixDuration += task.durationMinutes;
  }

  return {
    latestStart,
    feasible: constraintsAreFeasible(routine, date, endpoint),
    bindingConstraint,
  };
}

function sumDurations(tasks: Routine['tasks']): number {
  return tasks.reduce((sum, task) => sum + task.durationMinutes, 0);
}

function constraintsAreFeasible(routine: Routine, date: Date, endpoint: Date): boolean {
  const anchors = routine.tasks
    .map((task, index) =>
      task.departsAt
        ? {
            index,
            time: parseClock(task.departsAt, date),
          }
        : null,
    )
    .filter((anchor): anchor is { index: number; time: Date } => anchor !== null);

  for (let anchorIndex = 0; anchorIndex < anchors.length; anchorIndex += 1) {
    const current = anchors[anchorIndex];
    if (!current) {
      continue;
    }

    const next = anchors[anchorIndex + 1];
    const nextIndex = next?.index ?? routine.tasks.length;
    const nextTime = next?.time ?? endpoint;
    const durationUntilNext = sumDurations(routine.tasks.slice(current.index, nextIndex));
    const earliestNext = addLocalMinutes(current.time, durationUntilNext);

    if (earliestNext.getTime() > nextTime.getTime()) {
      return false;
    }
  }

  return true;
}
