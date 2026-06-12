# Codex 实现交接

脚手架已就绪（Claude 搭）。契约、类型、设计 token、测试骨架都在位，**你负责填实现**。

## 读这些
- `docs/design-spec.md` — 完整产品+工程规格（引擎契约、Eng/Design Addendum）
- `docs/TEST-PLAN.md` — 每条 codepath 的测试要求
- `docs/TASKS.md` — T1-T11 + D1-D6 任务，含构建顺序
- `DESIGN.md` + `docs/design/all-screens-mock.png` — 视觉系统 + 5 屏

## 实现顺序（先引擎，纯逻辑、可单测）
1. **time.ts**（`src/engine/time.ts`）— parseClock / clockToMinutes / diffMinutes / formatClock。集中处理跨午夜/时区/DST，配 `__tests__/time.test.ts`。
2. **computeLatestStart**（T2）— 倒推 + departsAt 锚点取 min + buffer。
3. **cutsForTarget**（T3）— 按 sacrificeOrder 贪心（偏好序，非成本最优）。
4. **sleepDividend**（T4）— 已成型，确认 clamp。
5. **storage/routine.ts**（T6）— AsyncStorage + 坏数据静默回退 DEFAULT_ROUTINE。
6. 把 `src/engine/__tests__/*.test.ts` 里的 `it.todo` 全部变成真实断言，**引擎 100% 覆盖**。

引擎绿了再做 UI（D1-D6 / T7-T10）：单屏就地编辑 + 6 状态 + a11y，照 DESIGN.md 和 mockup。

## 约束
- DRY、显式 > 聪明、测试非妥协（用户偏好，见 design-spec）。
- 时间不准裸字符串运算，一律走 time.ts。
- 引擎纯 TS，零 React/平台依赖。

## 验证
```
npm install
npm run typecheck   # tsc --noEmit 必须过
npm test            # 引擎 100% 覆盖
```
每填一块，对应 `__tests__` 必须从 it.todo 变成真实通过的断言。
