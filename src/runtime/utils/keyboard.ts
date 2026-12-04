/**
 * Keydown that belongs to an IME composition (picking a candidate, committing
 * with Enter, cancelling with Escape). Safari reports the committing Enter
 * with `isComposing: false`, so keyCode 229 is checked too.
 */
export function isImeComposing(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}
