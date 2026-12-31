/* Sends the waitlist form to MailerLite and keeps her on this page. Without JavaScript the form still posts by itself. */
(function () {
  var form = document.querySelector('.join'), done = document.querySelector('.done'), wrong = form.querySelector('.wrong'), button = form.querySelector('button'), label = button.textContent;
  var oops = 'Something went wrong. Please try again, or email leo@leoboxem.com and you’ll be added.';
  form.addEventListener('submit', function (e) {
    e.preventDefault(); wrong.textContent = ''; button.disabled = true; button.textContent = 'One moment ...';
    fetch(form.action, { method: 'POST', body: new FormData(form) }).then(function (r) { return r.json(); }).then(function (r) {
      if (r && r.success) { form.hidden = true; done.hidden = false; done.focus(); return; }
      var f = r && r.errors && r.errors.fields; throw f && f.email ? 'Please check your email address.' : oops;
    }).catch(function (m) { wrong.textContent = typeof m === 'string' ? m : oops; button.disabled = false; button.textContent = label; });
  });
})();
