import { SafeAreaView, Text, StyleSheet } from 'react-native';
import { colors, space } from '../theme';

/**
 * 主屏 —— 单屏就地编辑（DESIGN.md 导航骨架）。
 * 上半：hero 数字（睡眠红利）+ 最晚起床 + 滑块「我想睡到几点」。
 * 下半：可编辑任务清单（行内改时长 / 弹性 / 拖动 sacrificeOrder）。
 * 6 个状态见 DESIGN.md 状态表；视觉见 docs/design/all-screens-mock.png。
 *
 * TODO(codex D3/D4/T7)：
 *  - 接 loadRoutine() + computeLatestStart(now) + sleepDividend，渲染正/负红利。
 *  - 滑块拖动 → cutsForTarget，memo 结果防整页重渲染。
 *  - 6 状态：首次/正/负红利/砍光迟到/编辑/坏数据。
 *  - 英雄数字用 display 字体；要读文字达标对比度；触控≥44px；VoiceOver 标签；Dynamic Type。
 *  - 文案许可式（见 DESIGN.md 文案声音）。
 */
export function ResultScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <Text style={styles.placeholder}>how-much-longer · 脚手架就绪，等 codex 填实现</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: space.xl },
  placeholder: { color: colors.inkRead, fontSize: 15 },
});
