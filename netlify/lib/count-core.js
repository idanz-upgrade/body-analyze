// Anonymous counter for the calculator and guides pages. Keeps one small record per day: {event: number}.
// Nothing about the visitor is read or saved. There is no public way to read the numbers.
export const EVENTS = ['bf_open', 'bf_result', 'bf_guide', 'bf_wa', 'g_open', 'g_play', 'g_end', 'g_wa'];
const ORIGIN = 'https://venerable-creponne-f38e84.netlify.app';

export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now);

// Two visitors at the same moment: the write goes through only if nobody wrote in between, otherwise try again.
export async function addOne(store, event, day = today()) {
  for (let i = 0; i < 12; i++) {
    const cur = await store.getWithMetadata(day, { type: 'json', consistency: 'strong' });
    const data = { ...(cur?.data || {}) };
    data[event] = (data[event] || 0) + 1;
    const { modified } = await store.setJSON(day, data, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (modified) return true;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
  }
  return false;
}

export async function handle(req, store, origins = [ORIGIN]) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!origins.includes(req.headers.get('origin'))) return new Response(null, { status: 403 });
  const event = (await req.text()).slice(0, 20);
  if (!EVENTS.includes(event)) return new Response(null, { status: 400 });
  return new Response(null, { status: (await addOne(store, event)) ? 204 : 503 });
}
