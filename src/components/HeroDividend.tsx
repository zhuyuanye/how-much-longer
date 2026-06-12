import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, space, type } from '../theme';

export type HeroDividendMode = 'sleepDividend' | 'wakeNow' | 'lateAfterCuts' | 'offHours';

interface HeroDividendProps {
  mode: HeroDividendMode;
  dividendMinutes: number;
  latestClock: string;
  lateByMinutes: number;
  offHoursLatestText: string;
}

export const HeroDividend = React.memo(function HeroDividend({
  mode,
  dividendMinutes,
  latestClock,
  lateByMinutes,
  offHoursLatestText,
}: HeroDividendProps) {
  if (mode === 'offHours') {
    return (
      <View style={styles.root}>
        <Text allowFontScaling style={styles.tag}>
          闹钟交给我
        </Text>
        <Text
          allowFontScaling
          accessibilityLabel="设好了"
          style={[styles.number, styles.nowText]}
          testID="hero-dividend-text"
        >
          设好了
        </Text>
        <Text allowFontScaling style={styles.latest}>
          {offHoursLatestText}
        </Text>
      </View>
    );
  }

  if (mode === 'lateAfterCuts') {
    return (
      <View style={styles.root}>
        <Text allowFontScaling style={styles.tag}>
          今天有点紧
        </Text>
        <Text allowFontScaling style={styles.lead}>
          最多帮你到
        </Text>
        <Text
          allowFontScaling
          accessibilityLabel={`最多帮你到 ${latestClock}`}
          style={[styles.number, styles.clockNumber]}
          testID="hero-dividend-text"
        >
          {latestClock}
        </Text>
        <Text allowFontScaling style={styles.latest}>
          全砍光也会晚 {lateByMinutes} 分钟
        </Text>
      </View>
    );
  }

  if (mode === 'wakeNow') {
    return (
      <View style={styles.root}>
        <Text allowFontScaling style={styles.tag}>
          这次别赖了
        </Text>
        <Text allowFontScaling style={styles.lead}>
          该起了
        </Text>
        <Text
          allowFontScaling
          accessibilityLabel="现在起刚好"
          style={[styles.number, styles.nowText]}
          testID="hero-dividend-text"
        >
          现在起刚好
        </Text>
        <Text allowFontScaling style={styles.latest}>
          再睡就得砍点东西，要不要？
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text allowFontScaling style={styles.tag}>
        早安，别急
      </Text>
      <Text allowFontScaling style={styles.lead}>
        你还能睡
      </Text>
      <View style={styles.numberLine}>
        <Text
          allowFontScaling
          accessibilityLabel={`你还能睡 ${dividendMinutes} 分钟`}
          style={styles.number}
          testID="hero-dividend-text"
        >
          {dividendMinutes}
        </Text>
        <Text allowFontScaling style={styles.unit}>
          分钟
        </Text>
      </View>
      <Text allowFontScaling style={styles.latest}>
        最晚 {latestClock} 起，照常来得及
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    paddingTop: space.lg,
  },
  tag: {
    color: colors.inkSoft,
    fontSize: type.tag.fontSize,
    letterSpacing: type.tag.letterSpacing,
    marginBottom: space.sm,
  },
  lead: {
    color: colors.ink,
    fontSize: type.heroLead.fontSize,
    fontWeight: type.heroLead.fontWeight,
  },
  numberLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.sm,
  },
  number: {
    color: colors.accent,
    fontFamily: font.display,
    fontSize: type.heroNumber.fontSize,
    fontWeight: type.heroNumber.fontWeight,
    letterSpacing: type.heroNumber.letterSpacing,
    lineHeight: 78,
  },
  clockNumber: {
    color: colors.accent,
    fontSize: 52,
    lineHeight: 58,
  },
  nowText: {
    color: colors.ink,
    fontSize: 38,
    lineHeight: 48,
  },
  unit: {
    color: colors.inkRead,
    fontSize: 22,
  },
  latest: {
    color: colors.inkRead,
    fontSize: type.latest.fontSize,
    marginTop: space.xs,
  },
});
