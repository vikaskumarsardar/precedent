// Drive every CSS animation on the page from a single clock that render.mjs
// owns. Called once per frame; nothing else advances time.
window.setFrame = function (t) {
  const ms = t * 1000;
  for (const a of document.getAnimations()) {
    a.currentTime = ms;
  }
};
