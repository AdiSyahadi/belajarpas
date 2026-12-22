export type TapFeedbackKind = 'tap' | 'select' | 'success';

const PATTERNS: Record<TapFeedbackKind, number | number[]> = {
  tap: 8,
  select: 12,
  success: [14, 28, 18],
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function triggerTapFeedback(kind: TapFeedbackKind): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  if (prefersReducedMotion()) {
    return;
  }
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    // Ignore on browsers that block vibration without prior gesture
  }
}
