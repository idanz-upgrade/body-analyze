// Body-fat estimate from one photo + sex, age, height, weight.
// Used by the UPGRADE body-fat calculator page (bodyfat.html). Separate from analyze.js, which stays as it is.
import * as REFS from '../lib/bodyfat-refs.js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const ALLOWED = [
  'https://venerable-creponne-f38e84.netlify.app',
  'https://annlyzer.netlify.app',
  'http://localhost:8768',
];

const cors = (origin) => ({
  'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
  'Content-Type': 'application/json',
});

const parseJson = (text) => {
  let clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  const match = clean.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON object found in response');
  clean = match[0];
  try { return JSON.parse(clean); } catch {}
  return JSON.parse(clean.replace(/,\s*([\}\]])/g, '$1'));
};

const SCALE = {
  male: `Reference scale (men), six bodies:
1 = 6-9%: abs and veins on the abdomen visible at rest, deep separation everywhere
2 = 10-13%: clear abs at rest, no abdominal veins, visible shoulder and arm lines
3 = 14-17%: flat stomach, upper abs faint or visible only when flexed, some arm definition
4 = 18-24%: no abs, soft stomach, slight love handles, shape of chest still visible
5 = 25-30%: round belly that sticks out, clear love handles, soft chest, no muscle lines
6 = 31%+: large belly hanging over the waistband, fat on chest, back and arms`,
  female: `Reference scale (women), six bodies. Women carry more fat than men at the same look, so never use a men's scale:
1 = 14-17%: visible abs at rest, clear shoulder and arm separation, very little hip fat
2 = 18-20%: flat firm stomach with ab outline, defined arms and legs
3 = 21-24%: flat stomach without clear ab lines, toned shape, light curve at hips
4 = 25-31%: soft stomach, no muscle lines, fuller hips and thighs
5 = 32-38%: round stomach, clear folds at waist, full hips, thighs and arms
6 = 39%+: large stomach with folds, fat on back and arms`,
};

export const handler = async (event) => {
  const headers = cors(event.headers?.origin || event.headers?.Origin || '');
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'method' }) };

  let body;
  try { body = JSON.parse(event.body); } catch { return { statusCode: 400, headers, body: JSON.stringify({ error: 'bad_json' }) }; }

  const { image, mediaType } = body;
  const sex = body.sex === 'female' ? 'female' : 'male';
  const age = Number(body.age), height = Number(body.height), weight = Number(body.weight);

  if (!image || typeof image !== 'string') return { statusCode: 400, headers, body: JSON.stringify({ error: 'no_image' }) };
  if (image.length > 5_500_000) return { statusCode: 400, headers, body: JSON.stringify({ error: 'too_big' }) };
  if (!(age >= 18 && age <= 90)) return { statusCode: 400, headers, body: JSON.stringify({ error: 'age' }) };
  if (!(height >= 130 && height <= 220) || !(weight >= 35 && weight <= 250)) return { statusCode: 400, headers, body: JSON.stringify({ error: 'details' }) };

  const bmi = (weight / Math.pow(height / 100, 2)).toFixed(1);

  const prompt = `Act as a strict, professional body composition judge. Estimate the body fat percentage of the adult in the SECOND image.

The FIRST image is a reference strip: six bodies in a row, numbered 1 to 6 from left to right, leanest to heaviest. Their ranges are listed below. Compare the person directly with these six bodies.

Person: ${sex}, age ${age}, height ${height} cm, weight ${weight} kg (BMI ${bmi}).

${SCALE[sex]}

How to decide:
1. Look at the photo first: stomach, waist and love handles, chest, arms, visible muscle lines.
2. Choose which of the six reference bodies in the first image looks the most like the person. That is the main decision, and "percent" must fall inside that body's range or at most 1 point outside it.
3. Then place the person inside that range (or one step from it) using the details: a high BMI together with a soft look supports the upper part of the range; a high BMI together with clear muscle lines means muscle, not fat, so do not raise the estimate; older age with the same look usually means slightly more fat.
4. Do not be optimistic. Lighting, a pump and posing make people look 2-3 points leaner than they are. When unsure between two bodies, choose the higher one.

Refuse instead of guessing:
- If the photo does not show a person's torso clearly enough (clothes covering it, too dark, not a person), answer {"error":"no_body"}.
- If the person looks younger than 18, answer {"error":"minor"}.

Respond ONLY with valid JSON, no markdown:
{
  "closest": <1-6, the closest reference body>,
  "percent": <single number, best estimate>,
  "low": <number, lower end of a 4-point range around the estimate>,
  "high": <number, upper end>,
  "confidence": "<low|medium|high>",
  "reasons": ["<בעברית, משפט קצר על מה שנראה בתמונה>", "<עוד אחד>", "<עוד אחד>"]
}
Write the reasons in simple Hebrew, addressed to the person in neutral wording, without insults.`;

  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: 'image/jpeg', data: REFS[sex] } }, { inline_data: { mime_type: mediaType || 'image/jpeg', data: image } }, { text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 4000 },
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'gemini');
    const parts = data.candidates?.[0]?.content?.parts || [];
    const raw = parts.find((p) => p.text && !p.thought)?.text?.trim();
    if (!raw) throw new Error('empty');
    return { statusCode: 200, headers, body: JSON.stringify(parseJson(raw)) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'failed' }) };
  }
};
