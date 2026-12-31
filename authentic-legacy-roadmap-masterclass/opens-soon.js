/* The opening, about five seconds, in one screen:
   1 loose dots appear   2 they find their place   3 Leo's own sign is drawn   4 the big triangle opens onto Leo and the path
   5 the words appear, and the dots keep floating with lines that come and go */
(function () {
  var svg = document.querySelector('.sky'), hero = document.querySelector('.hero'), scene = document.querySelector('.scene'), path = document.querySelector('.path'), NS = 'http://www.w3.org/2000/svg';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, W, H, V, raf = 0, age = calm ? 60 : 0, last = null;

  var add = function (tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var step = function (p, a, b) { var t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* Leo's sign, measured from "logo triangle.png". The middle of the big triangle is 0,0 and its corners lie at distance 1. */
  var MX = 966, MY = 1103, U = 760, at = function (x, y) { return [(x - MX) / U, (y - MY) / U]; };
  var TRI = [at(966, 345), at(1627, 1482), at(305, 1482)];
  var SIGN = [ /* corner points, how it is closed, when it is drawn */
    [[[639, 718], [416, 1100], [861, 1100]], .25], [[[1292, 718], [1071, 1100], [1515, 1100]], .3], [[[966, 1275], [750, 1642], [1181, 1642]], .35],
    [[[678, 972], [640, 1038], [716, 1038]], .5], [[[1254, 972], [1216, 1038], [1292, 1038]], .5], [[[966, 1378], [928, 1443], [1004, 1443]], .5]
  ].map(function (s) { return { pts: s[0].map(function (q) { return at(q[0], q[1]); }), from: s[1], el: add('path', { pathLength: 1, 'stroke-dasharray': '1 1' }) }; });
  var SPOKES = [[966, 794], [717, 1243], [1214, 1243]].map(function (q) { return { to: at(q[0], q[1]), el: add('line', {}) }; });
  var DASH = [[680, 905, 1254, 905], [755, 1105, 905, 1370], [1177, 1105, 1027, 1370]].map(function (q) { return { a: at(q[0], q[1]), b: at(q[2], q[3]), el: add('line', {}) }; });
  var RINGS = [[966, 378, 178], [320, 1480, 188], [1612, 1480, 188], [966, 708, 86], [639, 1282, 87], [1292, 1282, 87]].map(function (q) { return { c: at(q[0], q[1]), r: q[2] / U, el: add('circle', {}) }; });
  var glow = add('path', { 'stroke-width': 10, opacity: 0 }), big = add('path', { pathLength: 1, 'stroke-dasharray': '1 1' });
  var links = [0, 1, 2, 3].map(function () { return add('line', { 'stroke-width': 1.4 }); });

  /* every dot has a loose place (never on Leo's face or the words) and a place in the sign */
  var LOOSE = [[.46, .1], [.5, .84], [.03, .55], [.12, .06], [.27, .05], [.47, .47], [.44, .94], [.27, .95], [.1, .93], [.04, .78], [.02, .3], [.55, .17]];
  var LOOSE_M = [[.92, .04], [.93, .52], [.03, .6], [.5, .025], [.73, .03], [.97, .2], [.96, .36], [.8, .57], [.28, .03], [.12, .67], [.025, .33], [.08, .03]];
  var HOME = [[966, 345], [1627, 1482], [305, 1482], [966, 708], [639, 1282], [1292, 1282], [966, 1103], [678, 1016], [1254, 1016], [966, 1421], [639, 718], [1292, 718]].map(function (q) { return at(q[0], q[1]); });
  var dots = HOME.map(function (h, i) { return add('circle', { 'data-dot': 1, r: i < 3 ? 7 : i % 2 ? 4 : 5 }); });
  var PAIRS = [[3, 4], [4, 0], [0, 11], [10, 2], [9, 8], [8, 7], [7, 6], [6, 1], [1, 5], [2, 9]];
  var PAIRS_M = [[3, 4], [8, 11], [5, 6], [4, 0], [2, 9], [11, 10], [0, 5], [6, 1]]; /* only along the edges, never behind the words */

  function draw() {
    var small = W < 961, sign = function (a) { return step(age, 1.4 + a * 1.2, 2.2 + a * 1.2); };
    var gather = step(age, .7, 1.7), light = step(age, 2.5, 3.1), open = step(age, 3.1, 4.5), rest = 1 - step(age, 3.1, 3.7), after = step(age, 4.3, 5.6);
    var S = Math.min(V * .4, W * .4), cx = W / 2, cy = mix(V * .57, V * .5, open), thin = small ? 1.6 : 2;
    S = S * Math.pow(Math.max(1, Math.hypot(W, V) * 1.3 / S), open); /* until its sides are past the edges of the screen */
    var X = function (q) { return cx + q[0] * S; }, Y = function (q) { return cy + q[1] * S; };
    var poly = function (pts) { return 'M' + pts.map(function (q) { return X(q).toFixed(1) + ' ' + Y(q).toFixed(1); }).join('L') + 'Z'; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var done = open === 1;
    scene.style.opacity = light;
    scene.style.clipPath = done ? 'none' : 'polygon(' + TRI.map(function (q) { return X(q).toFixed(1) + 'px ' + Y(q).toFixed(1) + 'px'; }).join(',') + ')';
    if (!calm) path.style.transform = 'scale(' + (1.05 + .04 * Math.sin(age / 7)) + ')'; /* the path breathes, Leo's photo stays as it is */
    big.setAttribute('d', poly(TRI)); big.setAttribute('stroke-width', thin * (1 + open)); big.setAttribute('stroke-dashoffset', 1 - sign(0)); big.style.opacity = sign(0) && !done ? 1 : 0;
    glow.setAttribute('d', poly(TRI)); glow.style.opacity = done ? 0 : light * .2;

    SIGN.forEach(function (s) { var t = sign(s.from); s.el.setAttribute('d', poly(s.pts)); s.el.setAttribute('stroke-width', thin); s.el.setAttribute('stroke-dashoffset', 1 - t); s.el.style.opacity = t ? rest : 0; });
    var put = function (el, a, b, t, o) { el.setAttribute('x1', a[0]); el.setAttribute('y1', a[1]); el.setAttribute('x2', mix(a[0], b[0], t)); el.setAttribute('y2', mix(a[1], b[1], t)); el.style.opacity = t < .004 ? 0 : o; };
    SPOKES.forEach(function (s) { s.el.setAttribute('stroke-width', thin); put(s.el, [cx, cy], [X(s.to), Y(s.to)], sign(.45), rest); });
    DASH.forEach(function (s) { s.el.setAttribute('stroke-width', thin); s.el.setAttribute('stroke-dasharray', S * .045 + ' ' + S * .045); put(s.el, [X(s.a), Y(s.a)], [X(s.b), Y(s.b)], sign(.6), rest); });
    RINGS.forEach(function (s, i) { var t = sign(.3 + i * .05); s.el.setAttribute('cx', X(s.c)); s.el.setAttribute('cy', Y(s.c)); s.el.setAttribute('r', s.r * S * t); s.el.setAttribute('stroke-width', thin); s.el.style.opacity = t ? rest : 0; });

    var P = dots.map(function (d, i) {
      var l = (small ? LOOSE_M : LOOSE)[i], f = calm ? 0 : small ? 7 : 11, tall = after ? H : V;
      var q = [l[0] * W + Math.sin(age / 1.7 + i * 2) * f, l[1] * tall + Math.cos(age / 2.1 + i * 3) * f], o = after;
      if (!after) { q = [mix(q[0], X(HOME[i]), gather), mix(q[1], Y(HOME[i]), gather)]; o = step(age, i * .04, .4 + i * .04) * (i < 3 ? rest : 1 - step(age, 2, 2.5)); }
      d.setAttribute('cx', q[0]); d.setAttribute('cy', q[1]); d.style.opacity = o;
      return q;
    });
    /* afterwards, lines come and go between neighbours */
    links.forEach(function (l, i) {
      var t = Math.max(0, age - 5.6) / 4.4 + i / 4, turn = Math.floor(t), k = t - turn, list = small ? PAIRS_M : PAIRS, pair = list[(turn * 3 + i * 2) % list.length];
      put(l, P[pair[0]], P[pair[1]], step(k, .05, .45), calm || age < 5.6 ? 0 : .8 * (1 - step(k, .65, .98)));
    });
    if (age > 3.7) hero.classList.add('on');
  }

  function frame(time) {
    raf = 0; W = hero.clientWidth; H = hero.offsetHeight; V = Math.min(innerHeight, H);
    if (last !== null && !calm) age += Math.min(.05, (time - last) / 1000);
    last = time; draw();
    if (!calm && !document.hidden) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', function () { last = null; wake(); }); addEventListener('resize', wake);
  /* whoever doesn't want to wait: a tap, a key or a scroll goes straight to the words */
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (n) { addEventListener(n, function () { if (age < 3.1) age = 3.1; }, { passive: true }); });
  /* start when the pictures are there, but never wait longer than two seconds */
  var go = function () { go = function () {}; wake(); };
  if (document.readyState === 'complete') go(); else { addEventListener('load', function () { go(); }); setTimeout(function () { go(); }, 2000); }
})();
