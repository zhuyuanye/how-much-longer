import { computeLatestStart } from './computeLatestStart';
import { diffMinutes } from './time';
import type { Routine, CutsResult, CutAction } from './types';

/**
 * 给定一个想睡到的目标起床时刻，算出「最省力砍刀组合」。
 *
 * 语义（Eng Review 已定，写死别改）：贪心，按 task.sacrificeOrder 升序依次施加，
 * 直到 latestStart 推到 ≥ targetWake 为止。这是「偏好序」，不是成本最优 —— 设计如此：
 * 用户掌控先砍什么，符合「轻松/不受约束」。
 *
 * 每刀的省时（savedMinutes）：
 *  - skip：整段时长
 *  - compress：当前时长 − minMinutes
 *  - swap：当前时长 − altMinutes
 *
 * 结果：
 *  - achievable=true：cuts = 凑够目标的最小前缀；resultingStart ≥ targetWake；lateByMinutes=0
 *  - 已可行无需砍：cuts=[]，resultingStart=原 latestStart
 *  - 砍光仍不可达：achievable=false，cuts=全部可砍项，
 *    resultingStart=砍光后的最晚点，lateByMinutes = targetWake − resultingStart（>0）
 *
 * 依赖 computeLatestStart（每砍一刀后重算 latestStart）。
 */
export function cutsForTarget(
  routine: Routine,
  targetWake: Date,
  date: Date,
): CutsResult {
  let workingRoutine = cloneRoutine(routine);
  let latest = computeLatestStart(workingRoutine, date).latestStart;

  if (latest.getTime() >= targetWake.getTime()) {
    return {
      achievable: true,
      cuts: [],
      resultingStart: latest,
      lateByMinutes: 0,
    };
  }

  const appliedCuts: CutAction[] = [];
  const candidates = cutCandidates(routine);

  for (const cut of candidates) {
    workingRoutine = applyCut(workingRoutine, cut);
    appliedCuts.push(cut);
    latest = computeLatestStart(workingRoutine, date).latestStart;

    if (latest.getTime() >= targetWake.getTime()) {
      return {
        achievable: true,
        cuts: appliedCuts,
        resultingStart: latest,
        lateByMinutes: 0,
      };
    }
  }

  return {
    achievable: false,
    cuts: appliedCuts,
    resultingStart: latest,
    lateByMinutes: diffMinutes(targetWake, latest),
  };
}

function cloneRoutine(routine: Routine): Routine {
  return {
    ...routine,
    tasks: routine.tasks.map((task) => ({
      ...task,
      flexibility: { ...task.flexibility },
    })),
  };
}

type Candidate = { order: number; index: number; cut: CutAction };

function cutCandidates(routine: Routine): CutAction[] {
  return routine.tasks
    .map((task, index): Candidate | null => {
      const base = { order: task.sacrificeOrder, index };

      switch (task.flexibility.kind) {
        case 'fixed':
          return null;
        case 'compressible': {
          const savedMinutes = task.durationMinutes - task.flexibility.minMinutes;
          return savedMinutes > 0
            ? {
                ...base,
                cut: {
                  taskId: task.id,
                  action: 'compress' as const,
                  toMinutes: task.flexibility.minMinutes,
                  savedMinutes,
                },
              }
            : null;
        }
        case 'skippable':
          return task.durationMinutes > 0
            ? {
                ...base,
                cut: {
                  taskId: task.id,
                  action: 'skip' as const,
                  savedMinutes: task.durationMinutes,
                },
              }
            : null;
        case 'swappable': {
          const savedMinutes = task.durationMinutes - task.flexibility.altMinutes;
          return savedMinutes > 0
            ? {
                ...base,
                cut: {
                  taskId: task.id,
                  action: 'swap' as const,
                  toName: task.flexibility.altName,
                  toMinutes: task.flexibility.altMinutes,
                  savedMinutes,
                },
              }
            : null;
        }
        /* istanbul ignore next: compile-time exhaustiveness guard */
        default:
          return assertNever(task.flexibility);
      }
    })
    .filter((candidate): candidate is Candidate => candidate !== null)
    .sort((a, b) => a.order - b.order || a.index - b.index)
    .map((candidate) => candidate.cut);
}

function applyCut(routine: Routine, cut: CutAction): Routine {
  return {
    ...routine,
    tasks: routine.tasks.map((task) => {
      if (task.id !== cut.taskId) {
        return task;
      }

      switch (cut.action) {
        case 'skip':
          return {
            ...task,
            durationMinutes: 0,
            flexibility: { kind: 'fixed' },
            departsAt: undefined,
          };
        case 'compress':
          return {
            ...task,
            durationMinutes: cut.toMinutes,
            flexibility: { kind: 'fixed' },
          };
        case 'swap':
          return {
            ...task,
            name: cut.toName,
            durationMinutes: cut.toMinutes,
            flexibility: { kind: 'fixed' },
            departsAt: undefined,
          };
        /* istanbul ignore next: compile-time exhaustiveness guard */
        default:
          return assertNever(cut);
      }
    }),
  };
}

/* istanbul ignore next: compile-time exhaustiveness guard */
function assertNever(value: never): never {
  throw new Error(`Unsupported value: ${JSON.stringify(value)}`);
}
