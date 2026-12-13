/* =====================================================================
 * halaman.js — Kerangka (shell), layar login, semua halaman & form
 * Setiap halaman mendeklarasikan muat(q) dengan kunci data yang SAMA
 * dengan yang dipakai render → prefetch & _sesudah tepat sasaran.
 * ===================================================================== */

/* ---------- Kerangka aplikasi */
var Shell = {
  gambar: function () {
    var b = Sesi.boot; if (!b) return;
    var badge = b.badge || {}, menunggu = Sesi.pengelola() ? badge.menunggu : 0;
    var utama = b.menu.filter(function (m) { return m.utama; }), lain = b.menu.filter(function (m) { return !m.utama; });
    var jml = function (id) { return id === 'verifikasi' ? badge.menunggu : id === 'laporan-saya' ? badge.menunggu : id === 'lainnya' ? menunggu : 0; };
    $('#navbawah').innerHTML = utama.map(function (m) {
      var n = jml(m.id);
      return '<a href="#/' + m.id + '" data-nav="' + m.id + '">' + ikon(m.ikon) + '<span>' + h(m.label) + '</span>' + (n ? '<i class="bdg">' + n + '</i>' : '') + '</a>';
    }).join('');
    $('#sidebarNav').innerHTML = utama.filter(function (m) { return m.id !== 'lainnya'; }).concat(lain).map(function (m, i, arr) {
      var n = jml(m.id);
      return (i > 0 && !arr[i - 1].utama !== !m.utama ? '<div class="pisah"></div>' : '') + '<a href="#/' + m.id + '" data-nav="' + m.id + '">' + ikon(m.ikon) + '<span>' + h(m.label) + '</span>' + (n ? '<i class="bdg">' + n + '</i>' : '') + '</a>';
    }).join('') + '<div class="pisah"></div><a href="#/lainnya" data-nav="lainnya">' + ikon('user') + '<span>Akun & Lainnya</span></a>';
    $('#tbAvatar').textContent = inisial(b.me.nama);
    $('#tbAvatar').title = b.me.nama + ' (' + b.me.role + ')';
    $('#tbTitik').hidden = !((badge.habis || 0) + (badge.menipis || 0) + (menunggu || 0));
    $('#sbNama').textContent = b.me.nama; $('#sbPeran').textContent = labelPeran(b.me.role);
    if (Router.cur) Shell.aktif(null);
  },
  aktif: function (navId, def, r) {
    if (navId) this._nav = navId; else navId = this._nav;
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-nav') === navId); });
    if (!def) return;
    var judul = typeof def.judul === 'function' ? def.judul(r) : def.judul;
    $('#tbJudul').textContent = judul || 'Alat Promo Aciro';
    $('#tbSub').textContent = def.sub === undefined ? 'Alat Promo Aciro' : def.sub;
    $('#tbSub').hidden = !$('#tbSub').textContent;
    document.title = (judul ? judul + ' · ' : '') + 'Alat Promo Aciro';
    var kembali = typeof def.kembali === 'function' ? def.kembali(r) : def.kembali;
    $('#tbKembali').hidden = !kembali; $('#tbMark').hidden = !!kembali;
    $('#tbKembali').onclick = function () { if (history.length > 1 && document.referrer !== undefined && Router._riwayat > 1) history.back(); else Router.ke(kembali); };
    var fab = def.fab ? def.fab(r) : null, f = $('#fab');
    if (fab) { f.hidden = false; f.className = 'fab' + (fab.bulat ? ' bulat' : ''); f.innerHTML = ikon(fab.ikon || 'plus') + (fab.bulat ? '' : '<span>' + h(fab.label) + '</span>'); f.setAttribute('aria-label', fab.label); f.onclick = fab.aksi; }
    else f.hidden = true;
  }
};
Router._riwayat = 0;
function labelPeran(r) { return { PEMBUAT: 'Pembuat', ADMIN: 'Admin', STAFF: 'Staff' }[r] || r; }
function bdgPeran(r) { return '<span class="bdg ' + String(r).toLowerCase() + '">' + labelPeran(r) + '</span>'; }

/* ---------- Layar login & aplikasi */
var Layar = {
  login: function (pesan) {
    Sheet.tutupSemua();
    $('#layarApp').hidden = true; $('#layarLogin').hidden = false;
    document.title = 'Masuk · Alat Promo Aciro';
    var g = $('#loginGalat'); g.hidden = !pesan; if (pesan) $('#loginGalatTeks').textContent = pesan;
    $('#loginKonfig').hidden = Konfig.siap();
    $('#inPin').value = '';
    setTimeout(function () { $('#inUser').focus(); }, 50);
    API.hangatkan('login');
  },
  app: function () { $('#layarLogin').hidden = true; $('#layarApp').hidden = false; }
};
function pasangLogin() {
  var user = $('#inUser'), pin = $('#inPin'), btn = $('#btnMasuk'), form = $('#formLogin');
  user.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pin.focus(); } });
  pin.addEventListener('input', function () { pin.value = pin.value.replace(/\D/g, '').slice(0, 6); });
  $('#btnMata').addEventListener('click', function () {
    var lihat = pin.type === 'password'; pin.type = lihat ? 'text' : 'password';
    this.innerHTML = ikon(lihat ? 'eyeOff' : 'eye'); this.setAttribute('aria-label', lihat ? 'Sembunyikan PIN' : 'Tampilkan PIN'); pin.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var g = $('#loginGalat');
    if (!user.value.trim()) { user.focus(); return; }
    if (!/^\d{4,6}$/.test(pin.value)) { g.hidden = false; $('#loginGalatTeks').textContent = 'PIN harus 4–6 digit angka.'; pin.focus(); return; }
    g.hidden = true;
    sibuk(btn, Sesi.masuk(user.value.trim(), pin.value)).then(function () {
      pin.value = ''; Layar.app();
      var tujuan = bacaLokal('apa_hal') || '#/beranda';
      if (location.hash !== tujuan) location.replace(tujuan); else Router.tampilkan();
      setelahShell();
      toast('Selamat datang, ' + Sesi.me.nama.split(' ')[0] + '!');
    }).catch(function (er) {
      g.hidden = false; $('#loginGalatTeks').textContent = er.message;
      g.classList.remove('goyang'); void g.offsetWidth; g.classList.add('goyang');
      pin.value = ''; pin.focus();
    });
  });
}

/* ---------- Simpan (tulis) + baca ulang data halaman dalam 1 panggilan */
function simpan(btn, aksi, payload, o) {
  o = o || {};
  var cur = Router.cur, def = cur && Halaman[cur.kunci], sesudah = [['auth.boot', {}]], dilihat = {};
  if (def && def.muat) sesudah = sesudah.concat(def.muat(cur.q, cur.param));
  sesudah = sesudah.concat(o.juga || []).filter(function (x) { var k = Data.kunci(x[0], x[1]); if (dilihat[k]) return false; dilihat[k] = 1; return true; }).slice(0, 6);
  return sibuk(btn, T(aksi, payload, { sesudah: sesudah })).then(function (data) {
    if (o.sheet) o.sheet.tutup(true);
    if (o.centang !== false) centang();
    if (o.pesan) toast(typeof o.pesan === 'function' ? o.pesan(data) : o.pesan);
    if (o.ke) Router.ke(typeof o.ke === 'function' ? o.ke(data) : o.ke); else Router.muatUlang();
    return data;
  }, function (er) { tampilGalat(o.root || (o.sheet && o.sheet.el) || document.body, er); return null; });
}
function kosongHTML(judul, pesan, tombol) {
  return '<div class="kosong"><div class="ilus"><img src="./img/logo.svg" alt=""></div><h4>' + h(judul) + '</h4><p>' + h(pesan) + '</p>' + (tombol || '') + '</div>';
}
function namaDepan() { return Sesi.me ? String(Sesi.me.nama).split(' ')[0] : ''; }

/* =====================================================================
 * 1. BERANDA
 * ===================================================================== */
Router.daftar('beranda', {
  judul: 'Beranda', kerangka: 'beranda',
  muat: function () { return [['dash.data', {}]]; },
  fab: function () { return { label: 'Pasang promo', ikon: 'plus', bulat: true, aksi: function () { bukaFormPromo(); } }; },
  render: function (ctx) {
    return Q('dash.data', {}).then(function (d) {
      if (ctx.basi()) return;
      var k = d.komposisi, b = d.badge || {}, pengelola = Sesi.pengelola();
      var s = '<div class="salam"><h2>Halo, ' + h(namaDepan()) + ' 👋 ' + bdgPeran(Sesi.peran()) + '</h2><p>' + hariIni() + '</p></div>';
      s += bannerPasang();
      s += '<div class="grid-stat">' +
        stat('#/alat', 't-hijau', 'box', k.disimpan, 'Unit Disimpan') + stat('#/promo', 't-kuning', 'store', k.dipakai, 'Unit Dipakai') +
        stat('#/alat', 't-oranye', 'alert', k.rusak + k.hilang, 'Rusak/Hilang') + stat('#/perlengkapan', 't-merah', 'cart', (b.habis || 0) + (b.menipis || 0), 'Perlengkapan Menipis/Habis') + '</div>';
      var bagian = [];
      if (b.habis) bagian.push(b.habis + ' perlengkapan habis');
      if (b.menipis) bagian.push(b.menipis + ' menipis');
      if (b.menunggu) bagian.push(b.menunggu + ' laporan menunggu' + (pengelola ? ' verifikasi' : ''));
      if (bagian.length) s += '<a class="strip" href="' + (b.menunggu ? (pengelola ? '#/verifikasi' : '#/laporan-saya') : '#/perlengkapan') + '">' + ikon('promo') + '<span>' + h(bagian.join(' · ')) + '</span>' + ikon('chevR') + '</a>';
      s += '<div class="kartu" style="margin-top:16px"><div class="kartu-h"><h3>Komposisi Status Alat</h3><small>Total ' + angka(k.total) + ' unit</small></div><div class="donut-wrap">' +
        Grafik.donut(Grafik.komposisi(k), angka(k.total), 'Unit') + '<div class="legenda">' +
        leg(WARNA.disimpan, 'Disimpan', k.disimpan) + leg(WARNA.dipakai, 'Dipakai', k.dipakai) + leg(WARNA.rusak, 'Rusak', k.rusak) + leg(WARNA.hilang, 'Hilang', k.hilang) + '</div></div></div>';
      s += '<div class="bagian-h"><h3>Promo Aktif Terbaru</h3><a href="#/promo">Lihat Semua</a></div>';
      s += d.promoTerbaru.length ? '<div class="gulir-x">' + d.promoTerbaru.map(function (p) {
        return '<a class="kartu-foto" href="#/promo/' + encodeURIComponent(p.id) + '">' + fotoHTML(p.foto, '', p.nama) + '<div class="badan"><h4>' + h(p.nama) + '</h4><div class="baris-meta"><span class="chip lokasi">' + ikon('pin') + h(p.lokasi) + '</span><span>' + fmtTglPendek(p.mulai) + '</span></div></div></a>';
      }).join('') + '</div>' : '<div class="kartu">' + kosongHTML('Belum ada promo aktif', 'Yuk pasang promo pertama!', '<button class="btn utama" data-aksi="promoBaru">' + ikon('plus') + ' Pasang Promo</button>') + '</div>';
      if (d.perlengkapanPerhatian.length) {
        s += '<div class="bagian-h"><h3>Perlu Perhatian</h3><a href="#/perlengkapan">Perlengkapan</a></div><div class="kartu"><ul class="daftar">' + d.perlengkapanPerhatian.map(function (x) {
          return '<li><div class="tile ' + (x.status === 'HABIS' ? 't-merah' : 't-oranye') + '">' + ikon('cart') + '</div><div class="badan"><b>' + h(x.nama) + '</b><small>' + (x.saldo === null ? 'Ditandai habis' : 'Sisa ' + angka(x.saldo) + ' ' + h(x.satuan || '')) + '</small></div><span class="bdg ' + x.status.toLowerCase() + '">' + x.status + '</span></li>';
        }).join('') + '</ul></div>';
      }
      ctx.el.innerHTML = s;
    });
  },
  aksi: { promoBaru: function () { bukaFormPromo(); }, pasang: function () { Pasang.jalankan(); }, tutupPasang: function (ctx) { simpanLokal('apa_tutup_pasang', '1'); Router.segarkanDiam(); } }
});
function stat(href, t, i, n, label) { return '<a class="stat" href="' + href + '"><div class="tile ' + t + '">' + ikon(i) + '</div><b>' + angka(n) + '</b><span>' + h(label) + '</span></a>'; }
function leg(w, n, v) { return '<div><i style="background:' + w + '"></i><span>' + h(n) + '</span><b>' + angka(v) + '</b></div>'; }
function bannerPasang() {
  if (Pasang.terpasang() || bacaLokal('apa_tutup_pasang') || (!Pasang.prompt && !Pasang.ios())) return '';
  return '<div class="pasang-banner"><img src="./img/icon-192.png" alt=""><div><b>Pasang di layar utama</b>Buka lebih cepat seperti aplikasi.</div><button class="btn hijau kecil" data-aksi="pasang">Pasang</button><button class="ikon-btn" data-aksi="tutupPasang" aria-label="Tutup" style="color:var(--muted)">' + ikon('x') + '</button></div>';
}

