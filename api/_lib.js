const EVENT_TYPES = ['Mawlid', 'Masjid event', 'Fundraiser', 'Eid', 'Community program', 'Other'];

function env() {
  return {
    supabaseUrl: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''),
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    resendKey: process.env.RESEND_API_KEY || '',
    mailFrom: process.env.MAIL_FROM || '',
    notify: (process.env.BOOKING_NOTIFY_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean),
    siteUrl: (process.env.SITE_URL || '').replace(/\/+$/, ''),
  };
}

function configured() {
  const e = env();
  return Boolean(e.supabaseUrl && e.serviceKey);
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 50_000) return null;
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return null; }
}

async function sb(path, { method = 'GET', body, headers = {} } = {}) {
  const e = env();
  const r = await fetch(`${e.supabaseUrl}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: e.serviceKey,
      Authorization: `Bearer ${e.serviceKey}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) {
    const err = new Error(`Supabase ${method} ${path.split('?')[0]} failed: ${r.status}`);
    err.status = r.status;
    err.detail = data;
    throw err;
  }
  return data;
}

async function getUserFromToken(token) {
  if (!token) return null;
  const e = env();
  const r = await fetch(`${e.supabaseUrl}/auth/v1/user`, {
    headers: { apikey: e.serviceKey, Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return null;
  const user = await r.json().catch(() => null);
  return user && user.id ? user : null;
}

async function sendEmail({ to, subject, html, replyTo }) {
  const e = env();
  const list = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!e.resendKey || !e.mailFrom || list.length === 0) {
    console.warn('Email skipped: Resend not configured or no recipients');
    return false;
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${e.resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: e.mailFrom, to: list, subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (err) {
    console.error('Resend request failed', err);
    return false;
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function prettyDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// rows: [[label, value]] — values are escaped here; pass raw strings.
function emailLayout({ badge, heading, intro, rows = [], button, footnote }) {
  const rowHtml = rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([label, value], i, arr) => `
      <tr>
        <td style="padding:12px 16px;color:#5B655F;font-size:14px;vertical-align:top;width:34%;${i < arr.length - 1 ? 'border-bottom:1px solid #ECE6D6;' : ''}">${escapeHtml(label)}</td>
        <td style="padding:12px 16px;color:#1C2521;font-size:14px;vertical-align:top;${i < arr.length - 1 ? 'border-bottom:1px solid #ECE6D6;' : ''}">${escapeHtml(value).replace(/\n/g, '<br>')}</td>
      </tr>`)
    .join('');
  const buttonHtml = button
    ? `<tr><td style="padding:0 30px 26px;"><a href="${escapeHtml(button.href)}" style="display:inline-block;background:#0B3D2E;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:13px 22px;border-radius:12px;">${escapeHtml(button.label)}</a></td></tr>`
    : '';
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#EFEAE0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEAE0;padding:28px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border-radius:22px;overflow:hidden;">
  <tr><td style="background:#0B3D2E;padding:24px 30px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-family:'Amiri','Times New Roman',serif;font-size:24px;color:#E8C84A;" lang="ar" dir="rtl" align="left">المقام المحمود</td>
      ${badge ? `<td align="right"><span style="display:inline-block;background:#E8C84A;color:#071F17;font-size:12px;font-weight:600;padding:5px 12px;border-radius:980px;">${escapeHtml(badge)}</span></td>` : ''}
    </tr></table>
  </td></tr>
  <tr><td style="padding:28px 30px 8px;">
    <h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#0B3D2E;">${escapeHtml(heading)}</h1>
    ${intro ? `<p style="margin:0;font-size:15px;line-height:1.55;color:#3A4640;">${intro}</p>` : ''}
  </td></tr>
  ${rowHtml ? `<tr><td style="padding:18px 30px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F4EC;border-radius:14px;">${rowHtml}</table></td></tr>` : ''}
  ${buttonHtml}
  ${footnote ? `<tr><td style="padding:16px 30px 22px;border-top:1px solid #F1ECE0;font-size:12px;line-height:1.55;color:#6B746F;">${footnote}</td></tr>` : ''}
</table>
</td></tr></table>
</body></html>`;
}

module.exports = {
  EVENT_TYPES,
  env,
  configured,
  send,
  readJson,
  sb,
  getUserFromToken,
  sendEmail,
  escapeHtml,
  prettyDate,
  emailLayout,
};
