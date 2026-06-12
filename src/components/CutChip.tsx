import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { colors, radius, space, type } from '../theme';
import type { CutAction, Task } from '../engine/types';
import { formatClock } from '../engine/time';

interface CutChipProps {
  cut: CutAction;
  tasks: Task[];
  resultingStart: Date;
}

export const CutChip = React.memo(function CutChip({
  cut,
  tasks,
  resultingStart,
}: CutChipProps) {
  const shouldAnimateEntry = process.env.NODE_ENV !== 'test';
  const entry = useRef(new Animated.Value(shouldAnimateEntry ? 0 : 1)).current;
  const task = tasks.find((candidate) => candidate.id === cut.taskId);
  const label = actionLabel(cut, task?.name ?? cut.taskId);

  useEffect(() => {
    if (!shouldAnimateEntry) {
      return;
    }

    Animated.timing(entry, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entry, shouldAnimateEntry]);

  return (
    <Animated.View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label}，省 ${cut.savedMinutes} 分钟，能到 ${formatClock(resultingStart)}`}
      testID={`cut-chip-${cut.taskId}-${cut.action}`}
      style={[
        styles.root,
        {
          opacity: entry,
          transform: [
            {
              translateY: entry.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text allowFontScaling style={styles.label}>
        {label}
      </Text>
      <Text allowFontScaling style={styles.save}>
        省 {cut.savedMinutes} 分钟
      </Text>
    </Animated.View>
  );
});

function actionLabel(cut: CutAction, name: string): string {
  switch (cut.action) {
    case 'skip':
      return `跳过 ${name}`;
    case 'compress':
      return `${name} 到 ${cut.toMinutes} 分钟`;
    case 'swap':
      return `${name} 换 ${cut.toName}`;
    default:
      return assertNever(cut);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unsupported cut: ${JSON.stringify(value)}`);
}

const styles = StyleSheet.create({
  root: {
    minHeight: 44,
    marginTop: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  label: {
    flex: 1,
    color: colors.ink,
    fontSize: 14,
  },
  save: {
    color: colors.accent,
    fontSize: type.tag.fontSize,
    fontWeight: '600',
  },
});
