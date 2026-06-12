import type { Routine } from '../engine/types';

/**
 * 预填「典型早晨」模板 —— 首次/空态加载这条，不是空白页（见 DESIGN.md 状态表）。
 * 用户 30 秒改成自己的即可。对应 mockup ① 首次/空态。
 */
export const DEFAULT_ROUTINE: Routine = {
  id: 'default',
  deadline: '09:00',
  arrivalBufferMinutes: 5,
  relaxationBufferMinutes: 5, // 放松缓冲默认开
  tasks: [
    {
      id: 'wash',
      name: '洗漱',
      durationMinutes: 15,
      flexibility: { kind: 'compressible', minMinutes: 8 },
      sacrificeOrder: 2,
    },
    {
      id: 'meal',
      name: '做饭吃饭',
      durationMinutes: 40,
      flexibility: { kind: 'skippable' },
      sacrificeOrder: 1, // 最愿意先砍
    },
    {
      id: 'commute',
      name: '公交',
      durationMinutes: 45,
      flexibility: { kind: 'swappable', altName: '打车', altMinutes: 25 },
      sacrificeOrder: 3,
      departsAt: '08:10', // 发车锚点：错过得等下一班
    },
  ],
};
