/* Ekspor laporan di peramban: CSV (bawaan), Excel (SheetJS) & PDF (jsPDF + AutoTable)
 * Pustaka Excel/PDF baru dimuat saat tombol ditekan, agar aplikasi tetap ringan. */
var Ekspor = {
  _skrip: {},
  muat: function (url) {
    if (this._skrip[url]) return this._skrip[url];
    return this._skrip[url] = new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = url; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = ok; s.onerror = function () { delete Ekspor._skrip[url]; gagal(new Error('Pustaka ekspor gagal dimuat. Periksa internet.')); };
      document.head.appendChild(s);
    });
  },
  namaFile: function (t, ext) { return 'AlatPromoAciro_' + t.judul.replace(/[^A-Za-z0-9]+/g, '_') + '_' + tglISO() + '.' + ext; },
  unduh: function (blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); },
  csv: function (t) {
    var esc = function (v) { v = v === null || v === undefined ? '' : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var isi = [t.kolom].concat(t.baris).map(function (r) { return r.map(esc).join(','); }).join('\r\n');
    this.unduh(new Blob(['﻿' + isi], { type: 'text/csv;charset=utf-8' }), this.namaFile(t, 'csv'));
    return Promise.resolve();
  },
  xlsx: function (t) {
    var self = this;
    return this.muat('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js').then(function () {
      var ws = XLSX.utils.aoa_to_sheet([[t.judul + ' — Alat Promo Aciro'], ['Periode: ' + fmtTgl(t.rentang.dari, false) + ' – ' + fmtTgl(t.rentang.sampai, false)], []].concat([t.kolom]).concat(t.baris));
      ws['!cols'] = t.kolom.map(function (k, i) { var m = k.length; t.baris.forEach(function (r) { m = Math.max(m, String(r[i] == null ? '' : r[i]).length); }); return { wch: Math.min(48, m + 2) }; });
      var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, t.judul.slice(0, 30));
      XLSX.writeFile(wb, self.namaFile(t, 'xlsx'));
    });
  },
  pdf: function (t) {
    var self = this;
    return this.muat('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js')
      .then(function () { return self.muat('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js'); })
      .then(function () { return self.logoPNG(); })
      .then(function (logo) {
        var doc = new window.jspdf.jsPDF({ orientation: t.kolom.length > 7 ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
        var W = doc.internal.pageSize.getWidth();
        doc.setFillColor(18, 107, 54); doc.rect(0, 0, W, 26, 'F');
        if (logo) doc.addImage(logo, 'PNG', 10, 4, 18, 18);
        doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('ALAT PROMO ACIRO', 32, 12);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text('Sistem Pencatatan Peralatan & Perlengkapan Promo Toko', 32, 18);
        doc.setTextColor(30, 41, 59); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(t.judul, 10, 36);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(100, 116, 139);
        doc.text('Periode: ' + fmtTgl(t.rentang.dari, false) + ' – ' + fmtTgl(t.rentang.sampai, false) + '   ·   Dicetak: ' + fmtTgl(tglISO() + ' ' + new Date().toTimeString().slice(0, 5)) + ' oleh ' + (Sesi.me ? Sesi.me.nama : '-'), 10, 42);
        doc.autoTable({ head: [t.kolom], body: t.baris.map(function (r) { return r.map(function (v) { return v === null || v === undefined ? '' : String(v); }); }), startY: 46, theme: 'grid',
          styles: { fontSize: 8, cellPadding: 1.8, textColor: [30, 41, 59] }, headStyles: { fillColor: [232, 245, 236], textColor: [18, 107, 54], fontStyle: 'bold' }, alternateRowStyles: { fillColor: [248, 250, 252] },
          didDrawPage: function () { doc.setFontSize(8); doc.setTextColor(148, 163, 184); doc.text('Halaman ' + doc.internal.getNumberOfPages(), W - 10, doc.internal.pageSize.getHeight() - 6, { align: 'right' }); } });
        doc.save(self.namaFile(t, 'pdf'));
      });
  },
  logoPNG: function () {
    return new Promise(function (ok) {
      var img = new Image(); img.onload = function () { try { var c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(img, 0, 0, 192, 192); ok(c.toDataURL('image/png')); } catch (e) { ok(null); } };
      img.onerror = function () { ok(null); }; img.src = './img/icon-192.png';
    });
  }
};