/* =====================================================================
 * 2. PROMO
 * ===================================================================== */
Router.daftar('promo', {
  judul: 'Promo Aktif',
  muat: function () { return [['promo.list', { status: hst('promo', { tab: 'AKTIF' }).tab }]]; },
  fab: function () { return { label: 'Promo', ikon: 'plus', aksi: function () { bukaFormPromo(); } }; },
  render: function (ctx) {
    var st = hst('promo', { tab: 'AKTIF', cari: '' });
    return Q('promo.list', { status: st.tab }).then(function (list) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="segmen"><button data-aksi="tab" data-v="AKTIF" class="' + (st.tab === 'AKTIF' ? 'aktif' : '') + '">' + ikon('promo') + ' Aktif</button><button data-aksi="tab" data-v="SELESAI" class="' + (st.tab === 'SELESAI' ? 'aktif' : '') + '">' + ikon('history') + ' Selesai</button></div>' +
        '<div class="cari">' + ikon('search') + '<input type="search" id="cariPromo" placeholder="Cari nama promo atau lokasi…" value="' + h(st.cari) + '" aria-label="Cari promo"></div><div id="daftarPromo" class="daftar-kartu"></div>';
      var gambar = function () {
        var q = st.cari.toLowerCase(), f = list.filter(function (p) { return !q || (p.nama + ' ' + p.lokasi + ' ' + p.ringkasAlat).toLowerCase().indexOf(q) >= 0; });
        $('#daftarPromo', ctx.el).innerHTML = f.length ? f.map(kartuPromo).join('') :
          (q ? kosongHTML('Tidak ditemukan', 'Tidak ada promo yang cocok dengan "' + st.cari + '".') : st.tab === 'AKTIF'
            ? kosongHTML('Belum ada promo aktif', 'Yuk pasang promo pertama!', '<button class="btn utama" data-aksi="baru">' + ikon('plus') + ' Pasang Promo</button>')
            : kosongHTML('Belum ada promo selesai', 'Promo yang diselesaikan akan muncul di sini.'));
        pasangFoto(ctx.el);
      };
      gambar();
      $('#cariPromo', ctx.el).addEventListener('input', debounce(function (e) { st.cari = e.target.value; gambar(); }, 120));
    });
  },
  aksi: {
    tab: function (ctx, t) { hst('promo').tab = t.getAttribute('data-v'); Router.tampilkan({ diam: true }); },
    buka: function (ctx, t) { Router.ke('#/promo/' + encodeURIComponent(t.getAttribute('data-id'))); },
    baru: function () { bukaFormPromo(); }
  }
});
function kartuPromo(p) {
  return '<div class="kartu klik kartu-promo" data-aksi="buka" data-id="' + h(p.id) + '" role="link" tabindex="0">' + fotoHTML(p.foto, '', p.nama) +
    '<div><h4>' + h(p.nama) + '</h4><div class="meta"><span class="chip lokasi">' + ikon('pin') + h(p.lokasi) + '</span><span>' + p.jumlahAlat + ' alat</span>' +
    (p.status === 'SELESAI' ? '<span class="bdg selesai">Selesai ' + fmtTglPendek(p.selesai) + '</span>' : '<span class="bdg aktif">Aktif</span>') + '</div>' +
    '<div class="muted" style="font-size:13px;margin-top:6px">Sejak ' + fmtTgl(p.mulai, false) + '</div></div><span class="chev">' + ikon('chevR') + '</span></div>';
}

