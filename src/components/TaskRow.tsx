import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, HIT_SLOP_MIN, radius, space, type } from '../theme';
import type { Flexibility, Task } from '../engine/types';

interface TaskRowProps {
  task: Task;
  editing: boolean;
  onPress: () => void;
  onDurationChange: (durationMinutes: number) => void;
  onFlexibilityChange: (flexibility: Flexibility) => void;
}

export const TaskRow = React.memo(function TaskRow({
  task,
  editing,
  onPress,
  onDurationChange,
  onFlexibilityChange,
}: TaskRowProps) {
  const minDuration = 1;

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${task.name}，${task.durationMinutes} 分钟，${flexLabel(task.flexibility)}`}
        accessibilityHint="点一项就改"
        hitSlop={8}
        onPress={onPress}
        testID={`task-row-${task.id}`}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <Text allowFontScaling style={styles.grip}>
          ::
        </Text>
        <View style={styles.nameWrap}>
          <Text allowFontScaling style={styles.name}>
            {task.name}
          </Text>
          {task.departsAt ? (
            <Text allowFontScaling style={styles.anchor}>
              {task.departsAt} 发车
            </Text>
          ) : null}
        </View>
        <Text allowFontScaling style={styles.flex}>
          {flexLabel(task.flexibility)}
        </Text>
        <Text allowFontScaling style={styles.duration} testID={`task-row-duration-${task.id}`}>
          {task.durationMinutes}分
        </Text>
      </Pressable>

      {editing ? (
        <View style={styles.editor}>
          <Text allowFontScaling style={styles.editorTitle}>
            改这一项
          </Text>
          <View style={styles.stepper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`减少 ${task.name} 时长`}
              hitSlop={8}
              onPress={() => onDurationChange(Math.max(minDuration, task.durationMinutes - 5))}
              style={styles.stepButton}
            >
              <Text allowFontScaling style={styles.stepText}>
                -
              </Text>
            </Pressable>
            <Text allowFontScaling style={styles.stepValue}>
              {task.durationMinutes} 分
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`增加 ${task.name} 时长`}
              hitSlop={8}
              onPress={() => onDurationChange(task.durationMinutes + 5)}
              style={styles.stepButton}
            >
              <Text allowFontScaling style={styles.stepText}>
                +
              </Text>
            </Pressable>
          </View>
          <View style={styles.flexOptions}>
            {flexOptions(task).map((option) => (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                accessibilityLabel={`${task.name} ${option.label}`}
                onPress={() => onFlexibilityChange(option.value)}
                style={({ pressed }) => [styles.flexOption, pressed && styles.pressed]}
              >
                <Text allowFontScaling style={styles.flexOptionText}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
});

function flexOptions(task: Task): Array<{ label: string; value: Flexibility }> {
  return [
    { label: '固定', value: { kind: 'fixed' } },
    {
      label: '可压缩',
      value: { kind: 'compressible', minMinutes: Math.max(1, task.durationMinutes - 5) },
    },
    { label: '可跳过', value: { kind: 'skippable' } },
    {
      label: '可替换',
      value: {
        kind: 'swappable',
        altName: '更快一点',
        altMinutes: Math.max(1, task.durationMinutes - 10),
      },
    },
  ];
}

function flexLabel(flexibility: Flexibility): string {
  switch (flexibility.kind) {
    case 'fixed':
      return '固定';
    case 'compressible':
      return '可压缩';
    case 'skippable':
      return '可跳过';
    case 'swappable':
      return '可替换';
    default:
      return assertNever(flexibility);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unsupported flexibility: ${JSON.stringify(value)}`);
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  row: {
    minHeight: HIT_SLOP_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
  },
  pressed: {
    opacity: 0.72,
  },
  grip: {
    color: colors.inkRead,
    fontSize: 14,
    width: 16,
  },
  nameWrap: {
    flex: 1,
  },
  name: {
    color: colors.ink,
    fontSize: type.taskName.fontSize,
  },
  anchor: {
    color: colors.accent,
    fontSize: 11,
    marginTop: 2,
  },
  flex: {
    color: colors.inkRead,
    fontSize: 11,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: 9,
    backgroundColor: colors.bgSoft,
  },
  duration: {
    minWidth: 46,
    textAlign: 'right',
    color: colors.ink,
    fontFamily: font.displayMedium,
    fontSize: 14,
    fontWeight: '500',
  },
  editor: {
    paddingBottom: space.md,
    gap: space.md,
  },
  editorTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepButton: {
    width: HIT_SLOP_MIN,
    height: HIT_SLOP_MIN,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: colors.ink,
    fontSize: 22,
  },
  stepValue: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '300',
  },
  flexOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  flexOption: {
    minHeight: HIT_SLOP_MIN,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  flexOptionText: {
    color: colors.ink,
    fontSize: 13,
  },
});
