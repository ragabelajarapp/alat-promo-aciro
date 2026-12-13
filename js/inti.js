/* =====================================================================
 * inti.js — Mesin frontend (pola gas-scale-turbo2)
 *  API     : POST text/plain (tanpa preflight CORS), batas waktu, ulang otomatis baca
 *  Data    : cache SWR 30 dtk · dedupe · batch per tik · epoch tulis · prefetch · sessionStorage
 *  Sesi    : token di localStorage (bertahan saat refresh), boot tersimpan → F5 tanpa menunggu
 *  Router  : hash, skeleton hanya bila > 90 ms, segarkan diam, filter per halaman tetap
 *  UI      : toast, bottom sheet/modal, konfirmasi kustom, tombol memuat, centang sukses
 * ===================================================================== */
var CFG = window.APP_CONFIG || {};
var VERSI_FE = '1.0.0';

/* ---------- Pembantu umum */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function h(v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function hashData(d) { var s = JSON.stringify(d), x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
function angka(n) { return Number(n || 0).toLocaleString('id-ID'); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function keTgl(s) { if (!s) return null; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; }
function fmtTgl(s, jam) { var d = keTgl(s); if (!d) return '-'; return d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() + (jam === false ? '' : ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)); }
function fmtTglPendek(s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] : '-'; }
function hariIni() { var d = new Date(); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); }
function tglISO(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function relatif(s) {
  var d = keTgl(s); if (!d) return '-'; var m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return 'baru saja'; if (m < 60) return m + ' menit lalu'; if (m < 1440) return Math.floor(m / 60) + ' jam lalu';
  if (m < 2880) return 'kemarin'; return fmtTgl(s, false);
}
function inisial(nama) { return String(nama || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
function simpanLokal(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { } }
function bacaLokal(k, json) { try { var v = localStorage.getItem(k); return json ? (v ? JSON.parse(v) : null) : v; } catch (e) { return null; } }

/* ---------- Bilah progres */
var Muat = {
  n: 0, el: null,
  mulai: function () { this.el = this.el || $('#muat'); if (!this.el) return; this.n++; this.el.classList.add('on'); this.el.style.width = '30%'; var el = this.el; setTimeout(function () { if (Muat.n) el.style.width = '70%'; }, 300); },
  selesai: function () { if (!this.el) return; this.n = Math.max(0, this.n - 1); if (this.n) return; var el = this.el; el.style.width = '100%'; setTimeout(function () { if (!Muat.n) { el.classList.remove('on'); el.style.width = '0'; } }, 250); }
};

/* ---------- Klien API */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.boot dash.data promo.list promo.detail alat.list alat.lokasi habis.list habis.riwayat laporan.list statistik.data laporan.tabel user.list log.list sistem.info');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

var API = {
  token: '', lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    if (!Konfig.siap()) return Promise.reject(new ApiError('KONFIG', 'Alamat server belum diisi di js/config.js.'));
    return fetch(CFG.GAS_API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // simple request → tanpa preflight
      body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        Jaringan.set(true);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2 && !(err && /tidak valid/.test(err.message))) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        Jaringan.set(false);                                         // TULIS tidak pernah diulang saat jaringan putus
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : (err && /tidak valid/.test(err.message) ? err.message : 'Tidak dapat terhubung ke server. Periksa internet.'));
      });
  },
  hangatkan: function (lingkup) {
    if (!Konfig.siap()) return;
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return;
      sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var Konfig = { siap: function () { return !!CFG.GAS_API_URL && /^https:\/\/script\.google(usercontent)?\.com\/.+\/exec/.test(CFG.GAS_API_URL) || /^https?:\/\/(localhost|127\.0\.0\.1)/.test(CFG.GAS_API_URL || ''); } };

/* ---------- Lapisan data: SWR + dedupe + epoch + batcher + prefetch + simpan sesi */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, pemantau: {},
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) {
      if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(e.d);
    }
    return this._jaringan(a, p, k, false);
  },
  ada: function (a, p) { var e = this.c[this.kunci(a, p)]; return !!(e && !e.tulis); },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;                    // hasil latar dari sebelum tulis: buang
      var lama = self.c[k], hs = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: hs };
      self.simpanSesi();
      if (self.pemantau[a]) self.pemantau[a](d);
      if (latar && lama && lama.h !== hs && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) {
      var q = minta && minta[i];
      if (r && r.ok && q) { self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; if (self.pemantau[q[0]]) self.pemantau[q[0]](r.data); }
    });
    this.simpanSesi();
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.dipakai = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).filter(function (k) { return !Data.c[k].tulis; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }        // baca
function T(a, p, o) { return API.panggil(a, p, o); }       // tulis

/* ---------- Sesi */
var Sesi = {
  uid: '', me: null, boot: null,
  muat: function () { API.token = bacaLokal('apa_t') || ''; this.me = bacaLokal('apa_me', true); this.uid = this.me ? this.me.id : ''; return !!API.token; },
  simpan: function (token, me) { API.token = token; this.me = me; this.uid = me.id; simpanLokal('apa_t', token); simpanLokal('apa_me', me); },
  simpanToken: function (t) { simpanLokal('apa_t', t); },
  bootTersimpan: function () { var b = bacaLokal('apa_boot', true); return b && b.me && this.me && b.me.id === this.me.id ? b : null; },
  terapkanBoot: function (b) { if (!b || !b.me) return; this.boot = b; this.me = b.me; this.uid = b.me.id; simpanLokal('apa_me', b.me); simpanLokal('apa_boot', b); Shell.gambar(); },
  peran: function () { return this.me ? this.me.role : ''; },
  pengelola: function () { return this.peran() === 'ADMIN' || this.peran() === 'PEMBUAT'; },
  boleh: function (id) { return !!(this.boot && this.boot.menu.some(function (m) { return m.id === id; })); },
  hapus: function (ingatHalaman) { Data.hapusSemua(); API.token = ''; this.me = null; this.boot = null; this.uid = ''; simpanLokal('apa_t', null); simpanLokal('apa_me', null); simpanLokal('apa_boot', null); if (!ingatHalaman) simpanLokal('apa_hal', null); HST = {}; },
  berakhir: function (pesan) { if (!API.token) return; this.hapus(true); Layar.login(pesan || 'Sesi berakhir. Silakan masuk kembali.'); },
  masuk: function (username, pin) {
    Data.hapusSemua();
    var tujuan = Router.parse(bacaLokal('apa_hal') || '#/beranda'), def = Halaman[tujuan.kunci] || Halaman.beranda;
    var muat = def.muat ? def.muat(tujuan.q, tujuan.param) : [];
    var sesudah = [['auth.boot', {}]].concat(muat);
    return T('auth.login', { username: username, pin: pin, perangkat: navigator.userAgent.slice(0, 110) }, { lengkap: true, sesudah: sesudah }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      (res.sesudah || []).forEach(function (r, i) { if (i > 0 && r.ok) { var q = sesudah[i]; Data.c[Data.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; } });
      if (boot && boot.ok) { Data.c[Data.kunci('auth.boot', {})] = { d: boot.data, t: Date.now(), h: hashData(boot.data) }; Sesi.terapkanBoot(boot.data); return boot.data; }
      return Sesi.muatBoot();
    });
  },
  muatBoot: function () { return Q('auth.boot', {}, { paksa: true }).then(function (b) { Sesi.terapkanBoot(b); return b; }); },
  keluar: function () {
    API._kirim({ action: 'auth.logout', token: API.token, payload: {} }, { diam: true }, 0).catch(function () { });   // tanpa menunggu & tanpa mengubah cache
    this.hapus(); Layar.login();
    toast('Anda sudah keluar.', 'info');
  }
};
Data.pemantau['auth.boot'] = function (b) { if (b && b.me && Sesi.me && b.me.id === Sesi.me.id) Sesi.terapkanBoot(b); };

/* ---------- Status jaringan */
var Jaringan = {
  online: true,
  set: function (v) { if (this.online === v) return; this.online = v; var el = $('#offline'); if (el) el.hidden = v; },
  pasang: function () { var self = this; window.addEventListener('offline', function () { self.set(false); }); window.addEventListener('online', function () { self.set(true); if (API.token) Router.segarkanDiam(); }); if (navigator.onLine === false) this.set(false); }
};

/* ---------- Router */
var Halaman = {}, HST = {};
function hst(id, def) { var o = HST[id] = HST[id] || {}; Object.keys(def || {}).forEach(function (k) { if (!(k in o)) o[k] = def[k]; }); return o; }
var Router = {
  seq: 0, cur: null, gulir: {},
  daftar: function (kunci, def) { Halaman[kunci] = def; },
  parse: function (hash) {
    var s = String(hash || '').replace(/^#\/?/, ''), bag = s.split('?'), parts = bag[0].split('/').filter(Boolean).map(decodeURIComponent), q = {};
    (bag[1] || '').split('&').forEach(function (kv) { if (!kv) return; var x = kv.split('='); q[decodeURIComponent(x[0])] = decodeURIComponent(x[1] || ''); });
    var id = parts[0] || 'beranda', kunci = parts.length > 1 ? id + '/:' : id;
    return { id: id, kunci: kunci, param: parts.slice(1), q: q, hash: '#/' + s };
  },
  ke: function (hash) { if (location.hash === hash) this.tampilkan(); else location.hash = hash; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    if (!Sesi.boot) return;
    var r = this.parse(location.hash || '#/beranda'), def = Halaman[r.kunci];
    if (!def || (def.akses && !Sesi.boleh(def.akses))) { location.replace('#/beranda'); return; }
    if (this.cur && !opsi.diam) this.gulir[this.cur.hash] = window.scrollY;
    var seq = ++this.seq, self = this, isi = $('#isi');
    if (!opsi.diam) { simpanLokal('apa_hal', r.hash); Data.dipakai = {}; }
    this.cur = r;
    Shell.aktif(def.nav || r.id, def, r);
    var el = document.createElement('div'); el.className = 'isi-hal';
    var ctx = { el: el, q: r.q, param: r.param, r: r, def: def, _nanti: [], basi: function () { return seq !== self.seq; }, nanti: function (fn) { this._nanti.push(fn); } };
    var sk = null;
    if (!opsi.diam) sk = setTimeout(function () { if (seq === self.seq) { isi.innerHTML = '<div class="isi-hal">' + kerangka(def.kerangka) + '</div>'; } }, 90);
    if (opsi.redup) isi.classList.add('redup');
    var p; try { p = Promise.resolve(def.render(ctx)); } catch (e) { p = Promise.reject(e); }
    return p.then(function () {
      if (ctx.basi()) return;
      clearTimeout(sk); isi.classList.remove('redup');
      var y = window.scrollY;
      isi.innerHTML = ''; isi.appendChild(el);
      if (def.aksi) pasangAksi(el, def.aksi, ctx);
      ctx._nanti.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
      if (opsi.diam || opsi.redup) window.scrollTo(0, y);
      else window.scrollTo(0, self.gulir[r.hash] || 0);
      pasangFoto(el);
    }, function (er) {
      if (ctx.basi()) return;
      clearTimeout(sk); isi.classList.remove('redup');
      if (opsi.diam) return;                                   // segarkan diam gagal: tampilan lama tetap
      isi.innerHTML = '<div class="isi-hal galat-hal"><div class="kosong"><div class="ilus" style="background:var(--danger-soft);color:var(--danger)">' + ikon(er && er.code === 'JARINGAN' ? 'wifiOff' : 'alert', 'lg') + '</div><h4>Gagal memuat</h4><p>' + h(er && er.message || 'Terjadi kesalahan.') + '</p><button class="btn hijau" id="cobaLagi">' + ikon('refresh') + ' Coba lagi</button></div></div>';
      $('#cobaLagi').onclick = function () { self.tampilkan(); };
    });
  },
  segarkanDiam: debounce(function () { if (Sesi.boot && !$('.lapis')) Router.tampilkan({ diam: true }); }, 120),
  muatUlang: function () { return this.tampilkan({ redup: true, diam: true }); }
};
function pasangAksi(el, aksi, ctx) {
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-aksi]'); if (!t || !el.contains(t)) return;
    var fn = aksi[t.getAttribute('data-aksi')]; if (!fn) return;
    e.preventDefault(); fn(ctx, t, e);
  });
}
function kerangka(jenis) {
  var s = '';
  if (jenis === 'beranda') s = '<div class="sk" style="height:34px;width:60%;margin-bottom:10px"></div><div class="sk" style="height:18px;width:40%;margin-bottom:20px"></div><div class="grid-stat">' + '<div class="sk" style="height:150px;border-radius:16px"></div>'.repeat(4) + '</div><div class="sk sk-kartu" style="margin-top:16px;height:200px"></div>';
  else if (jenis === 'detail') s = '<div class="sk" style="height:260px;border-radius:16px;margin-bottom:16px"></div>' + '<div class="sk sk-kartu"></div>'.repeat(2);
  else s = '<div class="sk" style="height:50px;border-radius:14px;margin-bottom:14px"></div>' + '<div class="sk sk-kartu" style="height:140px"></div>'.repeat(4);
  return s;
}
/* Gambar memudar masuk saat siap */
function pasangFoto(root) {
  $$('.foto img', root).forEach(function (img) {
    if (img.complete && img.naturalWidth) { img.classList.add('siap'); return; }
    img.addEventListener('load', function () { img.classList.add('siap'); }, { once: true });
    img.addEventListener('error', function () { img.remove(); }, { once: true });
  });
}
function fotoHTML(url, kelas, alt) {
  return '<div class="foto ' + (kelas || '') + '"><div class="ph">' + ikon('image', 'lg') + '</div>' + (url ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + h(url) + '" alt="' + h(alt || '') + '">' : '') + '</div>';
}

