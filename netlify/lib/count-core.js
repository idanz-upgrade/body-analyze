// Counter for the calculator and guides pages. Keeps two small records per day: totals {event: number}, and
// visits {random visit id: {src, steps: {event: time}}}, removed after 30 days. No name, phone, IP, photo or result is saved. Reading the numbers needs a key that is kept only on Idan's computer.
import { createHash, timingSafeEqual } from 'node:crypto';

export const EVENTS = ['bf_open', 'bf_result', 'bf_guide', 'bf_wa', 'g_open', 'g_play', 'g_end', 'g_wa', 't_open', 't_bf', 't_goals', 't_men', 't_women', 't_wa', 'bf_goals', 'g_bf', 'g_goals', 'go_open', 'go_result', 'go_bf', 'go_guide', 'go_wa', 't_set', 's_open', 's_pick', 's_go', 's_result', 's_known', 's_none', 's_error', 's_wa', 's_goals', 's_guide', 's_save'];
const READ_KEY_SHA256 = '693c029e70ff325cb2f77694cc8d0730a8e528645e6f28ebff2da807907da572'; // a hash, not the key itself
const ORIGIN = 'https://venerable-creponne-f38e84.netlify.app';

export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now);

// Two visitors at the same moment: the write goes through only if nobody wrote in between, otherwise try again.
// src = the video the visitor came from (the ?s= part of the link). Up to 40 different ones a day.
export async function addOne(store, event, src = '', day = today()) {
  for (let i = 0; i < 12; i++) {
    const cur = await store.getWithMetadata(day, { type: 'json', consistency: 'strong' });
    const data = { ...(cur?.data || {}) };
    data[event] = (data[event] || 0) + 1;
    if (src) {
      const known = new Set(Object.keys(data).filter((k) => k.includes('@')).map((k) => k.split('@')[1]));
      const key = `${event}@${known.has(src) || known.size < 40 ? src : 'other'}`;
      data[key] = (data[key] || 0) + 1;
    }
    const { modified } = await store.setJSON(day, data, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (modified) return true;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
  }
  return false;
}

// The time (Israel) of each step in one visit. The id is random, made by the page, and gone when the tab closes.
export async function addStep(store, event, id, src = '', now = new Date()) {
  const key = `visits-${today(now)}`;
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', timeStyle: 'medium' }).format(now);
  for (let i = 0; i < 12; i++) {
    const cur = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    const data = { ...(cur?.data || {}) };
    if (!data[id] && Object.keys(data).length >= 2000) return false;
    const visit = data[id] || { src, steps: {} };
    if (visit.steps[event]) return true;
    data[id] = { ...visit, steps: { ...visit.steps, [event]: time } };
    const { modified } = await store.setJSON(key, data, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (modified) {
      if (!cur) await dropOld(store, now);
      return true;
    }
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
  }
  return false;
}

// Runs with the first visit of a day.
export async function dropOld(store, now = new Date()) {
  const limit = `visits-${today(new Date(now.getTime() - 30 * 864e5))}`;
  const { blobs } = await store.list({ prefix: 'visits-' });
  await Promise.all(blobs.filter((b) => b.key < limit).map((b) => store.delete(b.key)));
}

export async function read(req, store, hash = READ_KEY_SHA256) {
  const key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const got = createHash('sha256').update(key).digest();
  if (!timingSafeEqual(got, Buffer.from(hash, 'hex'))) return new Response(null, { status: 401 });
  const day = new URL(req.url).searchParams.get('day') || today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return new Response(null, { status: 400 });
  const counts = (await store.get(day, { type: 'json', consistency: 'strong' })) || {};
  const visits = (await store.get(`visits-${day}`, { type: 'json', consistency: 'strong' })) || {};
  return Response.json({ day, counts, visits }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function handle(req, store, origins = [ORIGIN]) {
  if (req.method === 'GET') return read(req, store);
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!origins.includes(req.headers.get('origin'))) return new Response(null, { status: 403 });
  const [head, id = ''] = (await req.text()).slice(0, 48).split('#');
  const [event, from = ''] = head.split('@');
  const src = /^[a-z0-9-]{1,20}$/.test(from) ? from : '';
  if (!EVENTS.includes(event)) return new Response(null, { status: 400 });
  const [ok] = await Promise.all([
    addOne(store, event, src),
    /^[a-z0-9]{8}$/.test(id) ? addStep(store, event, id, src).catch(() => false) : null, // must not break the totals
  ]);
  return new Response(null, { status: ok ? 204 : 503 });
}
