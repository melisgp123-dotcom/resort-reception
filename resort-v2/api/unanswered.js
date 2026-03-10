// api/unanswered.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
  const base = `${SUPABASE_URL}/rest/v1`;
  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Prefer': 'return=representation'
  };

  if (req.method === 'GET') {
    const r = await fetch(`${base}/unanswered?order=created_at.desc`, { headers });
    return res.status(200).json(await r.json());
  }

  if (req.method === 'POST') {
    const r = await fetch(`${base}/unanswered`, {
      method: 'POST', headers,
      body: JSON.stringify(req.body)
    });
    return res.status(201).json(await r.json());
  }

  if (req.method === 'PATCH') {
    const { id } = req.query;
    await fetch(`${base}/unanswered?id=eq.${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ answered: true, answer: req.body.answer })
    });
    return res.status(200).json({ ok: true });
  }
}
