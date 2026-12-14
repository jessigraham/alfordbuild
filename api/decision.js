// Receives Todd's decisions from the pitch page and emails them via Resend.
// Env: RESEND_API_KEY, DECISION_TO (comma separated), DECISION_FROM (verified sender).
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const clean = (s, n = 4000) => String(s ?? '').slice(0, n);
  const decision = clean(b.decision, 60), choice = clean(b.choice, 120), description = clean(b.description);
  const voiceId = clean(b.voiceId, 120);
  if (!decision || (!choice && !description)) return res.status(400).json({ error: 'Missing fields' });
  const { RESEND_API_KEY, DECISION_TO, DECISION_FROM } = process.env;
  if (!RESEND_API_KEY || !DECISION_TO || !DECISION_FROM) return res.status(503).json({ error: 'Email not configured' });
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: DECISION_FROM,
      to: DECISION_TO.split(',').map(s => s.trim()),
      subject: `Alford decision: ${decision} = ${choice || 'own description'}`,
      html: `<p><b>Decision:</b> ${esc(decision)}</p><p><b>Choice:</b> ${esc(choice)}</p>${voiceId ? `<p><b>Voice:</b> ${esc(voiceId)}</p>` : ''}<p><b>Todd's notes:</b><br>${esc(description || '(none)').replace(/\n/g, '<br>')}</p><p>${new Date().toISOString()}</p>`
    })
  });
  return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
}
