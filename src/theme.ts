/**
 * 设计 token —— 来源 DESIGN.md。气质：清晨暖光、低对比、留白多、许可式。
 * 注意无障碍：要读的信息用 ink.read / accent（达标 ≥4.5:1）；
 * ink.soft / accentSoft 仅用于纯装饰微文案。
 */
export const colors = {
  bg: '#FBF6EE', // 暖奶油（清晨第一缕光）
  bgSoft: '#F3EADB', // 暖色块
  card: '#FFFFFF',
  line: '#EADFCD',
  ink: '#3B342B', // 主文字（暖棕墨，不用纯黑）
  inkRead: '#6E6253', // 要读的次级信息（≥4.5:1）
  inkSoft: '#A99C88', // 仅纯装饰微文案
  accent: '#D8954F', // 黎明琥珀（要读/可点，达标）
  accentSoft: '#E0A368', // 装饰用浅琥珀
  accent2: '#7F9279', // 鼠尾草绿（要读，达标）
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 30,
} as const;

export const radius = {
  chip: 14,
  card: 18,
  sheet: 24,
  pill: 999,
} as const;

/** 触控目标最小命中区（无障碍硬下限）。 */
export const HIT_SLOP_MIN = 44;

export const font = {
  /** 中文正文：系统默认（PingFang SC / 思源），零增包。 */
  body: undefined as string | undefined,
  /** 英雄数字（拉丁字）：App.tsx 通过 expo-font 加载同名 Fraunces family。 */
  display: 'Fraunces_300Light',
  displayMedium: 'Fraunces_500Medium',
  displayFallback: 'serif',
} as const;

export const type = {
  heroNumber: { fontSize: 72, fontWeight: '300' as const, letterSpacing: 0 },
  heroLead: { fontSize: 18, fontWeight: '500' as const },
  latest: { fontSize: 15 },
  sliderQ: { fontSize: 14, fontWeight: '600' as const },
  taskName: { fontSize: 15 },
  tag: { fontSize: 12, letterSpacing: 1.2 },
} as const;
