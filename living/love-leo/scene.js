/* Two images from one idea: three triangles leave an opening in the middle, and you travel through it.
   love  = a greeting: dots, one triangle, three triangles, Leo's own photo, "Love, Leo"
   days  = the masterclass: every day draws one side, day four multiplies and opens into the light */
window.MORE = function (k) {
  var E = k.E, mix = k.mix, H = Math.sqrt(3) / 2, UP = [[0, -1], [H, .5], [-H, .5]], pens = {}, pics = {};
  var corners = function (x, y, R, turn) { return UP.map(function (u) { return [x + u[0] * R, y + u[1] * R * (turn || 1)]; }); };
  var path = function (c, P) { c.beginPath(); P.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); };
  var pen = function (text) { return pens[text] || (pens[text] = new Writer(text)); };
  var pic = function (name) { if (!pics[name]) { pics[name] = new Image(); pics[name].src = '/living/love-leo/' + name + '.jpg'; } return pics[name]; };
  /* one triangle becomes three, and those three become three again; steps = how far each multiplication is */
  function family(c, x, y, R, steps, glow) {
    var n = steps.length; while (n && steps[n - 1] <= 0) n--;
    if (!n) { path(c, corners(x, y, R)); if (glow) { var a = c.globalAlpha; c.globalAlpha = a * glow; c.fillStyle = k.GOLD; c.fill(); c.globalAlpha = a; } c.stroke(); return; }
    var p = steps[n - 1], rest = steps.slice(0, n - 1); UP.forEach(function (u) { family(c, x + u[0] * R * .5 * p, y + u[1] * R * .5 * p, R * mix(1, .5, p), rest, glow); });
  }
  /* three loose dots find their place */
  function dots(c, w, h, t, P, lit) {
    P.forEach(function (p, i) { var go = E(t, .7 + i * .15, 2.4 + i * .15), x = w * [.2, .84, .4][i], y = h * [.24, .34, .7][i];
      x = mix(x, p[0], go) + Math.sin(t * 1.3 + i * 2) * 9 * (1 - go); y = mix(y, p[1], go) + Math.cos(t * 1.1 + i) * 9 * (1 - go);
      c.globalAlpha = E(t, i * .15, .8 + i * .15) * lit; k.dot(c, x, y, 6 + Math.sin(t * 1.6 + i), k.GOLD); }); c.globalAlpha = 1;
  }
  /* the opening in the middle grows until it is wider than the screen */
  function travel(w, h, from, to, r0, e) {
    var x = mix(from[0], to[0], E(e, 0, .6)), y = mix(from[1], to[1], E(e, 0, .6)), far = 2.1 * Math.hypot(Math.max(to[0], w - to[0]), Math.max(to[1], h - to[1]));
    return { x: x, y: y, r: r0 * Math.pow(far / r0, e) };
  }
  var love = { end: 17, draw: function (c, w, h, t) {
    var wide = w / h > 1.05, im = pic(wide ? 'leo-wide' : 'leo-tall'); pic(wide ? 'leo-tall' : 'leo-wide');
    /* where the photo ends up; never higher than the picture allows, never lower than y 2680 */
    var bottom = wide ? 1150 : 2680, iw = wide ? 2300 : 1200, s = Math.max(wide ? h / 1150 : h / 2680, w / iw), left = wide ? w - iw * s : (w - iw * s) * .4, top = h - bottom * s, face = wide ? [1640, 660] : [560, 1930], hair = top + (wide ? 215 : 1510) * s;
    var goal = [left + face[0] * s, top + face[1] * s], B = Math.min(w * .43, h * .3), mid = [w / 2, h * .47], e = E(t, 9.2, 12.4), g = travel(w, h, mid, goal, B / 2, e), split = E(t, 5, 6.9), see = E(t, 7.2, 8.8), i;
    if (see > 0 && im.complete && im.naturalWidth) {
      /* always large enough, so the edge of the photo never shows inside the opening */
      var q = Math.max(s * mix(wide ? .66 : .8, 1, e), Math.min(g.x, g.r * H) / face[0], Math.min(w - g.x, g.r * H) / (iw - face[0]), Math.min(g.y, g.r / 2) / face[1], Math.min(h - g.y, g.r) / (bottom - face[1])) * (1.002 + .012 * E(t, 12, 20)); c.save(); c.globalAlpha = see; path(c, corners(g.x, g.y, g.r, -1)); c.clip();
      c.drawImage(im, g.x - face[0] * q, g.y - face[1] * q, im.naturalWidth * q, im.naturalHeight * q); c.restore();
    }
    c.strokeStyle = k.GOLD; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 2.4;
    if (e < 1) {
      var P = corners(mid[0], mid[1], B * .8);
      if (t < 5) { UP.forEach(function (u, i) { k.seg(c, P[i], P[(i + 1) % 3], E(t, 2.5 + i * .65, 3.3 + i * .65)); }); if (t > 4.3) { path(c, P); c.globalAlpha = .14 * E(t, 4.3, 5); c.fillStyle = k.GOLD; c.fill(); } }
      else family(c, g.x, g.y, e > 0 ? g.r * 2 : B * mix(.8, 1, split), [split], .14 * (1 - .4 * e));
      dots(c, w, h, t, P, 1 - E(t, 4.9, 5.7));
    }
    /* written by hand, on the wall beside or above the face */
    var name = k.own('sign', ['Love, Leo'])[0], W = pen(name), room = wide ? left + 1330 * s : w, size = Math.min(room * .8 / W.width(1), wide ? h * .34 : Math.max(hair, h * .1) * .5), x = (room - W.width(size)) / 2, y = wide ? h * .5 : hair * .6;
    W.draw(c, x, y, size, k.DARK, k.cl((t - 12.5) / 2.6));
    var m = E(t, 15, 16.2), z = size * .1; if (m > 0) { c.globalAlpha = m; c.strokeStyle = k.DEEP; c.lineWidth = 1.8; var px = room / 2, py = y + size * .52 + z; if (wide || py + z * 2 < hair + size) family(c, px, py, z * (1.6 + .06 * Math.sin(t * 1.4)), [m], .25); }
    c.globalAlpha = 1;
  } };
  var days = { end: 25, draw: function (c, w, h, t) {
    var B = Math.min(w * .4, h * .29), mid = [w / 2, h * .46], names = k.own('words', ['Why', 'Who', 'What']), last = k.own('last', ['Expression'])[0], starts = [2.4, 5.4, 8.4], i;
    var e = E(t, 17.4, 20.4), g = travel(w, h, mid, [w / 2, h / 2], B / 2, e), steps = [E(t, 12.4, 13.9), E(t, 13.8, 15.3), E(t, 15.2, 16.7)], light = E(t, 16.6, 17.9), gone = 1 - E(t, 11.9, 12.8), P = corners(mid[0], mid[1], B), side = [[2, 0], [0, 1], [1, 2]];
    if (light > 0) { path(c, corners(g.x, g.y, g.r, -1)); c.globalAlpha = light; c.fillStyle = k.PINK; c.fill(); c.globalAlpha = 1; }
    c.strokeStyle = k.GOLD; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 2.6;
    if (t < 12.4) {
      if (t > 10.4) { path(c, P); c.globalAlpha = .16 * E(t, 10.4, 11.6); c.fillStyle = k.GOLD; c.fill(); c.globalAlpha = 1; }
      side.forEach(function (s, i) { k.seg(c, P[s[0]], P[s[1]], E(t, starts[i], starts[i] + 1.5)); });
    } else if (e < 1) { c.lineWidth = mix(2.6, 1.7, steps[2]) + e * 1.5; family(c, g.x, g.y, g.r * 2, steps, .16); }
    dots(c, w, h, t, P, gone);
    /* the words stand along their own side */
    var size = Math.max(23, B * .19), gap = size * .55;
    names.forEach(function (n, i) { var a = E(t, starts[i] + .7, starts[i] + 1.6) * gone; if (!a) return; c.globalAlpha = a;
      var at = [[mid[0] - B * H / 2 - gap, mid[1] - B * .25, 'right'], [mid[0] + B * H / 2 + gap, mid[1] - B * .25, 'left'], [mid[0], mid[1] + B * .5 + size * 1.05, 'center']][i]; k.word(c, n, at[0], at[1], size, k.PINK, at[2]); });
    /* and below: which day it is */
    [0, 1, 2, 3].forEach(function (i) { var from = i < 3 ? starts[i] - .3 : 11.9, to = i < 2 ? starts[i + 1] - .7 : i < 3 ? 11.3 : 16.6, a = E(t, from, from + .6) * (1 - E(t, to, to + .5)); if (a) { c.globalAlpha = a; k.word(c, 'Day ' + (i + 1), w / 2, h * .86, Math.max(24, h * .035), k.GOLD, 'center'); } });
    c.globalAlpha = 1; var W = pen(last), big = Math.min(w * .84 / W.width(1), h * .3); W.draw(c, (w - W.width(big)) / 2, h * .53, big, k.DARK, k.cl((t - 20.1) / 2.9));
    var m = E(t, 22.8, 24.2); if (m > 0) { c.globalAlpha = m; c.strokeStyle = k.DEEP; c.lineWidth = 1.8; family(c, w / 2, h * .53 + big * .62, big * (.17 + .006 * Math.sin(t * 1.4)), [m], .25); }
    c.globalAlpha = 1;
  } };
  return { love: love, days: days };
};
