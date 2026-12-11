(() => {
  const on = () => document.hidden && W && !(window.MV && MV.save && MV.save.opt && MV.save.opt.bg === false);
  const N = { st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), rf: window.requestAnimationFrame.bind(window), cf: window.cancelAnimationFrame.bind(window) };
  const T = new Map(); let W = null, next = 1e6;
  try {
    W = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>{const d=e.data;setTimeout(()=>postMessage(d),d[2])}'], { type: 'text/javascript' })));
    W.onmessage = e => fire(e.data[0], e.data[1]);
    W.onerror = () => { W = null; T.forEach((e, id) => arm(id)); };
  } catch (e) { W = null; }
  const arm = id => {
    const e = T.get(id); e.k++; const k = e.k;
    if (e.n) { e.raf ? N.cf(e.n) : N.ct(e.n); e.n = 0; }
    const ms = e.raf ? 30 : Math.max(0, e.due - performance.now());
    if (on()) W.postMessage([id, k, ms]);
    else if (e.raf) e.n = N.rf(() => fire(id, k));
    else e.n = N.st(() => fire(id, k), ms);
  };
  const fire = (id, k) => {
    const e = T.get(id); if (!e || e.k !== k) return;
    e.n = 0;
    if (e.every != null) { e.due = performance.now() + e.every; arm(id); } else T.delete(id);
    e.raf ? e.fn(performance.now()) : e.fn(...e.a);
  };
  const add = o => { const id = ++next; T.set(id, Object.assign(o, { k: 0, n: 0 })); arm(id); return id; };
  const drop = id => { const e = T.get(id); if (!e) return; if (e.n) e.raf ? N.cf(e.n) : N.ct(e.n); T.delete(id); };
  const ms = v => Math.max(0, +v || 0);
  window.setTimeout = (fn, t, ...a) => add({ fn, a, due: performance.now() + ms(t) });
  window.setInterval = (fn, t, ...a) => add({ fn, a, every: Math.max(4, ms(t)), due: performance.now() + Math.max(4, ms(t)) });
  window.requestAnimationFrame = fn => add({ fn, raf: true });
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = drop;
  document.addEventListener('visibilitychange', () => { [...T.keys()].forEach(arm); lock(); });
  let held = false;
  const lock = () => {
    if (held || !on() || !navigator.locks) return; held = true;
    navigator.locks.request('moonvault-awake', { mode: 'shared' }, () => new Promise(r => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); held = false; r(); } }; document.addEventListener('visibilitychange', f); })).catch(() => { held = false; });
  };
})();
