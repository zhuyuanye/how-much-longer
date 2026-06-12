import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  computeLatestStart,
  cutsForTarget,
  formatClock,
  sleepDividend,
} from '../engine';
import type { CutAction, Flexibility, Routine, Task } from '../engine/types';
import { CutChip } from '../components/CutChip';
import { HeroDividend } from '../components/HeroDividend';
import { SleepSlider } from '../components/SleepSlider';
import { TaskRow } from '../components/TaskRow';
import { DEFAULT_ROUTINE } from '../storage/defaultRoutine';
import { loadRoutine, saveRoutine } from '../storage/routine';
import { colors, space } from '../theme';

interface ResultScreenProps {
  now?: Date;
}

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/**
 * 主屏 —— 单屏就地编辑。结果在上，任务清单在下，点任务就地改。
 * 首屏永远先用 DEFAULT_ROUTINE 占位，坏数据由 storage 静默回退，所以启动不空白。
 */
export function ResultScreen({ now = new Date() }: ResultScreenProps) {
  const [routine, setRoutine] = useState<Routine>(DEFAULT_ROUTINE);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const latestResult = useMemo(() => computeLatestStart(routine, now), [routine, now]);
  const dividendMinutes = useMemo(
    () => sleepDividend(latestResult.latestStart, now),
    [latestResult.latestStart, now],
  );
  const latestMinutes = minutesFromDate(latestResult.latestStart);
  const nowMinutes = minutesFromDate(now);

  const [targetMinutes, setTargetMinutes] = useState<number>(() =>
    Math.max(nowMinutes, latestMinutes),
  );

  useEffect(() => {
    let cancelled = false;

    loadRoutine().then((loaded) => {
      if (!cancelled) {
        setRoutine(loaded);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setTargetMinutes((current) => clamp(current, nowMinutes, sliderMax(nowMinutes, latestMinutes)));
  }, [latestMinutes, nowMinutes]);

  const targetWake = useMemo(
    () => dateAtMinutes(now, targetMinutes),
    [now, targetMinutes],
  );
  const cutsResult = useMemo(
    () => cutsForTarget(routine, targetWake, now),
    [routine, targetWake, now],
  );
  const firstRunTemplate = routine.id === DEFAULT_ROUTINE.id;
  const selectedCuts = cutsResult.cuts;
  const cutButStillLate = !cutsResult.achievable && selectedCuts.length > 0;

  const updateRoutine = useCallback((updater: (current: Routine) => Routine) => {
    setRoutine((current) => {
      const next = updater(current);
      saveRoutine(next).catch(() => undefined);
      return next;
    });
  }, []);

  const handleDurationChange = useCallback(
    (taskId: string, durationMinutes: number) => {
      updateRoutine((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId ? normalizeTask({ ...task, durationMinutes }) : task,
        ),
      }));
    },
    [updateRoutine],
  );

  const handleFlexibilityChange = useCallback(
    (taskId: string, flexibility: Flexibility) => {
      updateRoutine((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId ? normalizeTask({ ...task, flexibility }) : task,
        ),
      }));
    },
    [updateRoutine],
  );

  const minSliderValue = nowMinutes;
  const maxSliderValue = sliderMax(nowMinutes, latestMinutes);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroDividend
          dividendMinutes={dividendMinutes}
          latestClock={formatClock(latestResult.latestStart)}
          cutButStillLate={cutButStillLate}
          lateByMinutes={cutsResult.lateByMinutes}
        />

        <SleepSlider
          value={targetMinutes}
          minimumValue={minSliderValue}
          maximumValue={maxSliderValue}
          targetClock={formatMinutes(targetMinutes)}
          minClock={formatMinutes(minSliderValue)}
          maxClock={formatMinutes(maxSliderValue)}
          onValueChange={(value) => setTargetMinutes(Math.round(value))}
        />

        <CutsPanel
          cuts={selectedCuts}
          routineTasks={routine.tasks}
          resultingStart={cutsResult.resultingStart}
          achievable={cutsResult.achievable}
          lateByMinutes={cutsResult.lateByMinutes}
          dividendMinutes={dividendMinutes}
        />

        <View style={styles.listHead}>
          <Text allowFontScaling style={styles.listTitle}>
            我的早晨
          </Text>
          <Text allowFontScaling style={styles.listHint}>
            {firstRunTemplate ? '改成你的，30秒' : '点一项就改'}
          </Text>
        </View>

        <View>
          {routine.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              editing={editingTaskId === task.id}
              onPress={() => setEditingTaskId((current) => (current === task.id ? null : task.id))}
              onDurationChange={(durationMinutes) => handleDurationChange(task.id, durationMinutes)}
              onFlexibilityChange={(flexibility) => handleFlexibilityChange(task.id, flexibility)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface CutsPanelProps {
  cuts: CutAction[];
  routineTasks: Task[];
  resultingStart: Date;
  achievable: boolean;
  lateByMinutes: number;
  dividendMinutes: number;
}

const CutsPanel = React.memo(function CutsPanel({
  cuts,
  routineTasks,
  resultingStart,
  achievable,
  lateByMinutes,
  dividendMinutes,
}: CutsPanelProps) {
  const cutsSignature = cuts.map((cut) => `${cut.taskId}:${cut.action}:${cut.savedMinutes}`).join('|');
  const previousCutsSignature = React.useRef(cutsSignature);

  useEffect(() => {
    if (previousCutsSignature.current !== cutsSignature) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      previousCutsSignature.current = cutsSignature;
    }
  }, [cutsSignature]);

  if (cuts.length === 0) {
    return (
      <Text allowFontScaling style={styles.footnote}>
        {dividendMinutes > 0 ? '闹钟交给我，你接着睡' : '不砍也行，现在起就是了'}
      </Text>
    );
  }

  return (
    <View style={styles.cutsWrap}>
      {cuts.map((cut) => (
        <CutChip
          key={`${cut.taskId}-${cut.action}`}
          cut={cut}
          tasks={routineTasks}
          resultingStart={resultingStart}
        />
      ))}
      {!achievable ? (
        <Text allowFontScaling style={styles.lateText}>
          最多帮你到 {formatClock(resultingStart)}，仍会迟到 {lateByMinutes} 分钟
        </Text>
      ) : null}
      {dividendMinutes <= 0 ? (
        <Text allowFontScaling style={styles.footnote}>
          不砍也行，现在起就是了
        </Text>
      ) : null}
    </View>
  );
});

function normalizeTask(task: Task): Task {
  if (task.durationMinutes < 1) {
    return { ...task, durationMinutes: 1 };
  }

  if (
    task.flexibility.kind === 'compressible' &&
    task.flexibility.minMinutes >= task.durationMinutes
  ) {
    return {
      ...task,
      flexibility: {
        kind: 'compressible',
        minMinutes: Math.max(1, task.durationMinutes - 1),
      },
    };
  }

  if (task.flexibility.kind === 'swappable' && task.flexibility.altMinutes >= task.durationMinutes) {
    return {
      ...task,
      flexibility: {
        ...task.flexibility,
        altMinutes: Math.max(1, task.durationMinutes - 1),
      },
    };
  }

  return task;
}

function minutesFromDate(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function dateAtMinutes(serviceDate: Date, minutes: number): Date {
  return new Date(
    serviceDate.getFullYear(),
    serviceDate.getMonth(),
    serviceDate.getDate(),
    0,
    minutes,
    0,
    0,
  );
}

function formatMinutes(minutes: number): string {
  return formatClock(dateAtMinutes(new Date(2026, 0, 1), minutes));
}

function sliderMax(nowMinutes: number, latestMinutes: number): number {
  return Math.max(nowMinutes + 60, latestMinutes + 60);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
  },
  cutsWrap: {
    marginTop: space.md,
  },
  lateText: {
    color: colors.inkRead,
    fontSize: 13,
    marginTop: space.sm,
  },
  footnote: {
    color: colors.inkRead,
    fontSize: 12,
    textAlign: 'center',
    marginTop: space.lg,
  },
  listHead: {
    marginTop: space.lg,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.md,
  },
  listTitle: {
    color: colors.inkRead,
    fontSize: 13,
    fontWeight: '600',
  },
  listHint: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
});
