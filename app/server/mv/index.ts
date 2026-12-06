import './math.js';
import './atlas.js';
import './engine.js';

const E = (globalThis as any).MVE;
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const rpc = async (fn: string, args: unknown) => {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn} ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
};
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

const users = new Map<string, { id: string; exp: number }>();
async function who(req: Request) {
  const h = req.headers.get('Authorization') || '';
  const tk = h.replace(/^Bearer\s+/i, '');
  if (!tk || tk.split('.').length !== 3) return null;
  const c = users.get(tk);
  if (c && c.exp > Date.now()) return c.id;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: `Bearer ${tk}` } });
  if (!r.ok) return null;
  const u = await r.json();
  let exp = Date.now() + 300000;
  try { exp = Math.min(exp, JSON.parse(atob(tk.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000); } catch { }
  if (users.size > 5000) users.clear();
  users.set(tk, { id: u.id, exp });
  return u.id as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let uid: string | null = null;
  try { uid = await who(req); } catch { return json({ error: 'offline' }, 503); }
  if (!uid) return json({ error: 'auth' }, 401);
  let b: any;
  try { b = await req.json(); } catch { return json({ error: 'body' }, 400); }
  if (b.api !== E.API) return json({ error: 'version' }, 409);
  const action = String(b.action || '');
  if (action === 'arena') {
    try {
      const id = Math.floor(+b.id) || 0, inp = Array.isArray(b.inputs) ? b.inputs.slice(0, 3000).filter((e: any) => Array.isArray(e) && e.length === 2).map((e: any) => [Math.floor(+e[0]) || 0, Math.floor(+e[1]) || 0]) : [];
      const j = await rpc('mv_ar_put', { p_uid: uid, p_id: id, p_in: inp });
      if (!j || j.error) return json({ r: { error: (j && j.error) || 'gone' } }, 400);
      if (j.done) return json({ r: { ok: true, d: j.d } });
      const bot = +j.bot;
      if (bot < 0 && (!j.ia || !j.ib)) return json({ r: { ok: true, wait: true, d: j.d } });
      const MM = (globalThis as any).MVMath, tr = j.game === 'trails';
      const z = (tr ? MM.trRun : MM.arRun)(+j.seed, bot === 0 ? null : j.ia, bot === 1 ? null : j.ib);
      const pub: any = { as: tr ? z.sa : z.la, bs: tr ? z.sb : z.lb, why: z.why, bot };
      if (j.ia) pub.ia = j.ia;
      if (j.ib) pub.ib = j.ib;
      const r = await rpc('mv_ar_end', { p_id: id, p_win: z.win, p_pub: pub });
      return json({ r }, r && r.error ? 400 : 200);
    } catch (e) { return json({ error: 'server', detail: String((e as Error).message).slice(0, 200) }, 500); }
  }
  for (let tries = 0; tries < 5; tries++) {
    let acc: any;
    try { acc = await rpc('mv_load', { p_uid: uid }); } catch { return json({ error: 'offline' }, 503); }
    const now = Date.now();
    const fresh = !acc;
    const s = fresh ? E.fresh(now) : E.norm({ ...(acc.data || {}), bal: +acc.bal }, now);
    const x = E.ctx(s, { mode: 'multi', now, rnd });
    const pend = fresh ? [] : acc.pending;
    const shared = E.applyShared(x, pend);
    let r: any;
    try { r = E.api(x, action, b); }
    catch (e) {
      const code = (e as any).code;
      if (!code) return json({ error: 'server', detail: String((e as Error).message).slice(0, 200) }, 500);
      if (!pend.length) return json({ error: code, save: E.pub(s), name: acc ? acc.name : null }, 400);
      r = { error: code };
    }
    const data = { ...s }; delete data.bal;
    const feed = x.rows.filter((w: any) => w.a >= 100).slice(-5).map((w: any) => ({ g: w.g, a: w.a, m: w.m, p: w.p }));
    let ok = false;
    try { ok = await rpc('mv_save', { p_uid: uid, p_rev: fresh ? -1 : acc.rev, p_bal: s.bal, p_data: data, p_mp: s.mpTot, p_vip: s.vip, p_done: pend.map((p: any) => p.id), p_feed: feed }); }
    catch (e) { return json({ error: 'server', detail: String((e as Error).message).slice(0, 200) }, 500); }
    if (ok) return json({ r, ev: x.ev, shared, save: E.pub(s), name: acc ? acc.name : null }, r && r.error ? 400 : 200);
    await new Promise(res => setTimeout(res, 40 + Math.random() * 120 * (tries + 1)));
  }
  return json({ error: 'busy' }, 409);
});
