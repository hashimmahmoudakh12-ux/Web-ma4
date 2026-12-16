const {
  EVENT_TYPES, env, configured, send, readJson, sb, sendEmail, escapeHtml, prettyDate, emailLayout,
} = require('./_lib');

const EMAIL_RE = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/;

function clean(value, max) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

function validDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return false;
  // Allow "today" in any time zone: compare against yesterday (UTC).
  const yesterday = new Date();
  yesterday.setUTCHours(0, 0, 0, 0);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const latest = new Date(yesterday);
  latest.setUTCFullYear(latest.getUTCFullYear() + 3);
  return date > yesterday && date < latest;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }
  if (!configured()) return send(res, 503, { error: 'Booking system not configured yet' });

  const body = await readJson(req);
  if (!body || typeof body !== 'object') return send(res, 400, { error: 'Invalid request' });

  if (clean(body.website, 200)) return send(res, 200, { ok: true, ref: null });

  const booking = {
    event_type: clean(body.event_type, 40),
    event_date: clean(body.event_date, 10),
    start_time: clean(body.start_time, 40) || null,
    guests: clean(body.guests, 40) || null,
    venue: clean(body.venue, 300) || null,
    client_name: clean(body.name, 120),
    client_email: clean(body.email, 200).toLowerCase(),
    client_phone: clean(body.phone, 40) || null,
    notes: clean(body.notes, 2000) || null,
  };

  const errors = [];
  if (!EVENT_TYPES.includes(booking.event_type)) errors.push('Please choose the type of event.');
  if (!validDate(booking.event_date)) errors.push('Please choose a valid date that is not in the past.');
  if (!booking.client_name) errors.push('Please enter your name.');
  if (!EMAIL_RE.test(booking.client_email)) errors.push('Please enter a valid email address.');
  if (errors.length) return send(res, 400, { error: errors[0], errors });

  let saved;
  try {
    const rows = await sb('bookings', {
      method: 'POST',
      body: booking,
      headers: { Prefer: 'return=representation' },
    });
    saved = Array.isArray(rows) ? rows[0] : rows;
  } catch (err) {
    console.error('Booking insert failed', err.message, err.detail);
    return send(res, 500, { error: 'Sorry, we could not save your request. Please try again or email us.' });
  }

  const e = env();
  const when = prettyDate(saved.event_date) + (saved.start_time ? `, ${saved.start_time}` : '');
  const details = [
    ['Event', saved.event_type],
    ['When', when],
    ['Where', saved.venue],
    ['Guests', saved.guests],
  ];

  try {
    let teamEmails = [];
    try {
      const team = await sb('profiles?select=email&status=eq.approved&role=not.is.null');
      teamEmails = (team || []).map((p) => p.email).filter(Boolean);
    } catch (err) {
      console.error('Could not load team emails', err.message);
    }
    const recipients = [...new Set([...teamEmails, ...e.notify].map((x) => x.toLowerCase()))];

    await Promise.all([
      sendEmail({
        to: recipients,
        replyTo: saved.client_email,
        subject: `New request: ${saved.event_type}, ${prettyDate(saved.event_date)}`,
        html: emailLayout({
          badge: 'New request',
          heading: `${saved.event_type} · ${prettyDate(saved.event_date)}`,
          intro: `${escapeHtml(saved.client_name)} would like to book you. Ref <strong>${escapeHtml(saved.ref)}</strong>. Please reply within 48 hours.`,
          rows: [
            ...details,
            ['Client', [saved.client_name, saved.client_phone, saved.client_email].filter(Boolean).join('\n')],
            ['Notes', saved.notes],
          ],
          button: e.siteUrl ? { href: `${e.siteUrl}/team/`, label: 'Open in dashboard' } : null,
          footnote: 'Performers: open the dashboard to say if you can make it. Management confirms the line-up before anything is promised. Replying to this email goes to the client.',
        }),
      }),
      sendEmail({
        to: saved.client_email,
        replyTo: e.notify[0],
        subject: `We received your request (${saved.ref})`,
        html: emailLayout({
          badge: 'Request received',
          heading: 'Jazakum Allahu khayran',
          intro: `Thank you, ${escapeHtml(saved.client_name)}. We have received your booking request and will reply within 48 hours, in sha Allah. Nothing is confirmed until we get back to you.`,
          rows: [['Reference', saved.ref], ...details, ['Notes', saved.notes]],
          footnote: 'If anything changes, just reply to this email.',
        }),
      }),
    ]);
  } catch (err) {
    console.error('Booking emails failed', err);
  }

  return send(res, 200, { ok: true, ref: saved.ref });
};
