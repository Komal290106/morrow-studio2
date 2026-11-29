export interface GameProps {
  /** Called when the win condition is met. Sticky: extra calls are ignored. */
  onComplete: () => void;
}

/**
 * Some browsers (notably older Android WebViews) create drag events for touch,
 * which makes unmanaged HTML5 drag-and-drop fight the scroll gesture. Games
 * that rely on drag also offer a tap-to-select path, so those browsers can
 * opt out of draggable attributes entirely.
 */
export function dragNotSupported(): boolean {
  if (typeof window === "undefined") return true;
  const e = document.createElement("div");
  return !("draggable" in e) || !("ondragstart" in e);
}
