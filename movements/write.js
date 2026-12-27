/* Writes any sentence in Gistesy, stroke by stroke. Needs pen.js.
   var w = new Writer('this is my time.'); w.draw(ctx, x, baseline, size, colour, progress 0..1) */
window.Writer = function (text) {
  var font = function (s) { return s + "px Gistesy"; }, probe = document.createElement('canvas').getContext('2d');
  var self = this, strokes = [], total = 0;
  this.text = text;
  this.width = function (size) { probe.font = font(100); return probe.measureText(text).width * size / 100; };
  /* the letters reach a little outside their own width; this is what the eye sees */
  this.ink = function (size) { probe.font = font(100); var m = probe.measureText(text); return { left: -m.actualBoundingBoxLeft * size / 100, right: m.actualBoundingBoxRight * size / 100 }; };
  function build() {
    strokes = []; total = 0; probe.font = font(100);
    for (var i = 0; i < text.length; i++) {
      var g = window.PEN[text[i]];
      if (!g) { total += text[i] === ' ' ? .22 : .1; continue; }
      var x = probe.measureText(text.slice(0, i + 1)).width / 100 - g.w;
      g.s.forEach(function (s) {
        var pts = s.map(function (p) { return [p[0] + x, p[1]]; }), len = .02;
        for (var k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
        strokes.push({ p: pts, from: total, len: len }); total += len + .05; /* the pen lifts for a moment */
      });
    }
    self.length = total;
  }
  build();
  this.rebuild = build;
  var full = document.createElement('canvas'), layer = document.createElement('canvas');
  this.draw = function (c, x, y, size, colour, progress) {
    if (progress <= 0) return;
    var k = c.getTransform().a || 1, pad = size * .8, W = Math.ceil((this.width(size) + pad * 2) * k), H = Math.ceil(size * 2.4 * k), base = size * 1.4;
    var key = [text, size, colour, W].join();
    if (this.key !== key) {
      this.key = key; full.width = layer.width = W; full.height = layer.height = H;
      var f = full.getContext('2d'); f.scale(k, k); f.font = font(size); f.fillStyle = colour; f.fillText(text, pad, base);
    }
    if (progress >= 1) { c.drawImage(full, x - pad, y - base, W / k, H / k); return; }
    var l = layer.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H);
    l.setTransform(k * size, 0, 0, k * size, pad * k, base * k); l.lineWidth = .062; l.lineCap = l.lineJoin = 'round';
    var at = progress * total;
    strokes.forEach(function (s) {
      var left = Math.min(at - s.from, s.len); if (left <= 0) return;
      l.beginPath(); l.moveTo(s.p[0][0], s.p[0][1]); l.lineTo(s.p[0][0] + .001, s.p[0][1]);
      for (var i = 1; i < s.p.length && left > 0; i++) {
        var a = s.p[i - 1], b = s.p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || .0001, t = Math.min(1, left / d);
        l.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); left -= d;
      }
      l.stroke();
    });
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-in'; l.drawImage(full, 0, 0);
    c.drawImage(layer, x - pad, y - base, W / k, H / k);
  };
};
