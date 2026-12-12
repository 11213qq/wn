// GitHub Pages serves the interface; shared uploads need the Python API host.
(() => {
  if (!location.hostname.endsWith('.github.io')) return;
  window.YIYINGARI_STATIC_HOST = true;
})();
