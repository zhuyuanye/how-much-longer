import React from 'react';
import { LayoutAnimation, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ResultScreen } from '../ResultScreen';
import { DEFAULT_ROUTINE } from '../../storage/defaultRoutine';
import { loadRoutine } from '../../storage/routine';
import type { Routine } from '../../engine/types';
import { font } from '../../theme';

jest.mock('../../storage/routine', () => ({
  loadRoutine: jest.fn(),
  saveRoutine: jest.fn(),
}));

const mockedLoadRoutine = jest.mocked(loadRoutine);

function fixedNow(hours: number, minutes: number): Date {
  return new Date(2026, 5, 12, hours, minutes, 0, 0);
}

function testRoutine(overrides: Partial<Routine> = {}): Routine {
  return {
    id: 'test-routine',
    deadline: '08:00',
    arrivalBufferMinutes: 0,
    relaxationBufferMinutes: 0,
    tasks: [
      {
        id: 'wash',
        name: '洗漱',
        durationMinutes: 12,
        flexibility: { kind: 'compressible', minMinutes: 7 },
        sacrificeOrder: 1,
      },
      {
        id: 'meal',
        name: '做饭吃饭',
        durationMinutes: 25,
        flexibility: { kind: 'skippable' },
        sacrificeOrder: 0,
      },
    ],
    ...overrides,
  };
}

describe('ResultScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the positive sleep-dividend state', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(7, 5)} />);

    expect(await screen.findByText('你还能睡')).toBeTruthy();
    const heroText = screen.getByTestId('hero-dividend-text');
    expect(heroText.props.children).toBe(18);
    expect(StyleSheet.flatten(heroText.props.style).fontFamily).toBe(font.display);
    expect(screen.getByText(/最晚 7:23 起/)).toBeTruthy();
  });

  it('renders the negative sleep-dividend state without alarm copy', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(7, 23)} />);

    expect(await screen.findByText('该起了')).toBeTruthy();
    expect(screen.getByText('现在起刚好')).toBeTruthy();
    expect(screen.getByText('不砍也行，现在起就是了')).toBeTruthy();
  });

  it('renders a calm off-hours state when the next wake time is far away', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(14, 47)} />);

    expect(await screen.findByText('设好了')).toBeTruthy();
    expect(screen.getByText('明早叫你睡到最晚 7:23 起')).toBeTruthy();
    expect(screen.queryByText(/全砍光也会晚/)).toBeNull();
    expect(screen.queryByText('该起了')).toBeNull();
  });

  it('surfaces cuts when the sleep target slider moves later', async () => {
    jest.useFakeTimers();
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());
    const configureNextSpy = jest
      .spyOn(LayoutAnimation, 'configureNext')
      .mockImplementation(() => undefined);

    render(<ResultScreen now={fixedNow(7, 5)} />);

    const slider = await screen.findByTestId('sleep-target-slider');
    expect(slider.props.accessibilityLabel).toBe('我想睡到几点');

    fireEvent(slider, 'valueChange', 450);

    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();

    expect(configureNextSpy).toHaveBeenCalledWith(LayoutAnimation.Presets.easeInEaseOut);
    expect(screen.getByTestId('cut-chip-meal-skip')).toBeTruthy();
    expect(screen.getByText('跳过 做饭吃饭')).toBeTruthy();
    expect(screen.getByText('省 25 分钟')).toBeTruthy();
  });

  it('renders the prefilled template for first run instead of a blank page', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(DEFAULT_ROUTINE);

    render(<ResultScreen now={fixedNow(7, 0)} />);

    expect(await screen.findByText('洗漱')).toBeTruthy();
    expect(screen.getByText('做饭吃饭')).toBeTruthy();
    expect(screen.getByTestId('task-row-commute')).toBeTruthy();
    expect(screen.getByText('公交')).toBeTruthy();
    expect(screen.getByText('改成你的，30秒')).toBeTruthy();
  });

  it('uses the display family for task duration numbers', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(7, 5)} />);

    const durationText = await screen.findByTestId('task-row-duration-meal');
    expect(StyleSheet.flatten(durationText.props.style).fontFamily).toBe(font.displayMedium);
  });
});
