/* Ten movements from Leo's own world. Each one is a function: draw(c, w, h, t) with t = seconds since it started. */
(function () {
  var css = getComputedStyle(document.documentElement), V = function (n) { return css.getPropertyValue('--' + n).trim(); };
  var GOLD = V('champagne-gold'), DEEP = V('antique-gold'), DARK = V('deep-espresso'), EARTH = V('dark-earth'), TERRA = V('terracotta'), BLUSH = V('blush-stone'), PINK = V('light-pink'), TAUPE = V('earth-taupe'), IVORY = V('warm-ivory');
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max;
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var E = function (t, a, b) { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
  var rnd = function (n) { var x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var fade = function (h, a) { return 'rgba(' + rgb(h).join() + ',' + a + ')'; };
  var tint = function (list, t) { t = cl(t) * (list.length - 1); var i = min(list.length - 2, Math.floor(t)), a = rgb(list[i]), b = rgb(list[i + 1]); return 'rgb(' + a.map(function (v, k) { return Math.round(mix(v, b[k], t - i)); }).join() + ')'; };
  var dot = function (c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); };
  var ring = function (c, x, y, r, col, lw) { c.strokeStyle = col; c.lineWidth = lw || 1.6; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.stroke(); };
  var seg = function (c, a, b, t) { if (t <= 0) return; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mix(a[0], b[0], t), mix(a[1], b[1], t)); c.stroke(); };
  var word = function (c, s, x, y, size, col, al, font) { c.font = (font || "600 " + size + "px 'League Spartan'"); c.fillStyle = col; c.textAlign = al || 'center'; c.fillText(s, x, y); };
  var S = {}, cur = null; /* cur = the slide that is being drawn */
  /* every slide can bring its own words: data-words="one|two|three" */
  var own = function (name, usual) { return cur && cur.dataset[name] ? cur.dataset[name].split('|') : usual; };

  /* 1. Three dots become a triangle, and day four multiplies it */
  S.multiply = { end: 13, draw: function (c, w, h, t) {
    var cx = w / 2, cy = h * .4, R = min(w * .36, h * .27), out = E(t, 7.6, 11.5), z = mix(1, .36, out), i, j;
    c.save(); c.translate(cx, cy + R * .2); c.scale(z, z); c.lineWidth = 1.8 / z; c.lineCap = 'round';
    var side = R * Math.sqrt(3), hh = side * .866, P = [[-side / 2, R / 2], [side / 2, R / 2], [0, -R]];
    if (t > 7.6) { /* every neighbour unfolds from the one before */
      for (j = -9; j <= 9; j++) for (i = -22; i <= 22; i++) {
        var x = i * side / 2, up = ((i + j) % 2 + 2) % 2 === 0, y = j * hh + (up ? 0 : -R / 2); if (i === 0 && j === 0) continue;
        var d = Math.hypot(x, y) / side, g = E(t, 7.6 + d * .42, 8.6 + d * .42); if (g <= 0 || Math.abs(x * z) > w * .62 || Math.abs(y * z) > h * .85) continue;
        c.save(); c.translate(x, y); c.scale(g, up ? g : -g); c.globalAlpha = mix(1, .34, cl(d / 7)) * g;
        c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(0, -R); c.closePath();
        var glow = .5 + .5 * sin(t * 1.1 - d * 1.5); c.fillStyle = fade(rnd(i * 7 + j * 31) > .5 ? TERRA : GOLD, .05 + .2 * glow * rnd(i * 13 + j)); c.fill(); c.strokeStyle = GOLD; c.stroke(); c.restore();
      }
    }
    c.strokeStyle = GOLD; c.globalAlpha = 1;
    var a = [E(t, 2.4, 3.6), E(t, 3.8, 5), E(t, 5.2, 6.4)];
    if (t > 6.4) { c.fillStyle = fade(GOLD, .34 * (1 - E(t, 6.4, 8.4)) + .1); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(0, -R); c.closePath(); c.fill(); }
    seg(c, P[0], P[1], a[0]); seg(c, P[1], P[2], a[1]); seg(c, P[2], P[0], a[2]);
    var lit = [E(t, 1.4, 2), E(t, 3.3, 3.8), E(t, 4.7, 5.2)], come = E(t, 0, 2);
    own('words', ['Why', 'Who', 'What']).slice(0, 3).forEach(function (n, k) {
      var x = mix((rnd(k + 3) - .5) * w, P[k][0], come), y = mix((rnd(k + 9) - .5) * h * .7, P[k][1], come);
      c.globalAlpha = come; ring(c, x, y, 14, GOLD, 1.8 / z); dot(c, x, y, 7 * lit[k], GOLD);
      c.globalAlpha = lit[k] * (1 - E(t, 7.4, 8.2)); word(c, n, x, y + (k === 2 ? -28 : 46), 26, PINK);
    });
    for (i = 0; i < 14; i++) { c.globalAlpha = (1 - E(t, 1.2, 3)) * cl(t); dot(c, mix((rnd(i) - .5) * w, P[i % 3][0], E(t, .2, 2.8)), mix((rnd(i + 40) - .5) * h * .8, P[i % 3][1], E(t, .2, 2.8)), 3 + rnd(i + 5) * 4, GOLD); }
    c.restore();
  } };

  /* 2. The golden lion of the Lionheart logo, line by line (left half, mirrored) */
  var N = '344,59 296,79 240,84 232,71 174,99 272,137 328,101 344,140 344,197 310,180 164,145 121,193 133,206 191,175 141,259 104,322 126,322 191,264 166,173 207,177 214,213 152,223 233,203 201,227 278,267 272,196 173,344 218,304 116,400 234,358 177,433 234,413 128,393 125,486 142,479 266,427 203,486 234,489 300,485 174,532 190,522 258,544 277,627 280,605 322,567 344,500 344,670 344,628 219,278 224,344 266,398 272,438 307,451 344,433 296,271 298,291 303,316 298,380 344,423 247,278 320,400 344,397 287,446 285,463 311,490 344,494 318,448 344,451 321,260 344,272 344,345'.split(' ').map(function (p) { return p.split(',').map(Number); });
  var THIN = '0-1 1-2 2-4 1-3 3-6 3-5 4-5 5-6 6-0 5-22 5-9 9-6 6-7 7-8 4-10 10-11 11-12 12-10 10-13 12-14 14-15 15-16 16-14 14-17 18-19 19-20 20-21 21-18 21-17 20-22 22-19 20-23 23-17 22-17 22-24 22-25 17-16 17-26 17-27 16-26 16-28 28-26 26-29 26-30 26-31 28-32 32-30 30-31 31-35 32-33 33-34 34-32 30-36 31-37 34-37 37-38 34-39 39-37 40-41 41-37 40-42 42-43 43-41 41-44 44-45 43-44 43-46 44-47 45-46 9-68 68-69 69-70 68-54 70-57 57-50 70-61'.split(' ');
  var THICK = '8-9 9-25 25-48 48-49 49-50 50-51 51-52 52-53 48-24 24-54 54-55 55-56 56-57 57-58 58-53 48-59 59-55 60-61 60-58 62-63 63-64 64-65 62-52 66-67'.split(' ');
  S.lion = { end: 9, draw: function (c, w, h, t) {
    var k = min(h * .66 / 620, w * .92 / 490), breath = 1 + .008 * sin(t * 1.3) * E(t, 8, 10);
    c.save(); c.translate(w / 2, h * .39); c.scale(k * breath, k * breath); c.translate(-344, -364); c.lineCap = 'round';
    [-1, 1].forEach(function (m) {
      var at = function (i) { return [344 + (N[i][0] - 344) * -m, N[i][1]]; };
      [THIN, THICK].forEach(function (L, thick) {
        L.forEach(function (s) {
          s = s.split('-'); var a = at(+s[0]), b = at(+s[1]), da = Math.hypot(a[0] - 344, a[1] - 400), db = Math.hypot(b[0] - 344, b[1] - 400);
          if (db < da) { var q = a; a = b; b = q; } var d = min(da, db), t0 = thick ? 1 + d / 130 : 3.2 + d / 85;
          var g = E(t, t0, t0 + 1.1); if (g <= 0) return;
          c.strokeStyle = GOLD; c.lineWidth = (thick ? 5 : 2) ; c.globalAlpha = thick ? 1 : .86 + .14 * sin(t * 1.5 - d / 60); seg(c, a, b, g);
        });
      });
      N.forEach(function (p, i) { var d = Math.hypot(p[0] - 344, p[1] - 400), on = E(t, d / 300, d / 300 + .5) * (1 - E(t, 5 + d / 120, 6.5 + d / 120)); c.globalAlpha = on; dot(c, at(i)[0], p[1], 3.6, GOLD); });
    });
    c.restore();
  } };

  /* 3. One path to the centre, and back */
  function labyrinth() {
    var p = [], s = 1 / 8.6, r = function (n) { return 1 - (n - 1) * s; }, g = 2.15 * s, i;
    var end = function (n, sd) { return sd * Math.asin(g / r(n)); }; /* angle from the entrance (below) */
    var pt = function (n, a) { return [sin(a) * r(n), cos(a) * r(n)]; };
    var walk = function (n, from) { var a = end(n, from), b = from * (TAU - Math.abs(end(n, from))); for (var k = 0; k <= 90; k++) p.push(pt(n, mix(a, b, k / 90))); };
    var turn = function (a, b, sd) { var A = pt(a, end(a, sd)), B = pt(b, end(b, sd)), my = (A[1] + B[1]) / 2, ry = (A[1] - B[1]) / 2; for (var k = 1; k < 20; k++) { var q = k / 20 * Math.PI; p.push([mix(A[0], B[0], k / 20) - sd * sin(q) * Math.abs(ry) * .92, my + cos(q) * ry]); } };
    var X = .42 * s, q = pt(3, end(3, 1));
    p.push([X, 1.3]); p.push([X, 1]); p.push([X, r(2.6)]); for (i = 1; i < 8; i++) { var k = i / 8; p.push([mix(X, q[0], k * k), mix(r(2.6) * .97, q[1], Math.sqrt(k))]); }
    walk(3, 1); turn(3, 2, -1); walk(2, -1); turn(2, 1, 1); walk(1, 1); turn(1, 4, -1); walk(4, -1); turn(4, 7, 1); walk(7, 1); turn(7, 6, -1); walk(6, -1); turn(6, 5, 1); walk(5, 1);
    q = pt(5, end(5, -1)); for (i = 1; i <= 12; i++) { k = i / 12; p.push([mix(q[0], -.1 * s, Math.sqrt(k)), mix(q[1], r(6.4), k * k)]); } p.push([-.05 * s, r(7.6)]); p.push([0, 0]);
    return p;
  }
  var LAB = labyrinth(), LEN = [0]; for (var i = 1; i < LAB.length; i++) LEN.push(LEN[i - 1] + Math.hypot(LAB[i][0] - LAB[i - 1][0], LAB[i][1] - LAB[i - 1][1]));
  var spot = function (d) { d = cl(d) * LEN[LEN.length - 1]; var i = 1; while (i < LEN.length - 1 && LEN[i] < d) i++; var k = cl((d - LEN[i - 1]) / (LEN[i] - LEN[i - 1])); return [mix(LAB[i - 1][0], LAB[i][0], k), mix(LAB[i - 1][1], LAB[i][1], k), i]; };
  S.labyrinth = { end: 21, draw: function (c, w, h, t) {
    var R = min(w * .43, h * .31), goIn = E(t, .8, 11), back = E(t, 13, 21), here = back > 0 ? 1 - back : goIn, q = spot(here), full = spot(goIn), k;
    c.save(); c.translate(w / 2, h * .37); c.scale(R, R); c.lineCap = c.lineJoin = 'round';
    var path = function (n, last) { c.beginPath(); LAB.slice(0, n).forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); if (last) c.lineTo(last[0], last[1]); c.stroke(); };
    c.globalAlpha = .3 * cl(t); c.strokeStyle = DEEP; c.lineWidth = 1.4 / R; path(LAB.length);
    c.globalAlpha = 1; c.lineWidth = 3.4 / R; path(full[2], full);
    if (back > 0) { c.strokeStyle = EARTH; c.lineWidth = 6 / R; c.beginPath(); for (k = LAB.length - 1; k >= q[2]; k--) c[k === LAB.length - 1 ? 'moveTo' : 'lineTo'](LAB[k][0], LAB[k][1]); c.lineTo(q[0], q[1]); c.stroke(); }
    var bloom = E(t, 10.6, 13); for (k = 0; k < 6; k++) { var a = k / 6 * TAU, b = .13 * bloom; c.fillStyle = fade(EARTH, .28); c.beginPath(); c.arc(cos(a) * b * .62, sin(a) * b * .62, b * .5, 0, TAU); c.fill(); }
    dot(c, q[0], q[1], (9 + 2 * sin(t * 4)) / R, EARTH); c.restore();
  } };

  /* 4. A half circle that rises like morning */
  S.arc = { end: 10, draw: function (c, w, h, t) {
    var y = h * .66, up = E(t, .5, 8), R = min(w * .3, h * .3), i, day = E(t, 1, 9);
    c.fillStyle = tint([DARK, EARTH, TERRA, BLUSH], day); c.fillRect(0, 0, w, y);
    c.save(); c.beginPath(); c.rect(0, 0, w, y); c.clip();
    var cy = y + R * 1.1 * (1 - up); c.lineWidth = 1.5;
    for (i = 1; i < 9; i++) { var g = E(t, 3 + i * .5, 6 + i * .5); c.globalAlpha = g * (1 - i / 10); ring(c, w / 2, cy, R + i * R * .34 * g + 4 * sin(t * .8 - i * .6), day > .7 ? DEEP : GOLD, 1.5); }
    c.globalAlpha = 1; dot(c, w / 2, cy, R, tint([TERRA, GOLD, IVORY], up)); ring(c, w / 2, cy, R + 12, GOLD, 1.6);
    c.restore(); c.fillStyle = DARK; c.fillRect(0, y, w, h - y);
    c.strokeStyle = GOLD; c.lineWidth = 1.6; var l = E(t, 0, 1.6) * w / 2; c.beginPath(); c.moveTo(w / 2 - l, y); c.lineTo(w / 2 + l, y); c.stroke();
    for (i = 1; i < 6; i++) { c.globalAlpha = up * (.6 - i * .09); l = R * (1 - i * .15) * (1 + .06 * sin(t * 1.6 + i)); c.beginPath(); c.moveTo(w / 2 - l, y + i * h * .012); c.lineTo(w / 2 + l, y + i * h * .012); c.stroke(); } c.globalAlpha = 1;
  } };

  /* 5. Handwriting */
  var pen = null, typed = null;
  S.write = { end: 7, set: function (s) { typed = s; }, draw: function (c, w, h, t) {
    var text = typed || own('say', ['this is my time.'])[0]; if (!pen || pen.text !== text) pen = new Writer(text);
    var one = pen.ink(1), size = min(h * .42, w * .84 / (one.right - one.left)), dur = max(2.2, pen.length * .42); S.write.end = dur + 1;
    pen.draw(c, w / 2 - (one.left + one.right) / 2 * size, h * .42 + size * .12, size, cur && /light|ivory|blush/.test(cur.className) ? DARK : '#FFFFFF', cl((t - .4) / dur));
  } };

  /* 6. Words turning in circles */
  var RINGS = ['why she is here  •  what she is here to lead  •  who she is  •  ', 'something to give  •  something to create  •  something to lead  •  ', 'the longing  •  the questions  •  the part of you that knows there is more  •  ', 'one thread  •  one direction  •  one life’s work  •  '];
  S.words = { end: 8, draw: function (c, w, h, t) {
    var R = min(w * .47, h * .345), i, j; c.save(); c.translate(w / 2, h * .37); c.textAlign = 'center';
    for (i = 0; i < 4; i++) {
      var r = R * (1 - i * .21), s = own('rings', RINGS)[i % own('rings', RINGS).length].replace(/[\s•]*$/, '') + '  •  ', size = R * [.088, .078, .07, .066][i], u = E(t, .3 + i * .8, 2.6 + i * .8); if (u <= 0) continue;
      c.font = (i % 2 ? '500 ' : '700 ') + size + "px " + (i % 2 ? 'Montserrat' : "'League Spartan'"); c.fillStyle = [DARK, EARTH, DEEP, DARK][i];
      var one = c.measureText(s).width, n = max(1, Math.round(TAU * r / one)), fit = cl(TAU * r / (one * n) / 1.35) * 1.35; c.font = c.font.replace(/[\d.]+px/, size * fit + 'px'); var all = c.measureText(s).width * n, a = (i % 2 ? -1 : 1) * (t * .07 + (1 - u) * 1.6) - Math.PI / 2, line = ''; for (j = 0; j < n; j++) line += s;
      for (j = 0; j < line.length; j++) { var cw = c.measureText(line[j]).width / all * TAU; a += cw / 2; c.globalAlpha = cl(u * 1.6 * line.length - j) ; c.save(); c.rotate(a + Math.PI / 2); c.fillText(line[j], 0, -r); c.restore(); a += cw / 2; }
    }
    c.globalAlpha = E(t, 3.6, 5); c.font = R * .34 + 'px Gistesy'; c.fillStyle = EARTH; c.fillText(own('center', ['she'])[0], 0, R * .08); c.restore(); c.globalAlpha = 1;
  } };

  /* 7. Four doors */
  var PICS = ['rocks', 'path', 'sea', 'hands'].map(function (n) { var i = new Image(); i.src = '/movements/images/' + n + '.jpg'; return i; });
  S.doors = { end: 9, draw: function (c, w, h, t) {
    var two = w < 700, cols = two ? 2 : 4, gap = two ? 18 : w * .025, dw = min((w * .86 - gap * (cols - 1)) / cols, two ? h * .19 : h * .3), dh = two ? h * .3 : dw * 1.75, left = (w - dw * cols - gap * (cols - 1)) / 2, top = two ? h * .035 : h * .37 - dh / 2;
    PICS.forEach(function (im, i) {
      var x = left + (i % cols) * (dw + gap), y = top + (two && i > 1 ? dh + gap : 0), o = E(t, 1 + i * 1.5, 3.4 + i * 1.5), show = E(t, i * .15, .8 + i * .15);
      var arch = function (g) { c.beginPath(); c.moveTo(x - g, y + dh); c.lineTo(x - g, y + dw / 2); c.arc(x + dw / 2, y + dw / 2, dw / 2 + g, Math.PI, 0); c.lineTo(x + dw + g, y + dh); c.closePath(); };
      c.save(); c.globalAlpha = show; arch(0); c.clip(); c.fillStyle = DARK; c.fillRect(x, y, dw, dh);
      if (im.naturalWidth) { var z = max(dw / im.naturalWidth, dh / im.naturalHeight) * mix(1.25, 1.03, o); c.drawImage(im, x + dw / 2 - im.naturalWidth * z / 2, y + dh / 2 - im.naturalHeight * z / 2, im.naturalWidth * z, im.naturalHeight * z); }
      c.fillStyle = fade(DARK, .5 * (1 - o)); c.fillRect(x, y, dw, dh);
      [0, 1].forEach(function (s) { /* two leaves, swinging on their hinges */
        var turn = o * 1.42, sx = cos(turn), lean = sin(turn) * .16; c.save(); c.translate(s ? x + dw : x, y + dh / 2); c.transform((s ? -1 : 1) * sx, 0, 0, 1, 0, 0); c.transform(1, lean, 0, 1, 0, 0);
        c.fillStyle = tint([EARTH, DARK], o * .7); c.fillRect(0, -dh / 2 - 40, dw / 2 + .6, dh + 80); c.strokeStyle = GOLD; c.lineWidth = 1.4; c.globalAlpha = show * .9;
        c.strokeRect(dw * .08, dh * .08, dw * .34, dh * .34); c.beginPath(); c.moveTo(dw * .08, dh * .02); c.lineTo(dw * .08, -dh * .2); c.quadraticCurveTo(dw * .1, -dh * .38, dw * .42, -dh * .42); c.lineTo(dw * .42, dh * .02); c.closePath(); c.stroke();
        c.beginPath(); c.moveTo(dw / 2, -dh); c.lineTo(dw / 2, dh); c.stroke(); dot(c, dw * .455, dh * .05, 3.4, GOLD); c.restore();
      });
      c.restore(); c.globalAlpha = show; c.strokeStyle = DEEP; c.lineWidth = 1.8; arch(0); c.stroke(); c.lineWidth = 1; c.globalAlpha = show * .7; arch(8); c.stroke(); c.globalAlpha = 1;
    });
  } };

  /* 8. Two lines that find each other */
  S.meet = { end: 10, draw: function (c, w, h, t) {
    var y0 = h * .38, go = E(t, .4, 8.5), k, m = .52, amp = h * .25;
    var y = function (u, s) { var near = E(u, .12, m), a = (1 - near) * amp * (1 + .25 * sin(u * 9 + s)), braid = E(u, m - .1, m) * (1 - E(u, .78, .97)) * h * .045; return y0 + s * a + s * sin(u * 13 + s * .6 + t * .35) * amp * .22 * (1 - near) + s * braid * sin((u - m) * 44 - t * 1.2) + 5 * sin(u * 6 + t * .8); };
    c.lineCap = 'round';
    [[1, PINK], [-1, GOLD]].forEach(function (L) {
      c.strokeStyle = L[1]; for (k = 0; k < 220 * go; k++) { var u = k / 220, v = (k + 1.2) / 220; c.lineWidth = 2 + 3.5 * E(u, .75, 1); c.beginPath(); c.moveTo(u * w, y(u, L[0])); c.lineTo(v * w, y(v, L[0])); c.stroke(); }
      if (go < 1) dot(c, go * w, y(go, L[0]), 7, L[1]);
    });
    if (go > .52) { var p = E(t, 4.6, 6.6); c.globalAlpha = 1 - p; ring(c, m * w, y0, 10 + p * h * .3, GOLD, 2); c.globalAlpha = 1; }
    for (k = 0; k < 9; k++) { var q = ((t * .06 + k / 9) % 1); if (q < go && t > 7) { c.globalAlpha = E(t, 7, 9) * .9; dot(c, q * w, y(q, k % 2 ? 1 : -1), 4, k % 2 ? PINK : GOLD); } } c.globalAlpha = 1;
  } };

  /* 9. From morning to evening above the sea */
  S.horizon = { end: 15, draw: function (c, w, h, t) {
    var y = h * .5, d = E(t, 0, 13) , i, sx = mix(w * .14, w * .86, d), sy = y - sin(cl(d) * Math.PI) * h * .36 + h * .07 * E(d, .82, 1), night = E(t, 11, 14);
    var g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, tint(['#C9A99B', BLUSH, IVORY, TERRA, '#241712'], d)); g.addColorStop(1, tint(['#E3B79B', IVORY, PINK, GOLD, '#7A4128'], d)); c.fillStyle = g; c.fillRect(0, 0, w, y);
    c.save(); c.beginPath(); c.rect(0, 0, w, y); c.clip(); dot(c, sx, sy, min(w, h) * .06, tint([PINK, IVORY, '#FFF9EE', '#F3D9A4', TERRA], d)); ring(c, sx, sy, min(w, h) * .06 + 9, GOLD, 1.4); c.restore();
    g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, tint(['#A98270', '#B99C8B', '#B79A87', '#A9643F', '#4A2A1D'], d)); g.addColorStop(1, DARK); c.fillStyle = g; c.fillRect(0, y, w, h - y);
    for (i = 0; i < 150; i++) { /* light on the water, under the sun */
      var q = Math.pow(rnd(i), 1.5), yy = y + 5 + q * h * .2, sp = (18 + q * w * .24), x = sx + (rnd(i + 200) - .5) * 2 * sp + sin(t * .5 + i) * 6, l = 6 + q * 44 * rnd(i + 90);
      c.globalAlpha = max(0, sin(t * (1 + rnd(i + 7)) + i)) * (1 - night * .75) * .85; c.strokeStyle = i % 3 ? GOLD : PINK; c.lineWidth = 1 + q * 1.8; c.beginPath(); c.moveTo(x - l, yy); c.lineTo(x + l, yy); c.stroke(); }
    c.globalAlpha = 1; c.strokeStyle = GOLD; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    var P = [[w * .42, h * .3], [w * .58, h * .3], [w * .5, h * .3 - w * .139]], big = min(1, h * .24 / (w * .139)); P = P.map(function (p) { return [w / 2 + (p[0] - w / 2) * big, h * .3 + (p[1] - h * .3) * big]; });
    for (i = 0; i < 60; i++) { c.globalAlpha = night * (.3 + .6 * Math.abs(sin(t * .7 + i))); dot(c, rnd(i + 11) * w, rnd(i + 77) * y * .92, .8 + rnd(i) * 1.3, PINK); }
    c.globalAlpha = night; P.forEach(function (p) { dot(c, p[0], p[1], 4.5, GOLD); }); c.strokeStyle = GOLD; seg(c, P[0], P[1], E(t, 13, 14)); seg(c, P[1], P[2], E(t, 14, 15)); seg(c, P[2], P[0], E(t, 15, 16)); c.globalAlpha = 1;
  } };

  /* 10. The vessel: first empty, then full of gold */
  var PROF = [[0, .2], [.03, .215], [.06, .16], [.16, .125], [.24, .15], [.34, .27], [.46, .355], [.58, .36], [.7, .3], [.82, .205], [.92, .13], [.96, .135], [1, .165]];
  var wide = function (v) { v = cl(v); var i = 1; while (PROF[i][0] < v) i++; var a = PROF[i - 1], b = PROF[i], k = (v - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k) * .5 + k * .5; return mix(a[1], b[1], k); };
  var HEAVY = ['should', 'hurry', 'prove it', 'later', 'perfect', 'please', 'not yet', 'too much', 'alone', 'someday'];
  S.vessel = { end: 17, draw: function (c, w, h, t) {
    var H = min(h * .52, w * .98), x0 = w / 2, y0 = h * .165, i, v, at = function (v, s) { return [x0 + s * wide(v) * H, y0 + v * H]; };
    var outline = function (to) { c.beginPath(); for (v = 0; v <= to; v += .01) { var p = at(v, -1); c[v ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.stroke(); c.beginPath(); for (v = 0; v <= to; v += .01) { p = at(v, 1); c[v ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.stroke(); };
    var body = function () { c.beginPath(); for (v = 0; v <= .93; v += .01) c.lineTo(at(v, 1)[0], at(v, 1)[1]); for (v = .93; v >= 0; v -= .01) c.lineTo(at(v, -1)[0], at(v, -1)[1]); c.closePath(); };
    /* what she carries floats up and leaves */
    for (i = 0; i < 130; i++) {
      var v0 = .3 + .58 * Math.pow(rnd(i), .8), u0 = (rnd(i + 300) - .5) * 1.7, a = E(t, .8 + rnd(i) * 1.2, 1.8 + rnd(i) * 1.2), go = E(t, 3.4 + (v0 - .3) * 3.4 + rnd(i + 9) * .6, 6.4 + (v0 - .3) * 3.4 + rnd(i + 9) * .6);
      var vv = v0 - go * (v0 + .32 + rnd(i + 60) * .2), squeeze = vv > .02 ? wide(vv) : .12 + (.02 - vv) * (.6 + rnd(i)), x = x0 + u0 * squeeze * H * .86 + sin(t * 1.3 + i) * 3, yy = y0 + vv * H + cos(t * 1.1 + i) * 3;
      c.globalAlpha = a * (1 - E(go, .74, 1)) * .8; if (c.globalAlpha <= .01) continue;
      var heavy = own('words', HEAVY); if (i < heavy.length) word(c, heavy[i], x0 + (x - x0) * .55, yy, max(15, H * .036), BLUSH, 'center', '500 ' + max(15, H * .036) + 'px Montserrat'); else dot(c, x, yy, 2 + rnd(i + 5) * 4, TAUPE);
    }
    /* gold comes in from above */
    var fill = E(t, 9, 14.6), level = mix(.93, .1, fill); c.globalAlpha = 1;
    if (t > 8.4) {
      for (i = 0; i < 90; i++) { var life = ((t * .42 + rnd(i)) % 1), born = t - life / .42; if (born < 8.2 || born > 16 && i % 3) continue;
        var top = -.34, vy = mix(top, max(level, 0), life * life), sp = vy < .1 ? .1 + (.1 - vy) * .5 : .09; c.globalAlpha = E(life, 0, .2); dot(c, x0 + sin(life * 9 + i) * sp * H * (rnd(i + 3) * .9 + .1), y0 + vy * H, 1.5 + rnd(i + 8) * 2.6, GOLD); }
      c.globalAlpha = 1; c.save(); body(); c.clip(); var ly = y0 + level * H, g = c.createLinearGradient(0, ly, 0, y0 + H); g.addColorStop(0, GOLD); g.addColorStop(1, DEEP); c.fillStyle = g; c.beginPath(); c.moveTo(0, h);
      for (i = -40; i <= 40; i++) c.lineTo(x0 + i / 40 * H * .4, ly + sin(i * .32 + t * 2.4) * H * .008 * (1 + 1.2 * (1 - fill))); c.lineTo(w, h); c.closePath(); c.fill();
      for (i = 0; i < 40; i++) { v = .95 - ((t * .05 + rnd(i)) % 1) * .9; if (v > level + .02) { c.globalAlpha = .5; dot(c, x0 + (rnd(i + 50) - .5) * 1.6 * wide(v) * H, y0 + v * H, 1 + rnd(i) * 2.4, IVORY); } } c.restore(); c.globalAlpha = 1;
    }
    /* and when she is full, it flows over to others */
    if (t > 14.4) for (i = 0; i < 70; i++) { life = ((t * .2 + rnd(i + 500)) % 1); born = t - life / .2; if (born < 14.3) continue; var s = i % 2 ? 1 : -1, out = Math.pow(life, .8); c.globalAlpha = (1 - E(life, .7, 1)) * .95; dot(c, x0 + s * (.19 + out * (.12 + rnd(i) * .5)) * H, y0 + (.01 - sin(min(1, life * 3) * Math.PI) * .05 * rnd(i + 2) + life * life * 1.02) * H, 1.6 + rnd(i + 7) * 2.8, GOLD); }
    c.globalAlpha = 1; c.strokeStyle = GOLD; c.lineWidth = 2.4; c.lineCap = 'round'; outline(E(t, .1, 2)); if (t > 1.8) { c.globalAlpha = E(t, 1.8, 2.4); c.beginPath(); c.moveTo(at(1, -1)[0], y0 + H); c.lineTo(at(1, 1)[0], y0 + H); c.stroke(); c.beginPath(); c.ellipse(x0, y0, .2 * H, .022 * H, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  } };

  /* 11. The Master Vessel, from Leo's own drawing: open above, open below, and you in the narrow middle */
  S.master = { end: 24, draw: function (c, w, h, t) {
    var H = min(h * .335, w * .64), x0 = w / 2, y0 = h * .375, i, k, NECK = .2;
    var half = function (v) { v = Math.abs(v); return v < NECK ? .08 : .08 + (v - NECK) / (1 - NECK) * .62; };
    var down = E(t, 5, 10), up = E(t, 11.5, 16.5), both = E(t, 17, 20);
    /* the light that stays behind, first below, then above */
    var cone = function (sgn, a) { if (a <= 0) return; var g = c.createLinearGradient(0, y0 - sgn * NECK * H, 0, y0 + sgn * H); g.addColorStop(0, fade(GOLD, 0)); g.addColorStop(.34, fade(GOLD, .6 * a)); g.addColorStop(1, fade(GOLD, .04 * a)); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - .08 * H, y0 - sgn * NECK * H); c.lineTo(x0 - .08 * H, y0 + sgn * NECK * H); c.lineTo(x0 - .7 * H, y0 + sgn * H); c.lineTo(x0 + .7 * H, y0 + sgn * H); c.lineTo(x0 + .08 * H, y0 + sgn * NECK * H); c.lineTo(x0 + .08 * H, y0 - sgn * NECK * H); c.closePath(); c.fill(); };
    var pulse = .88 + .12 * sin(t * 1.2); cone(1, E(t, 7.5, 11) * pulse); cone(-1, E(t, 14, 17.5) * pulse);
    /* everything that moves through: loose and pale when it comes, gold once it has been through you */
    for (i = 0; i < 420; i++) {
      var dir = i % 2 ? 1 : -1, speed = .11 + rnd(i) * .05, begin = dir > 0 ? 4 : 10.5, trip = (t - begin) * speed - rnd(i + 40) * .75; if (trip < 0) continue;
      var stop = dir > 0 ? 11.5 : 17.5, round = Math.floor(trip), born = begin + (round + rnd(i + 40) * .75) / speed; if (born > stop && born < 18) continue;
      var q = (trip - round) * 2 - 1, v = dir * (q < 0 ? -1 : 1) * Math.pow(Math.abs(q), .72), through = E(q, -.12, .1);
      var angle = rnd(i + 80) * TAU + t * (.35 + .3 * through) * dir, u = sin(angle) * mix(1, .3 + .7 * rnd(i + 120), .8), depth = .5 + .5 * cos(angle);
      var mess = (1 - through) * (1 - both * .7), x = x0 + u * half(v) * H * .93 + mess * sin(t * 2.2 + i * 1.7) * half(v) * H * .1, y = y0 + v * H + mess * cos(t * 1.9 + i) * H * .015;
      c.globalAlpha = E(1 - Math.abs(q), 0, .12) * mix(.4, 1, depth) * mix(.75, 1, through); dot(c, x, y, (1.1 + rnd(i + 160) * 2.3) * mix(.8, 1.25, through * depth) * H / 300, through > .5 ? GOLD : mix(0, 1, both) > .6 ? PINK : BLUSH);
    }
    /* the lines, drawn from you outwards */
    var o = E(t, .2, 3); c.globalAlpha = 1; c.strokeStyle = GOLD; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round';
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { var n = min(1, o * 4), m = cl((o - .25) / .75); c.beginPath(); c.moveTo(x0 + sx * .08 * H, y0); c.lineTo(x0 + sx * .08 * H, y0 + sy * NECK * n * H); if (m > 0) c.lineTo(x0 + sx * mix(.08, .7, m) * H, y0 + sy * mix(NECK, 1, m) * H); c.stroke(); }); });
    /* you, and the circle around you */
    var a = E(t, 2.6, 4), b = E(t, 3.2, 4.8), beat = 1 + .025 * sin(t * 1.6);
    c.lineWidth = 1.8; c.strokeStyle = PINK; c.beginPath(); c.arc(x0, y0, .2 * H * beat, -Math.PI / 2, -Math.PI / 2 + TAU * a); c.stroke();
    c.strokeStyle = GOLD; c.beginPath(); c.arc(x0, y0, .41 * H * (2 - beat), -Math.PI / 2, -Math.PI / 2 - TAU * b, true); c.stroke();
    var name = own('center', ['you'])[0]; if (!S.master.you || S.master.you.text !== name) S.master.you = new Writer(name); S.master.you.draw(c, x0 + .225 * H, y0 + .03 * H, H * .14, PINK, cl((t - 3.6) / 1.4)); c.globalAlpha = 1;
  } };

  /* New movements for one page: window.MORE = function (k) { return { name: { end: 9, draw: function (c, w, h, t) {} } }; } */
  if (window.MORE) Object.assign(S, window.MORE({ cl: cl, mix: mix, E: E, rnd: rnd, fade: fade, tint: tint, dot: dot, ring: ring, seg: seg, word: word, own: own, TAU: TAU, GOLD: GOLD, DEEP: DEEP, DARK: DARK, EARTH: EARTH, TERRA: TERRA, BLUSH: BLUSH, PINK: PINK, TAUPE: TAUPE, IVORY: IVORY }));

  /* ---------- playing them ---------- */
  var one = function (q) { return document.querySelector(q); }, on = function (q, f) { if (one(q)) one(q).onclick = f; }, moveOf = function (i) { return S[slides[i].dataset.move || slides[i].id]; };
  var slides = [].slice.call(document.querySelectorAll('.slide')), now = -1, start = 0, raf = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches, calm = still;
  function paint(i, t) {
    var cv = slides[i].querySelector('canvas'), w = cv.clientWidth, h = cv.clientHeight, k = min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    var c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; cur = slides[i]; moveOf(i).draw(c, w, h, t);
  }
  function loop(ms) { raf = 0; if (now < 0 || document.hidden) return; if (!start) start = ms; paint(now, calm ? moveOf(now).end : (ms - start) / 1000); if (!calm) raf = requestAnimationFrame(loop); }
  function play(i, force) { if (i === now && !force) return; now = i; start = 0; if (force) calm = false; if (!raf) raf = requestAnimationFrame(loop); if (one('.count')) one('.count').textContent = (i + 1) + ' of ' + slides.length; }
  function go(i) { i = max(0, min(slides.length - 1, i)); slides[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
  /* V saves the movement on screen as a video: standing 1080 x 1920, or lying 1920 x 1080 when the address has ?wide */
  function film(done) {
    if (now < 0 || film.busy) return; if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { alert('This browser cannot save a video. Please try Chrome.'); return; }
    var i = now, lie = /[?&]wide/.test(location.search), w = lie ? 960 : 540, h = lie ? 540 : 960, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w * 2; cv.height = h * 2;
    var move = moveOf(i), back = getComputedStyle(slides[i]).backgroundColor, ink = getComputedStyle(slides[i]).color, h2 = slides[i].querySelector('h2:not(.hide)'), size = lie ? 36 : 38, lines = [], begin = 0;
    c.font = '700 ' + size + "px 'League Spartan'"; if (h2) h2.innerText.trim().split('\n').forEach(function (part) { part.trim().split(/\s+/).forEach(function (x, n) { var l = lines.length - 1; if (n && c.measureText(lines[l] + ' ' + x).width < w * .82) lines[l] += ' ' + x; else lines.push(x); }); });
    var kind = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].filter(function (k) { return MediaRecorder.isTypeSupported(k); })[0];
    var rec = new MediaRecorder(cv.captureStream(30), { mimeType: kind, videoBitsPerSecond: 12e6 }), parts = [], note = document.createElement('p'); film.busy = true; note.className = 'filming'; document.body.append(note);
    rec.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
    rec.onstop = function () { film.busy = false; note.remove(); var b = new Blob(parts, { type: kind.split(';')[0] }); if (typeof done === 'function') { done(b); return; } var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (document.body.dataset.name || slides[i].id) + (kind.indexOf('mp4') > 0 ? '.mp4' : '.webm'); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6e4); };
    (function next(ms) {
      begin = begin || ms; var t = (ms - begin) / 1000, was = cur; c.setTransform(2, 0, 0, 2, 0, 0); c.globalAlpha = 1; c.fillStyle = back; c.fillRect(0, 0, w, h); cur = slides[i]; c.save(); move.draw(c, w, h, t); c.restore(); cur = was;
      c.setTransform(2, 0, 0, 2, 0, 0); c.globalAlpha = E(t, .6, 2); lines.forEach(function (l, n) { word(c, l, w / 2, h * (lie ? .9 : .82) + (n - (lie ? lines.length - 1 : 0)) * size * 1.12, size, ink, 'center', '700 ' + size + "px 'League Spartan'"); }); c.globalAlpha = 1;
      note.textContent = 'Saving your video: ' + max(0, Math.ceil(move.end + 2.5 - t)) + ' seconds. Please keep this page open.'; if (rec.state === 'inactive') rec.start(500);
      if (t < move.end + 2.5) requestAnimationFrame(next); else rec.stop();
    })(performance.now());
  }
  window.MOVES = { film: film, paint: paint, go: go, stop: function () { now = -1; } };
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(slides.indexOf(e.target)); }); }, { threshold: .6 });
  var fonts = Promise.all(['100px Gistesy', "600 20px 'League Spartan'", "700 20px 'League Spartan'", '500 20px Montserrat'].map(function (f) { return document.fonts.load(f); })).catch(function () {});
  Promise.race([fonts, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () { slides.forEach(function (s) { io.observe(s); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !raf && now >= 0) raf = requestAnimationFrame(loop); });
  on('.again', function () { play(now, true); }); on('.next', function () { go(now + 1); }); on('.prev', function () { go(now - 1); }); on('.film', function () { film(); });
  var big = one('.big') || {}; if (!document.documentElement.requestFullscreen) big.hidden = true;
  big.onclick = function () { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
  document.addEventListener('fullscreenchange', function () { big.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; });
  addEventListener('keydown', function (e) {
    if (/INPUT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(ArrowRight|ArrowDown|PageDown)$/.test(e.key)) { e.preventDefault(); go(now + 1); }
    else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)) { e.preventDefault(); go(now - 1); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(now, true); }
    else if (e.key === 'v') film();
    else if (e.key === 'h') document.body.classList.toggle('bare');
  });
  if (one('form')) one('form').onsubmit = function (e) { e.preventDefault(); var v = this.querySelector('input').value.trim(); if (v) { S.write.set(v); play(now, true); } };
})();
