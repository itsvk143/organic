/**
 * Lightweight local key-value storage abstraction.
 * Uses react-native-mmkv in native EAS builds, with an in-memory fallback
 * for Expo Go / unit test environments.
 */
interface KVStore {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  getNumber(key: string): number | undefined;
  setNumber(key: string, value: number): void;
  delete(key: string): void;
}

class MemoryKVStore implements KVStore {
  private map = new Map<string, string>();
  getString(key: string) {
    return this.map.get(key);
  }
  set(key: string, value: string) {
    this.map.set(key, value);
  }
  getNumber(key: string) {
    const val = this.map.get(key);
    return val !== undefined ? Number(val) : undefined;
  }
  setNumber(key: string, value: number) {
    this.map.set(key, String(value));
  }
  delete(key: string) {
    this.map.delete(key);
  }
}

function createStorage(): KVStore {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MMKV } = require('react-native-mmkv');
    const mmkv = new MMKV({ id: 'organic-chem-mmkv' });
    return {
      getString: (k: string) => mmkv.getString(k),
      set: (k: string, v: string) => mmkv.set(k, v),
      getNumber: (k: string) => mmkv.getNumber(k),
      setNumber: (k: string, v: number) => mmkv.set(k, v),
      delete: (k: string) => mmkv.delete(k),
    };
  } catch {
    return new MemoryKVStore();
  }
}

export const mmkvStorage: KVStore = createStorage();