/* ---------- UI: toast, centang, sheet, konfirmasi, tombol */
function toast(pesan, jenis, ms) {
  var root = $('#toast'); if (!root) return;
  var t = document.createElement('div'); t.className = 'toast ' + (jenis || 'sukses'); t.setAttribute('role', 'status');
  t.innerHTML = ikon(jenis === 'galat' ? 'alert' : jenis === 'info' ? 'info' : jenis === 'peringatan' ? 'alert' : 'checkC') + '<span>' + h(pesan) + '</span>';
  root.appendChild(t);
  setTimeout(function () { t.classList.add('keluar'); setTimeout(function () { t.remove(); }, 220); }, ms || (jenis === 'galat' ? 4500 : 2600));
}
function centang() {
  var d = document.createElement('div'); d.className = 'centang-pop';
  d.innerHTML = '<div><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>';
  document.body.appendChild(d); setTimeout(function () { d.remove(); }, 700);
  if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) { }
}
var Sheet = {
  tumpuk: [],
  buka: function (o) {
    var lapis = document.createElement('div'); lapis.className = 'lapis';
    lapis.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + h(o.judul) + '"><div class="sheet-pegang"></div>' +
      '<div class="sheet-h"><h3>' + h(o.judul) + (o.sub ? '<small>' + h(o.sub) + '</small>' : '') + '</h3>' + (o.lencana || '') + '<button class="ikon-btn" data-tutup aria-label="Tutup">' + ikon('x') + '</button></div>' +
      '<div class="sheet-isi">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="sheet-kaki">' + o.kaki + '</div>' : '') + '</div>';
    document.body.appendChild(lapis); document.body.style.overflow = 'hidden';
    var api = { el: lapis, isi: $('.sheet-isi', lapis), kaki: $('.sheet-kaki', lapis), tutup: function (v) { Sheet._tutup(lapis); if (o.saatTutup) o.saatTutup(v); } };
    lapis.addEventListener('click', function (e) { if (e.target === lapis || e.target.closest('[data-tutup]')) api.tutup(); });
    lapis._esc = function (e) { if (e.key === 'Escape' && Sheet.tumpuk[Sheet.tumpuk.length - 1] === lapis) api.tutup(); };
    document.addEventListener('keydown', lapis._esc);
    this.tumpuk.push(lapis);
    if (o.siap) o.siap(api);
    pasangFoto(lapis);
    setTimeout(function () { var f = $('[autofocus]', lapis); if (f && window.innerWidth >= 768) f.focus(); }, 60);
    return api;
  },
  _tutup: function (lapis) {
    if (!lapis.isConnected) return;
    document.removeEventListener('keydown', lapis._esc);
    this.tumpuk = this.tumpuk.filter(function (x) { return x !== lapis; });
    lapis.classList.add('tutup'); setTimeout(function () { lapis.remove(); if (!Sheet.tumpuk.length) document.body.style.overflow = ''; }, 180);
  },
  tutupSemua: function () { this.tumpuk.slice().forEach(function (l) { Sheet._tutup(l); }); }
};
/** Konfirmasi kustom (pengganti confirm()) → Promise<boolean> */
function konfirmasi(o) {
  return new Promise(function (ok) {
    var lapis = document.createElement('div'); lapis.className = 'lapis tengah';
    var warna = o.bahaya ? 't-merah' : o.kuning ? 't-kuning' : 't-hijau';
    lapis.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true"><div class="tile ' + warna + '">' + ikon(o.ikon || (o.bahaya ? 'alert' : 'info'), 'lg') + '</div><h3>' + h(o.judul) + '</h3>' +
      (o.pesanHTML ? '<div style="color:var(--muted);margin:0 0 18px;text-align:left">' + o.pesanHTML + '</div>' : '<p>' + h(o.pesan || '') + '</p>') +
      '<div class="aksi"><button class="btn" data-v="0">' + h(o.batal || 'Batal') + '</button><button class="btn ' + (o.bahaya ? 'bahaya' : 'hijau') + '" data-v="1">' + h(o.ya || 'Ya, lanjutkan') + '</button></div></div>';
    document.body.appendChild(lapis);
    var selesai = function (v) { document.removeEventListener('keydown', esc); lapis.classList.add('tutup'); setTimeout(function () { lapis.remove(); }, 180); ok(v); };
    var esc = function (e) { if (e.key === 'Escape') selesai(false); };
    document.addEventListener('keydown', esc);
    lapis.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) selesai(b.getAttribute('data-v') === '1'); else if (e.target === lapis) selesai(false); });
    setTimeout(function () { $('[data-v="1"]', lapis).focus(); }, 30);
  });
}
/** Tombol memuat: spinner + nonaktif selama janji berjalan (cegah klik ganda) */
function sibuk(btn, janji) {
  if (!btn) return janji;
  var asli = btn.innerHTML, lebar = btn.offsetWidth;
  btn.disabled = true; btn.style.minWidth = lebar + 'px'; btn.innerHTML = '<span class="putar"></span>';
  return janji.then(function (v) { btn.disabled = false; btn.innerHTML = asli; return v; }, function (e) { btn.disabled = false; btn.innerHTML = asli; throw e; });
}
/** Tampilkan galat validasi server di bawah field yang sesuai */
function tampilGalat(root, er) {
  $$('.pesan-galat', root).forEach(function (x) { x.remove(); });
  $$('.in.galat, .unggah.galat', root).forEach(function (x) { x.classList.remove('galat'); });
  var dipasang = false;
  if (er && er.fields) Object.keys(er.fields).forEach(function (k) {
    var f = $('[data-f="' + k + '"]', root); if (!f) return;
    f.classList.add('galat'); dipasang = true;
    var m = document.createElement('div'); m.className = 'pesan-galat'; m.innerHTML = ikon('alert', 'sm') + h(er.message);
    (f.closest('.fld') || f.parentNode).appendChild(m);
  });
  toast(er && er.message || 'Gagal menyimpan.', 'galat');
  return dipasang;
}
function stepperHTML(nama, nilai, min, maks) {
  return '<div class="stepper" data-stepper><button type="button" data-langkah="-1" aria-label="Kurangi">' + ikon('minus') + '</button><input type="number" inputmode="numeric" name="' + h(nama) + '" data-f="' + h(nama) + '" value="' + (nilai || 1) + '" min="' + (min == null ? 1 : min) + '"' + (maks != null ? ' max="' + maks + '"' : '') + ' aria-label="Jumlah"><button type="button" data-langkah="1" aria-label="Tambah">' + ikon('plus') + '</button></div>';
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-langkah]'); if (!b) return;
  var inp = b.parentNode.querySelector('input'), v = (+inp.value || 0) + (+b.getAttribute('data-langkah'));
  var min = inp.min === '' ? -Infinity : +inp.min, maks = inp.max === '' ? Infinity : +inp.max;
  inp.value = Math.max(min, Math.min(maks, v)); inp.dispatchEvent(new Event('input', { bubbles: true }));
});

