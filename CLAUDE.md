# how-much-longer

一款让用户**安心、轻松地拖延早晨**的 App。产品灵魂是"轻松、不必受严格约束的早晨"，
不是闹钟、不是防迟到纪律工具。给定一个硬截止点（如 9:00 到公司）和一串带时长+弹性的
晨间任务，倒推出**最晚起床时间**和"为了多睡要砍哪几刀"，把起床前反复的焦虑决策换成
一个有把握的数字。核心卖点：把保险用的过度早起，还成睡眠（"睡眠红利"）。

状态：v1 规划完成，尚未写代码（2026-06-12）。

## 技术栈

- **Expo / React Native**，单 TS 代码库同出 iOS + Android。
- **调度引擎纯 TS**（`src/engine/`，零平台依赖，可单测）。
- 持久化 **AsyncStorage**（一条 Routine，无账号无云）。
- 测试：**Jest** 引擎 100% + **React Native Testing Library** 组件 + **Maestro** E2E 冒烟。
- 分发：**EAS Build** → TestFlight / 内测分发（早期用户）。

## 关键文档

- `docs/design-spec.md` — 完整产品+工程规格（office-hours + eng + design 三段）
- `DESIGN.md` — 视觉设计系统（配色 token / 字体 / 状态 / 无障碍）
- `docs/TASKS.md` — 实现任务清单（可勾选，含构建顺序）
- `docs/TEST-PLAN.md` — 测试计划
- `docs/design/result-screen-mock.png` — 批准的英雄屏视觉参考
- `TODOS.md` — 明确推迟的范围

## 核心引擎契约

```
computeLatestStart(routine, date) → 最晚起床/出发点（纯属 routine+日期，不接收 now）
cutsForTarget(routine, targetWake) → 按 sacrificeOrder 贪心的最省力砍刀组合
sleepDividend(latestStart, now)    → latest_start − now, clamp 0
```

引擎要点：`departsAt` 绝对发车锚点（公交/班车）→ latest_start = min(所有锚点, deadline)；
`relaxationBuffer` 默认开（让红利保守、保护信任，不是悬崖边）；跨天/时区/DST 是硬需求。

## 范围纪律

v1 只做"每天早晨一条可编辑 routine → 最晚起床"。**推迟**：反向闹钟/通知接管(B)、
社交睡眠红利卡+本周累计(C)、多场景管理器、发车时刻表、任务依赖、实时通勤 API、App Store 上架。
做"一张能改的清单"，不做"清单管理器"。

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

- 产品想法/头脑风暴 → /office-hours
- 策略/范围 → /plan-ceo-review
- 架构 → /plan-eng-review
- 设计系统/计划设计审查 → /design-consultation 或 /plan-design-review
- bug/报错 → /investigate
- QA/测试站点行为 → /qa 或 /qa-only
- 代码审查/diff 检查 → /review
- 视觉打磨 → /design-review
- 上线/部署/PR → /ship 或 /land-and-deploy
