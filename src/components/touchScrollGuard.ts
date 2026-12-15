import { type RefCallback, useCallback } from 'react';

/** The direction a guarded control moves in. Touches that travel across it are scrolls. */
export type TouchScrollAxis = 'x' | 'y';

/** How far a finger travels, in CSS pixels, before its direction decides the gesture. */
const slop = 10;
/** A touch this soon after a scroll, in milliseconds, is stopping a fling, not pressing. */
const settle = 150;

let lastScroll = Number.NEGATIVE_INFINITY;
const watched = new WeakSet<Document>();

function watchScrolls(doc: Document) {
  if (watched.has(doc)) return;
  watched.add(doc);
  doc.addEventListener(
    'scroll',
    () => {
      lastScroll = performance.now();
    },
    { capture: true, passive: true },
  );
}

/**
 * Hold back touches inside `element` until the finger shows what it means. A touch that
 * moves along `axis` reaches the element as if nothing had happened; one that moves across
 * it is left to the browser to scroll; a tap passes through when it lifts; a touch that
 * lands while the page is still flinging only stops the fling. Mouse and pen are untouched.
 *
 * The element's descendants see the original `pointerdown` replayed, so this works with
 * any control that starts on `pointerdown`, such as Base UI's Slider. The CSS must let the
 * browser pan across the axis (`touch-action: pan-y` for `'x'`), or nothing can scroll.
 * Returns the cleanup.
 */
export function guardTouchScroll(element: HTMLElement, axis: TouchScrollAxis = 'x'): () => void {
  watchScrolls(element.ownerDocument);
  const events = new AbortController();
  const options = { capture: true, signal: events.signal };
  let held: { down: PointerEvent; target: EventTarget; stale: boolean } | null = null;
  let replaying = false;

  function replay(type: 'pointerdown' | 'pointerup', from: PointerEvent, target: EventTarget) {
    const pressed = type === 'pointerdown';
    replaying = true;
    try {
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          pointerId: from.pointerId,
          pointerType: from.pointerType,
          isPrimary: from.isPrimary,
          clientX: from.clientX,
          clientY: from.clientY,
          screenX: from.screenX,
          screenY: from.screenY,
          width: from.width,
          height: from.height,
          pressure: pressed ? from.pressure || 0.5 : 0,
          button: 0,
          buttons: pressed ? 1 : 0,
        }),
      );
    } finally {
      replaying = false;
    }
  }

  element.addEventListener(
    'pointerdown',
    (event) => {
      if (replaying || event.pointerType !== 'touch' || !event.target) return;
      event.stopPropagation();
      // A second finger makes it a pinch or a scroll: neither presses the control.
      held = held
        ? null
        : { down: event, target: event.target, stale: performance.now() - lastScroll < settle };
    },
    options,
  );
  // The controls also listen for `touchstart`, which follows every touch `pointerdown`.
  element.addEventListener('touchstart', (event) => event.stopPropagation(), {
    ...options,
    passive: true,
  });
  element.addEventListener(
    'pointermove',
    (event) => {
      if (replaying || event.pointerId !== held?.down.pointerId) return;
      const dx = Math.abs(event.clientX - held.down.clientX);
      const dy = Math.abs(event.clientY - held.down.clientY);
      if (Math.hypot(dx, dy) < slop) return;
      const { down, target, stale } = held;
      held = null;
      const along = axis === 'x' ? dx : dy;
      if (!stale && along > (axis === 'x' ? dy : dx)) replay('pointerdown', down, target);
    },
    options,
  );
  element.addEventListener(
    'pointerup',
    (event) => {
      if (replaying || event.pointerId !== held?.down.pointerId) return;
      const { down, target, stale } = held;
      held = null;
      if (stale) return;
      replay('pointerdown', down, target);
      replay('pointerup', event, target);
    },
    options,
  );
  element.addEventListener(
    'pointercancel',
    (event) => {
      if (event.pointerId === held?.down.pointerId) held = null;
    },
    options,
  );
  return () => events.abort();
}

/**
 * A ref that applies {@link guardTouchScroll} to its element, so a page scroll that starts
 * on a control scrolls instead of changing it. `Slider` uses it already.
 */
export function useTouchScrollGuard<T extends HTMLElement>(
  axis: TouchScrollAxis = 'x',
): RefCallback<T> {
  return useCallback(
    (element: T | null) => (element ? guardTouchScroll(element, axis) : undefined),
    [axis],
  );
}