/* ---------- Foto: kamera belakang → kompres di browser (maks 1024 px, JPEG 0.7) */
function kompresFoto(file, maks, kualitas) {
  maks = maks || 1024; kualitas = kualitas || 0.7;
  var muatGambar = function () {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); }).catch(muatImg);
    return muatImg();
  };
  function muatImg() { return new Promise(function (ok, gagal) { var url = URL.createObjectURL(file), img = new Image(); img.onload = function () { ok(img); }; img.onerror = function () { gagal(new Error('Foto tidak bisa dibaca.')); }; img.src = url; }); }
  return muatGambar().then(function (bmp) {
    var w = bmp.width, hh = bmp.height, s = Math.min(1, maks / Math.max(w, hh));
    var cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(hh * s);
    var c2 = cv.getContext('2d'); c2.fillStyle = '#fff'; c2.fillRect(0, 0, cv.width, cv.height); c2.drawImage(bmp, 0, 0, cv.width, cv.height);
    var url = cv.toDataURL('image/jpeg', kualitas);
    if (url.length > 2.6e6) url = cv.toDataURL('image/jpeg', 0.5);
    return { dataUrl: url, kb: Math.round(url.length * 0.75 / 1024), w: cv.width, h: cv.height };
  });
}
function pilihFoto(kamera) {
  return new Promise(function (ok) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    if (kamera) inp.setAttribute('capture', 'environment');
    inp.onchange = function () { ok(inp.files && inp.files[0] ? inp.files[0] : null); };
    inp.click();
  });
}

/* ---------- PWA: daftar service worker + tawaran pasang */
var Pasang = {
  prompt: null,
  init: function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function (e) { console.warn('SW gagal', e); }); });
    }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); Pasang.prompt = e; if (Router.cur && (Router.cur.id === 'lainnya' || Router.cur.id === 'beranda')) Router.segarkanDiam(); });
    window.addEventListener('appinstalled', function () { Pasang.prompt = null; toast('Aplikasi terpasang di layar utama.'); });
  },
  terpasang: function () { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  ios: function () { return /iphone|ipad|ipod/i.test(navigator.userAgent); },
  jalankan: function () {
    if (this.prompt) { this.prompt.prompt(); this.prompt.userChoice.then(function () { Pasang.prompt = null; Router.segarkanDiam(); }); return; }
    Sheet.buka({ judul: 'Pasang di layar utama', isi: this.ios()
      ? '<ol style="padding-left:20px;line-height:1.8"><li>Buka aplikasi ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambahkan ke Layar Utama</b> → <b>Tambah</b>.</li></ol>'
      : '<ol style="padding-left:20px;line-height:1.8"><li>Buka di <b>Chrome</b>.</li><li>Ketuk menu <b>⋮</b> di kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li></ol>' });
  }
};
