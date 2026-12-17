(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */

  // Static icon markup only — never put data in here.
  var ICONS = {
    apple: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.6-1-2.6-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>',
    google: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    list: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    music: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/></svg>',
    briefcase: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 7h18v13H3zM8 7V4h8v3M3 12h18"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    chevL: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    chevR: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    clock: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    blocked: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></svg>',
    check: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
  };

  function icon(name) {
    var t = document.createElement('template');
    t.innerHTML = ICONS[name];
    return t.content.firstChild;
  }

  // h('div', {class: 'x', onclick: fn, attrs...}, child, 'text', [children])
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (k === 'value') el.value = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c === undefined || c === null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }

  function logoTile() {
    return h('div', { class: 'logo-tile', lang: 'ar', role: 'img', 'aria-label': 'المقام المحمود' },
      h('span', { text: 'المقام' }), h('span', { text: 'المحمود' }));
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function parseDate(s) {
    if (!s) return null;
    var p = String(s).slice(0, 10).split('-');
    if (p.length !== 3) return null;
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function fmtDate(s) {
    var d = parseDate(s);
    if (!d) return 'Date to confirm';
    var out = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
    if (d.getFullYear() !== new Date().getFullYear()) out += ' ' + d.getFullYear();
    return out;
  }
  function fmtTime(t) {
    if (!t) return '';
    var m = String(t).match(/^(\d{1,2}):(\d{2})/);
    if (!m) return String(t);
    var hr = +m[1], ap = hr >= 12 ? 'pm' : 'am';
    hr = hr % 12 || 12;
    return hr + ':' + m[2] + ' ' + ap;
  }
  function label(status) {
    return { new: 'New', confirmed: 'Confirmed', completed: 'Completed', declined: 'Declined' }[status] || status;
  }
  function initial(name) { return (String(name || '?').trim()[0] || '?').toUpperCase(); }
  function hasName(p) { return !!(p && p.full_name && String(p.full_name).trim()); }
  function displayName(p) {
    if (!p) return '';
    if (hasName(p)) return String(p.full_name).trim();
    if (p.name) return p.name;
    return p.email ? p.email.split('@')[0] : 'Team member';
  }
  function firstName(p) { return displayName(p).split(/\s+/)[0]; }
  function safePhoto(url) { return typeof url === 'string' && /^(https:|blob:)/.test(url) ? url : null; }

  // Photo if there is one, else the first letter of their name.
  function avatarEl(p, cls) {
    var el = h('span', { class: (cls || 'avatar') + (p && safePhoto(p.avatar_url) ? ' has-photo' : ''), 'aria-hidden': 'true' });
    var photo = p && safePhoto(p.avatar_url);
    if (photo) el.appendChild(h('img', { src: photo, alt: '' }));
    else el.textContent = initial(displayName(p));
    return el;
  }

  // Centre-crop to a square, resize to 512px, JPEG.
  function processPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var s = Math.min(img.naturalWidth, img.naturalHeight);
        var c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 512, 512);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { if (b) resolve(b); else reject(new Error('Could not read that photo. Try a JPG or PNG.')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Could not read that photo. Try a JPG or PNG.')); };
      img.src = url;
    });
  }

  var toastTimer;
  function toast(msg, isError) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast' + (isError ? ' error' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, isError ? 6000 : 3200);
  }

  function friendlyAuthError(err) {
    var m = (err && (err.message || err.error_description || err.msg)) || String(err || '');
    if (/provider is not enabled|Unsupported provider/i.test(m)) return 'That sign-in option isn\'t switched on yet. Try another option, or ask a manager.';
    if (/Invalid login credentials/i.test(m)) return 'Wrong email or password. New here? Tap "Create an account".';
    if (/already registered|already been registered/i.test(m)) return 'You already have an account. Sign in with your password, or use "Email me a link instead" if you haven\'t set one.';
    if (/Password should be|weak password/i.test(m)) return 'Please use a password of at least 8 characters.';
    if (/Email not confirmed/i.test(m)) return 'Please open the confirmation email we sent you first.';
    if (/rate limit|too many/i.test(m)) return 'Too many email requests right now. Sign in with a password instead, or try the link again in a while.';
    if (/invalid.*email/i.test(m)) return 'That email address doesn\'t look right.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Can\'t reach the server. Check your connection and try again.';
    return m || 'Something went wrong. Please try again.';
  }

  /* ── Backend: real (Supabase) ────────────────────────────── */

  function realBackend(cfg) {
    var sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    var redirect = location.origin + '/team/';
    function unwrap(res) { if (res.error) throw res.error; return res.data; }

    return {
      demo: false,
      getSession: function () { return sb.auth.getSession().then(function (r) { return r.data.session; }); },
      onAuth: function (cb) { sb.auth.onAuthStateChange(function (_e, session) { cb(session); }); },
      signInOAuth: function (provider) {
        return sb.auth.signInWithOAuth({ provider: provider, options: { redirectTo: redirect } }).then(unwrap);
      },
      signInEmail: function (email) {
        return sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: redirect } }).then(unwrap);
      },
      signInPassword: function (email, password) {
        return sb.auth.signInWithPassword({ email: email, password: password }).then(unwrap);
      },
      signUp: function (email, password) {
        return fetch('/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email, password: password })
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok || !body.ok) throw new Error(body.error || 'Could not create your account. Please try again.');
            return sb.auth.signInWithPassword({ email: email, password: password }).then(unwrap);
          });
        });
      },
      setPassword: function (password) { return sb.auth.updateUser({ password: password }).then(unwrap); },
      signOut: function () { return sb.auth.signOut(); },
      getProfile: function (user) {
        return sb.from('profiles').select('*').eq('id', user.id).maybeSingle().then(unwrap).then(function (p) {
          return p || { id: user.id, email: user.email, full_name: null, role: null, status: 'pending' };
        });
      },
      requestRole: function (role) { return sb.rpc('request_role', { requested: role }).then(unwrap); },
      completeOnboarding: function (name, role) { return sb.rpc('complete_onboarding', { p_name: name, p_role: role }).then(unwrap); },
      updateMyProfile: function (name, avatarUrl) { return sb.rpc('update_my_profile', { p_name: name, p_avatar_url: avatarUrl || null }).then(unwrap); },
      uploadAvatar: function (uid, blob) {
        var path = uid + '/avatar-' + Date.now() + '.jpg';
        var bucket = sb.storage.from('avatars');
        return bucket.upload(path, blob, { contentType: 'image/jpeg', upsert: true }).then(unwrap).then(function () {
          return bucket.getPublicUrl(path).data.publicUrl;
        });
      },
      removeAvatarFile: function (url) {
        var m = typeof url === 'string' && url.match(/\/storage\/v1\/object\/public\/avatars\/(.+)$/);
        if (!m) return Promise.resolve();
        return sb.storage.from('avatars').remove([decodeURIComponent(m[1].split('?')[0])]).catch(function () {});
      },
      managerBookings: function () { return sb.rpc('manager_bookings').then(unwrap).then(function (rows) { return rows || []; }); },
      saveNote: function (id, note) { return sb.from('bookings').update({ internal_note: note }).eq('id', id).then(unwrap); },
      setStatus: function (id, status) {
        return sb.auth.getSession().then(function (r) {
          var token = r.data.session && r.data.session.access_token;
          return fetch('/api/booking-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
            body: JSON.stringify({ id: id, status: status })
          });
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok || body.error) throw new Error(body.error || 'Could not update the booking.');
            return body;
          });
        });
      },
      listProfiles: function () { return sb.from('profiles').select('*').order('created_at', { ascending: true }).then(unwrap); },
      updateProfile: function (id, fields) { return sb.from('profiles').update(fields).eq('id', id).then(unwrap); },
      performerEvents: function () { return sb.rpc('performer_events').then(unwrap).then(function (rows) { return rows || []; }); },
      respond: function (id, answer) { return sb.rpc('respond', { p_booking: id, p_answer: answer }).then(unwrap); }
    };
  }

  /* ── Backend: demo (in-memory, no network) ───────────────── */

  function demoBackend(start) {
    function iso(offset) {
      var d = today(); d.setDate(d.getDate() + offset);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    var me = { id: 'me', email: 'you@example.com', full_name: null, avatar_url: null, role: null, status: 'pending' };
    var startProfile = {
      signin: null,
      role: { role: null, status: 'pending' },
      name: { role: 'management', status: 'pending', full_name: null },
      pending: { role: 'performer', status: 'pending', full_name: 'Yahya Rashid' },
      rejected: { role: 'performer', status: 'rejected', full_name: 'Yahya Rashid' },
      management: { role: 'management', status: 'approved', full_name: 'Ibrahim Hassan', email: 'ibrahim@example.com' },
      performer: { role: 'performer', status: 'approved', full_name: 'Talha Ames', email: 'talha@example.com', id: 'p-talha' }
    }[start];
    var session = startProfile ? { user: { id: 'me', email: me.email }, access_token: 'demo' } : null;
    if (startProfile) Object.assign(me, startProfile);

    var bookings = [
      { id: 'b1', ref: 'AMM-1014', created_at: iso(-1), event_type: 'Mawlid', event_date: iso(12), start_time: '19:00', guests: '150–400', venue: 'Community hall, London E7', client_name: 'Yusuf Rahman', client_email: 'yusuf.r@example.com', client_phone: '07700 900123', notes: 'Mawlid after Maghrib. Would love Tala\'al Badru to open.', status: 'new', internal_note: '', responses: [{ name: 'Talha Ames', answer: 'available' }, { name: 'Luke Bennett', answer: 'available' }, { name: 'Bilal Qureshi', answer: null }] },
      { id: 'b2', ref: 'AMM-1011', created_at: iso(-6), event_type: 'Masjid event', event_date: iso(4), start_time: '18:30', guests: '400+', venue: 'Al-Noor Masjid, Leicester', client_name: 'Br. Ismail Patel', client_email: 'ismail@example.com', client_phone: '', notes: '', status: 'confirmed', internal_note: 'Arrive 6:00 pm. White thobes.', responses: [{ name: 'Talha Ames', answer: 'available' }, { name: 'Luke Bennett', answer: 'available' }, { name: 'Bilal Qureshi', answer: 'available' }] },
      { id: 'b3', ref: 'AMM-1009', created_at: iso(-8), event_type: 'Fundraiser', event_date: iso(20), start_time: '14:00', guests: '150–400', venue: 'Charity gala, Birmingham', client_name: 'Aisha Khan', client_email: 'aisha.k@example.com', client_phone: '07700 900456', notes: 'Two short sets, before and after the appeal.', status: 'new', internal_note: '', responses: [{ name: 'Talha Ames', answer: null }, { name: 'Luke Bennett', answer: 'unavailable' }, { name: 'Bilal Qureshi', answer: 'available' }] },
      { id: 'b4', ref: 'AMM-1006', created_at: iso(-10), event_type: 'Community program', event_date: iso(33), start_time: '20:00', guests: '50–150', venue: 'Grand hall, Luton', client_name: 'Omar Siddiqui', client_email: 'omar.s@example.com', client_phone: '', notes: '', status: 'new', internal_note: '', responses: [] },
      { id: 'b5', ref: 'AMM-0998', created_at: iso(-30), event_type: 'Masjid event', event_date: iso(-9), start_time: '19:00', guests: '150–400', venue: 'Masjid Ibrahim, Bradford', client_name: 'Imam Abdullah', client_email: 'office@example.org', client_phone: '', notes: '', status: 'completed', internal_note: '', responses: [{ name: 'Talha Ames', answer: 'available' }, { name: 'Luke Bennett', answer: 'available' }] },
      { id: 'b6', ref: 'AMM-0995', created_at: iso(-34), event_type: 'Eid', event_date: iso(-15), start_time: '13:00', guests: 'Under 50', venue: 'Community centre, Croydon', client_name: 'Fatima Ali', client_email: 'fatima@example.com', client_phone: '', notes: '', status: 'declined', internal_note: 'Clashed with Leicester.', responses: [] }
    ];
    var profiles = [
      { id: 'me', email: 'ibrahim@example.com', full_name: 'Ibrahim Hassan', role: 'management', status: 'approved', created_at: iso(-90) },
      { id: 'p-talha', email: 'talha@example.com', full_name: 'Talha Ames', role: 'performer', status: 'approved', created_at: iso(-80) },
      { id: 'p-luke', email: 'luke@example.com', full_name: 'Luke Bennett', role: 'performer', status: 'approved', created_at: iso(-80) },
      { id: 'p-bilal', email: 'bilal@example.com', full_name: 'Bilal Qureshi', role: 'performer', status: 'approved', created_at: iso(-60) },
      { id: 'p-new1', email: 'yahya.newmember@example.com', full_name: 'Yahya Rashid', role: 'performer', status: 'pending', created_at: iso(-1) },
      { id: 'p-new2', email: 'events.helper@example.com', full_name: null, role: 'management', status: 'pending', created_at: iso(0) }
    ];
    var answers = { b1: 'available', b2: 'available', b3: null, b4: null };
    var listeners = [];
    function later(v) { return new Promise(function (res) { setTimeout(function () { res(v); }, 150); }); }
    function clone(x) { return JSON.parse(JSON.stringify(x)); }

    return {
      demo: true,
      getSession: function () { return later(session); },
      onAuth: function (cb) { listeners.push(cb); },
      signInOAuth: function () {
        session = { user: { id: 'me', email: me.email }, access_token: 'demo' };
        listeners.forEach(function (cb) { cb(session); });
        return later();
      },
      signInEmail: function () { return later(); },
      signInPassword: function () {
        session = { user: { id: 'me', email: me.email }, access_token: 'demo' };
        listeners.forEach(function (cb) { cb(session); });
        return later();
      },
      signUp: function () {
        session = { user: { id: 'me', email: me.email }, access_token: 'demo' };
        listeners.forEach(function (cb) { cb(session); });
        return later().then(function () { return { session: session }; });
      },
      setPassword: function () { return later(); },
      signOut: function () {
        session = null; me.role = null; me.status = 'pending';
        listeners.forEach(function (cb) { cb(null); });
        return later();
      },
      getProfile: function () { return later(clone(me)); },
      requestRole: function (role) { me.role = role; me.status = 'pending'; return later(); },
      completeOnboarding: function (name, role) { me.full_name = name; if (me.status === 'pending') me.role = role; return later(); },
      updateMyProfile: function (name, avatarUrl) {
        me.full_name = name; me.avatar_url = avatarUrl || null;
        profiles.forEach(function (p) { if (p.id === 'me') { p.full_name = me.full_name; p.avatar_url = me.avatar_url; } });
        return later();
      },
      uploadAvatar: function (_uid, blob) { return later(URL.createObjectURL(blob)); },
      removeAvatarFile: function (url) { if (typeof url === 'string' && url.indexOf('blob:') === 0) URL.revokeObjectURL(url); return later(); },
      managerBookings: function () { return later(clone(bookings)); },
      saveNote: function (id, note) { bookings.forEach(function (b) { if (b.id === id) b.internal_note = note; }); return later(); },
      setStatus: function (id, status) {
        var found;
        bookings.forEach(function (b) { if (b.id === id) { b.status = status; found = b; } });
        return later({ ok: true, booking: clone(found) });
      },
      listProfiles: function () { return later(clone(profiles)); },
      updateProfile: function (id, fields) { profiles.forEach(function (p) { if (p.id === id) Object.assign(p, fields); }); return later(); },
      performerEvents: function () {
        return later(bookings.filter(function (b) { return b.status === 'new' || b.status === 'confirmed'; }).map(function (b) {
          return { id: b.id, ref: b.ref, event_type: b.event_type, event_date: b.event_date, start_time: b.start_time, venue: b.venue, status: b.status, my_answer: answers[b.id] || null };
        }));
      },
      respond: function (id, answer) { answers[id] = answer; return later(); }
    };
  }

  /* ── App state & routing ─────────────────────────────────── */

  var cfg = window.AMM_CONFIG || {};
  var params = new URLSearchParams(location.search);
  var demoParam = params.get('demo');
  var unconfigured = !cfg.supabaseUrl || /PASTE_/.test(cfg.supabaseUrl) || !cfg.supabaseAnonKey || /PASTE_/.test(cfg.supabaseAnonKey);
  var useDemo = !!demoParam || unconfigured || !window.supabase;
  var api = useDemo ? demoBackend(demoParam || 'signin') : realBackend(cfg);

  var app = document.getElementById('app');
  var S = {
    session: null, profile: null,
    authStage: 'buttons', authEmail: '', authError: '', busy: false,
    pickedRole: 'performer', nameDraft: null, nameError: '', view: null, photoBusy: false,
    tab: 'bookings', bookings: [], loaded: false, filter: 'all', search: '', selectedId: null, sheetOpen: false,
    noteDraft: {}, profiles: [], events: []
  };

  function mount(node) {
    app.replaceChildren(node);
    var dark = node.classList.contains('auth') || node.classList.contains('dark');
    document.documentElement.classList.toggle('is-dark', dark);
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', dark ? '#071F17' : '#F5F1E6');
    if (api.demo) app.appendChild(h('div', { class: 'demo-badge', text: 'Demo data' }));
  }
  function loading(dark) {
    mount(h('div', { class: 'loading-screen' + (dark ? ' dark' : ''), style: dark ? 'background:#071F17' : null }, h('span', { class: 'spinner', 'aria-hidden': 'true' })));
  }

  function route() {
    if (!S.session) return renderSignIn();
    var p = S.profile;
    if (!p) return loading(true);
    if (p.status === 'pending' && !p.role) return renderRole();
    if (!hasName(p)) return renderNameGate();
    if (S.view === 'profile') return renderProfile();
    if (p.status === 'rejected') return renderStatus('rejected');
    if (p.status !== 'approved') return renderStatus('pending');
    if (p.role === 'management') return renderManager();
    if (p.role === 'performer') return renderPerformer();
    return renderStatus('pending');
  }

  function loadProfile() {
    if (!S.session) { S.profile = null; return route(); }
    loading(true);
    return api.getProfile(S.session.user).then(function (p) {
      S.profile = p;
      if (p.status === 'approved' && p.role === 'management') return loadBookings().then(route);
      if (p.status === 'approved' && p.role === 'performer') return loadEvents().then(route);
      route();
    }).catch(function (err) {
      toast(friendlyAuthError(err), true);
      S.profile = { role: null, status: 'pending' };
      route();
    });
  }

  function signOut() {
    api.signOut().then(function () {
      S.session = null; S.profile = null; S.bookings = []; S.events = []; S.selectedId = null; S.authStage = 'buttons';
      S.view = null; S.nameDraft = null; S.nameError = '';
      route();
    });
  }

  /* ── Auth screens ────────────────────────────────────────── */

  function authShell(children) {
    return h('div', { class: 'auth' }, h('div', { class: 'auth-inner' }, children));
  }

  function renderSignIn() {
    var hero = h('div', { class: 'auth-hero' },
      logoTile(),
      h('h1', { text: (S.authStage === 'sent' || S.authStage === 'confirm') ? 'Check your email' : 'Team sign in' }),
      h('p', { class: 'lead', text: S.authStage === 'sent'
        ? 'We sent a sign-in link to ' + S.authEmail + '. Open it on this device to continue.'
        : S.authStage === 'confirm'
        ? 'We sent a confirmation link to ' + S.authEmail + '. Open it once, then sign in with your password.'
        : 'For Al Maqam management and performers only. Clients book on the website without an account.' })
    );

    var actions;
    if (S.authStage === 'sent' || S.authStage === 'confirm') {
      actions = h('div', { class: 'auth-actions' },
        h('button', { class: 'btn-auth', type: 'button', onclick: function () { S.authStage = 'buttons'; renderSignIn(); }, text: 'Use a different option' }));
    } else if (S.authStage === 'email') {
      var signup = S.authMode === 'signup';
      var input = h('input', { type: 'email', autocomplete: 'email', placeholder: 'you@example.com', 'aria-label': 'Email address', value: S.authEmail, required: true });
      var pw = h('input', { type: 'password', autocomplete: signup ? 'new-password' : 'current-password', placeholder: signup ? 'Choose a password (8+ characters)' : 'Password', 'aria-label': 'Password', minlength: '8', required: true });
      var form = h('form', { class: 'auth-actions', novalidate: true, onsubmit: function (e) {
        e.preventDefault();
        var email = input.value.trim();
        S.authEmail = email;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.authError = 'That email address doesn\'t look right.'; return renderSignIn(); }
        if (pw.value.length < 8) { S.authError = signup ? 'Please use a password of at least 8 characters.' : 'Please enter your password.'; return renderSignIn(); }
        S.busy = true; S.authError = ''; renderSignIn();
        var call = signup ? api.signUp(email, pw.value) : api.signInPassword(email, pw.value);
        call.then(function (data) {
          S.busy = false;
          if (signup && data && !data.session) { S.authStage = 'confirm'; renderSignIn(); }
          else route();
        }).catch(function (err) { S.busy = false; S.authError = friendlyAuthError(err); renderSignIn(); });
      } },
        input,
        pw,
        S.authError ? h('p', { class: 'error-text', role: 'alert', text: S.authError }) : null,
        h('button', { class: 'btn-gold', type: 'submit', disabled: S.busy, text: S.busy ? 'One moment…' : (signup ? 'Create account' : 'Sign in') }),
        h('button', { class: 'btn-text', type: 'button', style: 'align-self:center', onclick: function () { S.authMode = signup ? 'signin' : 'signup'; S.authError = ''; S.authEmail = input.value.trim(); renderSignIn(); },
          text: signup ? 'Already have an account? Sign in' : 'New here? Create an account' }),
        h('button', { class: 'btn-text', type: 'button', style: 'align-self:center', disabled: S.busy, onclick: function () {
          var email = input.value.trim(); S.authEmail = email;
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.authError = 'Type your email first, then tap this again.'; return renderSignIn(); }
          S.busy = true; S.authError = ''; renderSignIn();
          api.signInEmail(email).then(function () { S.busy = false; S.authStage = 'sent'; renderSignIn(); })
            .catch(function (err) { S.busy = false; S.authError = friendlyAuthError(err); renderSignIn(); });
        }, text: 'Email me a link instead' }),
        h('button', { class: 'btn-text', type: 'button', style: 'align-self:center', onclick: function () { S.authStage = 'buttons'; S.authError = ''; renderSignIn(); } }, icon('back'), 'Back'));
      actions = form;
      setTimeout(function () { (input.value ? pw : input).focus(); }, 0);
    } else {
      function oauth(provider) {
        return function () {
          S.busy = true; S.authError = ''; renderSignIn();
          api.signInOAuth(provider).catch(function (err) { S.busy = false; S.authError = friendlyAuthError(err); renderSignIn(); });
        };
      }
      actions = h('div', { class: 'auth-actions' },
        h('button', { class: 'btn-auth light', type: 'button', disabled: S.busy, onclick: oauth('apple') }, icon('apple'), 'Continue with Apple'),
        h('button', { class: 'btn-auth', type: 'button', disabled: S.busy, onclick: oauth('google') }, icon('google'), 'Continue with Google'),
        h('button', { class: 'btn-auth', type: 'button', disabled: S.busy, onclick: function () { S.authStage = 'email'; S.authError = ''; renderSignIn(); } }, icon('mail'), 'Continue with email'),
        S.authError ? h('p', { class: 'error-text', role: 'alert', text: S.authError }) : null,
        h('p', { class: 'fineprint', text: 'New to the team? Sign in, pick your role, and a manager will approve you.' }));
    }
    mount(authShell([hero, actions]));
  }

  function nameField(id) {
    var value = S.nameDraft !== null ? S.nameDraft : (S.profile && S.profile.full_name) || '';
    return h('div', { class: 'name-field' },
      h('label', { for: id, text: 'Your name' }),
      h('input', { id: id, type: 'text', autocomplete: 'name', maxlength: '80', placeholder: 'First and last name', value: value,
        required: true, 'aria-invalid': S.nameError ? 'true' : null, 'aria-describedby': S.nameError ? id + '-err' : null,
        oninput: function (e) { S.nameDraft = e.target.value; } }),
      S.nameError ? h('p', { class: 'error-text', id: id + '-err', role: 'alert', text: S.nameError }) : null);
  }
  function readName() {
    var v = (S.nameDraft !== null ? S.nameDraft : (S.profile && S.profile.full_name) || '').trim();
    if (!v) { S.nameError = 'Please enter your name so the team knows who you are.'; return null; }
    if (v.length > 80) { S.nameError = 'Please keep your name under 80 characters.'; return null; }
    S.nameError = '';
    return v;
  }

  function renderRole() {
    var roles = [
      { key: 'performer', title: 'Performer', desc: 'See your upcoming events and say if you can make each one.', ic: 'music' },
      { key: 'management', title: 'Management', desc: 'See every booking and client, confirm or decline, and approve the team.', ic: 'briefcase' }
    ];
    var list = h('div', { class: 'role-list', role: 'radiogroup', 'aria-label': 'Role' }, roles.map(function (r) {
      return h('button', { class: 'role-card', type: 'button', role: 'radio', 'aria-checked': String(S.pickedRole === r.key),
        onclick: function () { S.pickedRole = r.key; renderRole(); } },
        h('span', { class: 'ri' }, icon(r.ic)),
        h('span', { class: 'rt' }, h('b', { text: r.title }), h('span', { text: r.desc })));
    }));
    mount(authShell([
      h('div', { class: 'role-head' },
        h('h1', { text: 'Welcome to the team' }),
        h('p', { class: 'lead', style: 'max-width:none', text: 'Tell us your name and what you do. Only a manager can change your role later.' })),
      nameField('onb-name'),
      h('div', { class: 'role-block' }, h('h2', { class: 'field-title', text: 'What\'s your role?' }), list),
      h('div', { style: 'flex:1' }),
      h('div', { class: 'auth-actions' },
        h('button', { class: 'btn-gold', type: 'button', disabled: S.busy, text: S.busy ? 'Saving…' : 'Continue', onclick: function () {
          var name = readName();
          if (!name) { renderRole(); var el = document.getElementById('onb-name'); if (el) el.focus(); return; }
          S.busy = true; renderRole();
          api.completeOnboarding(name, S.pickedRole).then(function () {
            S.busy = false; S.nameDraft = null;
            S.profile.full_name = name; S.profile.role = S.pickedRole; S.profile.status = S.profile.status || 'pending';
            route();
          }).catch(function (err) { S.busy = false; toast(friendlyAuthError(err), true); renderRole(); });
        } }),
        h('button', { class: 'btn-text', type: 'button', style: 'align-self:center', onclick: signOut, text: 'Sign out' }))
    ]));
  }

  function renderNameGate() {
    var form = h('form', { class: 'auth-actions', novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      var name = readName();
      if (!name) { renderNameGate(); var el = document.getElementById('gate-name'); if (el) el.focus(); return; }
      S.busy = true; renderNameGate();
      api.updateMyProfile(name, S.profile.avatar_url || null).then(function () {
        S.busy = false; S.nameDraft = null; S.profile.full_name = name;
        loadProfile();
      }).catch(function (err) { S.busy = false; toast(friendlyAuthError(err), true); renderNameGate(); });
    } },
      nameField('gate-name'),
      h('button', { class: 'btn-gold', type: 'submit', disabled: S.busy, text: S.busy ? 'Saving…' : 'Save' }),
      h('button', { class: 'btn-text', type: 'button', style: 'align-self:center', onclick: signOut, text: 'Sign out' }));
    mount(authShell([
      h('div', { class: 'auth-hero' },
        h('h1', { text: 'What\'s your name?' }),
        h('p', { class: 'lead', text: 'So the team knows who\'s who. This shows instead of your email.' })),
      form
    ]));
  }

  function renderStatus(kind) {
    var pending = kind === 'pending';
    var roleName = S.profile && S.profile.role === 'management' ? 'Management' : 'Performer';
    mount(authShell([
      h('div', { class: 'auth-hero' },
        h('span', { class: 'status-icon' }, icon(pending ? 'clock' : 'blocked')),
        h('h1', { text: pending ? 'Waiting for approval' : 'Access not approved' }),
        pending
          ? h('p', { class: 'lead' }, firstName(S.profile) + ', you asked to join as ', h('strong', { style: 'color:#F0D98A', text: roleName }), '. A manager will approve you. Check back soon.')
          : h('p', { class: 'lead', text: 'A manager didn\'t approve this account. If that\'s a mistake, contact the team.' })),
      h('div', { class: 'auth-actions', style: 'align-items:center' },
        pending ? h('button', { class: 'btn-pill-outline', type: 'button', onclick: loadProfile, text: 'Check again' }) : null,
        h('button', { class: 'btn-text', type: 'button', onclick: openProfile, text: 'Edit my name' }),
        h('button', { class: 'btn-text', type: 'button', onclick: signOut, text: 'Sign out' }))
    ]));
  }

  /* ── My profile ──────────────────────────────────────────── */

  function openProfile() { S.view = 'profile'; S.nameDraft = null; S.nameError = ''; route(); window.scrollTo(0, 0); }
  function closeProfile() { S.view = null; S.nameDraft = null; S.nameError = ''; route(); }

  function syncMine() {
    S.profiles.forEach(function (x) { if (x.id === S.profile.id) { x.full_name = S.profile.full_name; x.avatar_url = S.profile.avatar_url; } });
  }

  function renderProfile() {
    var p = S.profile;
    var photo = safePhoto(p.avatar_url);
    var fileInput = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic,image/heif', class: 'visually-hidden', tabindex: '-1', 'aria-hidden': 'true',
      onchange: function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 25 * 1024 * 1024) { toast('That photo is too large. Try a smaller one.', true); return; }
        var old = p.avatar_url;
        S.photoBusy = true; renderProfile();
        processPhoto(file).then(function (blob) {
          return api.uploadAvatar(p.id, blob);
        }).then(function (url) {
          return api.updateMyProfile(displayName(p), url).then(function () { return url; });
        }).then(function (url) {
          p.avatar_url = url; syncMine();
          if (old && old !== url) api.removeAvatarFile(old);
          S.photoBusy = false; renderProfile(); toast('Photo updated.');
        }).catch(function (err) { S.photoBusy = false; renderProfile(); toast(friendlyAuthError(err), true); });
      } });

    function removePhoto() {
      if (!window.confirm('Remove your photo?')) return;
      var old = p.avatar_url;
      S.photoBusy = true; renderProfile();
      api.updateMyProfile(displayName(p), null).then(function () {
        p.avatar_url = null; syncMine(); api.removeAvatarFile(old);
        S.photoBusy = false; renderProfile(); toast('Photo removed.');
      }).catch(function (err) { S.photoBusy = false; renderProfile(); toast(friendlyAuthError(err), true); });
    }

    var form = h('form', { class: 'profile-card', novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      var name = readName();
      if (!name) { renderProfile(); var el = document.getElementById('profile-name'); if (el) el.focus(); return; }
      var btn = e.target.querySelector('button[type="submit"]'); btn.disabled = true;
      api.updateMyProfile(name, p.avatar_url || null).then(function () {
        p.full_name = name; S.nameDraft = null; syncMine(); renderProfile(); toast('Name saved.');
      }).catch(function (err) { btn.disabled = false; toast(friendlyAuthError(err), true); });
    } },
      h('label', { class: 'profile-label', for: 'profile-name', text: 'Name' }),
      h('input', { id: 'profile-name', class: 'profile-input', type: 'text', autocomplete: 'name', maxlength: '80', required: true,
        value: S.nameDraft !== null ? S.nameDraft : (p.full_name || ''), 'aria-invalid': S.nameError ? 'true' : null,
        oninput: function (e) { S.nameDraft = e.target.value; } }),
      S.nameError ? h('p', { class: 'profile-error', role: 'alert', text: S.nameError }) : null,
      h('p', { class: 'profile-hint', text: 'This is how the team sees you, instead of your email.' }),
      h('button', { class: 'btn primary', type: 'submit', text: 'Save name' }));

    var roleText = p.role === 'management' ? 'Management' : p.role === 'performer' ? 'Performer' : 'Not chosen yet';
    if (p.status === 'pending') roleText += ' (waiting for approval)';
    if (p.status === 'rejected') roleText += ' (not approved)';

    mount(h('div', { class: 'profile-page' },
      h('div', { class: 'profile-inner' },
        h('button', { class: 'btn-text profile-back', type: 'button', onclick: closeProfile }, icon('back'), p.status === 'approved' ? (p.role === 'management' ? 'Bookings' : 'My bookings') : 'Back'),
        h('h1', { text: 'My profile' }),
        h('div', { class: 'profile-card photo-card' },
          avatarEl(p, 'avatar avatar-xl'),
          h('div', { class: 'photo-actions' },
            h('b', { class: 'profile-name', text: displayName(p) }),
            h('div', { class: 'photo-buttons' },
              h('button', { class: 'btn quiet', type: 'button', disabled: S.photoBusy, onclick: function () { fileInput.click(); },
                text: S.photoBusy ? 'Saving…' : (photo ? 'Change photo' : 'Add photo') }),
              photo ? h('button', { class: 'btn-link danger', type: 'button', disabled: S.photoBusy, onclick: removePhoto, text: 'Remove photo' }) : null),
            h('span', { class: 'profile-hint', text: 'Optional. Square photos look best.' })),
          fileInput),
        form,
        passwordCard(),
        h('div', { class: 'profile-card rows-card' },
          h('div', { class: 'prow' }, h('span', { text: 'Email' }), h('span', { text: p.email || (S.session && S.session.user && S.session.user.email) || '' })),
          h('div', { class: 'prow' }, h('span', { text: 'Role' }), h('span', { text: roleText }))),
        h('button', { class: 'btn quiet signout-wide', type: 'button', onclick: signOut, text: 'Sign out' }))));
  }

  function passwordCard() {
    var pw = h('input', { id: 'profile-password', class: 'profile-input', type: 'password', autocomplete: 'new-password', minlength: '8', placeholder: '8+ characters' });
    return h('form', { class: 'profile-card', novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      if (pw.value.length < 8) { toast('Please use a password of at least 8 characters.', true); pw.focus(); return; }
      var btn = e.target.querySelector('button[type="submit"]'); btn.disabled = true;
      api.setPassword(pw.value).then(function () { pw.value = ''; btn.disabled = false; toast('Password saved. You can now sign in with it.'); })
        .catch(function (err) { btn.disabled = false; toast(friendlyAuthError(err), true); });
    } },
      h('label', { class: 'profile-label', for: 'profile-password', text: 'Password' }),
      pw,
      h('p', { class: 'profile-hint', text: 'Set a password so you can sign in without waiting for an email.' }),
      h('button', { class: 'btn primary', type: 'submit', text: 'Save password' }));
  }

  /* ── Management ──────────────────────────────────────────── */

  function loadBookings() {
    return Promise.all([api.managerBookings(), api.listProfiles().catch(function () { return []; })]).then(function (r) {
      S.bookings = r[0].slice().sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
      S.profiles = r[1] || [];
      S.loaded = true;
      if (S.selectedId && !S.bookings.some(function (b) { return b.id === S.selectedId; })) S.selectedId = null;
    }).catch(function (err) { toast(friendlyAuthError(err), true); });
  }

  function isPhone() { return window.matchMedia('(max-width: 760px)').matches; }

  function filtered() {
    var q = S.search.trim().toLowerCase();
    return S.bookings.filter(function (b) {
      if (S.filter !== 'all' && b.status !== S.filter) return false;
      if (!q) return true;
      return [b.ref, b.event_type, b.venue, b.client_name, b.client_email].some(function (v) { return v && String(v).toLowerCase().indexOf(q) !== -1; });
    });
  }

  function renderManager() {
    var newCount = S.bookings.filter(function (b) { return b.status === 'new'; }).length;
    var pendingTeam = S.profiles.filter(function (p) { return p.status === 'pending'; }).length;
    var nav = h('nav', { class: 'side-nav', 'aria-label': 'Sections' },
      h('button', { type: 'button', 'aria-current': S.tab === 'bookings' ? 'page' : null, onclick: function () { S.tab = 'bookings'; renderManager(); } },
        icon('list'), h('span', { class: 'label', text: 'Bookings' }), newCount ? h('span', { class: 'count', text: String(newCount) }) : null),
      h('button', { type: 'button', 'aria-current': S.tab === 'calendar' ? 'page' : null, onclick: function () { S.tab = 'calendar'; renderManager(); } },
        icon('calendar'), h('span', { class: 'label', text: 'Calendar' })),
      h('button', { type: 'button', 'aria-current': S.tab === 'team' ? 'page' : null, onclick: function () { S.tab = 'team'; renderManager(); } },
        icon('users'), h('span', { class: 'label', text: 'Team' }), pendingTeam ? h('span', { class: 'count', text: String(pendingTeam) }) : null));
    var sidebar = h('aside', { class: 'sidebar' },
      h('div', { class: 'brand' }, logoTile(), h('div', { class: 'brand-text' }, h('b', { text: 'Al Maqam' }), h('span', { text: 'Bookings' }))),
      nav,
      h('div', { class: 'me' },
        h('button', { class: 'me-btn', type: 'button', 'aria-label': 'My profile', onclick: openProfile },
          avatarEl(S.profile),
          h('span', { class: 'me-text' }, h('b', { text: displayName(S.profile) }), h('span', { text: 'My profile' }))),
        h('button', { class: 'signout', type: 'button', onclick: signOut, text: 'Sign out' })));
    var main = h('main', { class: 'main' }, S.tab === 'team' ? teamPage() : S.tab === 'calendar' ? managerCalendarPage() : bookingsPage());
    mount(h('div', { class: 'shell' }, sidebar, main));
  }

  /* ── Calendar ────────────────────────────────────────────── */

  var WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  // items: [{ id, date: 'YYYY-MM-DD', title, time, sub, confirmed: bool }]; onPick(id) optional
  function calendarCard(items, onPick, rerender) {
    if (!S.calMonth) { var t = today(); S.calMonth = new Date(t.getFullYear(), t.getMonth(), 1); }
    var m = S.calMonth;
    var first = new Date(m.getFullYear(), m.getMonth(), 1);
    var start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    var todayKey = ymd(today());
    var byDay = {};
    items.forEach(function (it) { if (it.date) (byDay[it.date] = byDay[it.date] || []).push(it); });
    Object.keys(byDay).forEach(function (k) { byDay[k].sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); }); });

    function go(delta) { return function () { S.calMonth = new Date(m.getFullYear(), m.getMonth() + delta, 1); rerender(); }; }
    function chip(it) {
      var cls = 'cal-chip ' + (it.confirmed ? 'ok' : 'wait');
      var label = (it.time ? fmtTime(it.time) + ' ' : '') + it.title;
      return onPick
        ? h('button', { class: cls, type: 'button', title: label, onclick: function () { onPick(it.id); }, text: label })
        : h('span', { class: cls, title: label, text: label });
    }

    var cells = [];
    for (var i = 0; i < 42; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      if (i >= 35 && d.getMonth() !== m.getMonth()) break;
      var key = ymd(d), evs = byDay[key] || [];
      var cls = 'cal-cell' + (d.getMonth() !== m.getMonth() ? ' out' : '') + (key === todayKey ? ' today' : '');
      cells.push(h('div', { class: cls },
        h('span', { class: 'cal-num', text: String(d.getDate()) }),
        evs.length ? h('div', { class: 'cal-chips' }, evs.slice(0, 2).map(chip), evs.length > 2 ? h('span', { class: 'cal-more', text: '+' + (evs.length - 2) + ' more' }) : null) : null,
        evs.length ? h('div', { class: 'cal-dots', 'aria-hidden': 'true' }, evs.slice(0, 3).map(function (it) { return h('i', { class: it.confirmed ? 'ok' : 'wait' }); })) : null));
    }

    var monthItems = items.filter(function (it) { var d = parseDate(it.date); return d && d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); })
      .sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });

    var agenda = monthItems.length
      ? h('div', { class: 'cal-agenda' }, monthItems.map(function (it) {
          var inner = [dateBox({ event_date: it.date }, !it.confirmed),
            h('div', { class: 'event-text' }, h('b', { text: it.title }),
              h('span', { text: (it.time ? fmtTime(it.time) + ' · ' : '') + (it.sub || '') })),
            h('span', { class: 'cal-tag ' + (it.confirmed ? 'ok' : 'wait'), text: it.confirmed ? 'Confirmed' : 'Not confirmed' })];
          return onPick
            ? h('button', { class: 'cal-row', type: 'button', onclick: function () { onPick(it.id); } }, inner)
            : h('div', { class: 'cal-row' }, inner);
        }))
      : h('p', { class: 'cal-empty', text: 'No events in ' + MONTHS_LONG[m.getMonth()] + '.' });

    return h('section', { class: 'cal-card', 'aria-label': 'Calendar' },
      h('div', { class: 'cal-head' },
        h('h2', { text: MONTHS_LONG[m.getMonth()] + ' ' + m.getFullYear() }),
        h('div', { class: 'cal-nav' },
          h('button', { type: 'button', class: 'cal-today', onclick: function () { S.calMonth = null; rerender(); }, text: 'Today' }),
          h('button', { type: 'button', 'aria-label': 'Previous month', onclick: go(-1) }, icon('chevL')),
          h('button', { type: 'button', 'aria-label': 'Next month', onclick: go(1) }, icon('chevR')))),
      h('div', { class: 'cal-legend' },
        h('span', null, h('i', { class: 'ok' }), 'Confirmed'),
        h('span', null, h('i', { class: 'wait' }), 'Not confirmed yet')),
      h('div', { class: 'cal-grid' },
        WEEKDAYS.map(function (w) { return h('div', { class: 'cal-wd', text: w }); }),
        cells),
      agenda);
  }

  function managerCalendarPage() {
    var items = S.bookings.filter(function (b) { return b.status !== 'declined'; }).map(function (b) {
      return { id: b.id, date: b.event_date, time: b.start_time, title: b.event_type, sub: [b.venue, b.client_name].filter(Boolean).join(' · '), confirmed: b.status === 'confirmed' || b.status === 'completed' };
    });
    return h('div', { class: 'page' },
      h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Calendar' }), h('p', { text: 'Every event by date. Tap one to open it.' }))),
      calendarCard(items, function (id) { S.tab = 'bookings'; S.filter = 'all'; S.search = ''; S.selectedId = id; S.sheetOpen = true; renderManager(); window.scrollTo(0, 0); }, renderManager));
  }

  function bookingsPage() {
    var all = S.bookings;
    var t0 = today(), t30 = today(); t30.setDate(t30.getDate() + 30);
    var waiting = all.filter(function (b) { return b.status === 'new'; }).length;
    var soon = all.filter(function (b) { var d = parseDate(b.event_date); return b.status === 'confirmed' && d && d >= t0 && d <= t30; }).length;
    var next = all.filter(function (b) { var d = parseDate(b.event_date); return b.status === 'confirmed' && d && d >= t0; })
      .sort(function (a, b) { return String(a.event_date).localeCompare(String(b.event_date)); })[0];

    var searchInput = h('input', { class: 'search', type: 'search', placeholder: 'Search name, venue, ref', 'aria-label': 'Search bookings', value: S.search,
      oninput: function (e) { S.search = e.target.value; refreshList(); } });

    var head = h('div', { class: 'page-head' },
      h('div', null, h('h1', { text: 'Bookings' }), h('p', { text: 'Every request from the website, newest first.' })),
      h('div', { class: 'search-wrap' }, icon('search'), searchInput));

    var stats = h('div', { class: 'stats' },
      h('div', { class: 'stat' }, h('span', { text: 'Waiting for reply' }), h('b', { class: 'warn', text: String(waiting) })),
      h('div', { class: 'stat' }, h('span', { text: 'Confirmed, next 30 days' }), h('b', { text: String(soon) })),
      h('div', { class: 'stat next' }, h('span', { text: 'Next event' }), h('b', { class: 'small', text: next ? fmtDate(next.event_date) + ' · ' + next.event_type : 'Nothing confirmed yet' })));

    var listHolder = h('div', { class: 'list-col' });
    var detailHolder = h('div', { style: 'display:contents' });

    function refreshList() {
      var rows = filtered();
      if (!isPhone() && !S.selectedId && rows.length) S.selectedId = rows[0].id;
      listHolder.replaceChildren(segControl(), bookingTable(rows));
      detailHolder.replaceChildren(detailPanel());
    }
    function segControl() {
      var tabs = ['all', 'new', 'confirmed', 'completed', 'declined'];
      return h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Filter by status' }, tabs.map(function (k) {
        var n = k === 'all' ? all.length : all.filter(function (b) { return b.status === k; }).length;
        return h('button', { type: 'button', role: 'tab', 'aria-selected': String(S.filter === k),
          onclick: function () { S.filter = k; S.selectedId = null; refreshList(); },
          text: (k === 'all' ? 'All' : label(k)) + ' ' + n });
      }));
    }
    function bookingTable(rows) {
      if (!S.loaded) return h('div', { class: 'card empty' }, h('span', { class: 'spinner', style: 'display:inline-block' }));
      if (!rows.length) {
        return h('div', { class: 'card empty', text: all.length ? 'No bookings match.' : 'No bookings yet. They appear here as soon as someone books on the website.' });
      }
      var body = h('tbody', null, rows.map(function (b) {
        return h('tr', { class: b.id === S.selectedId ? 'selected' : '', tabindex: '0', 'aria-label': b.event_type + ', ' + fmtDate(b.event_date) + ', ' + b.client_name,
          onclick: function () { S.selectedId = b.id; S.sheetOpen = true; refreshList(); },
          onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.selectedId = b.id; S.sheetOpen = true; refreshList(); } } },
          h('td', { class: 'c-date' }, h('div', { class: 'cell-main', text: fmtDate(b.event_date) }), h('div', { class: 'cell-sub', text: fmtTime(b.start_time) })),
          h('td', { class: 'c-event' }, h('div', { style: 'font-weight:500', text: b.event_type }), h('div', { class: 'cell-sub', text: b.venue || '' })),
          h('td', { class: 'c-client', text: b.client_name || '' }),
          h('td', { class: 'c-status' }, h('span', { class: 'pill ' + b.status, text: label(b.status) })));
      }));
      return h('div', { class: 'card table-wrap' },
        h('table', { class: 'bookings' },
          h('thead', null, h('tr', null,
            h('th', { scope: 'col', style: 'width:20%', text: 'Date' }),
            h('th', { scope: 'col', style: 'width:36%', text: 'Event' }),
            h('th', { scope: 'col', style: 'width:26%', text: 'Client' }),
            h('th', { scope: 'col', style: 'width:18%', text: 'Status' }))),
          body));
    }
    function detailPanel() {
      var b = S.bookings.filter(function (x) { return x.id === S.selectedId; })[0];
      var phoneClosed = isPhone() && (!b || !S.sheetOpen);
      if (!b) {
        return h('section', { class: 'detail' + (phoneClosed ? ' closed' : ''), 'aria-label': 'Booking details' },
          h('p', { class: 'no-select', text: 'Select a booking to see the details.' }));
      }
      var responses = Array.isArray(b.responses) ? b.responses : [];
      var draft = Object.prototype.hasOwnProperty.call(S.noteDraft, b.id) ? S.noteDraft[b.id] : (b.internal_note || '');
      var noteArea = h('textarea', { id: 'note-' + b.id, rows: '3', placeholder: 'Fee agreed, parking, programme… (team only)',
        oninput: function (e) { S.noteDraft[b.id] = e.target.value; } });
      noteArea.value = draft;

      function act(status, question, doneMsg) {
        return function (e) {
          if (!window.confirm(question)) return;
          var btns = e.target.closest('.actions').querySelectorAll('button');
          btns.forEach(function (x) { x.disabled = true; });
          api.setStatus(b.id, status).then(function () {
            toast(api.demo ? doneMsg + ' (demo: no email sent)' : doneMsg);
            return loadBookings().then(renderManager);
          }).catch(function (err) {
            toast(friendlyAuthError(err), true);
            btns.forEach(function (x) { x.disabled = false; });
          });
        };
      }
      var actions = h('div', { class: 'actions' },
        (b.status === 'new' || b.status === 'declined') ? h('button', { class: 'btn primary', type: 'button', text: 'Confirm & email client',
          onclick: act('confirmed', 'Confirm ' + b.ref + ' and email ' + b.client_name + '?', 'Booking confirmed. Client emailed.') }) : null,
        b.status === 'confirmed' ? h('button', { class: 'btn primary', type: 'button', text: 'Mark completed',
          onclick: act('completed', 'Mark ' + b.ref + ' as completed?', 'Marked as completed.') }) : null,
        (b.status === 'new' || b.status === 'confirmed') ? h('button', { class: 'btn danger', type: 'button', text: 'Decline',
          onclick: act('declined', 'Decline ' + b.ref + ' and email ' + b.client_name + '?', 'Booking declined. Client emailed.') }) : null);

      return h('section', { class: 'detail' + (phoneClosed ? ' closed' : ''), 'aria-label': 'Booking details' },
        h('button', { class: 'btn-text back', type: 'button', onclick: function () { S.sheetOpen = false; refreshList(); } }, icon('back'), 'Bookings'),
        h('div', { class: 'detail-top' },
          h('div', null, h('div', { class: 'ref', text: b.ref || '' }), h('h2', { text: b.event_type })),
          h('span', { class: 'pill ' + b.status, text: label(b.status) })),
        h('div', { class: 'rows' },
          h('div', { class: 'row' }, h('span', { text: 'When' }), h('span', { text: fmtDate(b.event_date) + (b.start_time ? ', ' + fmtTime(b.start_time) : '') })),
          h('div', { class: 'row' }, h('span', { text: 'Where' }), h('span', { text: b.venue || 'Not given' })),
          b.guests ? h('div', { class: 'row' }, h('span', { text: 'Guests' }), h('span', { text: b.guests })) : null,
          h('div', { class: 'row' }, h('span', { text: 'Client' }), h('span', null,
            h('span', { text: b.client_name || '' }), h('br'),
            b.client_email ? h('a', { href: 'mailto:' + b.client_email, text: b.client_email }) : null,
            b.client_phone ? [h('br'), h('a', { href: 'tel:' + String(b.client_phone).replace(/[^\d+]/g, ''), text: b.client_phone })] : null))),
        b.notes ? [h('h3', { class: 'section-title', text: 'Client notes' }), h('p', { class: 'notes', text: b.notes })] : null,
        h('div', { class: 'crew' },
          h('h3', { class: 'section-title', text: 'Who can perform' }),
          responses.length ? responses.map(function (r) {
            var a = r.answer === 'available' ? 'available' : r.answer === 'unavailable' ? 'unavailable' : 'none';
            return h('div', { class: 'crew-row' },
              h('span', { class: 'who' }, avatarEl({ name: r.name || 'Performer', avatar_url: r.avatar_url }, 'initial'), h('span', { text: r.name || 'Performer' })),
              h('span', { class: 'ans ' + a, text: a === 'available' ? 'Available' : a === 'unavailable' ? 'Can\'t make it' : 'No reply yet' }));
          }) : h('p', { style: 'margin:0;color:#6B746F;font-size:14px', text: 'No performer replies yet.' })),
        h('div', { class: 'note-box' },
          h('label', { class: 'section-title', for: 'note-' + b.id, text: 'Internal note' }),
          noteArea,
          h('div', { class: 'note-actions' }, h('button', { class: 'btn quiet small', type: 'button', text: 'Save note', onclick: function (e) {
            var btn = e.target; btn.disabled = true;
            api.saveNote(b.id, noteArea.value).then(function () {
              b.internal_note = noteArea.value; delete S.noteDraft[b.id]; btn.disabled = false; toast('Note saved.');
            }).catch(function (err) { btn.disabled = false; toast(friendlyAuthError(err), true); });
          } }))),
        actions);
    }

    refreshList();
    var page = h('div', { style: 'display:contents' }, head, stats, h('div', { class: 'split' }, listHolder, detailHolder));
    return page;
  }

  function teamPage() {
    var mine = S.profile && S.profile.id;
    var pending = S.profiles.filter(function (p) { return p.status === 'pending'; });
    var approved = S.profiles.filter(function (p) { return p.status === 'approved'; });
    var rejected = S.profiles.filter(function (p) { return p.status === 'rejected'; });

    function update(p, fields, msg) {
      return function (e) {
        e.target.disabled = true;
        api.updateProfile(p.id, fields).then(function () {
          toast(msg);
          return api.listProfiles().then(function (list) { S.profiles = list || []; renderManager(); });
        }).catch(function (err) { e.target.disabled = false; toast(friendlyAuthError(err), true); });
      };
    }
    function member(p, buttons) {
      var name = displayName(p);
      return h('div', { class: 'member' },
        avatarEl(p),
        h('span', { class: 'info' }, h('b', { text: name + (p.id === mine ? ' (you)' : '') }), h('span', { text: p.email || '' })),
        h('span', { class: 'tag', text: p.role === 'management' ? 'Management' : p.role === 'performer' ? 'Performer' : 'No role yet' }),
        p.id === mine ? null : h('span', { class: 'member-actions' }, buttons));
    }
    function section(title, list, empty, buttonsFor) {
      return h('section', { class: 'team-section' },
        h('h2', { text: title }),
        list.length ? h('div', { class: 'card' }, list.map(function (p) { return member(p, buttonsFor(p)); }))
          : h('div', { class: 'card empty', text: empty }));
    }
    return [
      h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Team' }), h('p', { text: 'Approve people before they can see any bookings.' }))),
      h('div', { class: 'team-grid' },
        section('Waiting for approval', pending, 'Nobody is waiting.', function (p) {
          return [
            h('button', { class: 'btn primary small', type: 'button', text: 'Approve', disabled: !p.role, onclick: update(p, { status: 'approved' }, displayName(p) + ' approved.') }),
            h('button', { class: 'btn danger small', type: 'button', text: 'Reject', onclick: update(p, { status: 'rejected' }, displayName(p) + ' rejected.') })
          ];
        }),
        section('Team', approved, 'No approved members yet.', function (p) {
          return h('button', { class: 'btn quiet small', type: 'button', text: 'Remove access', onclick: function (e) {
            if (!window.confirm('Remove access for ' + displayName(p) + '?')) return;
            update(p, { status: 'rejected' }, displayName(p) + ' no longer has access.')(e);
          } });
        }),
        rejected.length ? section('Not approved', rejected, '', function (p) {
          return h('button', { class: 'btn quiet small', type: 'button', text: 'Approve', disabled: !p.role, onclick: update(p, { status: 'approved' }, displayName(p) + ' approved.') });
        }) : null)
    ];
  }

  /* ── Performer ───────────────────────────────────────────── */

  function loadEvents() {
    return api.performerEvents().then(function (rows) {
      var t0 = today();
      S.events = rows.filter(function (e) { var d = parseDate(e.event_date); return !d || d >= t0; })
        .sort(function (a, b) { return String(a.event_date).localeCompare(String(b.event_date)); });
    }).catch(function (err) { toast(friendlyAuthError(err), true); S.events = []; });
  }

  function dateBox(e, ask) {
    var d = parseDate(e.event_date);
    return h('div', { class: 'datebox' + (ask ? ' ask' : ''), 'aria-hidden': 'true' },
      h('small', { text: d ? MONTHS[d.getMonth()].toUpperCase() : 'TBC' }), h('b', { text: d ? String(d.getDate()) : '–' }));
  }

  function renderPerformer() {
    var open = S.events.filter(function (e) { return e.status === 'new' || !e.my_answer; });
    var confirmed = S.events.filter(function (e) { return e.status === 'confirmed' && e.my_answer; });

    function answer(e, val) {
      return function () {
        var prev = e.my_answer;
        e.my_answer = val; renderPerformer();
        api.respond(e.id, val).then(function () {
          toast(val === 'available' ? 'Thanks, we\'ve noted you can make it.' : 'Thanks, we\'ve noted you can\'t make it.');
        }).catch(function (err) { e.my_answer = prev; renderPerformer(); toast(friendlyAuthError(err), true); });
      };
    }
    function askCard(e) {
      return h('div', { class: 'ask-card' },
        h('div', { class: 'event-line' }, dateBox(e, true),
          h('div', { class: 'event-text' },
            h('b', { text: e.event_type }),
            h('span', { text: fmtDate(e.event_date) + (e.start_time ? ' · ' + fmtTime(e.start_time) : '') }),
            h('span', { text: e.venue || '' }))),
        e.my_answer ? h('span', { class: 'answered', text: 'You said: ' + (e.my_answer === 'available' ? 'I can make it' : 'I can\'t make it') + '. You can change it.' }) : null,
        h('div', { class: 'ask-buttons' },
          h('button', { class: 'btn primary', type: 'button', 'aria-pressed': String(e.my_answer === 'available'), onclick: answer(e, 'available'), text: 'I can make it' }),
          h('button', { class: 'btn quiet', type: 'button', 'aria-pressed': String(e.my_answer === 'unavailable'), onclick: answer(e, 'unavailable'), text: 'Can\'t make it' })));
    }
    var unanswered = open.filter(function (e) { return !e.my_answer; });
    var answered = open.filter(function (e) { return e.my_answer; });

    var calItems = S.events.map(function (e) {
      return { id: e.id, date: e.event_date, time: e.start_time, title: e.event_type, sub: e.venue || '', confirmed: e.status === 'confirmed' };
    });
    var body = h('div', { class: 'perf-body' },
      S.events.length ? calendarCard(calItems, null, renderPerformer) : null,
      unanswered.length ? [h('h2', { class: 'attn', text: 'Needs your answer' }), unanswered.map(askCard)] : null,
      answered.length ? [h('h2', { text: 'Waiting for management' }), answered.map(askCard)] : null,
      h('h2', { text: 'Confirmed' }),
      confirmed.length
        ? h('div', { class: 'list-card' }, confirmed.map(function (e) {
            return h('div', { class: 'event-line' }, dateBox(e, false),
              h('div', { class: 'event-text' },
                h('b', { text: e.event_type }),
                h('span', { text: (e.start_time ? fmtTime(e.start_time) + ' · ' : '') + (e.venue || '') }),
                h('em', { text: e.my_answer === 'available' ? 'You\'re performing' : 'You said you can\'t make it' })));
          }))
        : h('div', { class: 'perf-empty', text: 'No confirmed events yet.' }),
      !S.events.length ? h('div', { class: 'perf-empty', text: 'No upcoming events right now. New bookings will show up here.' }) : null,
      h('p', { class: 'perf-note', text: 'You see event details only. Client contacts and fees stay with management.' }),
      h('div', { class: 'perf-foot' },
        h('button', { type: 'button', onclick: function () { loading(false); loadEvents().then(renderPerformer); }, text: 'Refresh' }),
        h('button', { type: 'button', onclick: signOut, text: 'Sign out' })));

    mount(h('div', { class: 'perf' },
      h('header', { class: 'perf-head' },
        h('div', null, h('div', { class: 'hello', text: 'As-salamu alaykum, ' + firstName(S.profile) }), h('h1', { text: 'My bookings' })),
        h('button', { class: 'avatar-btn', type: 'button', 'aria-label': 'My profile', onclick: openProfile }, avatarEl(S.profile))),
      body));
  }

  /* ── Boot ────────────────────────────────────────────────── */

  var lastWidthPhone = isPhone();
  window.addEventListener('resize', function () {
    var p = isPhone();
    if (p !== lastWidthPhone) { lastWidthPhone = p; if (S.profile && S.profile.role === 'management' && S.profile.status === 'approved') renderManager(); }
  });

  api.onAuth(function (session) {
    var was = S.session && S.session.user && S.session.user.id;
    var now = session && session.user && session.user.id;
    S.session = session;
    if (was !== now) loadProfile();
  });

  loading(true);
  api.getSession().then(function (session) {
    if (S.session || S.profile) return;
    S.session = session;
    if (session) loadProfile(); else route();
  }).catch(function (err) {
    toast(friendlyAuthError(err), true);
    route();
  });
})();
