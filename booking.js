(function () {
  var form = document.getElementById('bk3-form');
  if (!form) return;
  var steps = Array.prototype.slice.call(form.querySelectorAll('.bk3-step'));
  var bar = document.getElementById('bk3-bar');
  var count = document.getElementById('bk3-count');
  var progress = bar.parentNode;
  var back = document.getElementById('bk3-back');
  var send = document.getElementById('bk3-send');
  var done = document.getElementById('bk3-done');
  var top = document.getElementById('bk3-top');
  var dateInput = document.getElementById('bk3-date');
  var TOTAL = steps.length;
  var FALLBACK = 'Almaqamalmahmoud1@gmail.com';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = 1;
  var busy = false;

  var t = new Date();
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  dateInput.min = t.toISOString().slice(0, 10);

  function tap() { if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} } }
  function stepEl(n) { return steps[n - 1]; }
  function errorBox(n) { return stepEl(n).querySelector('.bk3-error'); }

  function clearError(n) { var e = errorBox(n); e.hidden = true; e.textContent = ''; }
  function showError(n, msg, field, withEmail) {
    var e = errorBox(n);
    e.textContent = msg;
    if (withEmail) {
      e.appendChild(document.createTextNode(' You can also email us at '));
      var a = document.createElement('a'); a.href = 'mailto:' + FALLBACK; a.textContent = FALLBACK;
      e.appendChild(a); e.appendChild(document.createTextNode('.'));
    }
    e.hidden = false;
    if (field) {
      var box = field.closest('.bk3-field');
      if (box) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
      field.focus();
    }
  }

  function setProgress(n) {
    bar.style.width = (n / TOTAL * 100) + '%';
    count.textContent = n + ' of ' + TOTAL;
    progress.setAttribute('aria-valuenow', String(n));
    back.hidden = n === 1;
  }

  function focusStep(n) {
    var el = stepEl(n);
    var first = el.querySelector('input:not([type=radio]), textarea');
    var radio = el.querySelector('input[type=radio]:checked') || el.querySelector('input[type=radio]');
    var target = first || radio;
    if (target) target.focus({ preventScroll: true });
  }

  function go(n, dir) {
    if (n < 1 || n > TOTAL || n === current) return;
    var from = stepEl(current), to = stepEl(n);
    var fwd = dir !== 'back';
    if (n === TOTAL) fillSummary();
    clearError(current);
    function swap() {
      from.hidden = true;
      from.classList.remove('leave', 'leave-back', 'enter', 'enter-back');
      to.classList.remove('enter', 'enter-back');
      to.hidden = false;
      if (!reduced) { void to.offsetWidth; to.classList.add(fwd ? 'enter' : 'enter-back'); }
      current = n;
      setProgress(n);
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      setTimeout(function () { focusStep(n); }, reduced ? 0 : 120);
    }
    if (reduced) return swap();
    from.classList.add(fwd ? 'leave' : 'leave-back');
    setTimeout(swap, 200);
  }

  function valid(n) {
    var f = form.elements;
    if (n === 1 && !form.querySelector('input[name=event_type]:checked')) { showError(1, 'Pick the type of gathering to continue.'); return false; }
    if (n === 2) {
      if (!f.event_date.value) { showError(2, 'Please choose a date.', f.event_date); return false; }
      if (f.event_date.value < dateInput.min) { showError(2, 'Please choose a date that hasn\'t passed.', f.event_date); return false; }
    }
    if (n === 4) {
      if (!f.name.value.trim()) { showError(4, 'Please add your name.', f.name); return false; }
      if (!f.email.value.trim() || !f.email.checkValidity()) { showError(4, 'Please enter a valid email so we can reply.', f.email); return false; }
    }
    return true;
  }

  function next() { if (valid(current)) { tap(); go(current + 1, 'fwd'); } }

  function prettyDate(v) {
    if (!v) return '';
    var p = v.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function prettyTime(v) {
    if (!v) return '';
    var p = v.split(':'); var h = +p[0];
    return (h % 12 || 12) + ':' + p[1] + (h < 12 ? ' am' : ' pm');
  }
  function fillSummary() {
    var f = form.elements;
    var type = form.querySelector('input[name=event_type]:checked');
    var rows = [
      ['Occasion', type ? type.value : ''],
      ['When', [prettyDate(f.event_date.value), prettyTime(f.start_time.value)].filter(Boolean).join(', ')],
      ['Where', f.venue.value.trim() || 'To be confirmed'],
      ['Reply to', f.name.value.trim() + (f.email.value.trim() ? ' · ' + f.email.value.trim() : '')],
    ];
    var box = document.getElementById('bk3-summary');
    box.replaceChildren();
    rows.forEach(function (r) {
      var row = document.createElement('div'); row.className = 'bk3-sum-row';
      var a = document.createElement('span'); a.textContent = r[0];
      var b = document.createElement('span'); b.textContent = r[1];
      row.appendChild(a); row.appendChild(b); box.appendChild(row);
    });
  }

  // Occasion: pick and move on
  form.querySelectorAll('.bk3-opt input').forEach(function (input) {
    input.addEventListener('change', function () {
      var opt = input.closest('.bk3-opt');
      opt.classList.remove('pop'); void opt.offsetWidth; opt.classList.add('pop');
      tap();
      clearError(1);
      setTimeout(function () { if (current === 1) go(2, 'fwd'); }, reduced ? 0 : 380);
    });
  });
  form.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', next); });
  back.addEventListener('click', function () { tap(); go(current - 1, 'back'); });

  form.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || e.target.type === 'radio') return;
    e.preventDefault();
    if (current < TOTAL) next(); else form.requestSubmit ? form.requestSubmit() : send.click();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    for (var n = 1; n < TOTAL; n++) { if (!valid(n)) { go(n, 'back'); return; } }
    clearError(TOTAL);
    busy = true; send.classList.add('busy'); send.setAttribute('aria-busy', 'true');
    var data = Object.fromEntries(new FormData(form).entries());

    fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { status: res.status, body: body }; });
      })
      .then(function (r) {
        if (r.status === 200 && r.body.ok) {
          if (r.body.ref) document.getElementById('bk3-ref').textContent = r.body.ref;
          else document.getElementById('bk3-ref-wrap').hidden = true;
          bar.style.width = '100%';
          if (navigator.vibrate) { try { navigator.vibrate([12, 60, 18]); } catch (err) {} }
          setTimeout(function () {
            form.hidden = true; top.hidden = true; done.hidden = false;
            window.scrollTo({ top: 0, behavior: 'auto' });
            done.focus();
          }, reduced ? 0 : 250);
          return;
        }
        if (r.status === 400 && r.body.error) return showError(TOTAL, r.body.error);
        showError(TOTAL, 'Sorry, we couldn\'t send your request just now.', null, true);
      })
      .catch(function () { showError(TOTAL, 'Sorry, we couldn\'t send your request. Check your connection and try again.', null, true); })
      .finally(function () { busy = false; send.classList.remove('busy'); send.removeAttribute('aria-busy'); });
  });

  setProgress(1);
})();
