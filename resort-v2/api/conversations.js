// api/conversations.js — CRUD conversazioni su Supabase
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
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

  try {
    // GET /api/conversations — lista tutte
    if (req.method === 'GET') {
      const r = await fetch(`${base}/conversations?order=updated_at.desc&limit=200`, { headers });
      const data = await r.json();
      return res.status(200).json(data);
    }

    // POST /api/conversations — crea o aggiorna
    if (req.method === 'POST') {
      const { id, guest_name, room, messages, unanswered } = req.body;
      if (id) {
        // update
        const r = await fetch(`${base}/conversations?id=eq.${id}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ messages, unanswered: unanswered||false, updated_at: new Date().toISOString() })
        });
        const data = await r.json();
        return res.status(200).json(data[0] || {});
      } else {
        // insert
        const r = await fetch(`${base}/conversations`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ guest_name, room: room||'', messages: messages||[], unanswered: false })
        });
        const data = await r.json();
        return res.status(201).json(data[0] || {});
      }
    }

    // DELETE /api/conversations?id=xxx
    if (req.method === 'DELETE') {
      const { id } = req.query;
      await fetch(`${base}/conversations?id=eq.${id}`, { method: 'DELETE', headers });
      return res.status(200).json({ ok: true });
    }

  } catch (err) {
    console.error('Conversations API error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
