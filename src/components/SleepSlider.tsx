import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { colors, HIT_SLOP_MIN, radius, space, type } from '../theme';

interface SleepSliderProps {
  value: number;
  minimumValue: number;
  maximumValue: number;
  targetClock: string;
  minClock: string;
  maxClock: string;
  onValueChange: (value: number) => void;
}

export const SleepSlider = React.memo(function SleepSlider({
  value,
  minimumValue,
  maximumValue,
  targetClock,
  minClock,
  maxClock,
  onValueChange,
}: SleepSliderProps) {
  return (
    <View style={styles.root}>
      <Text allowFontScaling style={styles.label}>
        我想睡到几点
      </Text>
      <Slider
        accessibilityLabel="我想睡到几点"
        accessibilityValue={{ text: targetClock }}
        testID="sleep-target-slider"
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        step={1}
        value={value}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.line}
        thumbTintColor={colors.accent}
        onValueChange={onValueChange}
        style={styles.slider}
      />
      <View style={styles.ticks}>
        <Text allowFontScaling style={styles.tick}>
          {minClock}
        </Text>
        <Text allowFontScaling style={styles.tickStrong}>
          {targetClock}
        </Text>
        <Text allowFontScaling style={styles.tick}>
          {maxClock}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    marginTop: space.lg,
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bgSoft,
  },
  label: {
    color: colors.ink,
    fontSize: type.sliderQ.fontSize,
    fontWeight: type.sliderQ.fontWeight,
  },
  slider: {
    minHeight: HIT_SLOP_MIN,
    marginTop: space.sm,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tick: {
    color: colors.inkRead,
    fontSize: 12,
  },
  tickStrong: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
});
