let counter = 0;

// crypto.randomUUID is available in modern runtimes; the fallback keeps IDs
// unique on older Hermes builds without pulling in a native dependency.
export function newId(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) return uuid;
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
