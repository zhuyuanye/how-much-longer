import type { Routine } from '../engine/types';
import { DEFAULT_ROUTINE } from './defaultRoutine';

const STORAGE_KEY = 'hml.routine.v1';

/**
 * 本地持久化一条 Routine（AsyncStorage，无账号无云）。
 *
 * TODO(codex T6)：
 *  - loadRoutine：读 STORAGE_KEY；不存在 → 返回 DEFAULT_ROUTINE；
 *    JSON 解析失败 / 校验不过 → 静默回退 DEFAULT_ROUTINE，绝不崩溃、不弹错（见失败模式）。
 *  - saveRoutine：序列化写入。
 *  - 加一个轻量运行时校验（字段齐全、tasks 是数组、时长为正），坏数据走回退。
 *  - 配套测试：正常往返、key 不存在、坏 JSON、结构非法 各一条。
 */
export async function loadRoutine(): Promise<Routine> {
  void STORAGE_KEY;
  void DEFAULT_ROUTINE;
  throw new Error('TODO(codex T6): implement loadRoutine with corrupt-data fallback');
}

export async function saveRoutine(_routine: Routine): Promise<void> {
  throw new Error('TODO(codex T6): implement saveRoutine');
}
