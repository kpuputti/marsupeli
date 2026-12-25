// Mobile Safari ignores `user-scalable=no` in the viewport meta (a home
// screen app doesn't), so two thumbs on the screen can pinch-zoom the game.
// The CSS touch-action rules block most of it; this blocks the rest by
// cancelling Safari's pinch events and any multi-finger touchmove.
// If the page still ends up zoomed, the blocking switches off (and the
// `zoomed` class relaxes touch-action) so a pinch can zoom back out.
export function blockZoom(doc = document, vv = globalThis.visualViewport) {
  const zoomed = () => (vv?.scale ?? 1) > 1.01;
  const stop = (e) => { if (!zoomed()) e.preventDefault(); };
  doc.addEventListener('gesturestart', stop, { passive: false });
  doc.addEventListener('gesturechange', stop, { passive: false });
  doc.addEventListener('touchmove', (e) => { if (e.touches.length > 1) stop(e); }, { passive: false });
  const mark = () => doc.documentElement.classList.toggle('zoomed', zoomed());
  vv?.addEventListener('resize', mark);
  mark();
}
