type Point = Readonly<{ x: number; y: number }>;
type Listener = (point: Point | null, hit: Element | null) => void;
const listeners = new Set<Listener>();
let point: Point | null = null;
let frame = 0;
function flush() {
  frame = 0;
  const hit = point && document.elementFromPoint(point.x, point.y);
  listeners.forEach(listener => listener(point, hit));
}
export function requestHitTest() {
  if (!frame && listeners.size) frame = requestAnimationFrame(flush);
}
function move(e: PointerEvent) {
  if (e.pointerType === 'touch') return clear();
  point = { x: e.clientX, y: e.clientY };
  requestHitTest();
}
function clear() {
  point = null;
  requestHitTest();
}

// A stationary pointer can cross rows when the page scrolls.
export function watchPointer(listener: Listener) {
  if (!listeners.size) {
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', requestHitTest, true);
    window.addEventListener('resize', requestHitTest);
    document.addEventListener('pointerleave', clear);
    window.addEventListener('blur', clear);
  }
  listeners.add(listener);
  requestHitTest();
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', requestHitTest, true);
    window.removeEventListener('resize', requestHitTest);
    document.removeEventListener('pointerleave', clear);
    window.removeEventListener('blur', clear);
    cancelAnimationFrame(frame);
    frame = 0;
    point = null;
  };
}
