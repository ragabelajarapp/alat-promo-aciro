/* Ikon SVG sprite (garis 24px) — tanpa CDN, dipasang sekali ke <body> */
(function () {
  var P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    promo: 'M3 11v2a1 1 0 0 0 1 1h2l6 4V6L6 10H4a1 1 0 0 0-1 1zM16 9.5a3 3 0 0 1 0 5M19 6.5a7 7 0 0 1 0 11',
    alat: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2.1 2.1 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
    box: 'M3 4h18v4H3zM5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
    chevR: 'M9 6l6 6-6 6', chevL: 'M15 6l-6 6 6 6', chevD: 'M6 9l6 6 6-6',
    back: 'M19 12H5M12 19l-7-7 7-7',
    pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    camera: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    check: 'M5 12l5 5L20 7',
    checkC: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',
    x: 'M6 6l12 12M18 6 6 18',
    alert: 'M12 3.5 2.5 20h19zM12 10v4M12 17h.01',
    cart: 'M3 4h2l2.4 11h10.2L20 7H6.2M9 20h.01M17 20h.01',
    refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    logout: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3',
    chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
    history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
    filter: 'M3 5h18l-7 8v6l-4 2v-8z',
    download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
    file: 'M6 3h8l5 5v13H6zM14 3v5h5',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
    store: 'M3 9l1.5-5h15L21 9M3 9v1a3 3 0 0 0 6 0V9M9 9v1a3 3 0 0 0 6 0V9M15 9v1a3 3 0 0 0 6 0V9M5 13v8h14v-8',
    image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
    key: 'M15 7a4 4 0 1 1-3.5 6L5 19.5V22H2v-3l6.5-6.5A4 4 0 0 1 15 7z',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
    layers: 'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5',
    frame: 'M6 3h12v18H6zM9 7h6',
    pole: 'M12 21V6M7 10l5-5 5 5M8 21h8',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    pkg: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    toggle: 'M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7zM16 12h.01',
    wifiOff: 'M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M5 12.9a10 10 0 0 1 5-2.3M2 8.8a15 15 0 0 1 5.4-3.2M14.5 10.8a10 10 0 0 1 4.5 2.1M11 5a15 15 0 0 1 11 3.8',
    phone: 'M7 2h10v20H7zM11 18h2',
    restock: 'M4 4h16v16H4zM12 8v8M8 12h8',
    sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
    wrench2: 'M14 7l3-3 3 3-3 3M17 4l-9 9M5 16l3 3-3 3-3-3z'
  };
  var DOT = { dots: [[5, 12], [12, 12], [19, 12]], dotsV: [[12, 5], [12, 12], [12, 19]] };
  var s = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">';
  Object.keys(P).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24"><path d="' + P[k] + '"/></symbol>'; });
  Object.keys(DOT).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + DOT[k].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="1.6" fill="currentColor" stroke="none"/>'; }).join('') + '</symbol>'; });
  s += '</svg>';
  function pasang() { var d = document.createElement('div'); d.innerHTML = s; document.body.insertBefore(d.firstChild, document.body.firstChild); }
  if (document.body) pasang(); else document.addEventListener('DOMContentLoaded', pasang);
  window.ikon = function (n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
})();
