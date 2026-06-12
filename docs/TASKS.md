# Implementation Tasks — how-much-longer v1

Synthesized from /plan-eng-review + /plan-design-review (2026-06-12).
P1 blocks ship · P2 same branch · P3 follow-up. Effort = human / CC(AI-assisted).
Build order respects dependencies; engine types (T1) first.

## Engine + data (pure TS, src/engine/)
- [ ] **T1 (P1, 2h / 15min)** — 定义 `Routine`/`Task`/`Plan` 类型：flexibility 标签(FIXED/COMPRESSIBLE/SKIPPABLE/SWAPPABLE) + `sacrificeOrder` + 可选 `departsAt` + `relaxationBuffer` + `arrivalBuffer` — `src/engine/types.ts`
- [ ] **T2 (P1, 4h / 20min)** — `computeLatestStart(routine, date)`：倒推 + departsAt 锚点(取 min) + buffer，显式跨天/时区/DST 语义 — `src/engine/computeLatestStart.ts`
- [ ] **T3 (P1, 2h / 12min)** — `cutsForTarget(routine, targetWake)`：按 `sacrificeOrder` 贪心(偏好序非成本最优，写注释) — `src/engine/cutsForTarget.ts`
- [ ] **T4 (P1, 30min / 5min)** — `sleepDividend(latestStart, now)` clamp 0 — `src/engine/sleepDividend.ts`
- [ ] **T5 (P1, 1d / 20min)** — Jest 100% 覆盖 12 条引擎分支：全FIXED / 多锚点 / DST / 跨午夜 / 负红利 / 砍光仍迟到 / compress下限 / swap — `src/engine/__tests__/`

## Persistence (src/storage/)
- [ ] **T6 (P1, 1h / 8min)** — AsyncStorage 读写一条 Routine；null/坏 JSON 回退默认模板不崩溃(error path + 测试) — `src/storage/routine.ts`

## UI + states (src/screens/)
- [ ] **D3/T7 (P1, 4h / 18min)** — 单屏就地编辑布局：结果在上(hero+滑块+砍刀) + 任务清单在下行内改，memo 防整页重渲染 — `src/screens/ResultScreen.tsx`
- [ ] **D4 (P1, 4h / 15min)** — 实现 6 个交互状态(首次/正/负红利/砍光迟到/编辑/坏数据) — `src/screens/`
- [ ] **T10 (P2, 3h / 10min)** — 首次运行预填"典型早晨"模板(30秒可用)，高级字段折叠 — `src/onboarding/`
- [ ] **T8 (P2, 4h / 12min)** — RNTL 组件测试：滑块/结果渲染/空态/负红利态 — `src/screens/__tests__/`
- [ ] **T9 (P2, 2h / 10min)** — Maestro 冒烟：建 routine → 拖滑块 → 看红利 — `.maestro/smoke.yaml`

## Design system + visual (src/theme.ts, src/screens/)
- [ ] **D1 (P1, 1h / 8min)** — 固化视觉 token 成 `theme.ts`(配色/间距/radius，见 DESIGN.md) — `src/theme.ts`
- [ ] **D2 (P1, 2h / 12min)** — 英雄数字用轻量显示体(拉丁字)，中文系统默认 — `src/screens/ResultScreen.tsx`
- [ ] **D5 (P1, 3h / 12min)** — a11y：正文对比 ≥4.5:1、触控 ≥44px、Dynamic Type、VoiceOver 滑块标签 — `src/screens/`, `src/theme.ts`
- [ ] **D6 (P2, 2h / 8min)** — 砍刀 chips 柔和淡入 + 滑块拖动平滑(轻盈手感) — `src/screens/ResultScreen.tsx`
- [ ] **T11 (P3, 1h / 5min)** — 全局文案定位 = "轻松/不必受严格约束"，去掉"防迟到/纪律"措辞 — `src/screens/`

## Build order / parallel lanes
```
T1 类型 先落
 ├─ Lane A: 引擎 T2→T3→T4→T5   (src/engine/, 可独立 worktree)
 ├─ Lane B: 存储 T6           (src/storage/)
 └─ Lane C: 视觉 D1           (src/theme.ts)
之后 → UI: T7/D3 + D4 + T10 + D2 + D5  (依赖引擎API + theme)
最后 → 测试 T8 + E2E T9 + 动效 D6 + 文案 T11
```

完整规格见 `docs/design-spec.md`，视觉系统见 `DESIGN.md`，测试见 `docs/TEST-PLAN.md`，推迟项见 `TODOS.md`。
