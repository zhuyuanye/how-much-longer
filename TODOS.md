# TODOS — how-much-longer

Deferred work captured during /plan-eng-review (2026-06-12). Each item is out of v1 scope
on purpose; rationale and "where to start" included so a future session has context.

## Deferred beyond v1

### B — Reverse alarm / notification takeover
- **What:** App computes the latest wake each night and sets a single confident alarm, replacing the user's pile of snooze alarms. Delivers the value without the user opening the app.
- **Why:** Codex's sharpest point — the value happens while the user is asleep; "show it at the moment of use" only half-delivers. This is likely the real product.
- **Why deferred:** Most expensive layer (native notification/alarm permissions, background scheduling, iOS limits). Validate "user opens it daily on their existing alarm" first (Premise #4). A→B is a short upgrade once the engine is proven.
- **Start at:** Expo notifications / native alarm module; engine API is already B-ready (pure, date-parameterized).

### C — Social sleep-dividend cards + weekly accumulation
- **What:** "本周多睡 2h47m" shareable card; the growth loop.
- **Why deferred:** Needs actual-wake logging (v1 dividend is vs-now, stateless). Growth layer belongs after retention is proven.

### Weekday-variant / multi routines (scenario manager)
- **What:** Different mornings for office day / gym day / shuttle day / weekend.
- **Why deferred:** One editable routine answers the only v1 question ("will you open it daily"). Codex flagged single-routine as maybe-too-narrow; revisit at v1.5 if early users ask.

### Transit timetable (next-bus discontinuity)
- **What:** departsAt is a single anchor in v1. Real transit has recurrence, walk-to-stop, wait time, and "miss 8:10 → catch 8:25" discontinuities ("late by N" is not continuous).
- **Why deferred:** Single anchor handles the common 班车/one-bus case. Full timetable = v2, pairs with maps API.

### Task dependencies / overlaps / location constraints
- **What:** Tasks currently independent ordered blocks. Real mornings have "must happen before X", overlaps, prep constraints.
- **Why deferred:** Independent blocks is engineered-enough for v1. Add only if validation shows the simplification produces wrong answers users notice.

### Behavioral validation instrumentation
- **What:** Measure "minutes slept later without regret/lateness", not just app opens (Codex: opens measure curiosity/guilt, not behavior change).
- **Why deferred:** Needs actual-wake + post-morning feedback loop (ties to v1.5 logging). For v1, founder self-use + the 7-day manual log (office-hours assignment) is the behavioral signal.

### Trust-recovery loop
- **What:** What happens after the app says "sleep in" and the user is late? Post-morning "did this work?" check, conservative recalibration.
- **Note:** Partially addressed in v1 by the relaxationBuffer (conservative by default). Full post-incident loop deferred to v1.5.

## Deferred design (from /plan-design-review 2026-06-12)

### Tablet / landscape-specific layout
- **What:** v1 only designs phone portrait; large screens just must not break.
- **Why deferred:** Phone is the whole use case (bedside, one hand). Tablet layout = effort with no validation value.

### Custom Chinese typeface
- **What:** v1 uses system Chinese font + a display face only for the latin hero number. A bundled distinctive Chinese typeface would sharpen the brand.
- **Why deferred:** Adds several MB to bundle + font licensing. Revisit after retention is proven.

### Promote tokens to a full DESIGN.md (/design-consultation)
- **What:** v1 seeds tokens in theme.ts. A full design system (type scale, motion spec, component vocabulary) via /design-consultation.
- **Why deferred:** The seed tokens are enough to build v1. Formalize once there are more screens.
