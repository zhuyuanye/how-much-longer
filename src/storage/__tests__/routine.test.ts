import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_ROUTINE } from '../defaultRoutine';
import { loadRoutine, saveRoutine } from '../routine';
import type { Routine } from '../../engine/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const STORAGE_KEY = 'hml.routine.v1';

describe('routine storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('saves and loads a valid routine', async () => {
    const routine: Routine = {
      ...DEFAULT_ROUTINE,
      id: 'mine',
      tasks: [
        {
          id: 'tea',
          name: '泡茶',
          durationMinutes: 8,
          flexibility: { kind: 'compressible', minMinutes: 4 },
          sacrificeOrder: 0,
        },
      ],
    };

    await saveRoutine(routine);

    await expect(loadRoutine()).resolves.toEqual(routine);
  });

  it('returns the default routine when the key is absent', async () => {
    await expect(loadRoutine()).resolves.toEqual(DEFAULT_ROUTINE);
  });

  it('returns the default routine for corrupt JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{nope');

    await expect(loadRoutine()).resolves.toEqual(DEFAULT_ROUTINE);
  });

  it('returns the default routine for structurally invalid data', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...DEFAULT_ROUTINE,
        tasks: [{ id: 'bad', name: '坏数据', durationMinutes: 0 }],
      }),
    );

    await expect(loadRoutine()).resolves.toEqual(DEFAULT_ROUTINE);
  });
});
