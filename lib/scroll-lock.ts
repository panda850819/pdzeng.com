type ScrollLockListener = (locked: boolean) => void;

let locked = false;
const listeners = new Set<ScrollLockListener>();

export function setScrollLocked(next: boolean) {
  locked = next;
  document.documentElement.style.overflow = next ? "hidden" : "";
  listeners.forEach((listener) => listener(next));
}

export function followScrollLock(listener: ScrollLockListener) {
  listener(locked);
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
