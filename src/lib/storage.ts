/** Saving can fail (private mode, full phone). The site must carry on without it. */
export function save(key: string, value: unknown, store: () => Storage = () => localStorage): boolean {
  try {
    store().setItem(`velvet-crumb:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function load(key: string, store: () => Storage = () => localStorage): unknown {
  try {
    return JSON.parse(store().getItem(`velvet-crumb:${key}`) ?? 'null');
  } catch {
    return null;
  }
}
