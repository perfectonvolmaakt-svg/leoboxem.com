/* Puts the details file into the page. No need to edit this.
   data-field="name"  fills the text      data-link="name"  fills the link
   data-needs="a b"   shows the element once one of these fields is filled in */
(function () {
  var d = window.MASTERCLASS || {};
  var val = function (k) { return (d[k] || '').trim(); };
  var all = function (s, f) { document.querySelectorAll(s).forEach(f); };

  all('[data-field]', function (el) { var v = val(el.dataset.field); if (v) el.textContent = v; });
  all('[data-link]',  function (el) { var v = val(el.dataset.link); if (/^(https:\/\/|\/)/.test(v)) el.href = v; });
  all('[data-needs]', function (el) { el.hidden = !el.dataset.needs.split(' ').some(val); });

  /* Reminder for Leo, only on her own computer, never on the live site */
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/clean/.test(location.search)) {
    var must = { registrationLink: 'registration link', timeMonday: 'Monday time', timeWednesday: 'Wednesday time', timeFriday: 'Friday time', timeZone: 'time zone', joiningInstructions: 'joining instructions' };
    var open = Object.keys(must).filter(function (k) { return !val(k); }).map(function (k) { return must[k]; });
    if (open.length) {
      var n = document.createElement('p');
      n.textContent = 'Only you see this. Still to add in details.js: ' + open.join(', ') + '.';
      n.style.cssText = 'padding:14px 24px;background:#F7F2EB;color:#382820;font:14px/1.5 Montserrat,sans-serif;text-align:center';
      document.body.appendChild(n);
    }
  }
})();
