import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Routine } from '../engine/types';
import type { Flexibility, Task } from '../engine/types';
import { clockToMinutes } from '../engine/time';
import { DEFAULT_ROUTINE } from './defaultRoutine';

const STORAGE_KEY = 'hml.routine.v1';

/**
 * 本地持久化一条 Routine（AsyncStorage，无账号无云）。
 *
 * loadRoutine：读 STORAGE_KEY；不存在 / JSON 解析失败 / 校验不过 → 静默回退 DEFAULT_ROUTINE。
 * 这是启动路径，不能因为本地坏数据让应用崩溃。
 */
export async function loadRoutine(): Promise<Routine> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_ROUTINE;
    }

    const parsed: unknown = JSON.parse(raw);
    return isValidRoutine(parsed) ? parsed : DEFAULT_ROUTINE;
  } catch {
    return DEFAULT_ROUTINE;
  }
}

export async function saveRoutine(routine: Routine): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(routine));
}

export function isValidRoutine(value: unknown): value is Routine {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    isClock(value.deadline) &&
    isNonNegativeInteger(value.arrivalBufferMinutes) &&
    isNonNegativeInteger(value.relaxationBufferMinutes) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isValidTask)
  );
}

function isValidTask(value: unknown): value is Task {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isPositiveInteger(value.durationMinutes) &&
    isNonNegativeInteger(value.sacrificeOrder) &&
    (value.departsAt === undefined || isClock(value.departsAt)) &&
    isValidFlexibility(value.flexibility, value.durationMinutes)
  );
}

function isValidFlexibility(value: unknown, durationMinutes: number): value is Flexibility {
  if (!isRecord(value) || typeof value.kind !== 'string') {
    return false;
  }

  switch (value.kind) {
    case 'fixed':
      return true;
    case 'compressible':
      return isPositiveInteger(value.minMinutes) && value.minMinutes < durationMinutes;
    case 'skippable':
      return true;
    case 'swappable':
      return (
        typeof value.altName === 'string' &&
        value.altName.length > 0 &&
        isPositiveInteger(value.altMinutes)
      );
    default:
      return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0;
}

function isClock(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  try {
    clockToMinutes(value);
    return true;
  } catch {
    return false;
  }
}
