/* One part of the heading stays, the rest changes. Three ways: typewriter, handwriting, gentle. */
(function () {
  var box = document.querySelector('.changes'), said = document.querySelector('h1 .hide'), list = window.CHANGES, way = 'type', run = 0, paused = false, held = [];
  said.textContent = list.join(' It ');
  var free = function () { return paused ? new Promise(function (r) { held.push(r); }) : Promise.resolve(); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }).then(free); };
  var frame = function () { return new Promise(requestAnimationFrame).then(function (t) { return free().then(function () { return t; }); }); };
  var WAYS = {
    type: async function (s, on) {
      box.innerHTML = '<span></span><i class="caret"></i>'; var text = box.firstChild, caret = box.lastChild, i;
      for (i = 1; i <= s.length && on(); i++) { text.textContent = s.slice(0, i); await wait(s[i - 1] === ' ' ? 95 : 42 + Math.random() * 55); }
      caret.classList.add('wait'); await wait(2300); caret.classList.remove('wait');
      for (i = s.length; i >= 0 && on(); i--) { text.textContent = s.slice(0, i); await wait(20); } await wait(260);
    },
    rise: async function (s, on) {
      box.innerHTML = '<span class="soft off"></span>'; var e = box.firstChild; e.textContent = s; e.getBoundingClientRect(); e.classList.remove('off'); await wait(3300); if (!on()) return; e.classList.add('off'); await wait(720);
    },
    write: async function (s, on) {
      box.innerHTML = '<canvas></canvas>'; var cv = box.firstChild, k = Math.min(2, devicePixelRatio || 1), W = Math.min(innerWidth - box.getBoundingClientRect().left, box.clientWidth * 1.12), H = box.clientHeight * 1.16;
      await document.fonts.load('100px Gistesy'); if (!on()) return;
      cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px'; cv.width = W * k; cv.height = H * k; var c = cv.getContext('2d'); c.scale(k, k);
      /* long sentences go on two lines */
      var words = s.split(' '), cut = 1, best = 1e9; for (var i = 1; i < words.length; i++) { var d = Math.max(new Writer(words.slice(0, i).join(' ')).width(1), new Writer(words.slice(i).join(' ')).width(1)); if (d < best) { best = d; cut = i; } }
      var A = new Writer(words.slice(0, cut).join(' ')), B = new Writer(words.slice(cut).join(' ')), a1 = A.ink(1), b1 = B.ink(1), size = Math.min(H * .5, W * .96 / Math.max(a1.right - a1.left, b1.right - b1.left)), col = getComputedStyle(box).color, all = A.length + B.length, from = 0, p = 0, last = 0;
      while (p < 1 && on()) { var t = await frame(); p = Math.min(1, p + (last ? Math.min(50, t - last) : 0) / (all * 165)); last = t; c.clearRect(0, 0, W, H); A.draw(c, -a1.left * size + 2, H * .31, size, col, Math.min(1, p * all / A.length)); B.draw(c, -b1.left * size + 2, H * .31 + size * .72, size, col, (p * all - A.length) / B.length); }
      await wait(2300); cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; await wait(620);
    }
  };
  async function play() { box.classList.toggle('pen', way === 'write'); var me = ++run, on = function () { return me === run; }; for (var i = 0; on(); i = (i + 1) % list.length) await WAYS[way](list[i], on); }
  document.querySelectorAll('[data-way]').forEach(function (b) { b.onclick = function () { way = b.dataset.way; document.querySelectorAll('[data-way]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); resume(); play(); }; });
  var stop = document.querySelector('.pause');
  function resume() { paused = false; stop.textContent = 'Pause'; held.splice(0).forEach(function (r) { r(); }); }
  stop.onclick = function () { if (paused) resume(); else { paused = true; stop.textContent = 'Go on'; } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { box.textContent = list[0]; paused = true; stop.textContent = 'Go on'; stop.onclick = function () { if (!run) { resume(); play(); return; } paused ? resume() : (paused = true, stop.textContent = 'Go on'); }; } else play();
})();
