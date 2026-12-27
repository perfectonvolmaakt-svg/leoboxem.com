/* Live, own, impact: one life grows in three layers and then reaches further than itself */
window.MORE = function (k) {
  var tri = function (c, x, y, R, n) { /* a triangle that draws itself; n goes from 0 to 1 */
    var P = [0, 1, 2, 3].map(function (i) { var a = -Math.PI / 2 + i * k.TAU / 3; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
    [0, 1, 2].forEach(function (i) { k.seg(c, P[i], P[i + 1], k.cl(n * 3 - i)); }); return P;
  };
  return { layers: { end: 14, draw: function (c, w, h, t) {
    var R = Math.min(w * .5, h * .4), x = w / 2, y = h * .44, names = k.own('words', ['Live', 'Own', 'Impact']); c.lineCap = 'round';
    k.dot(c, x, y, (5 + 1.5 * Math.sin(t * 1.6)) * k.E(t, 0, 1), k.GOLD);
    [.3, .64, 1].forEach(function (s, i) {
      var from = 1.2 + i * 3, n = k.E(t, from, from + 2.2), glow = k.E(t, from + 1.8, from + 3) * (.8 + .2 * Math.sin(t * 1.2 - i)); if (n <= 0) return;
      var r = R * s, P; c.globalAlpha = .13 * glow; c.fillStyle = k.GOLD; c.beginPath(); for (var j = 0; j < 3; j++) { var a = -Math.PI / 2 + j * k.TAU / 3; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill();
      c.globalAlpha = 1; c.strokeStyle = k.GOLD; c.lineWidth = 2.4 - i * .3; P = tri(c, x, y, r, n);
      for (j = 0; j < 3; j++) { c.globalAlpha = k.E(n, j / 3, j / 3 + .15); k.dot(c, P[j][0], P[j][1], 5, k.GOLD); if (i) k.ring(c, P[j][0], P[j][1], 11, k.GOLD, 1.5); }
      c.globalAlpha = k.E(t, from + 1, from + 2.2); var size = Math.max(17, R * .085); k.word(c, names[i], x, y + r * .5 - size * .55, size, k.PINK);
    });
    c.strokeStyle = k.GOLD; c.lineWidth = 1.2; /* and it keeps going, out into the world */
    for (var i = 0; i < 4; i++) { var p = ((t - 10) * .13 + i / 4) % 1; if (t < 10 || (t - 10) * .13 < 1 - i / 4 && i) continue; c.globalAlpha = (1 - p) * .55 * k.E(t, 10, 11.5); tri(c, x, y, R * (1 + p * 1.5), 1); }
    c.globalAlpha = 1;
  } } };
};
