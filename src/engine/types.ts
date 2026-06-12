/* istanbul ignore file */
/**
 * 调度引擎数据模型 —— 来源 docs/design-spec.md（核心引擎）+ Eng Review Addendum。
 * 引擎是纯 TS、平台无关、可单测。时间在引擎内部一律用「自当日本地午夜起的分钟数」
 * 或绝对 Date，绝不用裸 "HH:MM" 字符串做运算（跨天/时区/DST 是硬需求）。
 */

/** 任务的弹性：决定能怎么「松开」它来换睡眠。 */
export type Flexibility =
  | { kind: 'fixed' } // 时长不可动
  | { kind: 'compressible'; minMinutes: number } // 可压缩到下限
  | { kind: 'skippable' } // 可整段跳过
  | { kind: 'swappable'; altName: string; altMinutes: number }; // 可替换（公交→打车）

export interface Task {
  id: string;
  name: string;
  /** 当前时长（分钟）。 */
  durationMinutes: number;
  flexibility: Flexibility;
  /** 牺牲优先级：值越小=用户越愿意先放弃它。引擎按升序贪心。 */
  sacrificeOrder: number;
  /**
   * 可选的绝对发车锚点，本地时钟 "HH:MM"（如 "08:10" 的公交/班车）。
   * 有锚点时：该任务必须在 departsAt 出发，前序链必须在此之前完成。
   */
  departsAt?: string;
}

export interface Routine {
  id: string;
  /** 硬截止到达时间，本地时钟 "HH:MM"（如 "09:00"）。 */
  deadline: string;
  /** 到达缓冲：需提前 N 分钟到（打卡留余量）。 */
  arrivalBufferMinutes: number;
  /**
   * 放松缓冲（默认开，约 5 分）：让 latestStart/红利保守一点，不是悬崖边。
   * 这是「轻松/不受约束」灵魂的引擎落点 —— 保护糟糕早晨后的信任。
   */
  relaxationBufferMinutes: number;
  /** 有序任务列表。 */
  tasks: Task[];
}

/** computeLatestStart 的结果。 */
export interface LatestStartResult {
  /** 给定服务日，最晚可以起床/出发的绝对时刻。 */
  latestStart: Date;
  /** 是否存在可行解（false = 即使按原计划也来不及）。 */
  feasible: boolean;
  /** 哪个约束在绑定：'deadline' 或某个带 departsAt 的任务 id。 */
  bindingConstraint: 'deadline' | { taskId: string };
}

/** 单刀「砍法」。 */
export type CutAction =
  | { taskId: string; action: 'skip'; savedMinutes: number }
  | { taskId: string; action: 'compress'; toMinutes: number; savedMinutes: number }
  | {
      taskId: string;
      action: 'swap';
      toName: string;
      toMinutes: number;
      savedMinutes: number;
    };

/** cutsForTarget 的结果。 */
export interface CutsResult {
  /** 目标起床时间是否可达。 */
  achievable: boolean;
  /** 达成目标所需的最省力砍刀组合（按 sacrificeOrder）。 */
  cuts: CutAction[];
  /** 应用 cuts 后实际能达到的最晚起床时刻。 */
  resultingStart: Date;
  /** 砍光仍不可达时，会迟到多少分钟（可达时为 0）。 */
  lateByMinutes: number;
}
