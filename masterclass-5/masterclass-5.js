/* Leo's triangle, moving with the text.
   SCENES says how the triangle looks beside each piece of text. The page glides from one to the next while she scrolls.
   x, y   place on the screen (0 to 1)      r     size             turn  rotation in degrees
   loose  1 = scattered pieces              line  1 = one straight thread
   ab bc ca  how far each side is drawn     A B C how filled each point is
   inner  the small triangle inside         wait  dotted outline   names  the three words
   gold   0 = champagne, 1 = antique (for light backgrounds)       show   how visible it is */
(function () {
  var base = { x: .75, y: .54, r: .34, turn: 0, loose: 0, line: 0, ab: 1, bc: 1, ca: 1, A: 1, B: 1, C: 1, inner: 1, wait: 0, names: 0, bits: 0, gold: 0, show: 1 };
  var make = function (o) { return Object.assign({}, base, o); };
  var SCENES = {
    hero:    make({ x: .5, y: .5, r: .5, loose: 1, ab: 0, bc: 0, ca: 0, inner: 0, bits: 1, gold: 1 }),
    open:    make({ loose: .16, ab: .55, bc: .3, ca: .15, inner: 0, bits: 1, turn: -24 }),
    time:    make({ x: .5, y: .24, r: .001, inner: 0 , gold: -1 }),
    promise: make({ r: .36, inner: 0, bits: 0, turn: 0, gold: 1 }),
    within:  make({ r: .3, turn: 180, inner: 1 }),
    outward: make({ x: .5, y: .84, r: 1.7, turn: 360 }),
    thread:  make({ x: .55, y: .5, r: .46, turn: 360, line: 1, inner: 0, bits: 1, gold: 1 }),
    days:    make({ r: .34, turn: 360, ab: 0, bc: 0, ca: 0, A: 0, B: 0, C: 0, inner: 0, wait: 1, names: 1 }),
    day1:    make({ r: .34, turn: 360, ab: 0, bc: 0, ca: 0, B: 0, C: 0, inner: 0, wait: 1, names: 1 }),
    day2:    make({ r: .34, turn: 360, bc: 0, ca: 0, C: 0, inner: 0, wait: 1, names: 1 }),
    day3:    make({ r: .34, turn: 360, names: 1 }),
    leave:   make({ x: .526, y: .5, r: .052, turn: 360, gold: 1 }),
    close:   make({ x: .5, y: .75, r: 1.65, turn: 360, inner: 0 }),
    foot:    make({ x: .5, y: .3, r: .02, turn: 360, show: 0 })
  };
  var KEYS = Object.keys(base);

  var svg = document.querySelector('.sky'), NS = 'http://www.w3.org/2000/svg';
  var add = function (tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  var line = function (dash) { return add('line', dash ? { 'stroke-width': 1.4, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' } : { 'stroke-width': 1.8, 'stroke-linecap': 'round' }); };
  var waits = [line(1), line(1), line(1)], sides = [line(), line(), line()], inners = [line(), line(), line()];
  var bits = []; for (var i = 0; i < 12; i++) bits.push(add('circle', { r: i % 3 ? 4 : 7 }));
  var rings = [0, 1, 2].map(function () { return add('circle', { r: 14, 'stroke-width': 1.8, fill: 'none' }); });
  var dots = [0, 1, 2].map(function () { return add('circle', { r: 7 }); });
  var names = ['Identity', 'Purpose', 'Expression'].map(function (t) { var e = add('text', {}); e.textContent = t; return e; });

  /* where the loose pieces rest on the first screen: air on the left and top, never on her face */
  var LOOSE = [[.04, .12], [.46, .1], [.5, .82], [.03, .55], [.12, .05], [.27, .045], [.4, .2], [.52, .3], [.49, .5], [.44, .93], [.27, .955], [.1, .93], [.05, .8], [.02, .34], [.55, .16]];
  var LOOSE_M = [[.1, .02], [.92, .05], [.94, .57], [.015, .5], [.5, .02], [.75, .035], [.985, .2], [.985, .36], [.86, .54], [.3, .03], [.015, .62], [.015, .3], [.015, .12], [.97, .47], [.62, .022]];

  var small = matchMedia('(max-width: 60rem)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  var scenes = [].slice.call(document.querySelectorAll('[data-scene]')), stages = [].slice.call(document.querySelectorAll('.hero, .stage'));
  var now = null, raf = 0, W, H;
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  var blend = function (a, b, t) { var o = {}; KEYS.forEach(function (k) { o[k] = mix(a[k], b[k], t); }); return o; };

  function wide() {
    var mid = H * .52, prev = null;
    for (var i = 0; i < scenes.length; i++) {
      var r = scenes[i].getBoundingClientRect(), pad = Math.min(r.height * .3, H * .22), s = { top: r.top + pad, end: r.bottom - pad, is: SCENES[scenes[i].dataset.scene] };
      if (mid < s.top) return prev ? blend(prev.is, s.is, ease((mid - prev.end) / (s.top - prev.end))) : s.is;
      if (mid <= s.end) return s.is;
      prev = s;
    }
    return prev.is;
  }
  function phone() {
    var best = 0, dist = 1e9, rects = stages.map(function (e) { return e.getBoundingClientRect(); });
    rects.forEach(function (r, i) { var d = Math.max(r.top - H * .5, H * .5 - r.bottom, 0) || Math.abs(r.top + r.height / 2 - H / 2) / 1e4; if (d < dist) { dist = d; best = i; } });
    var el = stages[best], r = rects[best], id = el.dataset.stage || 'hero', to = SCENES[id], from = best ? SCENES[stages[best - 1].dataset.stage || 'hero'] : to, t = ease((H * .95 - r.top) / (H * .6)), o;
    if (id === 'day1') {
      var d = 0; [].forEach.call(document.querySelectorAll('.day'), function (e, i) { if (e.getBoundingClientRect().top < H * .66) d = i + 1; });
      o = Object.assign({}, SCENES[d ? 'day' + d : 'days']);
    } else o = blend(from, to, t);
    o.names = id === 'day1' ? 1 : 0; o.show = 1;
    if (id === 'hero') return o;
    var R = Math.min(W * .34, r.height * .34), big = { time: .001, outward: 1.5, close: 1.05, leave: .8 }[id] || 1;
    o.line = id === 'thread' ? t : 0; o.loose = id === 'open' ? mix(.3, 0, t) : 0;
    if (id === 'open') { o.ab = t; o.bc = t * .7; o.ca = t * .4; }
    o.fixed = { x: W / 2, y: r.top + r.height * (id === 'thread' ? .5 : .56), R: R * mix(.55, big, t) };
    return o;
  }

  function draw(s, time) {
    var cx = s.x * W, cy = s.y * H, R = s.r * Math.min(H, W * .62);
    if (s.fixed) { cx = s.fixed.x; cy = s.fixed.y; R = s.fixed.R; }
    var a = s.turn * Math.PI / 180, rest = W < 961 ? LOOSE_M : LOOSE;
    var corner = [[-.866, .5], [.866, .5], [0, -1]], thread = [[0, .95], [0, 0], [0, -.95]];
    var shift = .16 * R; /* keeps the triangle in the optical middle */
    var place = function (u, v, tu, tv, n) {
      var x = cx + (u * Math.cos(a) - v * Math.sin(a)) * R, y = cy + (u * Math.sin(a) + v * Math.cos(a)) * R + shift * Math.cos(a);
      x = mix(x, cx + tu * R, s.line); y = mix(y, cy + tv * R, s.line);
      var f = calm.matches ? 0 : 7 * s.loose;
      return [mix(x, rest[n][0] * W, s.loose) + Math.sin(time / 1700 + n * 2) * f, mix(y, rest[n][1] * H, s.loose) + Math.cos(time / 2100 + n * 3) * f];
    };
    var P = corner.map(function (c, i) { return place(c[0], c[1], thread[i][0], thread[i][1], i); });
    var g = Math.max(0, s.gold), w = Math.max(0, -s.gold), ch = [213, 183, 120], an = [168, 121, 62], col = 'rgb(' + ch.map(function (c, i) { return Math.round(mix(mix(c, an[i], g), [253, 247, 245][i], w)); }).join(',') + ')';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.stroke = col; svg.style.opacity = s.show;
    var put = function (l, p, q, t, o) { l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', mix(p[0], q[0], t)); l.setAttribute('y2', mix(p[1], q[1], t)); l.style.opacity = t < .004 ? 0 : o; };
    var order = [[0, 1, s.ab], [1, 2, s.bc], [2, 0, s.ca]], tiny = Math.min(1, R / 26);
    order.forEach(function (e, i) {
      put(waits[i], P[e[0]], P[e[1]], 1, s.wait * .8);
      put(sides[i], P[e[0]], P[e[1]], e[2], tiny);
      var m = function (k) { var q = order[k]; return [(P[q[0]][0] + P[q[1]][0]) / 2, (P[q[0]][1] + P[q[1]][1]) / 2]; };
      put(inners[i], m(i), m((i + 1) % 3), s.inner, tiny * .85);
    });
    bits.forEach(function (b, i) {
      var e = Math.floor(i / 4), k = (i % 4 + 1) / 5, c = corner[e], d = corner[(e + 1) % 3], y = mix(.95, -.95, (i + 1) / 13);
      var p = place(mix(c[0], d[0], k), mix(c[1], d[1], k), 0, y, i + 3);
      b.setAttribute('cx', p[0]); b.setAttribute('cy', p[1]); b.style.fill = col; b.style.stroke = 'none'; b.style.opacity = s.bits;
    });
    P.forEach(function (p, i) {
      rings[i].setAttribute('cx', p[0]); rings[i].setAttribute('cy', p[1]);
      dots[i].setAttribute('cx', p[0]); dots[i].setAttribute('cy', p[1]); dots[i].style.fill = col; dots[i].style.stroke = 'none'; dots[i].style.opacity = [s.A, s.B, s.C][i];
      names[i].setAttribute('x', Math.max(48, Math.min(W - 48, p[0]))); names[i].setAttribute('y', p[1] + (i === 2 ? -27 : 43)); names[i].style.opacity = s.names; names[i].style.stroke = 'none';
    });
  }

  function frame(time) {
    raf = 0; W = document.documentElement.clientWidth; H = innerHeight;
    var goal = small.matches ? phone() : wide(), moving = false;
    if (!now || calm.matches) now = Object.assign({}, goal);
    else KEYS.forEach(function (k) { var d = goal[k] - now[k]; if (Math.abs(d) > .0008) { now[k] += d * .13; moving = true; } else now[k] = goal[k]; });
    now.fixed = goal.fixed;
    draw(now, time || 0);
    if (moving || (now.loose > .02 && !calm.matches && !document.hidden)) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); addEventListener('load', wake); document.addEventListener('visibilitychange', wake);
  wake();
})();
