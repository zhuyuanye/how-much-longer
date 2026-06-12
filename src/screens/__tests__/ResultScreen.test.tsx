import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ResultScreen } from '../ResultScreen';
import { DEFAULT_ROUTINE } from '../../storage/defaultRoutine';
import { loadRoutine } from '../../storage/routine';
import type { Routine } from '../../engine/types';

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
    expect(screen.getByText('18')).toBeTruthy();
    expect(screen.getByText(/最晚 7:23 起/)).toBeTruthy();
  });

  it('renders the negative sleep-dividend state without alarm copy', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(7, 26)} />);

    expect(await screen.findByText('该起了')).toBeTruthy();
    expect(screen.getByText('现在起刚好')).toBeTruthy();
    expect(screen.getByText('不砍也行，现在起就是了')).toBeTruthy();
  });

  it('surfaces cuts when the sleep target slider moves later', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(testRoutine());

    render(<ResultScreen now={fixedNow(7, 5)} />);

    const slider = await screen.findByLabelText('我想睡到几点');
    fireEvent(slider, 'valueChange', 450);

    expect(screen.getByText('跳过 做饭吃饭')).toBeTruthy();
    expect(screen.getByText('省 25 分钟')).toBeTruthy();
  });

  it('renders the prefilled template for first run instead of a blank page', async () => {
    mockedLoadRoutine.mockResolvedValueOnce(DEFAULT_ROUTINE);

    render(<ResultScreen now={fixedNow(7, 0)} />);

    expect(await screen.findByText('洗漱')).toBeTruthy();
    expect(screen.getByText('做饭吃饭')).toBeTruthy();
    expect(screen.getByText('公交')).toBeTruthy();
    expect(screen.getByText('改成你的，30秒')).toBeTruthy();
  });
});
