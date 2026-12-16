const {
  env, configured, send, readJson, sb, getUserFromToken, sendEmail, escapeHtml, prettyDate, emailLayout,
} = require('./_lib');

const STATUSES = ['confirmed', 'declined', 'completed'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }
  if (!configured()) return send(res, 503, { error: 'Booking system not configured yet' });

  const auth = String(req.headers.authorization || req.headers.Authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const user = await getUserFromToken(token);
  if (!user) return send(res, 401, { error: 'Please sign in again.' });

  let profile;
  try {
    const rows = await sb(`profiles?select=id,role,status&id=eq.${encodeURIComponent(user.id)}`);
    profile = rows && rows[0];
  } catch (err) {
    console.error('Profile lookup failed', err.message);
    return send(res, 500, { error: 'Could not check your access.' });
  }
  if (!profile || profile.role !== 'management' || profile.status !== 'approved') {
    return send(res, 403, { error: 'Only approved management can change bookings.' });
  }

  const body = await readJson(req);
  if (!body || !UUID_RE.test(String(body.id || '')) || !STATUSES.includes(body.status)) {
    return send(res, 400, { error: 'Invalid request' });
  }

  const patch = { status: body.status, updated_at: new Date().toISOString() };
  if (typeof body.note === 'string') patch.internal_note = body.note.trim().slice(0, 2000) || null;

  let booking;
  try {
    const rows = await sb(`bookings?id=eq.${body.id}`, {
      method: 'PATCH',
      body: patch,
      headers: { Prefer: 'return=representation' },
    });
    booking = rows && rows[0];
  } catch (err) {
    console.error('Booking update failed', err.message, err.detail);
    return send(res, 500, { error: 'Could not update the booking.' });
  }
  if (!booking) return send(res, 404, { error: 'Booking not found' });

  const e = env();
  const when = prettyDate(booking.event_date) + (booking.start_time ? `, ${booking.start_time}` : '');
  if (body.status === 'confirmed') {
    await sendEmail({
      to: booking.client_email,
      replyTo: e.notify[0],
      subject: `Your booking is confirmed (${booking.ref})`,
      html: emailLayout({
        badge: 'Confirmed',
        heading: 'Your booking is confirmed',
        intro: `Assalamu alaykum ${escapeHtml(booking.client_name)}, we are honoured to be part of your gathering. We will be in touch about the final details, in sha Allah.`,
        rows: [
          ['Reference', booking.ref],
          ['Event', booking.event_type],
          ['When', when],
          ['Where', booking.venue],
        ],
        footnote: 'Questions? Just reply to this email.',
      }),
    });
  } else if (body.status === 'declined') {
    await sendEmail({
      to: booking.client_email,
      replyTo: e.notify[0],
      subject: `About your booking request (${booking.ref})`,
      html: emailLayout({
        heading: 'Thank you for thinking of us',
        intro: `Assalamu alaykum ${escapeHtml(booking.client_name)}, jazakum Allahu khayran for your request for ${escapeHtml(when)}. Unfortunately we are not able to take this one. We are sorry, and we pray your event is full of barakah. Please do ask us again for a future date.`,
        footnote: 'You can reply to this email if you would like to suggest another date.',
      }),
    });
  }

  return send(res, 200, { ok: true, booking });
};
