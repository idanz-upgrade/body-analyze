// Names the exercise from 4 stills of a set. Stills are not stored or logged.
const KEY = process.env.GEMINI_API_KEY;
const URL_ = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${KEY}`;
const ALLOWED = ['https://venerable-creponne-f38e84.netlify.app', 'https://annlyzer.netlify.app', 'http://localhost:8768'];
const cors = (o) => ({ 'Access-Control-Allow-Origin': ALLOWED.includes(o) ? o : ALLOWED[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin', 'Content-Type': 'application/json' });
// The coach's own exercise list, one "name [equipment]" per line. Filled in by בנה.mjs.
const LIBRARY = `כפיפות לאמות עם משקולת [משקולות חופשיים]
פשיטות לאמות עם משקולת [משקולות חופשיים]
כפיפות בטן בבוסו עם משקל [משקולות חופשיים]
כפיפות בטן בשיפוע שלילי [משקל גוף]
פלנק [משקל גוף]
כפיפות בטן על בוסו [משקל גוף]
כפיפות בטן במכונה [מכונה]
כפיפות בטן בחבל [כבלים]
strict toes to bar [משקל גוף]
The Kipping Toes-to-Bar [משקל גוף]
כפיפות בטן [משקל גוף]
כפיפות בtrx [משקל גוף]
פשיטות לצד בכיסא רומי [משקל גוף]
פולדאון בסופניציה [כבלים]
חתירה רחבה בכבל [כבלים]
חתירה יד יד בהאמר [מכונה]
חתירה בהישענות מכונה [מכונה]
מתח באחיזה נטרלית [משקל גוף]
פולאובר בחבל [כבלים]
מתח בגרביטון [מכונה]
פולדאון באחיזה רחבה [כבלים]
פולדאון ביד אחת [מכונה]
חתירה בכבל בישיבה [כבלים]
חתירה רחבה בהישענות [מכונה]
חתירה בהאמר (low to high) [מכונה]
חתירה הישענות בטי בר אחיזה צרה [מוט]
מתח עם גומיה [משקל גוף]
פולאובר יד יד עם רצועות [כבלים]
חתירה בטי באר - אחיזה רחבה [מכונה]
חתירה במשקל גוף [משקל גוף]
חתירה עם משקולות בהישענות על כיסא [משקולות חופשיים]
חתירה במכונה עם משענת - אחיזה רחבה גולדס [מכונה]
פולאובר במכונה גולדס [מכונה]
פולדאון רחב(מחובר) - pinloaded gym 80 [מכונה]
חתירה יד יד - gym 80 [מכונה]
פולדאון באחיזה נטרלית [כבלים]
פולדאון אחיזה רחבה גולדס [מכונה]
חתירה יד יד בכבל [כבלים]
חתירה גבוהה עם trx [משקל גוף]
חתירה רחבה עם משקל גוף [משקל גוף]
חתירה עם trx [משקל גוף]
חתירה יד יד משקל גוף [משקל גוף]
פולדאון ביד אחת(pin load) - gym 80 [מכונה]
פולדאון - upper lat - gym 80 [מכונה]
פשיטות גב במכונה [מכונה]
גוד מורינינג עם מוט בישיבה [מוט]
דדליפט ( טווח עליון בלבד) [מוט]
דדליפט רומני עם מוט [מוט]
כפיפות ברכיים בישיבה [מכונה]
כפיפות ברכיים בשכיבה [מכונה]
גוד מורנינג בסמית משין [סמית' משין]
דדליפט רומני בסמית משין [סמית' משין]
דדליפט - היבריד [מוט]
דדליפט עם משקל חופשי [משקולות חופשיים]
דדליפט רומני בכבל [כבלים]
כפיפה נורדית [משקל גוף]
כפיפה נורדית - שליטה בירידה [משקל גוף]
דדליפט רומני על רגל אחת - משקל גוף [משקל גוף]
פרפר במכונה [מכונה]
לחיצת חזה בשיפוע עליון עם משקולות [משקולות חופשיים]
לחיצת חזה עם בשכיבה עם משקולות [משקולות חופשיים]
לחיצת חזה במכונה [מכונה]
בנץ׳ פרס [מוט]
לחיצת חזה בסמית משין(שיפוע 30 מעלות) [סמית' משין]
מקבילים [משקל גוף]
כתף אחורית במכונה יד יד [מכונה]
פרפר בישיבה בקרוסאובר [כבלים]
לחיצת חזה עליון מוט [מוט]
לחיצת חזה בהאמר [מכונה]
שכיבות סמיכה עם הגבהה לרגליים [משקל גוף]
לחיצת חזה בהאמר - שיפוע עליון [מכונה]
שכיבות סמיכה עם הגבהה לידיים [משקל גוף]
מכונת מקבילים [מכונה]
לחיצת חזה בסמית משין [סמית' משין]
לחיצת חזה עליון בהאמר גולדס [מכונה]
פרפר בשכיבה גולדס [מכונה]
לחיצה מיוחדת גולדז [מכונה]
פרפר עם cuffs פולי צר [כבלים]
לחיצת חזה במכונה - gym 80 [מכונה]
לחיצת כתפיים במכונה - gym 80 [מכונה]
לחיצת חזה עליון בהאמר [מכונה]
לחיצת חזה מכונה 30 [מכונה]
שכיבות סמיכה [משקל גוף]
פרפר ב trx [משקל גוף]
מקבילים עם גומיה [משקל גוף]
שכיבות סמיכה על הברכיים [משקל גוף]
שכיבות סמיכה בtrx /חבלים [משקל גוף]
שכיבות סמיכה עם עצירה למטה [משקל גוף]
לחיצת חזה בשיפוע - סמית משולב [סמית' משין]
מקבילים בגרביטון [מכונה]
לחיצת חזה עליון pl gym 80 [מכונה]
לחיצת חזה בעמידה - gym 80 [מכונה]
פשיטת מרפקים עם חבל מאחורי הראש [כבלים]
פשיטת מרפקים בחבל [כבלים]
פשיטת מרפקים בכבל - יד יד [כבלים]
לחיצה צרפתית עם משקולות [משקולות חופשיים]
פשיטת מרפקים עם כבל מאחורי הראש(יד יד) [כבלים]
פשיטת מרפקים עם משקולת מאחורי הראש [משקולות חופשיים]
פשיטת מרפקים יד יד עם cuffs [כבלים]
פשיטת מרפקים עם מוט [כבלים]
פשיטת מרפקים במכונה מאחורי הראש [מכונה]
פשיטת מרפקים עם cuff מאחורי הראש [כבלים]
פשיטת מרפקים מאחורי הראש בישיבה במכונה [מכונה]
לחיצה צרפתית עם משקל גוף [משקל גוף]
ג׳קסונים [משקל גוף]
שכיבות סמיכה יהלום [משקל גוף]
כפיפות מרפקים בשיפוע של 40-45 מעלות [משקולות חופשיים]
כפיפת מרפקים בעמידה בכבלים [כבלים]
בישיבה על כיסא כומר - כפיפת מרפק עם משקולת [משקולות חופשיים]
בישיבה על כיסא כומר - כפיפת מרפקים עם מוט w [מוט]
בעמידה כפיפת מרפקים עם מוט [מוט]
כפיפת מרפקים יד יד בכומר במכונה [מכונה]
כפיפת מרפקים בישיבה [משקולות חופשיים]
בעמידה כפיפת מרפקים עם משקולות [משקולות חופשיים]
כפיפת מרפקים בכומר -(מכונה) [מכונה]
כפיפת מרפקים יד יד בהטיה בעמידה [משקולות חופשיים]
כפיפת מרפקים עם כבל(w) בעמידה [כבלים]
כפיפת מרפקים בכבל יד יד(אחיזה נטרלית) [כבלים]
כפיפות מרפקים ב trx [משקל גוף]
כפיפת מרפקים יד קדמית עם משקל גוף [משקל גוף]
כפיפית מרפקים בכבל במקביל לרצפה [כבלים]
כפיפת מרפק בכבל (מרפק מאחורי הגוף) [כבלים]
לחיצת רגליים במכונה [מכונה]
סקוואט בסמית משין [סמית' משין]
פשיטת ברכיים במכונה [מכונה]
האק סקוואט [מכונה]
לאנצ׳ים בהליכה [משקולות חופשיים]
קירוב יריכיים [מכונה]
סקוואט [מוט]
פרונט סקוואט [מוט]
סקוואט בvsqaut [מכונה]
פנדלום סקוואט [מכונה]
פיסטול - סקוואט על רגל אחת [משקל גוף]
סקוואט על רגל אחת - trx [משקל גוף]
פשיטות גב בכיסא רומי [משקולות חופשיים]
פשיטת ירך בכבל [כבלים]
הרחקת יריכיים במכונה [מכונה]
לאנצ׳ בולגרי עם משקולות [משקולות חופשיים]
היפטרסט בסמית משין [סמית' משין]
לחיצת רגליים במכונה - רגל רגל [מכונה]
סטפ אפ בכבל [כבלים]
הרחקת ירך בכבל - רגל רגל [כבלים]
היפטרסט במכונה [מכונה]
סקוואט במכונה [מכונה]
סטפ אפ בסמית משין [סמית' משין]
לאנצ׳ בולגרי בסמית משין [סמית' משין]
דדליפט רומני עם רגל על הקיר [משקולות חופשיים]
לחיצת רגליים בשכיבה גולדס [מכונה]
גלוטס ברידג׳ - trx [משקל גוף]
היפטראסט על רגל אחת [משקל גוף]
פשיטות ירך במכונה(עמידה) - gym 80 [מכונה]
סומו סקוואט [מוט]
לאנצ׳ אחורי [משקולות חופשיים]
הרחקת כתף בכבל [כבלים]
הרחקת כתפיים עם משקולות - טווח מלא [משקולות חופשיים]
בישיבה לחיצת כתפיים עם משקולות [משקולות חופשיים]
הרחקה אופקית בכבל [כבלים]
הרחקה אופקית במכונה [מכונה]
לחיצת כתפיים במכונה(אחיזה צרה) [מכונה]
לחיצת כתפיים במכונה [מכונה]
אוברהד פרס [מוט]
הרחקת כתף במכונה [מכונה]
הרחקות כתף בשכיבה בכבלים [כבלים]
הרחקה אופקית עם משקולות [משקולות חופשיים]
cuff raises [כבלים]
הרחקת כתף עם cuffs [כבלים]
הרחקות כתף ב trx [משקל גוף]
פייק פוש אפ [משקל גוף]
שכיבות סמיכה בעמידת ידיים על קיר [משקל גוף]
תאומים בלחיצת רגליים [מכונה]
תאומים במכונה [מכונה]
תאומים בסמית משין [סמית' משין]
תאומים - רגל רגל (משקל גוף) [משקל גוף]
תאומים בעמידה במכונה ייעודית [מכונה]`;
const PROMPT = `These 4 stills, in order, come from one gym video of a single set. Work out the strength exercise the way a coach does, in this order:
1. hands: what do the hands hold, or what do the legs push? A cable, dumbbells, a barbell, a Smith machine, two fixed parallel bars at the sides, a machine with two levers at the sides, a pull-up bar, pads...
2. body: standing, bent over, seated, lying, hanging, or held up on straight arms. If the body rises and sinks while the hands stay in place, it is a bodyweight lift.
3. moves: compare the stills. Which joints change angle: elbow, shoulder, hip, knee? A single joint, or two together? If one arm only holds on for support, ignore it.
4. Only now choose the line of the coach's list that fits all three. Two bars or levers beside the hips pushed down, with elbow and shoulder both moving, are dips (key dip), never a cable pushdown. A pushdown needs a visible cable and an upper arm that stays still.
Do not describe or identify the person.
Say "high" only when equipment and movement both leave no real doubt. Give up to 3 options, most likely first. For each:
- name: the line from the list, without the brackets. If nothing there fits, the everyday Hebrew gym name
- key: dip (bars or machine), pushup, bench (any chest press), press_up (shoulder press), pulldown (also chin-up), row, squat, lunge (also split squat, step-up, one-leg squat), leg_press, deadlift (the weight goes back to the floor on every rep, knees clearly bent at the bottom), rdl (Romanian: the weight stays off the floor, knees almost straight, hips go back; also good morning), hip_thrust, curl, pushdown (elbow extension with a cable in front of the body), over_ext (elbow extension overhead or lying), leg_ext, leg_curl, lateral (arm raised to the side), pullover, rear_fly (arm opens across the front of the body), cross_ext (one-arm cable elbow extension across the body), fly (chest fly), or other
- hands: step 1 in up to 4 Hebrew words
If no strength exercise is visible, answer {"options":[]}.
Answer only with JSON: {"confidence":"high|medium|low","options":[{"name":"","key":"","hands":""}]}
The coach's list:
${LIBRARY}`;
const KEYS = ['dip', 'pushup', 'bench', 'press_up', 'pulldown', 'row', 'squat', 'lunge', 'leg_press', 'deadlift', 'rdl', 'hip_thrust', 'curl', 'pushdown', 'over_ext', 'leg_ext', 'leg_curl', 'lateral', 'pullover', 'rear_fly', 'cross_ext', 'fly'];
// Never trust the shape of a model's answer.
export const clean = (raw) => {
  const options = (Array.isArray(raw?.options) ? raw.options : []).filter((o) => o && typeof o.name === 'string' && o.name.trim())
    .slice(0, 3).map((o) => ({ name: o.name.trim().slice(0, 40), key: KEYS.includes(o.key) ? o.key : 'other', hands: typeof o.hands === 'string' ? o.hands.trim().slice(0, 30) : '' }));
  return { confidence: ['high', 'medium', 'low'].includes(raw?.confidence) ? raw.confidence : 'low', options };
};
const ask = async (images) => {
  const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [...images.map((data) => ({ inline_data: { mime_type: 'image/jpeg', data } })), { text: PROMPT }] }], generationConfig: { temperature: 0.1, maxOutputTokens: 4000, responseMimeType: 'application/json' } }) });
  if (!res.ok) { const e = new Error(`status ${res.status}`); e.final = res.status < 500 && res.status !== 429; throw e; }
  const text = ((await res.json()).candidates?.[0]?.content?.parts || []).find((p) => p.text && !p.thought)?.text || '';
  return clean(JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || ''));
};
export const handler = async (event) => {
  const headers = cors(event.headers?.origin || ''), out = (statusCode, b) => ({ statusCode, headers, body: JSON.stringify(b) });
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return out(405, { error: 'method' });
  let images; try { ({ images } = JSON.parse(event.body)); } catch { return out(400, { error: 'bad_json' }); }
  if (!Array.isArray(images) || images.length !== 4 || !images.every((i) => typeof i === 'string' && i.length > 1000 && i.length < 400_000 && /^[A-Za-z0-9+/=]+$/.test(i))) return out(400, { error: 'images' });
  const began = Date.now();
  for (let n = 1; ; n++) {
    try { return out(200, await ask(images)); } catch (e) {
      console.log(`exercise attempt ${n} failed: ${String(e.message).slice(0, 100)}`);
      if (e.final || n >= 3 || Date.now() - began > 5000) return out(502, { error: 'failed' });
      await new Promise((r) => setTimeout(r, 300 * n));
    }
  }
};
