(function () {
  var form = document.getElementById('bk2-form');
  if (!form) return;
  var errorBox = document.getElementById('bk2-error');
  var submit = document.getElementById('bk2-submit');
  var done = document.getElementById('bk2-done');
  var dateInput = document.getElementById('bk2-date');
  var FALLBACK = 'Almaqamalmahmoud1@gmail.com';

  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateInput.min = today.toISOString().slice(0, 10);

  function showError(message, withEmail) {
    errorBox.textContent = message;
    if (withEmail) {
      errorBox.appendChild(document.createTextNode(' You can also email us at '));
      var a = document.createElement('a');
      a.href = 'mailto:' + FALLBACK;
      a.textContent = FALLBACK;
      errorBox.appendChild(a);
      errorBox.appendChild(document.createTextNode('.'));
    }
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;

    var data = Object.fromEntries(new FormData(form).entries());
    if (!data.event_date) return showError('Please choose a date for your event.');
    if (data.event_date < dateInput.min) return showError('Please choose a date that has not passed.');
    if (!data.name || !data.name.trim()) return showError('Please enter your name.');
    if (!form.elements.email.checkValidity() || !data.email) return showError('Please enter a valid email address so we can reply.');

    submit.disabled = true;
    submit.textContent = 'Sending…';

    fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { status: res.status, body: body }; });
      })
      .then(function (r) {
        if (r.status === 200 && r.body.ok) {
          var ref = document.getElementById('bk2-ref');
          if (r.body.ref) ref.textContent = r.body.ref;
          else document.getElementById('bk2-ref-wrap').hidden = true;
          form.hidden = true;
          document.querySelector('.bk2-intro').hidden = true;
          done.hidden = false;
          done.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (r.status === 400 && r.body.error) return showError(r.body.error);
        showError('Sorry, we could not send your request just now.', true);
      })
      .catch(function () {
        showError('Sorry, we could not send your request. Please check your connection and try again.', true);
      })
      .finally(function () {
        submit.disabled = false;
        submit.textContent = 'Send Request';
      });
  });
})();
