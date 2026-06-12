/**
 * 时间助手 —— 把 "HH:MM" 本地时钟和绝对 Date 互转，集中处理跨午夜/时区/DST。
 * 引擎所有时间运算都走这里，不在别处手撕字符串。
 */

const CLOCK_RE = /^(\d{1,2}):(\d{2})$/;

function parseClockParts(clock: string): { hours: number; minutes: number } {
  const match = CLOCK_RE.exec(clock);
  if (!match) {
    throw new Error(`Invalid clock "${clock}". Expected HH:MM.`);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Invalid clock "${clock}". Expected 00:00 through 23:59.`);
  }

  return { hours, minutes };
}

/** 把本地时钟 "HH:MM" 在给定服务日解析成绝对 Date。 */
export function parseClock(clock: string, serviceDate: Date): Date {
  const { hours, minutes } = parseClockParts(clock);
  return new Date(
    serviceDate.getFullYear(),
    serviceDate.getMonth(),
    serviceDate.getDate(),
    hours,
    minutes,
    0,
    0,
  );
}

/** "HH:MM" -> 自午夜起的分钟数（0..1439）。用于校验/展示，不用于跨天运算。 */
export function clockToMinutes(clock: string): number {
  const { hours, minutes } = parseClockParts(clock);
  return hours * 60 + minutes;
}

/** 两个绝对时刻之间的分钟差（a - b），向下取整。 */
export function diffMinutes(a: Date, b: Date): number {
  return Math.floor((a.getTime() - b.getTime()) / 60_000);
}

/** 把 Date 格式化成展示用 "H:MM"（如 7:23）。 */
export function formatClock(d: Date): string {
  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * 对本地时钟字段做分钟加减。不要用毫秒加减来倒推 morning routine，
 * 否则跨 DST 边界时会按真实 elapsed time 漂移，而不是按墙上时钟运算。
 */
export function addLocalMinutes(date: Date, deltaMinutes: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes() + deltaMinutes,
    date.getSeconds(),
    date.getMilliseconds(),
  );
}
