/* Grafik SVG buatan sendiri (tanpa pustaka): donut, batang tren + garis rata-rata, batang horizontal */
var WARNA = { disimpan: '#126B36', dipakai: '#FFCA28', rusak: '#FB8C00', hilang: '#E53935' };
var Grafik = {
  donut: function (seg, tengah, label) {
    var total = seg.reduce(function (s, x) { return s + x.v; }, 0), r = 15.9155, c = 2 * Math.PI * r, off = 0;
    var s = '<svg viewBox="0 0 42 42" role="img" aria-label="' + h(label || 'Komposisi') + '"><circle cx="21" cy="21" r="' + r + '" fill="none" stroke="#EEF2F6" stroke-width="6.5"/>';
    if (total > 0) seg.forEach(function (x) {
      if (!x.v) return;
      var p = x.v / total * c, gap = seg.filter(function (y) { return y.v; }).length > 1 ? .5 : 0;
      s += '<circle cx="21" cy="21" r="' + r + '" fill="none" stroke="' + x.w + '" stroke-width="6.5" stroke-dasharray="' + Math.max(0, p - gap).toFixed(3) + ' ' + (c - Math.max(0, p - gap)).toFixed(3) + '" stroke-dashoffset="' + (-off + c / 4).toFixed(3) + '"><title>' + h(x.n + ': ' + x.v) + '</title></circle>';
      off += p;
    });
    s += '<text x="21" y="21" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="8" fill="#1E293B">' + h(tengah) + '</text>';
    s += '<text x="21" y="27" text-anchor="middle" font-family="Inter,sans-serif" font-size="3.4" fill="#64748B">' + h(label || '') + '</text></svg>';
    return s;
  },
  komposisi: function (k) {
    return [{ n: 'Disimpan', v: k.disimpan, w: WARNA.disimpan }, { n: 'Dipakai', v: k.dipakai, w: WARNA.dipakai }, { n: 'Rusak', v: k.rusak, w: WARNA.rusak }, { n: 'Hilang', v: k.hilang, w: WARNA.hilang }];
  },
  tren: function (data, rata) {
    var W = 340, H = 190, pad = { l: 8, r: 8, t: 26, b: 26 }, maks = Math.max(1, rata || 0, Math.max.apply(null, data.map(function (d) { return d.transaksi; })));
    var lebar = (W - pad.l - pad.r) / data.length, bw = Math.min(26, lebar * .62), skala = function (v) { return (H - pad.t - pad.b) * v / maks; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tren pengambilan per bulan">';
    data.forEach(function (d, i) {
      var x = pad.l + i * lebar + (lebar - bw) / 2, hh = skala(d.transaksi), y = H - pad.b - hh, akhir = i === data.length - 1;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(hh, d.transaksi ? 2 : 0).toFixed(1) + '" rx="4" fill="' + (akhir ? '#0D5229' : '#126B36') + '"><title>' + h(d.label + ' ' + d.tahun + ': ' + d.transaksi + ' transaksi (' + d.qty + ' unit)') + '</title></rect>';
      if (d.transaksi) s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="' + (akhir ? 700 : 500) + '" fill="#475569">' + d.transaksi + '</text>';
      s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="' + (akhir ? '#1E293B' : '#64748B') + '" font-weight="' + (akhir ? 700 : 400) + '">' + d.label + '</text>';
    });
    if (rata > 0) { var yr = H - pad.b - skala(rata); s += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + yr.toFixed(1) + '" y2="' + yr.toFixed(1) + '" stroke="#FFCA28" stroke-width="2" stroke-dasharray="5 4"/>'; }
    return s + '</svg>';
  },
  top: function (list) {
    var maks = Math.max.apply(null, [1].concat(list.map(function (x) { return x.transaksi; })));
    return '<ol class="top-list">' + list.map(function (x, i) {
      return '<li><span>' + (i + 1) + '. ' + h(x.nama) + '</span><b>' + x.transaksi + '×</b><div class="bar"><i style="width:' + Math.max(4, x.transaksi / maks * 100) + '%"></i></div></li>';
    }).join('') + '</ol>';
  },
  barStok: function (a) {
    var t = Math.max(1, a.total);
    return '<div class="bar-stok" role="img" aria-label="Disimpan ' + a.disimpan + ', dipakai ' + a.dipakai + ', rusak ' + a.rusak + ', hilang ' + a.hilang + '">' +
      [['d1', a.disimpan], ['d2', a.dipakai], ['d3', a.rusak], ['d4', a.hilang]].filter(function (x) { return x[1] > 0; }).map(function (x) { return '<i class="' + x[0] + '" style="width:' + (x[1] / t * 100) + '%"></i>'; }).join('') + '</div>';
  }
};
