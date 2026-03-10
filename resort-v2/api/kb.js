// api/kb.js — Knowledge Base su Supabase
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
  const ADMIN_KEY    = process.env.ADMIN_KEY; // password pannello staff
  const base = `${SUPABASE_URL}/rest/v1`;
  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Prefer': 'return=representation'
  };

  // GET — tutti leggono la KB (serve al chatbot)
  if (req.method === 'GET') {
    const r = await fetch(`${base}/knowledge_base?order=key.asc`, { headers });
    const data = await r.json();
    return res.status(200).json(data);
  }

  // POST — solo staff con admin key può scrivere
  if (req.method === 'POST') {
    if (req.headers['x-admin-key'] !== ADMIN_KEY) {
      return res.status(401).json({ error: 'Non autorizzato' });
    }
    const { key, value } = req.body;
    // upsert
    const r = await fetch(`${base}/knowledge_base?key=eq.${key}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ value, updated_at: new Date().toISOString() })
    });
    const patched = await r.json();
    if (!patched?.length) {
      // insert se non esiste
      await fetch(`${base}/knowledge_base`, {
        method: 'POST', headers,
        body: JSON.stringify({ key, value })
      });
    }
    return res.status(200).json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
