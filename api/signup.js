const { env, configured, send, readJson, sb } = require('./_lib');

// Creates team accounts already confirmed, so sign-up never waits on an email.
// New accounts still start as "pending" until a manager approves them.

async function admin(path, { method = 'GET', body } = {}) {
  const e = env();
  const r = await fetch(`${e.supabaseUrl}/auth/v1/admin/${path}`, {
    method,
    headers: { apikey: e.serviceKey, Authorization: `Bearer ${e.serviceKey}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, data };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }
  if (!configured()) return send(res, 503, { error: 'Sign-up is not set up yet.' });

  const body = await readJson(req);
  const email = String((body && body.email) || '').trim().toLowerCase();
  const password = String((body && body.password) || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return send(res, 400, { error: 'That email address doesn\'t look right.' });
  }
  if (password.length < 8 || password.length > 200) {
    return send(res, 400, { error: 'Please use a password of at least 8 characters.' });
  }

  try {
    const created = await admin('users', { method: 'POST', body: { email, password, email_confirm: true } });
    if (created.ok) return send(res, 200, { ok: true });

    const msg = JSON.stringify(created.data || '');
    if (!/already|exists|registered/i.test(msg)) {
      console.error('signup: create failed', created.status, msg.slice(0, 300));
      return send(res, 502, { error: 'Could not create your account. Please try again.' });
    }

    // The email already has an account. If it was never confirmed (for example a sign-in
    // link that was rate limited), finish it with this password. Confirmed accounts are left alone.
    const rows = await sb(`profiles?select=id&email=eq.${encodeURIComponent(email)}&limit=1`);
    const id = rows && rows[0] && rows[0].id;
    if (id) {
      const existing = await admin(`users/${id}`);
      if (existing.ok && existing.data && !existing.data.email_confirmed_at) {
        const upd = await admin(`users/${id}`, { method: 'PUT', body: { password, email_confirm: true } });
        if (upd.ok) return send(res, 200, { ok: true });
      }
    }
    return send(res, 409, { error: 'You already have an account. Tap "Already have an account? Sign in", or set a password from My profile.' });
  } catch (err) {
    console.error('signup: error', err && err.message);
    return send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
