// Spottisphone board: "tell me when it's on sale" sign-ups, kept in Loops.
//
// Each sign-up gets the contact property `spottisphoneWaitlist: true`, so the launch email can go to
// just these people (a Loops audience filter on that property). New contacts also get the source
// "Spottisphone page". A contact who is already on the Robin Blocks list keeps their source; only the
// property is added.
//
// Optional: set LOOPS_SPOTTISPHONE_LIST_ID (a Loops mailing list's id, from GET /api/v1/lists) to also
// add each sign-up to that list.

const LOOPS = 'https://app.loops.so/api/v1';
const PROPERTY = 'spottisphoneWaitlist';

async function loops(path, method, body, retries = 3) {
  const response = await fetch(`${LOOPS}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.LOOPS_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (response.status === 429 && retries > 0) {
    await new Promise((resolve) => setTimeout(resolve, 2 ** (3 - retries) * 1000));
    return loops(path, method, body, retries - 1);
  }
  const data = await response.json().catch(() => ({}));
  return { status: response.status, ok: response.ok, data };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function tags() {
  const fields = { [PROPERTY]: true };
  const listId = process.env.LOOPS_SPOTTISPHONE_LIST_ID;
  if (listId) fields.mailingLists = { [listId]: true };
  return fields;
}

// Create the contact, or tag the existing one. If Loops refuses the custom property (its docs disagree on
// whether new properties are created automatically), retry without it so the sign-up still counts.
async function signUp(email) {
  let result = await loops('/contacts/create', 'POST', { email, source: 'Spottisphone page', ...tags() });
  if (result.status === 409) {
    result = await loops('/contacts/update', 'PUT', { email, ...tags() });
  }
  if (result.status === 400 && /propert/i.test(result.data?.message || '')) {
    console.error('Loops refused the Spottisphone property; signing up without it:', result.data?.message);
    result = await loops('/contacts/create', 'POST', { email, source: 'Spottisphone page' });
    if (result.status === 409) result = { status: 200, ok: true, data: {} };
  }
  return result;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.LOOPS_API_KEY) {
    console.error('LOOPS_API_KEY is not configured');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const { email, website } = req.body || {};
  // A hidden "website" field that people never see: bots fill it in. Pretend it worked.
  if (website) {
    return res.status(200).json({ success: true });
  }
  const clean = String(email || '').toLowerCase().trim();
  if (!clean) {
    return res.status(400).json({ error: 'Please enter your email address.' });
  }
  if (!isValidEmail(clean)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    const result = await signUp(clean);
    if (result.ok) {
      return res.status(200).json({ success: true });
    }
    if (result.status === 400) {
      return res.status(400).json({ error: result.data?.message || 'Please check your email address.' });
    }
    if (result.status === 429) {
      return res.status(429).json({ error: 'Too many requests. Please try again in a moment.' });
    }
    console.error('Loops error:', result.status, result.data);
    return res.status(500).json({ error: 'Something went wrong. Please try again later.' });
  } catch (error) {
    console.error('Spottisphone sign-up error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again later.' });
  }
}
