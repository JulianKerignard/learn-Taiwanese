// The little of a browser the modules of src/lib read: a location, for the edition, and localStorage.

class Store {
  #items = new Map<string, string>();
  get length() {
    return this.#items.size;
  }
  key = (i: number) => [...this.#items.keys()][i] ?? null;
  getItem = (key: string) => this.#items.get(key) ?? null;
  setItem = (key: string, value: string) => void this.#items.set(key, String(value));
  removeItem = (key: string) => void this.#items.delete(key);
  clear = () => this.#items.clear();
}

/** Call before each test: an empty store, on a page of this edition. */
export function openBrowser(segment: "taiwan" | "japon" = "taiwan"): void {
  const localStorage = new Store();
  const target = new EventTarget();
  const window = Object.assign(target, { localStorage, location: new URL(`https://example.test/${segment}`) });
  Object.assign(globalThis, { window, localStorage, location: window.location });
}
