// Keeps one value in this browser, shared by all open tabs. Removed in Part 2.
export function createBrowserStore<T>(key: string, empty: T, parse: (value: unknown) => T) {
  const listeners = new Set<() => void>();
  let cachedText: string | null = null;
  let cachedValue = empty;
  // Used when the browser does not allow storage, such as in some private windows.
  let memoryText: string | null = null;

  function readText(): string | null {
    try {
      return localStorage.getItem(key) ?? memoryText;
    } catch {
      return memoryText;
    }
  }

  function get(): T {
    const text = readText();
    if (text !== cachedText) {
      cachedText = text;
      try {
        cachedValue = text ? parse(JSON.parse(text)) : empty;
      } catch {
        cachedValue = empty;
      }
    }
    return cachedValue;
  }

  /** Saves a value. Null clears it. */
  function set(value: T | null) {
    memoryText = value && JSON.stringify(value);
    try {
      if (memoryText) localStorage.setItem(key, memoryText);
      else localStorage.removeItem(key);
    } catch {
      // Storage is not allowed. The value lasts until the page is closed.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  return { get, set, subscribe };
}
