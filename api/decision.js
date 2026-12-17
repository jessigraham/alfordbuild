// Receives Todd's decisions from the pitch page and emails them via Resend.
// Env: RESEND_API_KEY, DECISION_TO (comma separated), DECISION_FROM (verified sender).
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const clean = (s, n = 4000) => String(s ?? '').slice(0, n);
  const decision = clean(b.decision, 60), choice = clean(b.choice, 120), description = clean(b.description);
  const voiceId = clean(b.voiceId, 120);
  // Intake steps send answers as { question: answer }.
  const answers = b.answers && typeof b.answers === 'object' && !Array.isArray(b.answers)
    ? Object.entries(b.answers).slice(0, 40).map(([q, a]) => [clean(q, 200), clean(a)]).filter(([q, a]) => q && a)
    : [];
  if (!decision || (!choice && !description && !answers.length)) return res.status(400).json({ error: 'Missing fields' });
  const { RESEND_API_KEY, DECISION_TO, DECISION_FROM } = process.env;
  if (!RESEND_API_KEY || !DECISION_TO || !DECISION_FROM) return res.status(503).json({ error: 'Email not configured' });
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: DECISION_FROM,
      to: DECISION_TO.split(',').map(s => s.trim()),
      subject: answers.length ? `Alford intake: ${decision} (${answers.length} answers)` : `Alford decision: ${decision} = ${choice || 'own description'}`,
      html: answers.length
        ? `<p><b>Intake:</b> ${esc(decision)}</p>${answers.map(([q, a]) => `<p><b>${esc(q)}</b><br>${esc(a).replace(/\n/g, '<br>')}</p>`).join('')}<p>${new Date().toISOString()}</p>`
        : `<p><b>Decision:</b> ${esc(decision)}</p><p><b>Choice:</b> ${esc(choice)}</p>${voiceId ? `<p><b>Voice:</b> ${esc(voiceId)}</p>` : ''}<p><b>Todd's notes:</b><br>${esc(description || '(none)').replace(/\n/g, '<br>')}</p><p>${new Date().toISOString()}</p>`
    })
  });
  return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
}
