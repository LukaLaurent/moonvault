(function () {
  const F = {}, d = document;
  F.app = () => ['standalone', 'fullscreen'].some(m => window.matchMedia && matchMedia('(display-mode: ' + m + ')').matches) || navigator.standalone === true;
  F.ok = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled) && !F.app();
  F.on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  F.toggle = function () {
    if (F.on()) { const x = d.exitFullscreen || d.webkitExitFullscreen; if (x) { const p = x.call(d); if (p && p.catch) p.catch(() => { }); } return; }
    const e = d.documentElement, r = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!r) return;
    const p = r.call(e, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => { });
  };
  F.sync = function () {
    const ok = F.ok(), on = F.on();
    d.querySelectorAll('.fsbtn').forEach(b => {
      b.hidden = !ok; b.classList.toggle('on', on);
      const l = MV.t(on ? 'fs.off' : 'fs.on'); b.title = l; b.setAttribute('aria-label', l);
      b.innerHTML = MV.icon(on ? 'fsx' : 'fs');
    });
  };
  d.addEventListener('fullscreenchange', F.sync);
  d.addEventListener('webkitfullscreenchange', F.sync);
  MV.Fs = F;
})();