/* ---------- Detail promo */
Router.daftar('promo/:', {
  judul: 'Detail Promo', kerangka: 'detail', nav: 'promo', kembali: '#/promo',
  muat: function (q, param) { return [['promo.detail', { id: param[0] }]]; },
  render: function (ctx) {
    return Q('promo.detail', { id: ctx.param[0] }).then(function (p) {
      if (ctx.basi()) return;
      ctx.data = p;
      var aktif = p.status === 'AKTIF';
      var s = '<div class="hero">' + fotoHTML(p.foto ? p.foto.replace('sz=w800', 'sz=w1400') : '', '', p.nama) + '<div class="bawah"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span class="chip">' + ikon('pin') + h(p.lokasi) + '</span><span class="chip ' + (aktif ? 'aktif' : '') + '">' + (aktif ? '● AKTIF' : 'SELESAI') + '</span></div><h2>' + h(p.nama) + '</h2></div></div>';
      s += '<div class="kartu"><div class="kartu-h"><h3>Daftar Alat Dipakai</h3><small>' + p.items.length + ' item</small></div>';
      s += p.items.length ? '<ul class="daftar">' + p.items.map(function (it) {
        return '<li><div class="tile t-hijau">' + ikon(ikonAlat(it.kategori)) + '</div><div class="badan"><b>' + h(it.nama) + '</b><small>' + h(it.kode + (it.kategori ? ' · ' + it.kategori : '')) + '</small></div><span class="bdg dipakai" style="font-size:14px;padding:5px 12px">' + it.qty + ' ' + h(it.satuan) + '</span>' +
          (aktif ? '<button class="ikon-btn" data-aksi="lapor" data-kode="' + h(it.kode) + '" aria-label="Lapor rusak/hilang ' + h(it.nama) + '" style="color:var(--warning)">' + ikon('alert') + '</button>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted" style="margin:0">' + (aktif ? 'Tidak ada alat.' : 'Semua alat sudah kembali ke gudang.') + '</p>';
      s += '</div>';
      s += '<div class="kartu"><div class="kartu-h"><h3>Riwayat Perubahan</h3></div><ul class="garis-waktu">' + p.riwayat.map(function (r) {
        var w = r.aksi === 'EDIT_PROMO' ? 'kuning' : r.aksi === 'SELESAI_PROMO' ? 'abu' : r.aksi === 'LAPOR' ? 'oranye' : r.aksi === 'VERIFIKASI' ? 'merah' : '';
        return '<li class="' + w + '"><b>' + h(r.detail) + '</b><small>' + fmtTgl(r.waktu) + '</small></li>';
      }).join('') + '</ul></div>';
      s += '<div class="muted" style="font-size:13px;margin:12px 4px 80px">Dipasang oleh ' + h(p.oleh) + ' · ' + fmtTgl(p.mulai) + (p.selesai ? ' · Selesai ' + fmtTgl(p.selesai) : '') + '</div>';
      if (aktif) s += '<div class="kaki-aksi"><button class="btn" data-aksi="edit">' + ikon('edit') + ' Edit</button><button class="btn utama" data-aksi="selesai">' + ikon('checkC') + ' Selesai Promo</button></div>';
      ctx.el.innerHTML = s;
    });
  },
  aksi: {
    edit: function (ctx) { bukaFormPromo(ctx.data); },
    lapor: function (ctx, t) { var it = ctx.data.items.filter(function (x) { return x.kode === t.getAttribute('data-kode'); })[0]; bukaLapor({ kode: it.kode, nama: it.nama, satuan: it.satuan }, ctx.data.id); },
    selesai: function (ctx, t) {
      var p = ctx.data;
      konfirmasi({ judul: 'Selesaikan promo ini?', ikon: 'checkC', kuning: true, ya: 'Ya, selesai',
        pesanHTML: p.items.length ? '<p style="margin:0 0 8px">Alat berikut akan <b>kembali ke gudang</b>:</p><ul style="margin:0;padding-left:20px">' + p.items.map(function (i) { return '<li>' + h(i.nama) + ' × ' + i.qty + '</li>'; }).join('') + '</ul>' : '<p style="margin:0">Promo akan dipindah ke tab Selesai.</p>'
      }).then(function (ya) {
        if (!ya) return;
        simpan(t, 'promo.selesai', { id: p.id }, { pesan: 'Promo selesai. Alat kembali ke gudang.', juga: [['promo.list', { status: 'AKTIF' }], ['alat.list', {}], ['dash.data', {}]] });
      });
    }
  }
});
function ikonAlat(kat) { kat = String(kat || '').toLowerCase(); return kat.indexOf('frame') >= 0 ? 'frame' : kat.indexOf('display') >= 0 ? 'pole' : kat.indexOf('aksesoris') >= 0 ? 'layers' : 'tag'; }

/* ---------- Form pasang / edit promo */
function bukaFormPromo(promo) {
  var edit = !!promo;
  Q('alat.list', {}).then(function (alat) {
    var lama = {}; (promo && promo.items || []).forEach(function (i) { lama[i.kode] = i.qty; });
    var baris = edit ? promo.items.map(function (i) { return { kode: i.kode, qty: i.qty }; }) : [{ kode: '', qty: 1 }];
    var foto = null;   // {dataUrl, kb}
    var tersedia = function (kode) { var a = alat.filter(function (x) { return x.kode === kode; })[0]; return a ? a.disimpan + (lama[kode] || 0) : 0; };
    var sh = Sheet.buka({
      judul: edit ? 'Edit Promo' : 'Pasang Promo Baru', lencana: edit ? '<span class="bdg menunggu" style="margin-top:6px">Mode Edit</span>' : '',
      isi: '<form id="fPromo" novalidate>' +
        '<div class="fld"><label for="pNama">Nama Promo <span class="wajib">*</span></label><input class="in" id="pNama" data-f="nama_promo" maxlength="120" value="' + h(edit ? promo.nama : '') + '" placeholder="Contoh: Promo Natal & Tahun Baru" autofocus></div>' +
        '<div class="fld"><label for="pLok">Lokasi Pasang <span class="wajib">*</span></label><input class="in" id="pLok" data-f="lokasi_pasang" maxlength="120" value="' + h(edit ? promo.lokasi : '') + '" placeholder="Contoh: Rak 3, Kasir"></div>' +
        '<div class="fld"><span class="lbl">Foto Pemasangan ' + (edit ? '' : '<span class="wajib">*</span>') + '</span><div id="areaFoto"></div></div>' +
        '<div class="fld"><span class="lbl">Alat yang Dipakai <span class="wajib">*</span></span><div id="barisAlat" data-f="items"></div><button type="button" class="btn garis penuh" id="tambahAlat">' + ikon('plus') + ' Tambah Alat</button></div>' +
        '<div id="ringkasEdit"></div></form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanPromo">Simpan</button>'
    });
    var areaFoto = $('#areaFoto', sh.el), wadah = $('#barisAlat', sh.el);
    function gambarFoto() {
      var url = foto ? foto.dataUrl : (edit && promo.foto ? promo.foto : '');
      areaFoto.innerHTML = url ? '<div class="pratinjau"><img src="' + h(url) + '" alt="Pratinjau foto">' + (foto ? '<span class="bdg-kb">' + foto.kb + ' KB</span>' : '') + '<button type="button" class="btn kecil ulang" id="fotoUlang">' + ikon('refresh') + ' Foto Ulang</button></div>'
        : '<button type="button" class="unggah" id="ambilFoto" data-f="foto"><div><div class="tile">' + ikon('camera', 'lg') + '</div>Ambil Foto (Kamera Belakang)<div class="bantu" style="margin-top:4px">Otomatis dikompres agar cepat terkirim</div></div></button>';
      var b = $('#ambilFoto', sh.el) || $('#fotoUlang', sh.el);
      b.onclick = function () {
        pilihFoto(true).then(function (file) {
          if (!file) return;
          areaFoto.innerHTML = '<div class="unggah"><div><span class="putar" style="display:inline-block;width:28px;height:28px;border:3px solid var(--primary);border-right-color:transparent;border-radius:50%;animation:putar .7s linear infinite"></span><div style="margin-top:8px">Mengompres foto…</div></div></div>';
          return kompresFoto(file).then(function (f) { foto = f; gambarFoto(); });
        }).catch(function (er) { toast(er.message, 'galat'); gambarFoto(); });
      };
    }
    function gambarBaris() {
      wadah.innerHTML = baris.map(function (b, i) {
        var opsi = '<option value="">Pilih alat…</option>' + alat.map(function (a) {
          var dipilih = baris.some(function (x, j) { return j !== i && x.kode === a.kode; });
          return '<option value="' + h(a.kode) + '"' + (a.kode === b.kode ? ' selected' : '') + (dipilih ? ' disabled' : '') + '>' + h(a.nama) + ' (' + tersedia(a.kode) + ')</option>';
        }).join('');
        var t = b.kode ? tersedia(b.kode) : null;
        return '<div class="baris-alat" data-i="' + i + '"><select class="in" aria-label="Pilih alat">' + opsi + '</select>' + stepperHTML('qty' + i, b.qty, 1, t || undefined) +
          '<button type="button" class="ikon-btn hapus" aria-label="Hapus baris" data-hapus="' + i + '">' + ikon('trash') + '</button>' +
          '<div class="bantu">' + (b.kode ? 'Tersedia: ' + t + (lama[b.kode] ? ' (termasuk ' + lama[b.kode] + ' di promo ini)' : '') + (b.qty > t ? ' — <b style="color:var(--danger)">melebihi stok</b>' : '') : 'Pilih alat dari gudang') + '</div></div>';
      }).join('') || '<p class="bantu" style="margin:0 0 10px">Belum ada alat. Tekan Tambah Alat.</p>';
      gambarRingkas();
    }
    function gambarRingkas() {
      if (!edit) return;
      var baru = {}; baris.forEach(function (b) { if (b.kode) baru[b.kode] = (baru[b.kode] || 0) + (+b.qty || 0); });
      var semua = Object.keys(baru).concat(Object.keys(lama).filter(function (k) { return !(k in baru); }));
      var nama = function (k) { var a = alat.filter(function (x) { return x.kode === k; })[0]; return a ? a.nama : k; };
      var bagian = semua.filter(function (k) { return (baru[k] || 0) !== (lama[k] || 0); }).map(function (k) {
        var d = (baru[k] || 0) - (lama[k] || 0);
        return '<li><b>' + h(nama(k)) + '</b>: ' + (lama[k] || 0) + ' → ' + (baru[k] || 0) + ' · ' + (d < 0 ? (-d) + ' unit kembali ke gudang' : d + ' unit diambil dari gudang') + '</li>';
      });
      $('#ringkasEdit', sh.el).innerHTML = bagian.length ? '<div class="info-box">' + ikon('info') + '<div><b>Perubahan stok otomatis</b><ul>' + bagian.join('') + '</ul></div></div>' : '';
    }
    wadah.addEventListener('change', function (e) {
      var row = e.target.closest('.baris-alat'); if (!row || e.target.tagName !== 'SELECT') return;
      var b = baris[+row.getAttribute('data-i')]; b.kode = e.target.value; b.qty = Math.min(b.qty || 1, Math.max(1, tersedia(b.kode))); gambarBaris();
    });
    wadah.addEventListener('input', function (e) {
      var row = e.target.closest('.baris-alat'); if (!row || e.target.tagName !== 'INPUT') return;
      var b = baris[+row.getAttribute('data-i')]; b.qty = Math.max(1, +e.target.value || 1);
      var ket = $('.bantu', row); if (b.kode) { var t = tersedia(b.kode); ket.innerHTML = 'Tersedia: ' + t + (lama[b.kode] ? ' (termasuk ' + lama[b.kode] + ' di promo ini)' : '') + (b.qty > t ? ' — <b style="color:var(--danger)">melebihi stok</b>' : ''); }
      gambarRingkas();
    });
    wadah.addEventListener('click', function (e) { var x = e.target.closest('[data-hapus]'); if (!x) return; baris.splice(+x.getAttribute('data-hapus'), 1); gambarBaris(); });
    $('#tambahAlat', sh.el).onclick = function () { baris.push({ kode: '', qty: 1 }); gambarBaris(); var s = $$('.baris-alat select', sh.el).pop(); if (s) s.focus(); };
    gambarFoto(); gambarBaris();
    if (!alat.length) wadah.innerHTML = '<div class="info-box biru">' + ikon('info') + '<div>Belum ada data peralatan. ' + (Sesi.pengelola() ? 'Tambahkan dulu di menu <b>Alat</b>.' : 'Minta admin menambahkannya.') + '</div></div>';
    $('#simpanPromo', sh.el).onclick = function () {
      var nama = $('#pNama', sh.el).value.trim(), lokasi = $('#pLok', sh.el).value.trim();
      var items = baris.filter(function (b) { return b.kode; }).map(function (b) { return { kode: b.kode, qty: +b.qty }; });
      var er = null;
      if (!nama) er = { message: 'Nama promo wajib diisi.', fields: { nama_promo: 1 } };
      else if (!lokasi) er = { message: 'Lokasi pasang wajib diisi.', fields: { lokasi_pasang: 1 } };
      else if (!edit && !foto) er = { message: 'Foto pemasangan wajib diambil.', fields: { foto: 1 } };
      else if (!items.length) er = { message: 'Tambahkan minimal satu alat.', fields: { items: 1 } };
      else { var lebih = items.filter(function (i) { return i.qty > tersedia(i.kode); })[0]; if (lebih) er = { message: 'Jumlah melebihi stok tersedia.', fields: { items: 1 } }; }
      if (er) { tampilGalat(sh.el, er); return; }
      var payload = { nama: nama, lokasi: lokasi, items: items };
      if (edit) payload.id = promo.id;
      if (foto) payload.foto = foto.dataUrl;
      simpan(this, 'promo.simpan', payload, { sheet: sh, juga: [['promo.list', { status: 'AKTIF' }], ['dash.data', {}], ['alat.list', {}]],
        pesan: function (d) { var k = d.perubahan.reduce(function (s, c) { return s + c.kembali; }, 0); return edit ? 'Promo diperbarui' + (k ? ' · ' + k + ' unit kembali ke gudang' : '') + '.' : 'Promo dipasang!'; },
        ke: edit ? null : function (d) { if (d.detail) Data.c[Data.kunci('promo.detail', { id: d.id })] = { d: d.detail, t: Date.now(), h: hashData(d.detail) }; return '#/promo/' + encodeURIComponent(d.id); } });
    };
  }).catch(function (er) { toast(er.message, 'galat'); });
}

/* =====================================================================
 * 3. INVENTARIS PERALATAN
 * ===================================================================== */
Router.daftar('alat', {
  judul: 'Inventaris Peralatan',
  muat: function () { return [['alat.list', {}]]; },
  fab: function () { return Sesi.pengelola() ? { label: 'Peralatan', ikon: 'plus', aksi: function () { bukaFormAlat(); } } : null; },
  render: function (ctx) {
    var st = hst('alat', { cari: '', kat: 'Semua' });
    return Q('alat.list', {}).then(function (list) {
      if (ctx.basi()) return;
      ctx.list = list;
      var kat = ['Semua'].concat(list.map(function (a) { return a.kategori || 'Umum'; }).filter(function (x, i, arr) { return arr.indexOf(x) === i; }).sort());
      if (kat.indexOf(st.kat) < 0) st.kat = 'Semua';
      ctx.el.innerHTML = '<div class="cari">' + ikon('search') + '<input type="search" id="cariAlat" placeholder="Cari nama alat atau kode (ALT-001)…" value="' + h(st.cari) + '" aria-label="Cari alat"></div>' +
        '<div class="chips">' + kat.map(function (k) { return '<button data-aksi="kat" data-v="' + h(k) + '" class="' + (k === st.kat ? 'aktif' : '') + '">' + h(k) + '</button>'; }).join('') + '</div><div id="daftarAlat" class="daftar-kartu"></div>';
      var gambar = function () {
        var q = st.cari.toLowerCase();
        var f = list.filter(function (a) { return (st.kat === 'Semua' || (a.kategori || 'Umum') === st.kat) && (!q || (a.nama + ' ' + a.kode).toLowerCase().indexOf(q) >= 0); });
        $('#daftarAlat', ctx.el).innerHTML = f.length ? f.map(kartuAlat).join('') : kosongHTML(list.length ? 'Tidak ditemukan' : 'Belum ada peralatan', list.length ? 'Coba kata kunci lain.' : (Sesi.pengelola() ? 'Tambahkan peralatan pertama dengan tombol + Peralatan.' : 'Minta admin menambahkan data peralatan.'));
      };
      gambar();
      $('#cariAlat', ctx.el).addEventListener('input', debounce(function (e) { st.cari = e.target.value; gambar(); }, 120));
    });
  },
  aksi: {
    kat: function (ctx, t) { hst('alat').kat = t.getAttribute('data-v'); Router.tampilkan({ diam: true }); },
    lokasi: function (ctx, t) { bukaLokasi(cariAlat(ctx, t)); },
    lapor: function (ctx, t) { bukaLapor(cariAlat(ctx, t)); },
    kelola: function (ctx, t) { bukaKelolaAlat(cariAlat(ctx, t)); }
  }
});
function cariAlat(ctx, t) { var k = t.getAttribute('data-kode'); return ctx.list.filter(function (a) { return a.kode === k; })[0]; }
function kartuAlat(a) {
  return '<div class="kartu"><div class="alat-h"><div><div class="kode">' + h(a.kode) + (a.kategori ? ' · ' + h(a.kategori) : '') + '</div><h4>' + h(a.nama) + '</h4></div><div class="total"><b>' + angka(a.total) + '</b><span>' + h(a.satuan) + ' total</span></div></div>' +
    Grafik.barStok(a) + '<div class="grid-status"><div class="st disimpan">Disimpan <b>' + a.disimpan + '</b></div><div class="st dipakai">Dipakai <b>' + a.dipakai + '</b></div><div class="st rusak">Rusak <b>' + a.rusak + '</b></div><div class="st hilang">Hilang <b>' + a.hilang + '</b></div></div>' +
    '<div class="aksi"><button class="btn garis" data-aksi="lokasi" data-kode="' + h(a.kode) + '"' + (a.dipakai ? '' : ' disabled') + '>Lihat Lokasi</button><button class="btn garis-oranye" data-aksi="lapor" data-kode="' + h(a.kode) + '"' + (a.disimpan + a.dipakai ? '' : ' disabled') + '>Lapor</button>' +
    (Sesi.pengelola() ? '<button class="btn hantu" data-aksi="kelola" data-kode="' + h(a.kode) + '">Kelola</button>' : '') + '</div></div>';
}
function bukaLokasi(a) {
  var sh = Sheet.buka({ judul: 'Lokasi ' + a.nama, sub: a.dipakai + ' ' + a.satuan + ' sedang dipakai', isi: kerangka() });
  Q('alat.lokasi', { kode: a.kode }).then(function (list) {
    sh.isi.innerHTML = list.length ? list.map(function (x) {
      return '<div class="kartu klik kartu-promo" data-id="' + h(x.promoId) + '">' + fotoHTML(x.foto, '', x.nama) + '<div><h4>' + h(x.nama) + '</h4><div class="meta"><span class="chip lokasi">' + ikon('pin') + h(x.lokasi) + '</span><span class="bdg dipakai">' + x.qty + ' ' + h(a.satuan) + '</span></div><div class="muted" style="font-size:13px;margin-top:6px">Sejak ' + fmtTgl(x.mulai, false) + '</div></div><span class="chev">' + ikon('chevR') + '</span></div>';
    }).join('') : kosongHTML('Tidak sedang dipakai', 'Semua unit ada di gudang.');
    pasangFoto(sh.el);
    sh.isi.onclick = function (e) { var k = e.target.closest('[data-id]'); if (k) { sh.tutup(); Router.ke('#/promo/' + encodeURIComponent(k.getAttribute('data-id'))); } };
  }).catch(function (er) { sh.isi.innerHTML = '<p class="pesan-galat">' + h(er.message) + '</p>'; });
}
function bukaLapor(a, promoId) {
  var sh = Sheet.buka({ judul: 'Lapor Rusak / Hilang', sub: a.nama, isi: kerangka() });
  Promise.all([Q('alat.lokasi', { kode: a.kode }), Q('alat.list', {})]).then(function (h2) {
    var lokasi = h2[0], info = h2[1].filter(function (x) { return x.kode === a.kode; })[0] || a, jenis = 'RUSAK', foto = null;
    var opsiAsal = '<option value="DISIMPAN"' + (promoId ? '' : ' selected') + (info.disimpan ? '' : ' disabled') + '>Gudang (tersedia ' + (info.disimpan || 0) + ')</option>' + lokasi.map(function (x) {
      return '<option value="P:' + h(x.promoId) + '"' + (x.promoId === promoId ? ' selected' : '') + '>Promo ' + h(x.nama) + ' — dipakai ' + x.qty + '</option>';
    }).join('');
    sh.isi.innerHTML = '<div class="segmen kecil rusak-hilang"><button type="button" data-v="RUSAK" class="aktif">' + ikon('wrench2') + ' Rusak</button><button type="button" data-v="HILANG">' + ikon('search') + ' Hilang</button></div>' +
      '<div class="fld"><label for="lAsal">Asal unit</label><select class="in" id="lAsal" data-f="asal">' + opsiAsal + '</select></div>' +
      '<div class="fld"><span class="lbl">Jumlah</span>' + stepperHTML('jumlah', 1, 1) + '</div>' +
      '<div class="fld"><label for="lKet">Keterangan</label><textarea class="in" id="lKet" maxlength="300" placeholder="Contoh: Kaca frame retak saat dilepas"></textarea></div>' +
      '<div class="fld"><span class="lbl">Foto bukti (opsional)</span><div id="lFoto"></div></div>' +
      '<div class="info-box biru">' + ikon('info') + '<div>Stok baru berubah setelah laporan <b>disetujui admin</b>.</div></div>';
    var maks = function () { var v = $('#lAsal', sh.el).value; if (v === 'DISIMPAN') return info.disimpan || 0; var p = lokasi.filter(function (x) { return 'P:' + x.promoId === v; })[0]; return p ? p.qty : 0; };
    var aturMaks = function () { var inp = $('[data-stepper] input', sh.el); inp.max = maks(); if (+inp.value > maks()) inp.value = Math.max(1, maks()); };
    aturMaks(); $('#lAsal', sh.el).onchange = aturMaks;
    $$('.segmen button', sh.el).forEach(function (b) { b.onclick = function () { jenis = b.getAttribute('data-v'); $$('.segmen button', sh.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); }; });
    var gambarFoto = function () {
      $('#lFoto', sh.el).innerHTML = foto ? '<div class="pratinjau" style="aspect-ratio:16/9"><img src="' + foto.dataUrl + '" alt=""><span class="bdg-kb">' + foto.kb + ' KB</span><button type="button" class="btn kecil ulang" id="lUlang">' + ikon('x') + ' Hapus</button></div>'
        : '<button type="button" class="unggah" id="lAmbil" style="min-height:90px"><div>' + ikon('camera') + ' Ambil foto</div></button>';
      if ($('#lUlang', sh.el)) $('#lUlang', sh.el).onclick = function () { foto = null; gambarFoto(); };
      if ($('#lAmbil', sh.el)) $('#lAmbil', sh.el).onclick = function () { pilihFoto(true).then(function (f) { return f && kompresFoto(f); }).then(function (f) { if (f) { foto = f; gambarFoto(); } }).catch(function (er) { toast(er.message, 'galat'); }); };
    };
    gambarFoto();
    sh.kaki = sh.kaki || null;
    var kaki = document.createElement('div'); kaki.className = 'sheet-kaki'; kaki.innerHTML = '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="kirimLapor">Kirim Laporan</button>';
    $('.sheet', sh.el).appendChild(kaki);
    $('#kirimLapor', sh.el).onclick = function () {
      var v = $('#lAsal', sh.el).value, qty = +$('[data-stepper] input', sh.el).value;
      if (!maks()) { tampilGalat(sh.el, { message: 'Tidak ada unit di asal yang dipilih.', fields: { asal: 1 } }); return; }
      if (qty < 1 || qty > maks()) { tampilGalat(sh.el, { message: 'Jumlah maksimal ' + maks() + '.', fields: { jumlah: 1 } }); return; }
      var payload = { kode: a.kode, jenis: jenis, qty: qty, asal: v === 'DISIMPAN' ? 'DISIMPAN' : 'DIPAKAI', promoId: v === 'DISIMPAN' ? '' : v.slice(2), keterangan: $('#lKet', sh.el).value };
      if (foto) payload.foto = foto.dataUrl;
      simpan(this, 'alat.lapor', payload, { sheet: sh, pesan: Sesi.pengelola() ? 'Laporan dibuat. Verifikasi di menu Verifikasi Laporan.' : 'Laporan terkirim, menunggu verifikasi admin.', juga: [['laporan.list', {}]] });
    };
  }).catch(function (er) { sh.isi.innerHTML = '<p class="pesan-galat">' + h(er.message) + '</p>'; });
}
function bukaKelolaAlat(a) {
  var sh = Sheet.buka({ judul: a.nama, sub: a.kode + ' · ' + a.total + ' ' + a.satuan, isi: '<div class="daftar-aksi">' +
    '<button data-k="edit">' + ikon('edit') + ' Edit data & tambah unit</button>' +
    (a.rusak + a.hilang ? '<button data-k="pulih">' + ikon('refresh') + ' Pulihkan unit rusak/hilang</button>' : '') +
    (a.rusak ? '<button data-k="hapus" class="bahaya">' + ikon('trash') + ' Hapus permanen unit rusak</button>' : '') + '</div>' });
  sh.isi.onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return; sh.tutup();
    var k = b.getAttribute('data-k');
    setTimeout(function () { if (k === 'edit') bukaFormAlat(a); else if (k === 'pulih') bukaPulihkan(a); else bukaHapusRusak(a); }, 190);
  };
}
function bukaFormAlat(a) {
  var edit = !!a;
  Q('alat.list', {}).then(function (list) {
    var kat = list.map(function (x) { return x.kategori; }).filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    var sh = Sheet.buka({ judul: edit ? 'Edit Peralatan' : 'Tambah Peralatan', sub: edit ? a.kode : 'Kode dibuat otomatis',
      isi: '<div class="fld"><label for="aNama">Nama alat <span class="wajib">*</span></label><input class="in" id="aNama" data-f="nama_alat" maxlength="80" value="' + h(edit ? a.nama : '') + '" placeholder="Contoh: Frame POP A4" autofocus></div>' +
        '<div class="dua-kolom" style="margin-bottom:16px"><div class="fld"><label for="aKat">Kategori</label><input class="in" id="aKat" list="dlKat" maxlength="40" value="' + h(edit ? a.kategori : '') + '" placeholder="Frame / Display"><datalist id="dlKat">' + kat.map(function (k) { return '<option value="' + h(k) + '">'; }).join('') + '</datalist></div>' +
        '<div class="fld"><label for="aSat">Satuan</label><input class="in" id="aSat" maxlength="20" value="' + h(edit ? a.satuan : 'unit') + '"></div></div>' +
        '<div class="fld"><span class="lbl">' + (edit ? 'Tambah unit baru ke gudang' : 'Stok awal (masuk ke gudang)') + '</span>' + stepperHTML(edit ? 'tambah_unit' : 'stok_awal', 0, 0) + (edit ? '<span class="bantu">Saat ini ' + a.total + ' ' + h(a.satuan) + ' (' + a.disimpan + ' di gudang). Isi 0 bila hanya mengubah data.</span>' : '') + '</div>' +
        '<div class="fld"><label for="aCat">Catatan</label><textarea class="in" id="aCat" maxlength="300">' + h(edit ? a.catatan || '' : '') + '</textarea></div>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanAlat">Simpan</button>' });
    $('#simpanAlat', sh.el).onclick = function () {
      var nama = $('#aNama', sh.el).value.trim(); if (!nama) { tampilGalat(sh.el, { message: 'Nama alat wajib diisi.', fields: { nama_alat: 1 } }); return; }
      var n = +$('[data-stepper] input', sh.el).value || 0;
      var p = { nama: nama, kategori: $('#aKat', sh.el).value, satuan: $('#aSat', sh.el).value, catatan: $('#aCat', sh.el).value };
      if (edit) { p.kode = a.kode; p.tambahUnit = n; } else p.stokAwal = n;
      simpan(this, 'alat.simpan', p, { sheet: sh, pesan: edit ? 'Data alat diperbarui.' : 'Peralatan ditambahkan.', juga: [['alat.list', {}], ['dash.data', {}]] });
    };
  });
}
function bukaPulihkan(a) {
  var dari = a.rusak ? 'RUSAK' : 'HILANG';
  var sh = Sheet.buka({ judul: 'Pulihkan Unit', sub: a.nama,
    isi: '<div class="segmen kecil rusak-hilang"><button type="button" data-v="RUSAK"' + (a.rusak ? '' : ' disabled') + ' class="' + (dari === 'RUSAK' ? 'aktif' : '') + '">Rusak → diperbaiki (' + a.rusak + ')</button><button type="button" data-v="HILANG"' + (a.hilang ? '' : ' disabled') + ' class="' + (dari === 'HILANG' ? 'aktif' : '') + '">Hilang → ditemukan (' + a.hilang + ')</button></div>' +
      '<div class="fld"><span class="lbl">Jumlah kembali ke gudang</span>' + stepperHTML('jumlah', 1, 1, a[dari.toLowerCase()]) + '</div>' +
      '<div class="fld"><label for="pKet">Keterangan</label><input class="in" id="pKet" maxlength="200" placeholder="Contoh: Sudah diperbaiki"></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanPulih">Pulihkan</button>' });
  $$('.segmen button', sh.el).forEach(function (b) { b.onclick = function () { dari = b.getAttribute('data-v'); $$('.segmen button', sh.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); var inp = $('[data-stepper] input', sh.el); inp.max = a[dari.toLowerCase()]; inp.value = 1; }; });
  $('#simpanPulih', sh.el).onclick = function () { simpan(this, 'alat.pulihkan', { kode: a.kode, dari: dari, qty: +$('[data-stepper] input', sh.el).value, keterangan: $('#pKet', sh.el).value }, { sheet: sh, pesan: 'Unit kembali ke gudang.', juga: [['dash.data', {}]] }); };
}
function bukaHapusRusak(a) {
  var sh = Sheet.buka({ judul: 'Hapus Unit Rusak', sub: a.nama,
    isi: '<div class="info-box merah">' + ikon('alert') + '<div>Unit yang dihapus <b>mengurangi total aset</b> dan tidak bisa dikembalikan.</div></div><div class="fld"><span class="lbl">Jumlah dihapus</span>' + stepperHTML('jumlah', 1, 1, a.rusak) + '</div><div class="fld"><label for="hKet">Alasan</label><input class="in" id="hKet" maxlength="200" placeholder="Contoh: Patah, tidak bisa diperbaiki"></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn bahaya" id="hapusRusak">Hapus Permanen</button>' });
  $('#hapusRusak', sh.el).onclick = function () {
    var btn = this, qty = +$('[data-stepper] input', sh.el).value;
    konfirmasi({ judul: 'Hapus ' + qty + ' unit?', pesan: a.nama + ' akan berkurang dari ' + a.total + ' menjadi ' + (a.total - qty) + ' unit.', bahaya: true, ya: 'Hapus' }).then(function (ya) {
      if (ya) simpan(btn, 'alat.hapusRusak', { kode: a.kode, qty: qty, keterangan: $('#hKet', sh.el).value }, { sheet: sh, pesan: 'Unit rusak dihapus.', juga: [['dash.data', {}]] });
    });
  };
}

/* =====================================================================
 * 4. PERLENGKAPAN HABIS PAKAI
 * ===================================================================== */
Router.daftar('perlengkapan', {
  judul: 'Perlengkapan',
  muat: function () { var st = hst('perlengkapan', { tab: 'stok', kode: '', jenis: '' }); return st.tab === 'stok' ? [['habis.list', {}]] : [['habis.list', {}], ['habis.riwayat', { kode: st.kode, jenis: st.jenis }]]; },
  fab: function () { return Sesi.pengelola() ? { label: 'Perlengkapan', ikon: 'plus', aksi: function () { bukaFormBarang(); } } : null; },
  render: function (ctx) {
    var st = hst('perlengkapan', { tab: 'stok', kode: '', jenis: '' });
    return Promise.all(this.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (hs) {
      if (ctx.basi()) return;
      var list = hs[0]; ctx.list = list;
      var s = '<div class="segmen"><button data-aksi="tab" data-v="stok" class="' + (st.tab === 'stok' ? 'aktif' : '') + '">' + ikon('box') + ' Stok</button><button data-aksi="tab" data-v="riwayat" class="' + (st.tab === 'riwayat' ? 'aktif' : '') + '">' + ikon('history') + ' Riwayat</button></div>';
      if (st.tab === 'stok') {
        s += list.length ? '<div class="daftar-kartu">' + list.map(kartuBarang).join('') + '</div>' : kosongHTML('Belum ada perlengkapan', Sesi.pengelola() ? 'Tambahkan dengan tombol + Perlengkapan.' : 'Minta admin menambahkan data.');
      } else {
        var log = hs[1];
        s += '<div class="filter-baris"><select class="in" id="fKode" aria-label="Filter barang"><option value="">Semua barang</option>' + list.map(function (b) { return '<option value="' + h(b.kode) + '"' + (b.kode === st.kode ? ' selected' : '') + '>' + h(b.nama) + '</option>'; }).join('') + '</select>' +
          '<select class="in" id="fJenis" aria-label="Filter jenis"><option value="">Semua jenis</option>' + ['AMBIL', 'RESTOCK', 'HABIS', 'TERSEDIA'].map(function (j) { return '<option' + (j === st.jenis ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>';
        if (!log.length) s += kosongHTML('Belum ada riwayat', 'Transaksi pengambilan & restock akan tercatat di sini.');
        else {
          var grup = {}; log.forEach(function (l) { var t = String(l.waktu).slice(0, 10); (grup[t] = grup[t] || []).push(l); });
          s += Object.keys(grup).map(function (t) {
            return '<div class="bagian-h" style="margin:16px 0 8px"><h3 style="font-size:15px;color:var(--muted)">' + fmtTgl(t, false) + '</h3></div><div class="kartu"><ul class="daftar">' + grup[t].map(function (l) {
              var w = { AMBIL: ['t-hijau', 'cart'], RESTOCK: ['t-biru', 'restock'], HABIS: ['t-merah', 'x'], TERSEDIA: ['t-hijau', 'check'] }[l.jenis] || ['t-hijau', 'cart'];
              return '<li><div class="tile ' + w[0] + '">' + ikon(w[1]) + '</div><div class="badan"><b>' + h(l.nama) + (l.qty !== '' ? ' · ' + (l.jenis === 'AMBIL' ? '−' : '+') + l.qty + ' ' + h(l.satuan) : '') + '</b><small>' + h(l.jenis) + ' · ' + h(l.pengambil) + (l.keperluan ? ' · ' + h(l.keperluan) : '') + '</small></div><small class="muted tnum">' + String(l.waktu).slice(11, 16) + '</small></li>';
            }).join('') + '</ul></div>';
          }).join('');
        }
      }
      ctx.el.innerHTML = s;
      ctx.nanti(function () {
        var f = function () { st.kode = $('#fKode', ctx.el).value; st.jenis = $('#fJenis', ctx.el).value; Router.tampilkan({ diam: true }); };
        if ($('#fKode', ctx.el)) { $('#fKode', ctx.el).onchange = f; $('#fJenis', ctx.el).onchange = f; }
      });
    });
  },
  aksi: {
    tab: function (ctx, t) { hst('perlengkapan').tab = t.getAttribute('data-v'); Router.tampilkan({ diam: true }); },
    ambil: function (ctx, t) { bukaAmbil(cariBarang(ctx, t)); },
    restock: function (ctx, t) { bukaRestock(cariBarang(ctx, t)); },
    status: function (ctx, t) {
      var b = cariBarang(ctx, t), ke = t.getAttribute('data-v');
      konfirmasi({ judul: ke === 'HABIS' ? 'Tandai ' + b.nama + ' habis?' : 'Tandai ' + b.nama + ' tersedia lagi?', pesan: ke === 'HABIS' ? 'Tim akan tahu barang ini perlu dibeli.' : 'Barang bisa diambil lagi.', ya: ke === 'HABIS' ? 'Tandai Habis' : 'Tersedia Lagi', bahaya: ke === 'HABIS', ikon: ke === 'HABIS' ? 'cart' : 'check' })
        .then(function (ya) { if (ya) simpan(t, 'habis.status', { kode: b.kode, status: ke }, { pesan: ke === 'HABIS' ? 'Ditandai habis.' : 'Ditandai tersedia.', juga: [['dash.data', {}]] }); });
    },
    edit: function (ctx, t) { bukaFormBarang(cariBarang(ctx, t)); }
  }
});
function cariBarang(ctx, t) { var k = t.getAttribute('data-kode'); return ctx.list.filter(function (b) { return b.kode === k; })[0]; }
function kartuBarang(b) {
  var st = String(b.status).toLowerCase(), qty = b.mode === 'QTY', p = Sesi.pengelola();
  var s = '<div class="kartu"><div class="barang-h"><div style="min-width:0"><span class="bdg ' + (qty ? 'qty' : 'status-mode') + '">' + (qty ? 'QTY' : 'STATUS') + '</span> <span class="bdg ' + st + '">' + h(b.status) + '</span><h4>' + h(b.nama) + '</h4></div>' +
    (qty ? '<div class="saldo ' + st + '">' + angka(b.saldo) + '<small>' + h(b.satuan) + '</small></div>' : (b.status === 'HABIS' ? '<div class="tile t-merah" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center">' + ikon('cart') + '</div>' : '<div class="tile t-hijau" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center">' + ikon('check') + '</div>')) + '</div>';
  if (qty) {
    var acuan = Math.max(b.batas * 4, b.saldo, 1), persen = Math.min(100, Math.round(b.saldo / acuan * 100));
    s += '<div class="prog"><i class="' + st + '" style="width:' + persen + '%"></i></div><div class="prog-ket"><span>Min. stok: ' + angka(b.batas) + ' ' + h(b.satuan) + '</span><span class="' + (st !== 'aman' ? 'peringatan' : '') + '">' + (st === 'habis' ? 'Habis — perlu restock' : st === 'menipis' ? 'Segera restock' : 'Aman') + '</span></div>';
    s += '<div class="aksi"><button class="btn hijau" data-aksi="ambil" data-kode="' + h(b.kode) + '"' + (b.saldo > 0 ? '' : ' disabled') + '>' + ikon('cart') + ' Ambil</button>' + (p ? '<button class="btn" data-aksi="restock" data-kode="' + h(b.kode) + '">' + ikon('restock') + ' Restock</button>' : '');
  } else {
    s += '<div class="aksi">' + (b.status === 'HABIS'
      ? '<button class="btn lembut" data-aksi="status" data-v="TERSEDIA" data-kode="' + h(b.kode) + '">' + ikon('toggle') + ' Tersedia Lagi</button><button class="btn" disabled>Ambil</button>'
      : '<button class="btn hijau" data-aksi="ambil" data-kode="' + h(b.kode) + '">' + ikon('cart') + ' Ambil</button><button class="btn garis-bahaya" data-aksi="status" data-v="HABIS" data-kode="' + h(b.kode) + '">Tandai Habis</button>');
  }
  if (p) s += '<button class="btn hantu" data-aksi="edit" data-kode="' + h(b.kode) + '" aria-label="Edit ' + h(b.nama) + '">' + ikon('edit') + '</button>';
  return s + '</div></div>';
}
function bukaAmbil(b) {
  var qty = b.mode === 'QTY';
  var sh = Sheet.buka({ judul: 'Ambil Perlengkapan', sub: b.nama + (qty ? ' · sisa ' + b.saldo + ' ' + b.satuan : ''), lencana: '<span class="bdg aman" style="margin-top:6px">Cepat</span>',
    isi: '<div class="dua-kolom" style="margin-bottom:16px">' + (qty ? '<div class="fld"><span class="lbl">Jumlah</span>' + stepperHTML('jumlah', 1, 1, b.saldo) + '</div>' : '') +
      '<div class="fld"' + (qty ? '' : ' style="grid-column:1/-1"') + '><label for="mAmbil">Pengambil</label><input class="in" id="mAmbil" maxlength="60" value="' + h(Sesi.me.nama) + '"></div></div>' +
      '<div class="fld"><label for="mPerlu">Keperluan <span class="wajib">*</span></label><input class="in" id="mPerlu" data-f="keperluan" maxlength="200" placeholder="Contoh: Pasang display promo akhir pekan" autofocus></div>',
    kaki: '<button class="btn utama penuh" id="simpanAmbil">' + ikon('checkC') + ' Simpan Pengambilan</button>' });
  var kirim = function () {
    var perlu = $('#mPerlu', sh.el).value.trim();
    if (!perlu) { tampilGalat(sh.el, { message: 'Keperluan wajib diisi.', fields: { keperluan: 1 } }); $('#mPerlu', sh.el).focus(); return; }
    var p = { kode: b.kode, pengambil: $('#mAmbil', sh.el).value, keperluan: perlu };
    if (qty) p.qty = +$('[data-stepper] input', sh.el).value;
    simpan($('#simpanAmbil', sh.el), 'habis.ambil', p, { sheet: sh, pesan: 'Pengambilan dicatat.', juga: [['dash.data', {}]] });
  };
  $('#simpanAmbil', sh.el).onclick = kirim;
  $('#mPerlu', sh.el).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); kirim(); } });
}
function bukaRestock(b) {
  var qty = b.mode === 'QTY';
  var sh = Sheet.buka({ judul: 'Restock', sub: b.nama,
    isi: (qty ? '<div class="fld"><span class="lbl">Jumlah masuk</span>' + stepperHTML('jumlah', 10, 1) + '<span class="bantu">Saldo sekarang ' + b.saldo + ' ' + h(b.satuan) + '</span></div>' : '<p>Barang akan ditandai <b>TERSEDIA</b>.</p>') +
      '<div class="fld"><label for="rCat">Catatan</label><input class="in" id="rCat" maxlength="200" placeholder="Contoh: Beli di toko ATK"></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanRestock">Simpan</button>' });
  $('#simpanRestock', sh.el).onclick = function () {
    var p = { kode: b.kode, catatan: $('#rCat', sh.el).value }; if (qty) p.qty = +$('[data-stepper] input', sh.el).value;
    simpan(this, 'habis.restock', p, { sheet: sh, pesan: 'Restock dicatat.', juga: [['dash.data', {}]] });
  };
}
function bukaFormBarang(b) {
  var edit = !!b, mode = edit ? b.mode : 'QTY';
  var sh = Sheet.buka({ judul: edit ? 'Edit Perlengkapan' : 'Tambah Perlengkapan', sub: edit ? b.kode : 'Kode dibuat otomatis',
    isi: '<div class="fld"><label for="bNama">Nama barang <span class="wajib">*</span></label><input class="in" id="bNama" data-f="nama_barang" maxlength="80" value="' + h(edit ? b.nama : '') + '" placeholder="Contoh: Isolasi Custom" autofocus></div>' +
      '<div class="fld"><span class="lbl">Mode hitung</span><div class="segmen kecil" id="bMode"><button type="button" data-v="QTY">Jumlah (QTY)</button><button type="button" data-v="STATUS">Tersedia/Habis</button></div><span class="bantu" id="bModeKet"></span></div>' +
      '<div id="bQty"><div class="dua-kolom" style="margin-bottom:16px"><div class="fld"><label for="bSat">Satuan</label><input class="in" id="bSat" maxlength="20" value="' + h(edit ? b.satuan || 'pcs' : 'pcs') + '"></div>' +
      '<div class="fld"><span class="lbl">Batas menipis</span>' + stepperHTML('batas_menipis', edit ? b.batas : 10, 0) + '</div></div>' +
      '<div class="fld" id="bSaldoFld"><span class="lbl">Saldo awal</span>' + stepperHTML('saldo', 0, 0) + '</div></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanBarang">Simpan</button>' });
  var atur = function () {
    $$('#bMode button', sh.el).forEach(function (x) { x.classList.toggle('aktif', x.getAttribute('data-v') === mode); });
    $('#bQty', sh.el).hidden = mode !== 'QTY';
    $('#bSaldoFld', sh.el).hidden = edit && b.mode === 'QTY';
    $('#bModeKet', sh.el).textContent = mode === 'QTY' ? 'Untuk barang berjumlah, mis. isolasi 100 pcs. Status menipis/habis dihitung otomatis.' : 'Untuk barang yang cukup ditandai Tersedia/Habis, mis. lem.';
  };
  $$('#bMode button', sh.el).forEach(function (x) { x.onclick = function () { mode = x.getAttribute('data-v'); atur(); }; });
  atur();
  $('#simpanBarang', sh.el).onclick = function () {
    var nama = $('#bNama', sh.el).value.trim(); if (!nama) { tampilGalat(sh.el, { message: 'Nama barang wajib diisi.', fields: { nama_barang: 1 } }); return; }
    var inp = $$('[data-stepper] input', sh.el);
    var p = { nama: nama, mode: mode, satuan: $('#bSat', sh.el).value, batas: +inp[0].value, saldo: +inp[1].value };
    if (edit) p.kode = b.kode;
    simpan(this, 'habis.simpan', p, { sheet: sh, pesan: edit ? 'Perlengkapan diperbarui.' : 'Perlengkapan ditambahkan.', juga: [['dash.data', {}]] });
  };
}

/* =====================================================================
 * 5. LAINNYA (akun, menu tambahan, pasang aplikasi, keluar)
 * ===================================================================== */
Router.daftar('lainnya', {
  judul: 'Lainnya',
  render: function (ctx) {
    var me = Sesi.me, b = Sesi.boot, badge = b.badge || {};
    var tile = { statistik: 't-biru', verifikasi: 't-oranye', 'laporan-saya': 't-oranye', user: 't-ungu', log: 't-hijau' };
    var s = '<div class="kartu"><div class="profil"><div class="avatar besar">' + h(inisial(me.nama)) + '</div><div><h3>' + h(me.nama) + '</h3><div class="muted" style="font-size:14px">@' + h(me.username) + ' · ' + bdgPeran(me.role) + '</div></div></div></div>';
    if (!Pasang.terpasang()) s += '<div class="kartu"><ul class="menu-daftar"><li><button data-aksi="pasang"><span class="tile t-kuning">' + ikon('phone') + '</span><span>Pasang di layar utama</span>' + ikon('chevR') + '</button></li></ul></div>';
    var lain = b.menu.filter(function (m) { return !m.utama; });
    if (lain.length) s += '<div class="kartu"><ul class="menu-daftar">' + lain.map(function (m) {
      var n = (m.id === 'verifikasi' || m.id === 'laporan-saya') ? badge.menunggu : 0;
      return '<li><a href="#/' + m.id + '"><span class="tile ' + (tile[m.id] || 't-hijau') + '">' + ikon(m.ikon) + '</span><span>' + h(m.label) + '</span>' + (n ? '<span class="bdg menunggu">' + n + '</span>' : '') + ikon('chevR') + '</a></li>';
    }).join('') + '</ul></div>';
    s += '<div class="kartu"><ul class="menu-daftar"><li><button data-aksi="pin"><span class="tile t-hijau">' + ikon('key') + '</span><span>Ganti PIN saya</span>' + ikon('chevR') + '</button></li>' +
      (Sesi.pengelola() ? '<li><button data-aksi="segarkan"><span class="tile t-biru">' + ikon('refresh') + '</span><span>Muat ulang data dari Sheets</span>' + ikon('chevR') + '</button></li>' : '') +
      (me.role === 'PEMBUAT' ? '<li><button data-aksi="info"><span class="tile t-ungu">' + ikon('info') + '</span><span>Info sistem</span>' + ikon('chevR') + '</button></li>' : '') +
      '<li><button data-aksi="keluar" class="bahaya"><span class="tile t-merah">' + ikon('logout') + '</span><span>Keluar</span></button></li></ul></div>';
    s += '<p class="versi">Alat Promo Aciro · aplikasi v' + VERSI_FE + (API.versiServer ? ' · server v' + h(API.versiServer) : '') + (API.lastMs ? ' · respons ' + API.lastMs + ' ms' : '') + '</p>';
    ctx.el.innerHTML = s;
  },
  aksi: {
    pasang: function () { Pasang.jalankan(); },
    pin: function () { bukaGantiPin(); },
    segarkan: function (ctx, t) { simpan(t, 'sistem.segarkan', {}, { pesan: 'Data dimuat ulang dari Google Sheets.', centang: false }); },
    info: function () {
      var sh = Sheet.buka({ judul: 'Info sistem', isi: kerangka() });
      Q('sistem.info', {}, { ttl: 0 }).then(function (i) {
        sh.isi.innerHTML = '<ul class="daftar"><li><div class="badan"><b>Versi server</b><small>' + h(i.versi) + ' · setup ' + h(i.setupAt || '-') + '</small></div></li>' +
          '<li><div class="badan"><b>Database</b><small><a href="' + h(i.spreadsheetUrl) + '" target="_blank" rel="noopener">Buka Google Sheets ↗</a></small></div></li>' +
          '<li><div class="badan"><b>Folder foto</b><small><a href="' + h(i.folderUrl) + '" target="_blank" rel="noopener">Buka Google Drive ↗</a></small></div></li>' +
          '<li><div class="badan"><b>Pemicu aktif</b><small>' + h(i.pemicu.join(', ') || 'belum ada') + '</small></div></li>' +
          '<li><div class="badan"><b>Kunci sesi</b><small class="mono">' + h(i.sessionSecret) + '</small></div></li></ul>';
      }).catch(function (er) { sh.isi.innerHTML = '<p class="pesan-galat">' + h(er.message) + '</p>'; });
    },
    keluar: function () { konfirmasi({ judul: 'Yakin ingin keluar?', pesan: 'Anda perlu memasukkan username dan PIN lagi untuk masuk.', ya: 'Keluar', bahaya: true, ikon: 'logout' }).then(function (ya) { if (ya) Sesi.keluar(); }); }
  }
});
function bukaGantiPin() {
  var sh = Sheet.buka({ judul: 'Ganti PIN', isi:
    '<div class="fld"><label for="gLama">PIN lama</label><input class="in" id="gLama" data-f="pinLama" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" autofocus></div>' +
    '<div class="fld"><label for="gBaru">PIN baru (4–6 digit)</label><input class="in" id="gBaru" data-f="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>' +
    '<div class="fld"><label for="gUlang">Ulangi PIN baru</label><input class="in" id="gUlang" data-f="ulang" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanPin">Simpan PIN</button>' });
  $('#simpanPin', sh.el).onclick = function () {
    var baru = $('#gBaru', sh.el).value;
    if (!/^\d{4,6}$/.test(baru)) { tampilGalat(sh.el, { message: 'PIN baru harus 4–6 digit angka.', fields: { pin: 1 } }); return; }
    if (baru !== $('#gUlang', sh.el).value) { tampilGalat(sh.el, { message: 'Ulangan PIN tidak sama.', fields: { ulang: 1 } }); return; }
    simpan(this, 'auth.gantiPin', { pinLama: $('#gLama', sh.el).value, pinBaru: baru }, { sheet: sh, pesan: 'PIN berhasil diganti.' });
  };
}

/* =====================================================================
 * 6. LAPORAN & STATISTIK (Admin & Pembuat)
 * ===================================================================== */
var JENIS_TABEL = [['stok', 'Stok Peralatan'], ['perlengkapan', 'Riwayat Perlengkapan'], ['promo', 'Riwayat Promo'], ['rusak', 'Rusak/Hilang']];
function paramPeriode(st) { var p = { periode: st.periode }; if (st.periode === 'kustom') { p.dari = st.dari; p.sampai = st.sampai; } return p; }
Router.daftar('statistik', {
  judul: 'Laporan & Statistik', akses: 'statistik', nav: 'lainnya', kembali: '#/lainnya',
  muat: function () { var st = hst('statistik', { periode: 'bulan', tab: 'stok', dari: '', sampai: '' }), p = paramPeriode(st); return [['statistik.data', p], ['laporan.tabel', Object.assign({ jenis: st.tab }, p)]]; },
  render: function (ctx) {
    var st = hst('statistik', { periode: 'bulan', tab: 'stok', dari: '', sampai: '', semua: false });
    return Promise.all(this.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (hs) {
      if (ctx.basi()) return;
      var d = hs[0], t = hs[1], k = d.komposisi, tot = Math.max(1, k.total); ctx.tabel = t;
      var pr = function (v) { return Math.round(v / tot * 100); };
      var s = '<div class="chips">' + [['bulan', 'Bulan Ini'], ['3bulan', '3 Bulan'], ['12bulan', '12 Bulan'], ['kustom', 'Kustom']].map(function (x) {
        return '<button data-aksi="periode" data-v="' + x[0] + '" class="' + (st.periode === x[0] ? 'aktif' : '') + '">' + (x[0] === 'kustom' ? ikon('calendar', 'sm') + ' ' : '') + x[1] + '</button>';
      }).join('') + '</div><p class="muted" style="margin:-4px 0 14px;font-size:14px">Periode ' + fmtTgl(d.rentang.dari, false) + ' – ' + fmtTgl(d.rentang.sampai, false) + ' · ' + angka(d.totalTransaksi) + ' pengambilan</p>';
      s += '<div class="grid-dua"><div class="kartu"><div class="kartu-h"><div><h3>Komposisi Status Alat</h3><small>Ringkasan kondisi seluruh aset promo</small></div><span class="bdg aman">Live</span></div>' +
        '<div style="display:grid;place-items:center"><div style="width:190px">' + Grafik.donut(Grafik.komposisi(k), angka(k.total), 'Total Alat') + '</div></div><div class="legenda-kotak">' +
        [['Disimpan', k.disimpan, WARNA.disimpan], ['Dipakai', k.dipakai, WARNA.dipakai], ['Rusak', k.rusak, WARNA.rusak], ['Hilang', k.hilang, WARNA.hilang]].map(function (x) { return '<div><i style="background:' + x[2] + '"></i>' + x[0] + '<small>' + angka(x[1]) + ' unit (' + pr(x[1]) + '%)</small></div>'; }).join('') + '</div></div>';
      s += '<div class="kartu"><div class="kartu-h"><div><h3>Tren Pengambilan Perlengkapan per Bulan</h3><small>Jumlah transaksi ambil oleh tim toko · 12 bulan</small></div><small style="white-space:nowrap"><span style="color:#B7791F">- -</span> Rata-rata (' + d.rataTren + ')</small></div><div class="grafik-bar">' + Grafik.tren(d.tren, d.rataTren) + '</div></div></div>';
      s += '<div class="kartu"><div class="kartu-h"><div><h3>Top 10 Barang Paling Sering Diambil</h3><small>Frekuensi pengambilan perlengkapan dalam periode</small></div></div>' + (d.top.length ? Grafik.top(d.top) : '<p class="muted" style="margin:0">Belum ada pengambilan pada periode ini.</p>') + '</div>';
      s += '<div class="kartu"><div class="kartu-h"><h3>Detail Laporan</h3><small>' + t.baris.length + ' baris</small></div><div class="tab-garis">' + JENIS_TABEL.map(function (j) { return '<button data-aksi="tab" data-v="' + j[0] + '" class="' + (st.tab === j[0] ? 'aktif' : '') + '">' + j[1] + '</button>'; }).join('') + '</div>' +
        '<div class="ekspor"><span>Ekspor data:</span><button class="btn xls" data-aksi="xlsx">' + ikon('file', 'sm') + ' Excel</button><button class="btn" data-aksi="csv">' + ikon('file', 'sm') + ' CSV</button><button class="btn pdf" data-aksi="pdf">' + ikon('file', 'sm') + ' PDF</button></div>';
      var baris = st.semua ? t.baris : t.baris.slice(0, 50);
      s += t.baris.length ? '<div class="tabel-wrap"><table class="tabel"><thead><tr>' + t.kolom.map(function (c) { return '<th>' + h(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + baris.map(function (r) {
        return '<tr>' + r.map(function (v, i) { var c = t.kolom[i]; return '<td>' + (/^(Status|Jenis)$/.test(c) && v ? '<span class="bdg ' + String(v).toLowerCase() + '">' + h(v) + '</span>' : h(v)) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' + (t.baris.length > 50 && !st.semua ? '<div class="lagi"><button class="btn kecil" data-aksi="semua">Tampilkan semua (' + t.baris.length + ')</button></div>' : '') : '<p class="muted">Tidak ada data pada periode ini.</p>';
      s += '</div>';
      ctx.el.innerHTML = s;
    });
  },
  aksi: {
    periode: function (ctx, t) {
      var st = hst('statistik'), v = t.getAttribute('data-v');
      if (v !== 'kustom') { st.periode = v; st.semua = false; Router.tampilkan({ diam: true }); return; }
      var sh = Sheet.buka({ judul: 'Periode kustom', isi: '<div class="dua-kolom"><div class="fld"><label for="kDari">Dari</label><input class="in" type="date" id="kDari" value="' + h(st.dari || tglISO(new Date(new Date().getFullYear(), new Date().getMonth(), 1))) + '"></div><div class="fld"><label for="kSampai">Sampai</label><input class="in" type="date" id="kSampai" value="' + h(st.sampai || tglISO()) + '"></div></div>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="kTerap">Terapkan</button>' });
      $('#kTerap', sh.el).onclick = function () { var a = $('#kDari', sh.el).value, b = $('#kSampai', sh.el).value; if (!a || !b || a > b) { toast('Rentang tanggal tidak valid.', 'galat'); return; } st.periode = 'kustom'; st.dari = a; st.sampai = b; sh.tutup(); Router.tampilkan({ diam: true }); };
    },
    tab: function (ctx, t) { var st = hst('statistik'); st.tab = t.getAttribute('data-v'); st.semua = false; Router.tampilkan({ diam: true }); },
    semua: function () { hst('statistik').semua = true; Router.tampilkan({ diam: true }); },
    csv: function (ctx, t) { sibuk(t, Ekspor.csv(ctx.tabel)).then(function () { toast('CSV diunduh.'); }).catch(function (e) { toast(e.message, 'galat'); }); },
    xlsx: function (ctx, t) { sibuk(t, Ekspor.xlsx(ctx.tabel)).then(function () { toast('Excel diunduh.'); }).catch(function (e) { toast(e.message, 'galat'); }); },
    pdf: function (ctx, t) { sibuk(t, Ekspor.pdf(ctx.tabel)).then(function () { toast('PDF diunduh.'); }).catch(function (e) { toast(e.message, 'galat'); }); }
  }
});

/* =====================================================================
 * 7. VERIFIKASI LAPORAN (Admin) & LAPORAN SAYA (Staff)
 * ===================================================================== */
function halamanLaporan(id, judul, bolehVerif) {
  Router.daftar(id, {
    judul: judul, akses: id, nav: 'lainnya', kembali: '#/lainnya',
    muat: function () { return [['laporan.list', { status: hst(id, { tab: 'MENUNGGU' }).tab }]]; },
    render: function (ctx) {
      var st = hst(id, { tab: 'MENUNGGU' });
      return Q('laporan.list', { status: st.tab }).then(function (list) {
        if (ctx.basi()) return;
        ctx.list = list;
        var s = '<div class="segmen"><button data-aksi="tab" data-v="MENUNGGU" class="' + (st.tab === 'MENUNGGU' ? 'aktif' : '') + '">Menunggu</button><button data-aksi="tab" data-v="SELESAI" class="' + (st.tab === 'SELESAI' ? 'aktif' : '') + '">Riwayat</button></div>';
        s += list.length ? '<div class="daftar-kartu">' + list.map(function (l) {
          var asal = l.asal === 'DIPAKAI' ? 'Promo ' + (l.promo || l.promoId) : 'Gudang';
          return '<div class="kartu kartu-lap"><div class="atas">' + (l.foto ? fotoHTML(l.foto, '', 'Foto bukti') : '<div class="tile ' + (l.jenis === 'HILANG' ? 't-merah' : 't-oranye') + '" style="width:56px;height:56px;border-radius:14px;display:grid;place-items:center;flex:none">' + ikon(l.jenis === 'HILANG' ? 'search' : 'wrench2', 'lg') + '</div>') +
            '<div style="flex:1;min-width:0"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px"><span class="bdg ' + l.jenis.toLowerCase() + '">' + l.jenis + '</span><span class="bdg ' + l.status.toLowerCase() + '">' + l.status + '</span></div><h4>' + l.qty + ' ' + h(l.satuan) + ' ' + h(l.alat) + '</h4>' +
            '<div class="meta">' + h(l.kode) + ' · asal ' + h(asal) + '<br>Dilaporkan ' + h(l.namaPelapor) + ' · ' + relatif(l.waktu) + (l.verifikator ? '<br>Diverifikasi ' + h(l.verifikator) + ' · ' + fmtTgl(l.waktuVerifikasi) : '') + '</div></div></div>' +
            (l.keterangan ? '<div class="ket">' + h(l.keterangan) + '</div>' : '') +
            (bolehVerif && l.status === 'MENUNGGU' ? '<div class="aksi"><button class="btn garis-bahaya" data-aksi="tolak" data-id="' + h(l.id) + '">' + ikon('x') + ' Tolak</button><button class="btn hijau" data-aksi="setuju" data-id="' + h(l.id) + '">' + ikon('check') + ' Setujui</button></div>' : '') + '</div>';
        }).join('') + '</div>' : kosongHTML(st.tab === 'MENUNGGU' ? 'Tidak ada laporan menunggu' : 'Belum ada riwayat', st.tab === 'MENUNGGU' ? 'Semua laporan sudah diverifikasi. 👍' : 'Laporan yang sudah diverifikasi akan tampil di sini.');
        ctx.el.innerHTML = s;
      });
    },
    aksi: {
      tab: function (ctx, t) { hst(id).tab = t.getAttribute('data-v'); Router.tampilkan({ diam: true }); },
      setuju: function (ctx, t) {
        var l = ctx.list.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
        konfirmasi({ judul: 'Setujui laporan?', ikon: 'check', ya: 'Setujui', pesanHTML: '<p style="margin:0">' + l.qty + ' ' + h(l.satuan) + ' <b>' + h(l.alat) + '</b> dipindah dari <b>' + (l.asal === 'DIPAKAI' ? 'Dipakai (' + h(l.promo) + ')' : 'Disimpan') + '</b> ke <b>' + (l.jenis === 'HILANG' ? 'Hilang' : 'Rusak') + '</b>.</p>' })
          .then(function (ya) { if (ya) simpan(t, 'laporan.verifikasi', { id: l.id, setuju: true }, { pesan: 'Laporan disetujui. Stok diperbarui.', juga: [['alat.list', {}], ['dash.data', {}]] }); });
      },
      tolak: function (ctx, t) {
        var l = ctx.list.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
        var sh = Sheet.buka({ judul: 'Tolak laporan', sub: l.qty + ' ' + l.alat, isi: '<div class="fld"><label for="tCat">Alasan (opsional)</label><input class="in" id="tCat" maxlength="200" placeholder="Contoh: Unit masih bisa dipakai" autofocus></div>', kaki: '<button class="btn" data-tutup>Batal</button><button class="btn bahaya" id="tKirim">Tolak</button>' });
        $('#tKirim', sh.el).onclick = function () { simpan(this, 'laporan.verifikasi', { id: l.id, setuju: false, catatan: $('#tCat', sh.el).value }, { sheet: sh, pesan: 'Laporan ditolak.' }); };
      }
    }
  });
}
halamanLaporan('verifikasi', 'Verifikasi Laporan', true);
halamanLaporan('laporan-saya', 'Laporan Saya', false);

/* =====================================================================
 * 8. MANAJEMEN USER
 * ===================================================================== */
Router.daftar('user', {
  judul: 'Manajemen User', akses: 'user', nav: 'lainnya', kembali: '#/lainnya',
  muat: function () { return [['user.list', {}]]; },
  fab: function () { return { label: 'User', ikon: 'plus', aksi: function () { bukaFormUser(); } }; },
  render: function (ctx) {
    return Q('user.list', {}).then(function (list) {
      if (ctx.basi()) return;
      ctx.list = list;
      var saya = Sesi.me.id, pembuat = Sesi.peran() === 'PEMBUAT';
      ctx.el.innerHTML = (pembuat ? '' : '<div class="info-box biru">' + ikon('info') + '<div>Sebagai Admin, Anda mengelola akun <b>Staff</b>.</div></div>') + '<div class="daftar-kartu">' + list.map(function (u) {
        var boleh = u.id !== saya && (pembuat || u.role === 'STAFF');
        return '<div class="kartu kartu-user"><div class="avatar hijau">' + h(inisial(u.nama)) + '</div><div class="badan"><h4>' + h(u.nama) + ' ' + bdgPeran(u.role) + (u.aktif ? '' : ' <span class="bdg nonaktif">Nonaktif</span>') + (u.id === saya ? ' <span class="bdg netral">Anda</span>' : '') + '</h4><small>@' + h(u.username) + ' · ' + (u.loginTerakhir ? 'masuk ' + relatif(u.loginTerakhir) : 'belum pernah masuk') + '</small></div>' +
          (boleh ? '<label class="saklar" title="' + (u.aktif ? 'Nonaktifkan' : 'Aktifkan') + '"><input type="checkbox" data-aksi="aktif" data-id="' + h(u.id) + '"' + (u.aktif ? ' checked' : '') + ' aria-label="Akun aktif ' + h(u.nama) + '"><span></span></label><button class="ikon-btn" data-aksi="menu" data-id="' + h(u.id) + '" aria-label="Aksi untuk ' + h(u.nama) + '" style="color:var(--muted)">' + ikon('dotsV') + '</button>' : '') + '</div>';
      }).join('') + '</div>';
    });
  },
  aksi: {
    aktif: function (ctx, t, e) {
      var u = ctx.list.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0], ke = !u.aktif;
      t.checked = u.aktif;
      konfirmasi({ judul: (ke ? 'Aktifkan ' : 'Nonaktifkan ') + u.nama + '?', pesan: ke ? 'User bisa masuk kembali.' : 'User akan langsung keluar dari semua perangkat dan tidak bisa masuk.', ya: ke ? 'Aktifkan' : 'Nonaktifkan', bahaya: !ke })
        .then(function (ya) { if (ya) simpan(null, 'user.status', { id: u.id, aktif: ke }, { pesan: ke ? 'User diaktifkan.' : 'User dinonaktifkan.', centang: false }); });
    },
    menu: function (ctx, t) {
      var u = ctx.list.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
      var sh = Sheet.buka({ judul: u.nama, sub: '@' + u.username, isi: '<div class="daftar-aksi"><button data-k="edit">' + ikon('edit') + ' Edit nama' + (Sesi.peran() === 'PEMBUAT' ? ' & peran' : '') + '</button><button data-k="pin">' + ikon('key') + ' Reset PIN</button><button data-k="hapus" class="bahaya">' + ikon('trash') + ' Hapus user</button></div>' });
      sh.isi.onclick = function (e) {
        var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'); sh.tutup();
        setTimeout(function () {
          if (k === 'edit') bukaFormUser(u);
          else if (k === 'pin') bukaResetPin(u);
          else konfirmasi({ judul: 'Hapus ' + u.nama + '?', pesan: 'User tidak bisa masuk lagi dan hilang dari daftar. Riwayat aktivitasnya tetap tersimpan.', bahaya: true, ya: 'Hapus' })
            .then(function (ya) { if (ya) simpan(null, 'user.hapus', { id: u.id }, { pesan: 'User dihapus.' }); });
        }, 190);
      };
    }
  }
});
function bukaFormUser(u) {
  var edit = !!u, pembuat = Sesi.peran() === 'PEMBUAT', role = edit ? u.role : 'STAFF';
  var peran = pembuat ? ['STAFF', 'ADMIN', 'PEMBUAT'] : ['STAFF'];
  var sh = Sheet.buka({ judul: edit ? 'Edit User' : 'Tambah User', sub: edit ? '@' + u.username : '',
    isi: '<div class="fld"><label for="uNama">Nama lengkap <span class="wajib">*</span></label><input class="in" id="uNama" data-f="nama" maxlength="60" value="' + h(edit ? u.nama : '') + '" autofocus></div>' +
      (edit ? '' : '<div class="fld"><label for="uUser">Username <span class="wajib">*</span></label><input class="in" id="uUser" data-f="username" maxlength="30" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="huruf kecil, mis. rina"><span class="bantu">3–30 karakter: huruf kecil, angka, titik, minus.</span></div>') +
      '<div class="fld"><span class="lbl">Peran</span><div class="segmen kecil" id="uRole">' + peran.map(function (r) { return '<button type="button" data-v="' + r + '"' + (edit && !pembuat ? ' disabled' : '') + '>' + labelPeran(r) + '</button>'; }).join('') + '</div></div>' +
      (edit ? '' : '<div class="fld"><label for="uPin">PIN awal (4–6 digit) <span class="wajib">*</span></label><div style="display:flex;gap:8px"><input class="in" id="uPin" data-f="pin" inputmode="numeric" maxlength="6" autocomplete="off"><button type="button" class="btn" id="uAcak">Acak</button></div><span class="bantu">Berikan PIN ini ke user. User bisa menggantinya sendiri.</span></div>'),
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="simpanUser">Simpan</button>' });
  var atur = function () { $$('#uRole button', sh.el).forEach(function (x) { x.classList.toggle('aktif', x.getAttribute('data-v') === role); }); };
  $$('#uRole button', sh.el).forEach(function (x) { x.onclick = function () { role = x.getAttribute('data-v'); atur(); }; }); atur();
  if ($('#uAcak', sh.el)) $('#uAcak', sh.el).onclick = function () { $('#uPin', sh.el).value = String(Math.floor(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); };
  $('#simpanUser', sh.el).onclick = function () {
    var p = { nama: $('#uNama', sh.el).value.trim(), role: role };
    if (!p.nama) { tampilGalat(sh.el, { message: 'Nama wajib diisi.', fields: { nama: 1 } }); return; }
    if (edit) p.id = u.id; else {
      p.username = $('#uUser', sh.el).value.trim().toLowerCase(); p.pin = $('#uPin', sh.el).value;
      if (!/^[a-z0-9._-]{3,30}$/.test(p.username)) { tampilGalat(sh.el, { message: 'Username 3–30 karakter huruf kecil/angka.', fields: { username: 1 } }); return; }
      if (!/^\d{4,6}$/.test(p.pin)) { tampilGalat(sh.el, { message: 'PIN harus 4–6 digit angka.', fields: { pin: 1 } }); return; }
    }
    var pin = p.pin;
    simpan(this, 'user.simpan', p, { sheet: sh, pesan: edit ? 'User diperbarui.' : 'User ' + p.username + ' dibuat. PIN: ' + pin });
  };
}
function bukaResetPin(u) {
  var sh = Sheet.buka({ judul: 'Reset PIN', sub: u.nama + ' (@' + u.username + ')',
    isi: '<div class="fld"><label for="rPin">PIN baru (4–6 digit)</label><div style="display:flex;gap:8px"><input class="in" id="rPin" data-f="pin" inputmode="numeric" maxlength="6" autocomplete="off" autofocus><button type="button" class="btn" id="rAcak">Acak</button></div><span class="bantu">User akan keluar dari semua perangkat dan masuk dengan PIN baru.</span></div>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn hijau" id="rSimpan">Reset PIN</button>' });
  $('#rAcak', sh.el).onclick = function () { $('#rPin', sh.el).value = String(Math.floor(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); };
  $('#rSimpan', sh.el).onclick = function () {
    var pin = $('#rPin', sh.el).value; if (!/^\d{4,6}$/.test(pin)) { tampilGalat(sh.el, { message: 'PIN harus 4–6 digit angka.', fields: { pin: 1 } }); return; }
    simpan(this, 'user.resetPin', { id: u.id, pin: pin }, { sheet: sh, pesan: 'PIN baru untuk ' + u.username + ': ' + pin, centang: false });
  };
}

/* =====================================================================
 * 9. LOG AKTIVITAS
 * ===================================================================== */
var LABEL_AKSI = { LOGIN: 'Masuk', LOGOUT: 'Keluar', PASANG_PROMO: 'Pasang promo', EDIT_PROMO: 'Edit promo', SELESAI_PROMO: 'Selesai promo', LAPOR: 'Lapor rusak/hilang', VERIFIKASI: 'Verifikasi laporan',
  TAMBAH_ALAT: 'Tambah alat', EDIT_ALAT: 'Edit alat', TAMBAH_UNIT: 'Tambah unit', PULIHKAN: 'Pulihkan unit', HAPUS_RUSAK: 'Hapus unit rusak', TAMBAH_PERLENGKAPAN: 'Tambah perlengkapan', EDIT_PERLENGKAPAN: 'Edit perlengkapan',
  TAMBAH_USER: 'Tambah user', EDIT_USER: 'Edit user', UBAH_PERAN: 'Ubah peran', AKTIFKAN_USER: 'Aktifkan user', NONAKTIFKAN_USER: 'Nonaktifkan user', RESET_PIN: 'Reset PIN', HAPUS_USER: 'Hapus user', GANTI_PIN: 'Ganti PIN', SETUP_PEMBUAT: 'Setup akun Pembuat', RESET_PIN_PEMBUAT: 'Reset PIN Pembuat' };
Router.daftar('log', {
  judul: 'Log Aktivitas', akses: 'log', nav: 'lainnya', kembali: '#/lainnya',
  muat: function () { var st = hst('log', { hal: 1, username: '', modul: '', dari: '', sampai: '' }); return [['log.list', { hal: st.hal, username: st.username, modul: st.modul, dari: st.dari, sampai: st.sampai }]]; },
  render: function (ctx) {
    var st = hst('log', { hal: 1, username: '', modul: '', dari: '', sampai: '' });
    return Q(this.muat()[0][0], this.muat()[0][1]).then(function (d) {
      if (ctx.basi()) return;
      var hal = Math.max(1, Math.ceil(d.total / d.per));
      var s = '<div class="filter-baris"><select class="in" id="lgUser" aria-label="Filter user"><option value="">Semua user</option>' + d.users.map(function (u) { return '<option' + (u === st.username ? ' selected' : '') + '>' + h(u) + '</option>'; }).join('') + '</select>' +
        '<select class="in" id="lgModul" aria-label="Filter modul"><option value="">Semua modul</option>' + d.moduls.map(function (m) { return '<option' + (m === st.modul ? ' selected' : '') + '>' + h(m) + '</option>'; }).join('') + '</select>' +
        '<input class="in" type="date" id="lgDari" value="' + h(st.dari) + '" aria-label="Dari tanggal"><input class="in" type="date" id="lgSampai" value="' + h(st.sampai) + '" aria-label="Sampai tanggal"></div>';
      s += '<p class="muted" style="font-size:13.5px;margin:0 0 10px">' + angka(d.total) + ' aktivitas</p>';
      s += d.items.length ? '<div class="kartu"><ul class="garis-waktu">' + d.items.map(function (l) {
        var w = /HAPUS|NONAKTIF|LAPOR/.test(l.aksi) ? 'merah' : /EDIT|UBAH|RESET|GANTI/.test(l.aksi) ? 'kuning' : /LOGIN|LOGOUT/.test(l.aksi) ? 'abu' : '';
        var det = l.sebelum || l.sesudah ? '<details style="margin-top:4px"><summary class="tautan" style="font-size:13px">Lihat detail</summary><div class="diff">' + (l.sebelum ? 'Sebelum: ' + h(rapikanJSON(l.sebelum)) + '\n' : '') + (l.sesudah ? 'Sesudah: ' + h(rapikanJSON(l.sesudah)) : '') + '</div></details>' : '';
        return '<li class="' + w + '"><b>' + h(l.username) + '</b> · ' + h(LABEL_AKSI[l.aksi] || l.aksi) + (l.ref ? ' <span class="muted mono">' + h(l.ref) + '</span>' : '') + '<small>' + h(l.modul) + ' · ' + fmtTgl(l.waktu) + '</small>' + det + '</li>';
      }).join('') + '</ul></div>' : kosongHTML('Tidak ada aktivitas', 'Ubah filter untuk melihat aktivitas lain.');
      if (hal > 1) s += '<div class="pagina"><button class="btn kecil" data-aksi="hal" data-v="-1"' + (st.hal <= 1 ? ' disabled' : '') + '>' + ikon('chevL') + ' Sebelumnya</button><span class="muted tnum">' + st.hal + ' / ' + hal + '</span><button class="btn kecil" data-aksi="hal" data-v="1"' + (st.hal >= hal ? ' disabled' : '') + '>Berikutnya ' + ikon('chevR') + '</button></div>';
      ctx.el.innerHTML = s;
      ctx.nanti(function () {
        ['lgUser', 'lgModul', 'lgDari', 'lgSampai'].forEach(function (id) {
          $('#' + id, ctx.el).onchange = function () { st.username = $('#lgUser', ctx.el).value; st.modul = $('#lgModul', ctx.el).value; st.dari = $('#lgDari', ctx.el).value; st.sampai = $('#lgSampai', ctx.el).value; st.hal = 1; Router.tampilkan({ diam: true }); };
        });
      });
    });
  },
  aksi: { hal: function (ctx, t) { var st = hst('log'); st.hal += +t.getAttribute('data-v'); Router.tampilkan(); } }
});
function rapikanJSON(s) { try { var o = JSON.parse(s); return Object.keys(o).map(function (k) { return k + ': ' + (typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k]); }).join(', '); } catch (e) { return s; } }

/* =====================================================================
 * Notifikasi (ikon lonceng)
 * ===================================================================== */
function bukaNotif() {
  var sh = Sheet.buka({ judul: 'Perlu Perhatian', isi: kerangka() });
  Q('dash.data', {}).then(function (d) {
    var b = d.badge, item = [];
    if (b.menunggu) item.push('<li><div class="tile t-oranye">' + ikon('shield') + '</div><div class="badan"><b>' + b.menunggu + ' laporan rusak/hilang menunggu</b><small>' + (Sesi.pengelola() ? 'Perlu diverifikasi' : 'Menunggu verifikasi admin') + '</small></div><a class="btn kecil" href="' + (Sesi.pengelola() ? '#/verifikasi' : '#/laporan-saya') + '" data-tutup>Lihat</a></li>');
    d.perlengkapanPerhatian.forEach(function (x) { item.push('<li><div class="tile ' + (x.status === 'HABIS' ? 't-merah' : 't-oranye') + '">' + ikon('cart') + '</div><div class="badan"><b>' + h(x.nama) + '</b><small>' + (x.status === 'HABIS' ? 'Habis' : 'Menipis · sisa ' + x.saldo + ' ' + h(x.satuan || '')) + '</small></div><a class="btn kecil" href="#/perlengkapan" data-tutup>Buka</a></li>'); });
    sh.isi.innerHTML = item.length ? '<ul class="daftar">' + item.join('') + '</ul>' : kosongHTML('Semua aman', 'Tidak ada yang perlu ditindaklanjuti saat ini. 🎉');
  }).catch(function (er) { sh.isi.innerHTML = '<p class="pesan-galat">' + h(er.message) + '</p>'; });
}

/* =====================================================================
 * Mulai aplikasi
 * ===================================================================== */
function setelahShell() {
  // prefetch saat idle: data menu utama
  var d = [['dash.data', {}], ['promo.list', { status: 'AKTIF' }], ['alat.list', {}], ['habis.list', {}]];
  if (Sesi.pengelola()) d.push(['laporan.list', { status: 'MENUNGGU' }]);
  Data.prefetch(d);
}
var _niat = {};
function pasangNiat() {
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
      var r = Router.parse(a.getAttribute('href')), d = Halaman[r.kunci];
      if (!d || !d.muat || Date.now() - (_niat[r.hash] || 0) < 30000) return;
      _niat[r.hash] = Date.now(); Data.prefetch(d.muat(r.q, r.param), true);
    }, { passive: true });
  });
}
function pollingAdaptif() {
  var aktifTerakhir = Date.now();
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(function (e) { document.addEventListener(e, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
  var jalan = function () {
    var diam = Date.now() - aktifTerakhir > 120000;
    setTimeout(jalan, diam ? 180000 : 60000);
    if (document.visibilityState !== 'visible' || !API.token || !Sesi.boot) return;
    Data.ambil('auth.boot', {}, { ttl: 0 });              // badge & sliding session diperbarui di latar
  };
  setTimeout(jalan, 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && API.token && Sesi.boot) { Data.ambil('auth.boot', {}, { ttl: 20000 }); Router.segarkanDiam(); } });
}
function mulai() {
  pasangLogin(); Jaringan.pasang(); Pasang.init(); pasangNiat(); pollingAdaptif();
  $('#tbBell').onclick = bukaNotif;
  $('#tbAvatar').onclick = function () { Router.ke('#/lainnya'); };
  $('#sbKeluar').onclick = function () { konfirmasi({ judul: 'Yakin ingin keluar?', pesan: 'Anda perlu memasukkan username dan PIN lagi.', ya: 'Keluar', bahaya: true, ikon: 'logout' }).then(function (ya) { if (ya) Sesi.keluar(); }); };
  window.addEventListener('hashchange', function () { Router._riwayat++; Sheet.tutupSemua(); Router.tampilkan(); });
  if (!Sesi.muat()) { Layar.login(); return; }
  var bootLama = Sesi.bootTersimpan();
  if (!location.hash || location.hash === '#/') location.replace(bacaLokal('apa_hal') || '#/beranda');
  if (bootLama) {                                              // F5 / buka ulang: tampil tanpa menunggu server
    Layar.app(); Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); Router.tampilkan(); setelahShell();
    API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
      Data.c[Data.kunci('auth.boot', {})] = { d: b, t: Date.now(), h: hashData(b) };
      if (hashData(b) !== hashData(bootLama)) Sesi.terapkanBoot(b);
    }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
  } else {
    Layar.app(); $('#isi').innerHTML = '<div class="isi-hal">' + kerangka('beranda') + '</div>';
    Sesi.muatBoot().then(function () { Router.tampilkan(); setelahShell(); }).catch(function (er) { if (er.code !== 'AUTH_REQUIRED') Layar.login(er.message); });
  }
}
document.addEventListener('DOMContentLoaded', mulai);
