/* ===== Hitungan ===== */
const rupiah = j => j >= 1000 ? `Rp${(j / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M` : `Rp${j.toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
// cicilan anuitas, bunga tetap sepanjang tenor
const hitungKpr = ({ harga, dp, tahun, bunga }) => { const pinjaman = harga * (1 - dp / 100), i = bunga / 1200; return { pinjaman, uangMuka: harga - pinjaman, cicilan: pinjaman * i / (1 - (1 + i) ** (-12 * tahun)) }; };
const cocok = (p, s) => (!s.status || p.status === s.status) && (!s.kota || p.kota === s.kota) && (!s.jenis || p.jenis === s.jenis) && (!s.maks || p.harga <= +s.maks);
// lebar kartu dalam kisi 12 kolom: satu lebar, lalu tiga kecil. Sisa di akhir dilebarkan supaya barisnya selalu penuh.
const susunLebar = n => Array.from({ length: n }, (_, i) => { if (i % 4 === 0) return 12; const sebaris = Math.min(3, n - (i - i % 4) - 1); return 12 / sebaris; });
const cari = id => PROPERTI.find(p => p.id === id);
const susunPesan = d => { const p = cari(d.properti), apa = d.mau === 'titip jual' ? 'menitipkan properti untuk dijual' : `${d.mau} ${p ? `${p.nama} (${p.area})` : 'properti'}`; return [`Halo Selasar Properti, saya mau ${apa}.`, d.nama && `Nama: ${d.nama}`, d.tanggal && `Tanggal survei: ${d.tanggal}`, d.hitungan, d.catatan && `Catatan: ${d.catatan}`].filter(Boolean).join('\n'); };
console.assert(Math.abs(hitungKpr({ harga: 125, dp: 20, tahun: 1, bunga: 12 }).cicilan - 8.8849) < .001 && rupiah(8900) === 'Rp8,9 M' && rupiah(59.55) === 'Rp59,6 jt', 'hitungan KPR rusak');
console.assert([1, 2, 3, 4, 5, 6, 7, 8].every(n => susunLebar(n).reduce((a, b) => a + b) % 12 === 0) && susunLebar(8).join() === '12,4,4,4,12,4,4,4', 'susunan kartu rusak');
{ const p = { status: 'Dijual', kota: 'Jakarta', jenis: 'Rumah', harga: 2450 }; console.assert(cocok(p, { status: '', kota: 'Jakarta', maks: '3000' }) && !cocok(p, { maks: '2000' }) && !cocok(p, { status: 'Disewa' }), 'saringan rusak'); }

/* ===== Alat ===== */
const $ = (s, a = document) => a.querySelector(s), $$ = (s, a = document) => [...a.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const urlWa = t => `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(t)}`;
const segarkan = () => $$('a[data-wa]').forEach(a => { a.href = urlWa(a.dataset.wa || susunPesan(a.dataset)); a.target = '_blank'; a.rel = 'noopener'; });
const foto = (p, sizes, lain = 'loading="lazy" decoding="async"') => `<img src="${alamatFoto(p.id, 1600, 1067)}" srcset="${alamatFoto(p.id, 900, 600)} 900w, ${alamatFoto(p.id, 1600, 1067)} 1600w" sizes="${sizes}" width="1600" height="1067" ${lain}>`;
const pilihan = (nilai, teks = nilai) => `<option value="${nilai}">${teks}</option>`;
const ikon = (nama, n = 1) => Array.from({ length: n }, (_, i) => `<svg class="ikon" style="--i:${i}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${nama}"/></svg>`).join('');
let gulirKe = el => el.scrollIntoView({ behavior: tenang ? 'auto' : 'smooth' }), sesudahSaring = () => {};   // diganti oleh gerak scroll di bawah

/* ===== Gambar isi dari data ===== */
$('.bilah').innerHTML = PEMBUKA.map(cari).map((p, i) => `<button type="button" aria-pressed="${i === 1}" aria-label="Lihat ${p.nama}">${foto(p, '(max-width: 700px) 130vw, 70vw', `alt="" fetchpriority="${i === 1 ? 'high' : 'low'}"`)}<span class="papan"><b>${p.nama}</b><span>${rupiah(p.harga)}${p.status === 'Disewa' ? ' per bulan' : ''}</span></span></button>`).join('');

/* ===== Sketsa arsitek =====
   Garis ditarik dua kali dan melewati sudut, lalu bidangnya diarsir. benih: angka yang sama selalu menghasilkan goresan yang sama. */
const pena = benih => {
  let s = benih; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = a => (r() - .5) * 2 * a, f = n => n.toFixed(1);
  const garis = (x1, y1, x2, y2, lebih = 7, kali = 2) => { const p = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / p, v = (y2 - y1) / p; return Array.from({ length: kali }, () => { const a = lebih * (.2 + r()), b = lebih * (.2 + r()); return `M${f(x1 - u * a + g(.6))} ${f(y1 - v * a + g(.6))}Q${f((x1 + x2) / 2 + g(1.2))} ${f((y1 + y2) / 2 + g(1.2))} ${f(x2 + u * b + g(.6))} ${f(y2 + v * b + g(.6))}`; }).join(''); };
  const kotak = (x, y, w, h, lebih = 4, kali = 2) => garis(x, y, x + w, y, lebih, kali) + garis(x + w, y, x + w, y + h, lebih, kali) + garis(x + w, y + h, x, y + h, lebih, kali) + garis(x, y + h, x, y, lebih, kali);
  const lingkar = (x, y, j) => [0, 1].map(() => `M${f(x + j + g(.7))} ${f(y + g(.7))}a${f(j + g(.5))} ${f(j + g(.5))} 0 1 1 -.6 -${f(1 + r() * 2)}`).join('');
  // arsiran: garis sejajar yang dipotong tepi bidang cembung, jarak dan panjangnya tidak persis sama
  const arsir = (titik, sudut, jarak) => { const t = sudut * Math.PI / 180, dx = Math.cos(t), dy = Math.sin(t), d = titik.map(([x, y]) => y * dx - x * dy), hasil = [];
    for (let c = Math.min(...d) + jarak * .4; c < Math.max(...d); c += jarak * (.7 + r() * .6)) {
      const k = []; titik.forEach(([x, y], i) => { const [u, v] = titik[(i + 1) % titik.length], a = y * dx - x * dy - c, b = v * dx - u * dy - c; if (a * b < 0) { const m = a / (a - b); k.push((x + (u - x) * m) * dx + (y + (v - y) * m) * dy); } });
      if (k.length === 2) { k.sort((a, b) => a - b); const a = k[0] + g(1.4), b = k[1] + g(1.4) - (r() < .18 ? (k[1] - k[0]) * .35 * r() : 0); hasil.push(`M${f(a * dx - c * dy)} ${f(a * dy + c * dx)}L${f(b * dx - c * dy + g(.4))} ${f(b * dy + c * dx + g(.4))}`); }
    } return hasil; };
  return { r, g, garis, kotak, lingkar, arsir };
};
const persegi = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// lubang berlengkung: pusat, tinggi mulai lengkung, jari-jari, dan garis bawahnya
const lengkung = (cx, y, R, bawah) => [[cx - R, bawah], ...Array.from({ length: 15 }, (_, i) => { const t = Math.PI * (1 - i / 14); return [cx + R * Math.cos(t), y - R * Math.sin(t)]; }), [cx + R, bawah]];
// kertas: menggambar bidang dari belakang ke depan. Tiap bidang menutup yang di belakangnya, jadi gambarnya berlapis.
const kertas = benih => {
  const p = pena(benih), isi = [], tulis = t => t.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L');
  const tambah = (jenis, d) => { const a = isi[isi.length - 1]; if (a && a[0] === jenis) a[1] += d; else isi.push([jenis, d]); };
  const k = { r: p.r, g: p.g, tambah,
    garis: (a, b, c, d, lebih = 5, kali = 2) => tambah(kali > 1 ? 'tegas' : 'bantu', p.garis(a, b, c, d, lebih, kali)),
    arsir: (t, s, j) => tambah('arsir', p.arsir(t, s, j).join('')),  lingkar: (x, y, j) => tambah('bantu', p.lingkar(x, y, j)),
    // s, j: sudut dan jarak arsiran. kali 1: garis tipis. mulus: tepi lengkung.
    bidang: (t, { s = 58, j, lebih = 4, kali = 2, mulus } = {}) => { tambah('tutup', `M${tulis(t)}z`); if (mulus) tambah(kali > 1 ? 'tegas' : 'bantu', `M${tulis(t)}M${tulis(t.map(([x, y]) => [x + p.g(.8), y + p.g(.8)]))}`); else t.forEach((q, i) => k.garis(...q, ...t[(i + 1) % t.length], lebih, kali)); if (j) k.arsir(t, s, j); },
    kotak: (x, y, w, h, o) => k.bidang(persegi(x, y, w, h), o),
    // balok aksonometri: x, y sudut belakang di tanah; a ke kanan, b ke kiri, h tinggi
    balok: (x, y, a, b, h, j = 4.4) => { const A = [x + a * .9, y + a * .45], B = [x - b * .9, y + b * .45], C = [A[0] + B[0] - x, A[1] + B[1] - y], n = ([u, v], z = h) => [u, v - z]; k.bidang([B, C, n(C), n(B)], { lebih: 3 }); for (let z = 9; z < h - 3; z += 9) k.garis(...n(B, z), ...n(C, z), 0, 1); for (let m = 1; m < 4; m++) { const u = [B[0] + (C[0] - B[0]) * m / 4, B[1] + (C[1] - B[1]) * m / 4]; k.garis(...u, ...n(u), 0, 1); } k.bidang([C, A, n(A), n(C)], { s: 74, j, lebih: 3 }); k.bidang([[x, y - h], n(A), n(C), n(B)], { lebih: 3 }); },
    pohon: (x, y, j) => { k.garis(x, y + j * 1.9, x, y, 1); tambah('tutup', `M${tulis(Array.from({ length: 12 }, (_, i) => [x + j * Math.cos(i * .524), y + j * Math.sin(i * .524)]))}z`); k.lingkar(x, y, j); k.lingkar(x + j * .2, y - j * .1, j * .82); k.arsir([[x, y - j * .7], [x + j * .8, y], [x + j * .4, y + j * .8], [x - j * .3, y + j * .8]], 52, 2.4); },
    hasil: () => isi };
  return k;
};
/* Sketsa dilukis di kanvas sekali saja, jadi menggulir hanya menggeser gambar jadi, bukan menggambar ulang ribuan garis.
   pelan 0: dilukis diam-diam sebelum masuk layar, dicicil paling lama 5 ms per frame. pelan > 0: tergores di depan mata selama sekian ms.
   W dan H 0: gambarnya mengikuti ukuran asli bidangnya, jadi buat(lebar, tinggi) dipanggil ulang tiap kali dilukis.
   datar, tegak: sisi gambar yang dipertahankan kalau bidangnya terpotong (0 kiri/atas, 1 kanan/bawah). */
const GORES = { tegas: [1, 1], bantu: [1, .5], arsir: [.8, .58] }, semuaKanvas = [];
const kanvas = (induk, W, H, buat, { datar = 1, tegak = .5, pelan = 0, tebal = 1 } = {}) => {
  const c = document.createElement('canvas'); c.className = 'sketsa'; c.setAttribute('aria-hidden', 'true'); induk.append(c); let daftar, giliran = 0;
  c.lukis = langsung => { const nomor = ++giliran, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; c.perlu = false; c.ukuran = `${w}x${h}`; if (!W || !daftar) daftar = buat(w, h);
    const gaya = getComputedStyle(c), dpr = Math.min(devicePixelRatio || 1, w > 900 ? 1.5 : 2), s = W ? Math.max(w / W, h / H) : 1, x = c.getContext('2d'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    x.setTransform(s * dpr, 0, 0, s * dpr, (w - W * s) * datar * dpr, (h - H * s) * tegak * dpr); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = gaya.color; x.fillStyle = gaya.getPropertyValue('--alas').trim(); let i = 0; const mulai = performance.now(), n = daftar.length;
    const cicil = () => { if (nomor !== giliran) return; const t = performance.now(), batas = langsung || !pelan ? n : Math.min(n, Math.ceil((t - mulai + 16) / pelan * n));
      while (i < batas && (langsung || performance.now() - t < 5)) { const [jenis, d, pudar = 1] = daftar[i++], p = new Path2D(d); if (jenis === 'tutup') { x.globalAlpha = 1; x.fill(p); } else { const [garis, terang] = GORES[jenis]; x.lineWidth = garis * tebal / s; x.globalAlpha = terang * pudar; x.stroke(p); } }
      if (i < n) requestAnimationFrame(cicil); }; cicil(); };
  c.perlu = true; c.tampil = false; semuaKanvas.push(c); (pelan ? dekat : jauh).observe(c); ukur.observe(c); return c;
};
const amati = rootMargin => new IntersectionObserver(e => e.forEach(({ target: c, isIntersecting }) => { c.tampil = isIntersecting; if (isIntersecting && c.perlu) c.lukis(tenang); }), { rootMargin });
const jauh = amati('110% 0px'), dekat = amati('-8% 0px'), lukisUlang = c => { c.perlu = true; if (c.tampil) c.lukis(true); };
const ukur = new ResizeObserver(e => e.forEach(({ target: c }) => { if (c.ukuran && c.clientWidth && c.ukuran !== `${c.clientWidth}x${c.clientHeight}`) lukisUlang(c); }));
// isi satu ruang pada gambar potongan: tangga, jendela, ruang gelap, meja dan lampu, rak, atau pintu
const ruangan = (k, x, y, w, h, jenis) => {
  k.kotak(x, y, w, h, { lebih: 1, kali: 1 });
  if (jenis === 0) { const n = 8, u = (w - 20) / n, v = h / n; for (let i = 0; i < n; i++) { const a = x + 9 + u * i, b = y + h - v * i; k.garis(a, b, a, b - v, .4, 1); k.garis(a, b - v, a + u, b - v, .4, 1); if (i % 2) k.garis(a, b - v, a, b - v - 13, 0, 1); } k.garis(x + 9, y + h - 17, x + w - 24, y + 1, 1); k.arsir([[x + 9, y + h], [x + w - 11, y], [x + w - 11, y + 7], [x + 22, y + h]], -50, 3); }
  if (jenis === 1) { for (let i = 1; i < 5; i++) k.garis(x + w * i / 5, y + 5, x + w * i / 5, y + h, 0, 1); k.garis(x + 5, y + 13, x + w - 5, y + 13, 0, 1); k.arsir([[x + w * .45, y + 5], [x + w * .78, y + 5], [x + w * .5, y + h], [x + w * .2, y + h]], 118, 4); }
  if (jenis === 2) { k.arsir(persegi(x + 4, y + 4, w - 8, h - 4), 58, 3.4); k.kotak(x + w * .55, y + 12, w * .24, h - 12, { lebih: 1 }); }
  if (jenis === 3) { [.32, .68].forEach(m => { const a = x + w * m; k.garis(a, y, a, y + 11, 0, 1); k.bidang([[a - 2, y + 11], [a + 2, y + 11], [a + 7, y + 17], [a - 7, y + 17]], { lebih: 0, kali: 1 }); }); k.kotak(x + w * .22, y + h - 14, w * .56, 3, { lebih: 2 }); [.28, .72].forEach(m => k.garis(x + w * m, y + h - 11, x + w * m, y + h, 0, 1)); [.12, .84].forEach(m => { k.garis(x + w * m, y + h - 18, x + w * m, y + h, 0, 1); k.garis(x + w * m, y + h - 9, x + w * (m + (m < .5 ? .07 : -.07)), y + h - 9, 0, 1); }); }
  if (jenis === 4) { for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) k.kotak(x + 9 + a * (w - 18) / 5, y + 7 + b * (h - 8) / 3, (w - 18) / 5, (h - 8) / 3, { lebih: 0, kali: 1, s: 90 - 35 * (b % 2), j: (a * 3 + b * 2) % 4 === 0 ? 0 : 3 }); }
  if (jenis === 5) { k.kotak(x + w * .62, y + 10, 17, h - 10, { s: 58, j: 3, lebih: 1 }); k.kotak(x + 10, y + 8, 26, 15, { lebih: 1 }); k.garis(x + 10, y + 23, x + 36, y + 8, 0, 1); k.kotak(x + 8, y + h - 9, 34, 9, { lebih: 1, s: 0, j: 3 }); }
};

/* sketsa kartu, bidang gambar 260 x 160 */
const SKETSA = {
  // selasar dua lantai, satu titik hilang
  kolonade: benih => { const k = kertas(benih), X = 30, Y = 98, y = (x, m) => Y + (x - X) * m / 226, irisan = (a, b, m, n) => [[a, y(a, m)], [b, y(b, m)], [b, y(b, n)], [a, y(a, n)]];
    [-150, -128, 40, 52, 64, 84].forEach(m => k.garis(X, Y, 264, y(264, m), 0, 1)); k.garis(0, Y, 262, Y, 0, 1);
    for (let i = 7, d = 226 * .7 ** 7; i >= 0; i--, d /= .7) { const a = X + d, e = X + d * .7, w = d * .075, c = a - w - d * .06, t = (e + c) / 2;
      k.bidang(irisan(e, a, -128, -44), { kali: 1, lebih: 0, s: 60, j: 2 + d / 48 }); k.bidang(irisan(e, a, -28, 62), { kali: 1, lebih: 0, s: 90, j: 2 + d / 60 }); k.arsir(irisan(e, t, -28, 62), 56, 2 + d / 60);
      [-96, 4].forEach(m => k.tambah('tegas', `M${e} ${y(e, m)}Q${t} ${y(t, m - 44)} ${c} ${y(c, m)}M${e} ${y(e, m - 5)}Q${t} ${y(t, m - 50)} ${c} ${y(c, m - 6)}`));
      k.bidang(irisan(e, a, -44, -28), { s: -52, j: 1.8 + d / 90, lebih: 1 }); k.garis(e, y(e, -62), a, y(a, -62), 1); for (let n = 1; n < 7; n++) { const u = e + (a - e) * n / 7; k.garis(u, y(u, -62), u, y(u, -44), 0, 1); }
      [[-128, -44], [-28, 62]].forEach(([m, n]) => { k.bidang(irisan(c, a - w, m, n), { s: 58, j: 1.7 + d / 110, lebih: 2 }); k.bidang(irisan(a - w, a, m, n), { lebih: 3 }); }); k.arsir(irisan(e, a, 62, 78), 5, 1.6 + d / 80); }
    k.garis(X + 14, y(X + 14, 62), 264, y(264, 62), 4); return k.hasil(); },
  // tangga tiga bordes, dipotong
  tangga: benih => { const k = kertas(benih), L = [148, 104, 60, 16]; k.kotak(24, -8, 236, 156, { kali: 1, lebih: 0 }); [[112, 116], [112, 72], [112, 28]].forEach(([x, y]) => { k.kotak(x, y - 6, 60, 26, { kali: 1, lebih: 2 }); k.garis(x + 30, y - 6, x + 30, y + 20, 0, 1); k.arsir([[x + 8, y - 6], [x + 30, y - 6], [x + 14, y + 20], [x, y + 20]], 118, 4); });
    for (let f = 0; f < 3; f++) { const d = f % 2 ? -1 : 1, X = d > 0 ? 80 : 206, n = 9, u = d * 14, v = 44 / n, A = i => [X + u * i, L[f] - v * i], [ax, ay] = A(0), [bx, by] = A(n), pelat = [[ax, ay], [bx, by], [bx, by + 11], [ax + u, ay + 6]];
      k.kotak(d > 0 ? 206 : 34, L[f + 1], 46, 7, { s: -48, j: 3, lebih: 3 }); k.bidang(pelat, { s: -48, j: 3, lebih: 3 });
      for (let i = 0; i < n; i++) { const [x, y] = A(i), [p, q] = A(i + 1); k.garis(x, y, x, q, 1); k.garis(x, q, p, q, 1.5); k.garis(x + u / 2, q, x + u / 2, q - 20, 0, 1); } k.garis(ax + u / 2, ay - v - 20, bx - u / 2, by - 20, 6); k.garis(ax + u / 2, ay - v - 11, bx - u / 2, by - 11, 2, 1); const c = d > 0 ? 206 : 80; k.garis(c, L[f + 1] - 20, c + d * 44, L[f + 1] - 20, 2); for (let i = 1; i < 5; i++) k.garis(c + d * i * 9, L[f + 1] - 20, c + d * i * 9, L[f + 1], 0, 1); }
    k.kotak(24, -8, 11, 158, { s: 45, j: 3.4 }); k.kotak(250, -8, 11, 158, { s: 45, j: 3.4 }); k.kotak(12, 148, 252, 9, { s: -48, j: 3.4 }); return k.hasil(); },
  // gugus gedung aksonometri, bertumpuk
  massa: benih => { const k = kertas(benih), O = [168, 76], di = (a, b, z) => [O[0] + (a - b) * .9, O[1] + (a + b) * .45 - z]; for (let i = -3; i < 9; i++) { k.garis(i * 44 - 60, 170, i * 44 + 260, 10, 0, 1); k.garis(i * 44 - 130, 10, i * 44 + 190, 170, 0, 1); }
    k.balok(...O, 88, 98, 12); k.balok(...di(8, 8, 12), 34, 38, 66, 3.6); k.balok(...di(14, 14, 78), 22, 26, 16, 3); k.balok(...di(50, 10, 12), 30, 36, 42, 3.8); k.balok(...di(54, 14, 54), 20, 24, 9, 3); k.balok(...di(12, 56, 12), 62, 34, 26, 4); k.balok(...di(18, 60, 38), 28, 24, 18, 3.4); k.balok(...di(54, 62, 38), 14, 18, 8, 3);
    const [x, y] = di(20, 18, 40); k.garis(x, y - 60, x, y - 92, 3); [[236, 134], [222, 146], [92, 138], [246, 118]].forEach(([u, v], i) => k.pohon(u, v, 6 + i)); return k.hasil(); },
  // potongan denah: dinding, kolom, tangga, perabot, dan garis as
  denah: benih => { const k = kertas(benih); [122.5, 221].forEach(x => { k.garis(x, 20, x, 164, 3, 1); k.lingkar(x, 11, 8); }); [38.5, 117.5].forEach(y => { k.garis(38, y, 264, y, 3, 1); k.lingkar(28, y, 8); });
    for (let i = 1; i < 7; i++) k.garis(127 + i * 13, 43, 127 + i * 13, 113, 0, 1); for (let i = 1; i < 6; i++) k.garis(127, 43 + i * 12, 214, 43 + i * 12, 0, 1);
    for (let i = 0; i < 9; i++) k.kotak(230, 44 + i * 7.4, 34, 7.4, { lebih: 0, kali: 1 }); k.garis(247, 108, 247, 48, 0); k.garis(247, 48, 243, 55, 0); k.garis(247, 48, 251, 55, 0);
    k.kotak(140, 56, 44, 26, { s: 58, j: 3.6, lebih: 2 }); [[146, 47], [164, 47], [146, 83], [164, 83]].forEach(([x, y]) => k.kotak(x, y, 12, 8, { lebih: 1, kali: 1 })); k.kotak(136, 134, 50, 24, { lebih: 2 }); k.kotak(136, 134, 14, 24, { lebih: 1, s: 90, j: 3 }); k.kotak(72, 54, 30, 40, { lebih: 2, kali: 1 }); k.kotak(76, 57, 22, 9, { lebih: 1, kali: 1 });
    const dinding = [[70, 34, 62, 9], [174, 34, 90, 9], [118, 43, 9, 52], [118, 122, 9, 42], [127, 113, 72, 9], [232, 113, 32, 9]]; dinding.forEach(([x, y, w, h]) => k.kotak(x, y, w, h, { s: -45, j: 2.8, lebih: 3 })); [[115.5, 31.5], [214, 31.5], [115.5, 110.5], [214, 110.5]].forEach(([x, y]) => { k.kotak(x, y, 14, 14, { s: 45, j: 2 }); k.arsir(persegi(x, y, 14, 14), -45, 2); });
    k.tambah('bantu', 'M174 43v42M174 85a42 42 0 0 1-42-42M199 122v33M199 155a33 33 0 0 0 33-33'); return k.hasil(); },
  // ruang tinggi dengan mezanin, jendela besar, dan lampu gantung
  ruang: benih => { const k = kertas(benih), V = [146, 84], P = (x, y, t) => [V[0] + (x - V[0]) * t, V[1] + (y - V[1]) * t], ke = (x, y, a, b, n = 2) => k.garis(...P(x, y, a), ...P(x, y, b), 3, n), petak = (x, y, v, a, b, o) => k.bidang([P(x, y, a), P(x, y, b), P(x, v, b), P(x, v, a)], o);
    k.kotak(104, 38, 92, 70, { lebih: 5 }); for (let i = 1; i < 10; i++) ke(104 + i * 9.2, 108, 1, 4, 1); [1.2, 1.5, 1.95, 2.6].forEach(t => { k.garis(...P(104, 108, t), ...P(196, 108, t), 0, 1); k.garis(...P(104, 38, t), ...P(196, 38, t), 3); k.garis(...P(104, 41, t), ...P(196, 41, t), 3, 1); });
    k.kotak(108, 72, 84, 4, { s: -50, j: 2.6, lebih: 3 }); k.garis(108, 63, 192, 63, 2); for (let i = 1; i < 14; i++) k.garis(108 + i * 6, 63, 108 + i * 6, 72, 0, 1); k.kotak(114, 46, 18, 17, { s: 58, j: 2.6, lebih: 1 }); k.kotak(142, 44, 42, 12, { lebih: 2 }); for (let i = 1; i < 5; i++) k.garis(142 + i * 8.4, 44, 142 + i * 8.4, 56, 0, 1); k.kotak(114, 82, 20, 26, { s: 58, j: 2.4, lebih: 2 }); k.kotak(146, 82, 38, 15, { lebih: 2, s: 0, j: 3 });
    [[1.08, 1.36], [1.46, 1.84], [1.98, 2.5], [2.7, 3.5]].forEach(([a, b]) => { petak(196, 44, 70, a, b, { s: 118, j: 2.4 + a, lebih: 3 }); petak(196, 76, 102, a, b, { s: 118, j: 3 + a, lebih: 3 }); k.garis(...P(196, 57, a), ...P(196, 57, b), 1, 1); k.arsir([P(194, 108, a), P(194, 108, b), P(150, 108, b), P(158, 108, a)], 6, 2 + a); });
    for (let i = 0; i < 9; i++) { const a = 1.15 + i * .17, h = 108 - i * 4; petak(104, h, h - 4, a, a + .17, { lebih: 1, s: 78, j: 3 }); k.garis(...P(104, h - 4, a), ...P(104, h - 24, a), 0, 1); } k.garis(...P(104, 84, 1.15), ...P(104, 52, 2.6), 4); k.arsir([P(104, 38, 1), P(104, 60, 1.1), P(104, 50, 2.9), P(104, 38, 2.9)], 74, 5);
    [[128, 1.3, 62], [150, 1.5, 58], [170, 1.35, 64]].forEach(([x, t, y]) => { const [a, b] = P(x, 38, t); k.garis(a, b, a, y, 0, 1); k.bidang([[a - 2, y], [a + 2, y], [a + 9, y + 8], [a - 9, y + 8]], { lebih: 1, s: 70, j: 2.4 }); }); k.balok(176, 118, 34, 18, 8, 3); k.balok(150, 126, 16, 14, 5, 3); return k.hasil(); },
};


/* sketsa panjang di antara bagian, lebar gambar 1440. [tinggi, fungsi yang mengembalikan lapisan dari belakang ke depan] */
// kota berlapis: siluet jauh, gedung bertingkat, lalu jalan layang dan pohon. s: besar gedung, derek: letak derek
const langit = (T, s, derek) => benih => { const a = kertas(benih), b = kertas(benih + 50), c = kertas(benih + 99);
  for (let x = -20; x < 1450;) { const w = (28 + a.r() * 54) * s, h = T * (.42 + a.r() * .46); a.kotak(x, T - h, w, h, { kali: 1, lebih: 4, s: 90, j: a.r() < .5 ? 8 : 0 }); if (a.r() < .4) a.kotak(x + w * .25, T - h - 14 * s, w * .5, 14 * s, { kali: 1, lebih: 2 }); x += w * (.75 + a.r() * .3); }
  const menara = (x, w, h, j) => { const y = T - h; if (j === 0) { let v = T; [1, .74, .46].forEach((m, i) => { const t = h * [.5, .32, .18][i], u = x + w * (1 - m) / 2; v -= t; b.kotak(u, v, w * m, t, { lebih: 5 }); b.arsir(persegi(u + w * m * .58, v, w * m * .42, t), 62, 3.8); for (let z = v + 8; z < v + t - 4; z += 9) b.garis(u + 4, z, u + w * m * .54, z, 0, 1); }); b.garis(x + w / 2, y, x + w / 2, y - 22 * s, 2); }
    if (j === 1) { b.kotak(x, y, w, h, { lebih: 6 }); for (let v = y + 9; v < T - 8; v += 13) for (let u = 0; u < 4; u++) b.kotak(x + w * (.08 + u * .23), v, w * .15, 7, { kali: 1, lebih: 0, s: 58, j: b.r() < .4 ? 2.2 : 0 }); }
    if (j === 2) { b.kotak(x, y, w * .58, h, { s: 0, j: 6, lebih: 6 }); b.bidang([[x + w * .58, y], [x + w, y + 16 * s], [x + w, T], [x + w * .58, T]], { s: 66, j: 3.4, lebih: 5 }); for (let u = 1; u < 4; u++) b.garis(x + w * .58 * u / 4, y, x + w * .58 * u / 4, T, 0, 1); }
    if (j === 3) { b.bidang([[x, T], [x, y + 20 * s], [x + w * .5, y], [x + w, y + 20 * s], [x + w, T]], { lebih: 5 }); for (let v = y + 26 * s; v < T; v += 11) b.garis(x + 3, v, x + w - 3, v, 0, 1); b.arsir([[x + w * .5, y], [x + w, y + 20 * s], [x + w, T], [x + w * .5, T]], -58, 4.2); }
    if (j === 4) { const n = 5, t = h / n; for (let i = 0; i < n; i++) { const g = (i % 2 ? 1 : -1) * 5 * s; b.kotak(x + g, T - t * (i + 1), w, t, { lebih: 3, s: i % 2 ? 58 : 118, j: 5 }); } } };
  for (let x = -24, n = 0; x < 1450; n++) { const w = (44 + b.r() * 46) * s, h = T * (.24 + b.r() * .5); menara(x, w, h, n % 5); x += w * (.94 + b.r() * .5); }
  derek.forEach(x => { const t = 14; for (let v = t + 8; v < T; v += 12) b.tambah('arsir', `M${x} ${v}l10 12M${x + 10} ${v}l-10 12`); b.garis(x, T, x, t, 0); b.garis(x + 10, T, x + 10, t, 0); b.garis(x - 56 * s, t + 10, x + 170 * s, t + 10, 4); b.garis(x - 56 * s, t + 16, x + 150 * s, t + 16, 2, 1); b.garis(x + 5, 1, x - 56 * s, t + 10, 2, 1); b.garis(x + 5, 1, x + 120 * s, t + 10, 2, 1); b.garis(x + 5, 1, x + 5, t + 10, 0); b.kotak(x - 54 * s, t + 10, 20, 12, { s: 58, j: 3 }); b.garis(x + 128 * s, t + 16, x + 128 * s, t + 62 * s, 0, 1); b.kotak(x + 128 * s - 8, t + 62 * s, 16, 8, { s: -50, j: 3 }); });
  const Y = T - 40 * s; for (let x = 20; x < 1450; x += 118 * s) { c.kotak(x, Y + 8, 11 * s, T - Y, { s: 58, j: 3.4 }); c.bidang([[x - 9 * s, Y + 8], [x + 20 * s, Y + 8], [x + 11 * s, Y + 17 * s], [x, Y + 17 * s]], { lebih: 2 }); } c.kotak(-10, Y, 1470, 8, { s: -58, j: 4.6, lebih: 0 }); c.garis(-10, Y - 7, 1460, Y - 7, 0, 1); for (let x = 0; x < 1450; x += 12) c.garis(x, Y - 7, x, Y, 0, 1);
  for (let x = 66 * s; x < 1450; x += (60 + c.r() * 120) * s) c.pohon(x, T - 17 * s, (6 + c.r() * 5) * s); c.garis(-10, T - 1, 1450, T - 1, 0); return [a.hasil(), b.hasil(), c.hasil()]; };
// satu rumah tampak depan dengan sisi samping dan bidang atap yang menjauh ke kanan. x, y: sudut kiri bawah, s: skala, jenis 0-4. Mengembalikan lebarnya.
const rumah = (k, x, y, s, jenis) => {
  const q = (a, b) => [x + a * s, y - b * s], kali = s < .6 ? 1 : 2, X = 30, D = 11, rapat = j => Math.max(2.4, j * (.55 + s * .45));
  const bid = (t, o = {}) => k.bidang(t.map(([a, b]) => q(a, b)), { lebih: 3 * s, kali, ...o, j: o.j && rapat(o.j) }), kot = (a, b, w, h, o) => bid([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], o), gar = (a, b, c, d, l = 0, n = 1) => k.garis(...q(a, b), ...q(c, d), l * s, n);
  const jendela = (a, b, w, h, daun) => { kot(a, b, w, h, { lebih: 1, s: 118, j: 4 }); gar(a + w / 2, b, a + w / 2, b + h); gar(a, b + h * .62, a + w, b + h * .62); if (s > .6) kot(a - 1.5, b - 2.5, w + 3, 2.5, { lebih: 1, kali: 1 }); if (daun) [a - 5.5, a + w + 1].forEach(u => kot(u, b, 4.5, h, { lebih: 0, kali: 1, s: 0, j: 2.6 })); };
  const pintu = (a, h = 25) => { kot(a, 0, 13, h, { lebih: 1, s: 90, j: 3.4 }); if (s > .6) k.lingkar(...q(a + 10, h * .45), .9); };
  const samping = (a, h, j = 3.2) => bid([[a, 0], [a + X, D], [a + X, h + D], [a, h]], { s: 66, j });
  if (jenis === 0) {   // dua lantai, atap pelana menghadap jalan, balkon
    samping(66, 62); bid([[33, 97], [33 + X, 97 + D], [73 + X, 58 + D], [73, 58]], { s: 44, j: 3.4 }); for (let i = 1; i < 6; i++) gar(33 + 40 * i / 6, 97 - 39 * i / 6, 33 + X + 40 * i / 6, 97 + D - 39 * i / 6);
    bid([[0, 0], [66, 0], [66, 63], [33, 93], [0, 63]]); bid([[-7, 57], [33, 98], [33, 92], [-3, 55]], { lebih: 2, s: 45, j: 3 }); bid([[73, 57], [33, 98], [33, 92], [69, 55]], { lebih: 2, s: -45, j: 3 }); k.lingkar(...q(33, 74), 4.5 * s); gar(33, 69.5, 33, 78.5); gar(28.5, 74, 37.5, 74);
    jendela(9, 42, 15, 17, 1); kot(37, 34, 20, 27, { lebih: 1 }); gar(47, 34, 47, 61); k.arsir([q(38, 34), q(47, 34), q(47, 60), q(38, 60)], 118, rapat(3.6)); kot(31, 32, 33, 3, { lebih: 2, s: -48, j: 3 }); gar(31, 44, 64, 44, 2, 2); for (let u = 33; u < 64; u += 4) gar(u, 35, u, 44);
    gar(0, 31, 66, 31, 2); jendela(8, 8, 18, 16); pintu(42); bid([[36, 28], [61, 28], [65, 25], [32, 25]], { lebih: 1, s: 0, j: 2.4 }); return 104 * s; }
  if (jenis === 1) {   // satu lantai, atap limas, teras bertiang, dan carport
    kot(0, 0, 74, 34); jendela(8, 9, 20, 16, 1); pintu(38); kot(54, 11, 13, 14, { lebih: 1, s: 118, j: 3.6 }); kot(78, 0, 34, 29, { lebih: 1, kali: 1, s: 58, j: 3.4 }); mobil(k, ...q(79, 1), 1, s * .56);
    bid([[-9, 33], [18, 66], [60, 66], [84, 33]], { lebih: 4 }); for (let i = 1; i < 7; i++) gar(-9 + 27 * i / 7, 33 + 33 * i / 7, 84 - 24 * i / 7, 33 + 33 * i / 7); k.arsir([q(38, 34), q(84, 33), q(60, 66), q(44, 66)], 70, rapat(4)); gar(18, 66, 24, 34); gar(60, 66, 54, 34);
    bid([[30, 33], [43, 49], [56, 33]], { lebih: 2, s: 62, j: 3 }); [31, 53].forEach(u => kot(u, 0, 3, 32, { lebih: 1, s: 45, j: 2.6 })); kot(28, 0, 31, 3, { lebih: 1, s: 0, j: 2.4 }); kot(72, 29, 46, 4, { lebih: 3, s: -48, j: 3 }); [77, 112].forEach(u => kot(u, 0, 3, 29, { lebih: 1, s: 45, j: 2.6 })); return 118 * s; }
  if (jenis === 2) {   // modern, dua kotak bertumpuk, lantai atas menjorok
    samping(80, 35); kot(0, 0, 80, 35); kot(6, 0, 28, 26, { lebih: 1, s: 0, j: 3 }); pintu(41); jendela(60, 7, 15, 20); bid([[94, 35], [94 + X, 35 + D], [94 + X, 71 + D], [94, 71]], { s: 66, j: 3.2 }); kot(16, 35, 78, 36, { lebih: 4 }); kot(20, 39, 24, 28, { lebih: 1, s: 90, j: 2.8 }); kot(48, 39, 42, 28, { lebih: 1 }); [58.5, 69, 79.5].forEach(u => gar(u, 39, u, 67)); k.arsir([q(50, 39), q(66, 39), q(80, 67), q(64, 67)], 118, rapat(3.6)); gar(48, 49, 90, 49, 1, 2); for (let u = 51; u < 90; u += 4) gar(u, 39, u, 49);
    bid([[12, 71], [98, 71], [98 + X, 71 + D], [12 + X, 71 + D]], { lebih: 3 }); kot(12, 70, 86, 5, { lebih: 3, s: -48, j: 3 }); bid([[34, 75], [52, 75], [52, 88], [34, 88]], { lebih: 2, s: 90, j: 3 }); gar(36, 88, 50, 88, 3); [[64, 80], [72, 82], [81, 79]].forEach(([u, v]) => k.lingkar(...q(u, v), 4 * s)); return 128 * s; }
  if (jenis === 3) {   // rumah kopel: dua atap pelana kembar dengan dinding bersama
    samping(100, 38); [50, 0].forEach(o => { bid([[o + 25, 68], [o + 25 + X, 68 + D], [o + 55 + X, 35 + D], [o + 55, 35]], { s: 48, j: 3.4 }); for (let i = 1; i < 5; i++) gar(o + 25 + 6 * i, 68 - 6.6 * i, o + 25 + X + 6 * i, 68 + D - 6.6 * i); });
    [0, 50].forEach(o => { bid([[o, 0], [o + 50, 0], [o + 50, 39], [o + 25, 64], [o, 39]]); bid([[o - 5, 34], [o + 25, 68], [o + 25, 63], [o - 2, 32]], { lebih: 2, s: 48, j: 3 }); bid([[o + 55, 34], [o + 25, 68], [o + 25, 63], [o + 52, 32]], { lebih: 2, s: -48, j: 3 }); kot(o + 19, 42, 12, 11, { lebih: 1, s: 118, j: 3 }); gar(o + 25, 42, o + 25, 53); jendela(o + (o ? 24 : 8), 10, 17, 15); pintu(o + (o ? 6 : 32)); gar(o + (o ? 3 : 29), 28, o + (o ? 22 : 48), 28, 2, 2); });
    kot(48.5, 0, 3, 37, { lebih: 2, s: 45, j: 2.4 }); return 134 * s; }
  // atap miring satu arah, dinding kayu tegak, jendela tinggi
  bid([[84, 0], [84 + X, D], [84 + X, 44 + D], [84, 44]], { s: 66, j: 3.2 }); bid([[0, 0], [84, 0], [84, 44], [0, 70]]); k.arsir([q(2, 1), q(36, 1), q(36, 57), q(2, 67)], 90, rapat(3.4)); bid([[-8, 71], [92, 41], [92 + X, 41 + D], [-8 + X, 71 + D]], { lebih: 4 }); for (let i = 1; i < 8; i++) gar(-8 + 100 * i / 8, 71 - 30 * i / 8, -8 + X + 100 * i / 8, 71 + D - 30 * i / 8); bid([[-8, 71], [92, 41], [92, 36], [-8, 66]], { lebih: 3, s: 60, j: 3 });
  kot(10, 8, 18, 42, { lebih: 1 }); [22, 36].forEach(v => gar(10, v, 28, v)); gar(19, 8, 19, 50); k.arsir([q(11, 8), q(19, 8), q(27, 49), q(19, 49)], 118, rapat(3.4)); pintu(42); jendela(60, 9, 18, 16); kot(38, 27, 44, 3, { lebih: 2, s: 0, j: 2 }); return 122 * s;
};
const mobil = (k, x, y, arah, s = 1) => { const q = ([a, b]) => [x + (arah > 0 ? a : 58 - a) * s, y - b * s]; k.bidang([[0, 5], [2, 13], [13, 15], [21, 23], [39, 23], [48, 15], [57, 13], [58, 5]].map(q), { lebih: 1.5 * s, s: 0, j: 3.4 }); k.bidang([[16, 15], [22, 21.5], [38, 21.5], [45, 15]].map(q), { lebih: 0, kali: 1 }); k.garis(...q([30, 21.5]), ...q([30, 6]), 0, 1); [13, 45].forEach(a => { const [u, v] = q([a, 5]); k.tambah('tutup', `M${u - 5 * s} ${v}a${5 * s} ${5 * s} 0 1 0 ${10 * s} 0a${5 * s} ${5 * s} 0 1 0-${10 * s} 0z`); k.lingkar(u, v, 5 * s); k.lingkar(u, v, 2.4 * s); }); };
const SELA = {
  // gedung bertingkat yang dipotong: ruang di tiap lantai, ruang bawah tanah, dan pondasinya
  potongan: [260, benih => { const a = kertas(benih), b = kertas(benih + 50), Y = 184, W = 90, L = [1, 2, 3, 3, 2, 1, 2, 4, 4, 3, 2, 2, 3, 1, 2, 3, 1]; let lalu = -1;
    for (let x = -20; x < 1450;) { const w = 46 + a.r() * 64, h = 54 + a.r() * 118; a.kotak(x, Y - h, w, h, { kali: 1, lebih: 3, s: 90, j: a.r() < .55 ? 8 : 0 }); x += w * .88; }
    L.forEach((n, i) => { const x = i * W - 24, t = Y - n * 42; if (i % 4 === 1) { b.bidang([[x - 8, t - 2], [x + W / 2, t - 32], [x + W + 8, t - 2]], { s: 62, j: 4 }); b.kotak(x + W * .68, t - 30, 9, 16, { s: 45, j: 3, lebih: 1 }); b.garis(x + W / 2, t - 32, x + W / 2, t - 2, 0, 1); } else if (i % 4 === 3) { b.kotak(x + 14, t - 20, 30, 18, { s: 58, j: 3.6 }); b.garis(x + 62, t, x + 62, t - 34, 2); b.garis(x + 55, t - 26, x + 69, t - 26, 1); } else { b.garis(x, t - 14, x + W, t - 14, 3); for (let u = 6; u < W; u += 9) b.garis(x + u, t - 14, x + u, t - 2, 0, 1); }
      for (let f = 0; f < n; f++) { let j = Math.floor(b.r() * 6); if (j === lalu) j = (j + 1) % 6; lalu = j; ruangan(b, x, Y - (f + 1) * 42 + 4, W, 38, j); } });
    L.forEach((n, i) => { const x = i * W - 24; for (let f = 1; f <= n; f++) b.kotak(x - 4, Y - f * 42 - 2, W + 8, 6, { s: -48, j: 2.8, lebih: 3 }); const m = Math.max(n, L[i - 1] || 0); b.kotak(x - 3.5, Y - m * 42, 7, m * 42, { s: 45, j: 2.8, lebih: 2 }); });
    b.kotak(-10, Y, 1470, 6, { s: -48, j: 3.4, lebih: 0 }); const x0 = 6 * W - 24; b.kotak(x0, Y + 6, 4 * W, 32, { lebih: 2, kali: 1 }); for (let i = 0; i < 4; i++) { b.kotak(x0 + i * W + 14, Y + 24, 52, 9, { lebih: 1, s: 58, j: 3 }); b.kotak(x0 + i * W + 26, Y + 17, 26, 7, { lebih: 1, kali: 1 }); [24, 56].forEach(u => b.lingkar(x0 + i * W + u, Y + 35, 3.4)); } for (let i = 0; i < 5; i++) b.kotak(x0 + i * W - 4, Y + 6, 8, 32, { s: 45, j: 2.6, lebih: 1 }); b.kotak(x0 - 8, Y + 38, 4 * W + 16, 7, { s: -48, j: 3 });
    L.forEach((_, i) => { const x = i * W - 24; if (i > 5 && i < 11) { [-9, 9].forEach(u => b.garis(x + u, Y + 45, x + u, 262, 0, 1)); return; } b.kotak(x - 5, Y + 6, 10, 26, { s: -48, j: 3, lebih: 2 }); b.bidang([[x - 5, Y + 32], [x + 5, Y + 32], [x + 24, Y + 41], [x + 24, Y + 49], [x - 24, Y + 49], [x - 24, Y + 41]], { s: -48, j: 3.4, lebih: 3 }); [-13, 0, 13].forEach(u => b.garis(x + u, Y + 49, x + u, 262, 0, 1)); for (let m = 0; m < 2; m++) { const u = x + 24 + m * 24; b.arsir([[u, Y + 9], [u + 22, Y + 9], [u + 14, Y + 17 + b.r() * 14], [u - 6, Y + 15 + b.r() * 10]], -58, 3.4); } }); return [a.hasil(), b.hasil()]; }],
  // rangka atap tiga dimensi: empat kuda-kuda, gording, dan sebagian genteng terpasang
  rangka: [260, benih => { const a = kertas(benih), b = kertas(benih + 50), B = 214, T = 66;
    for (let x = -110; x < 1450; x += 165) { a.garis(x, 190, x + 100, 36, 6, 1); a.garis(x + 200, 190, x + 100, 36, 6, 1); a.garis(x, 190, x + 200, 190, 4, 1); [.33, .66].forEach(t => a.garis(x + 100 * t, 190 - 154 * t, x + 200 - 100 * t, 190 - 154 * t, 2, 1)); }
    for (let x = -70; x < 1450; x += 318) { const kiri = (t, n) => [x + 120 * t + 46 * n, B + (T - B) * t - 22 * n], kanan = (t, n) => [x + 240 - 120 * t + 46 * n, B + (T - B) * t - 22 * n], atap = [kanan(0, 0), kanan(1, 0), kanan(1, 3), kanan(0, 3)];
      b.kotak(x + 240 + 128, B - 58, 9, 110, { kali: 1, lebih: 0, s: 45, j: 4 }); for (let n = 3; n > 0; n--) { b.garis(...kiri(0, n), ...kiri(1, n), 4); b.garis(...kiri(0, n), ...kanan(0, n), 4); b.garis(...kiri(1, n), x + 120 + 46 * n, B - 22 * n, 0, 1); b.garis(...kiri(.5, n), x + 120 + 46 * n, B - 22 * n, 0, 1); } for (let n = 0; n <= 6; n++) b.garis(...kiri(n / 6, 0), ...kiri(n / 6, 3), 7, n % 2 ? 1 : 2);
      b.bidang(atap, { lebih: 8 }); for (let n = 1; n < 9; n++) b.garis(...kanan(n / 9, 0), ...kanan(n / 9, 3), 1); b.arsir([kanan(0, 0), kanan(.78, 0), kanan(.78, 3), kanan(0, 3)], 51, 6); b.arsir([kanan(0, 0), kanan(.45, 0), kanan(.45, 3), kanan(0, 3)], 78, 6);
      b.bidang([[x, B], [x + 120, T], [x + 120, T + 12], [x + 15, B]], { s: 80, j: 4 }); b.bidang([[x + 240, B], [x + 120, T], [x + 120, T + 12], [x + 225, B]], { s: -80, j: 4 }); b.kotak(x + 116, T + 11, 8, B - T - 11, { s: 40, j: 3.4 }); [-1, 1].forEach(s => { const P = x + 120; b.garis(P - s * 4, B - 3, P - s * 58, (B + T) / 2, 4); b.garis(P - s * 58, (B + T) / 2, P - s * 58, B, 3); b.garis(P - s * 58, B, P - s * 88, B - 40, 3); b.lingkar(P - s * 58, (B + T) / 2 + 3, 4.5); b.lingkar(P - s * 58, B, 4.5); }); b.lingkar(x + 120, T + 14, 6);
      b.kotak(x - 14, B, 268, 9, { s: -58, j: 4, lebih: 8 }); [8, 114, 220].forEach(u => { b.kotak(x + u, B + 9, 13, 42, { s: 45, j: 3 }); b.bidang([[x + u - 6, B + 9], [x + u + 19, B + 9], [x + u + 13, B + 16], [x + u, B + 16]], { lebih: 1 }); }); [[21, 114], [127, 220]].forEach(([u, v]) => { b.garis(x + u, B + 12, x + v, 262, 0, 1); b.garis(x + v, B + 12, x + u, 262, 0, 1); }); } return [a.hasil(), b.hasil()]; }],
  // selasar dua tingkat dengan menara dan pagar balkon
  arkade: [260, benih => { const a = kertas(benih), b = kertas(benih + 50), c = kertas(benih + 99), rata = { lebih: 0 };
    for (let x = -30; x < 1450;) { const w = 60 + a.r() * 80, h = 150 + a.r() * 80; a.bidang([[x, 262], [x, 262 - h], [x + w / 2, 240 - h], [x + w, 262 - h], [x + w, 262]], { kali: 1, lebih: 3, s: 64, j: a.r() < .5 ? 9 : 0 }); x += w; }
    [288, 1008].forEach(x => { b.garis(x, 2, x, 14, 2); b.bidang(lengkung(x, 34, 22, 44), { mulus: 1, s: 66, j: 3.4 }); b.kotak(x - 32, 40, 64, 20, { lebih: 3 }); [-18, 0, 18].forEach(u => b.bidang(lengkung(x + u, 50, 5, 59), { mulus: 1, s: 58, j: 2.2 })); });
    b.kotak(-10, 60, 1470, 200, { lebih: 0, kali: 1 }); b.kotak(-10, 56, 1470, 8, { ...rata, s: -58, j: 4 }); b.kotak(-10, 64, 1470, 4, { ...rata, kali: 1 }); b.kotak(-10, 138, 1470, 8, { ...rata, s: -58, j: 4 }); b.kotak(-10, 146, 1470, 4, { ...rata, kali: 1 });
    for (let x = -72; x < 1450; x += 72) { const m = x + 36; b.bidang(lengkung(m, 98, 27, 138), { mulus: 1, kali: 1 }); b.bidang(lengkung(m, 98, 22, 138), { mulus: 1, s: 62, j: 3.6 }); b.bidang(lengkung(m + 4, 102, 13, 134), { mulus: 1, s: 90, j: 2.6, kali: 1 }); b.kotak(m - 26, 119, 52, 4, { lebih: 2 }); for (let u = -22; u < 24; u += 5.5) b.garis(m + u, 123, m + u, 138, 0, 1); b.kotak(x - 5, 68, 10, 70, { s: 45, j: 3.4, lebih: 1 }); b.kotak(x - 8, 68, 16, 5, { lebih: 1 }); }
    for (let x = -144; x < 1450; x += 144) { const m = x + 72; b.bidang(lengkung(m, 208, 60, 262), { mulus: 1, kali: 1 }); b.bidang(lengkung(m, 208, 50, 262), { mulus: 1, s: 64, j: 5 }); for (let t = 12; t < 170; t += 11) { const p = Math.cos(t * Math.PI / 180), q = Math.sin(t * Math.PI / 180); b.garis(m + 50 * p, 208 - 50 * q, m + 60 * p, 208 - 60 * q, 0, 1); }
      c.bidang(lengkung(m + 9, 214, 36, 262), { mulus: 1, s: 58, j: 3.4 }); c.bidang(lengkung(m + 16, 220, 22, 262), { mulus: 1, s: 90, j: 2.4 }); c.garis(m, 158, m, 176, 0, 1); c.bidang([[m - 3, 176], [m + 3, 176], [m + 5, 188], [m - 5, 188]], { lebih: 1 }); c.kotak(x - 13, 150, 26, 112, { s: -50, j: 4.2, lebih: 1 }); c.kotak(x - 16, 202, 32, 6, { lebih: 1 }); c.kotak(x - 17, 252, 34, 10, { lebih: 1, s: 0, j: 3 }); }
    c.garis(-10, 259, 1450, 259, 0); return [a.hasil(), b.hasil(), c.hasil()]; }],
  langit: [260, langit(260, 1, [330, 1030])],
  // kota di belakang nama pada kaki halaman
  kota: [420, langit(420, 1.7, [250, 905])],
  // kompleks perumahan di lereng: tiga baris rumah, tanggul, pohon, tiang listrik, pagar, dan jalan
  perumahan: [260, benih => { const a = kertas(benih), b = kertas(benih + 50), c = kertas(benih + 99);
    a.tambah('bantu', 'M-10 96C90 40 170 34 270 70S430 96 520 58 690 22 800 62s190 40 290 4 210-34 370 34M-10 112C120 74 220 92 330 100s200-34 330-20 180 26 300 8 260-40 490 12');
    a.arsir([[180, 46], [262, 72], [250, 96], [150, 84]], 62, 7); a.arsir([[700, 38], [790, 62], [770, 92], [660, 78]], 62, 7); a.arsir([[1180, 48], [1290, 60], [1280, 92], [1150, 80]], 62, 7);
    // menara air
    a.kotak(612, 34, 34, 24, { s: 90, j: 4, kali: 1 }); a.bidang([[608, 34], [629, 22], [650, 34]], { kali: 1 }); [[616, 58, 610, 122], [642, 58, 648, 122], [616, 84, 646, 108], [642, 84, 612, 108], [613, 84, 645, 84], [611, 108, 647, 108]].forEach(q => a.garis(...q, 1, 1));
    // menggambar sederet rumah dan mengembalikan letak sela di antaranya
    const baris = (k, y, s, mulai, jarak, urut) => { const celah = []; for (let x = mulai, n = 0; x < 1450; n++) { const j = urut[n % urut.length]; x += rumah(k, x, y, s, j) + jarak * (.7 + k.r() * .6); celah.push(x - jarak * .4); if (k.r() < .55) k.pohon(x - jarak * .55, y - 15 * s, (6.5 + k.r() * 3.5) * s); } return celah; };
    baris(a, 128, .5, -20, 13, [0, 3, 1, 4, 0, 2, 3]);
    b.kotak(-10, 128, 1470, 5, { lebih: 0, kali: 1, s: -55, j: 7 }); baris(b, 180, .74, -52, 18, [1, 0, 4, 3, 2, 0, 3, 1]);
    // tanggul batu di belakang baris depan
    c.kotak(-10, 180, 1470, 9, { lebih: 0, s: -55, j: 5 }); for (let x = 0; x < 1450; x += 17 + c.r() * 12) c.garis(x, 180, x, 189, 0, 1);
    const celah = baris(c, 232, 1, -34, 26, [3, 1, 0, 2, 4, 0, 1, 3, 2, 4]);
    // pagar rendah, tiang listrik dengan kabelnya, trotoar, dan jalan
    [[96, 74], [380, 60], [706, 82], [1010, 64], [1262, 78]].forEach(([x, w]) => { c.garis(x, 219, x + w, 219, 2); c.garis(x, 229, x + w, 229, 2, 1); for (let u = 0; u <= w; u += 6) c.garis(x + u, 216, x + u, 232, 0, 1); [0, w].forEach(u => c.kotak(x + u - 3, 213, 6, 19, { lebih: 1, s: 45, j: 2.6 })); });
    const tiang = celah.filter((_, i) => i % 2 === 0); tiang.forEach(x => { c.garis(x, 236, x, 104, 1); c.garis(x + 3, 236, x + 3, 104, 1, 1); c.garis(x - 15, 111, x + 18, 111, 2); c.garis(x - 11, 119, x + 14, 119, 2, 1); [-13, 0, 15].forEach(u => c.garis(x + u, 111, x + u, 107, 0, 1)); });
    tiang.slice(1).forEach((x, i) => [[-13, 107, 14], [15, 107, 18], [12, 119, 16]].forEach(([u, y, turun]) => c.tambah('bantu', `M${tiang[i] + u} ${y}Q${(tiang[i] + x) / 2 + u} ${y + turun} ${x + u} ${y}`)));
    c.kotak(-10, 232, 1470, 5, { lebih: 0, s: -55, j: 4.5 }); c.garis(-10, 241, 1450, 241, 0, 1); c.garis(-10, 259, 1450, 259, 0); for (let x = 10; x < 1450; x += 44) c.garis(x, 250, x + 24, 250, 0, 1); [[228, 1], [842, -1], [1150, 1]].forEach(([x, d]) => mobil(c, x, 255, d)); return [a.hasil(), b.hasil(), c.hasil()]; }],
  // garis ukuran
  ukur: [150, benih => { const k = kertas(benih); k.garis(-10, 75, 1450, 75, 0); k.garis(-10, 92, 1450, 92, 0, 1); for (let x = 20, n = 0; x < 1440; n++) { k.garis(x, 50, x, 102, 3, 1); k.garis(x - 8, 83, x + 8, 67, 0); const w = 74 + k.r() * 130; if (n % 3 === 1) k.arsir(persegi(x, 75, w, 17), -52, 4.4); for (let u = x + 12; u < x + w - 4; u += 12) k.garis(u, 71, u, 79, 0, 1); x += w; } return [k.hasil()]; }],
  // serambi bertiang di belakang menu, bentuknya sama dengan lambang
  serambi: [76, benih => { const k = kertas(benih); for (let x = 150; x < 1450; x += 480) { k.bidang([[x, 26], [x + 120, 2], [x + 240, 26]], { s: 62, j: 4, lebih: 5 }); k.bidang([[x + 34, 24], [x + 120, 8], [x + 206, 24]], { kali: 1, lebih: 0 }); k.lingkar(x + 120, 18, 4); }
    for (let x = -20, i = 0; x < 1450; x += 40, i++) { k.kotak(x + 10, 36, 30, 28, { kali: 1, lebih: 0, s: 58, j: [3, 4.4, 0, 3.6, 6][i % 5] }); if (i % 5 === 2) k.kotak(x + 18, 44, 14, 20, { lebih: 1, s: 90, j: 2.6 }); k.kotak(x, 40, 10, 24, { lebih: 1 }); k.garis(x + 3.5, 40, x + 3.5, 64, 0, 1); k.garis(x + 6.5, 40, x + 6.5, 64, 0, 1); k.kotak(x - 3, 36, 16, 4, { lebih: 1 }); }
    k.kotak(-10, 26, 1470, 7, { s: -55, j: 4, lebih: 0 }); k.kotak(-10, 33, 1470, 3, { lebih: 0, kali: 1 }); [64, 68, 72].forEach((y, i) => k.kotak(-10, y, 1470, 4, { lebih: 0, kali: 1, s: -55, j: i === 1 ? 5 : 0 })); return [k.hasil()]; }],
};
$('.kpr').insertAdjacentHTML('beforeend', '<div class="sela" data-sela="langit" aria-hidden="true"></div>');
$$('[data-sela]').forEach((el, i) => { const [T, gambar] = SELA[el.dataset.sela]; if (el.matches('.sela')) el.innerHTML = '<div class="tirai"></div>'; kanvas(el.firstChild || el, 1440, T, () => { const l = gambar(i + 21); return l.flatMap((q, n) => q.map(([jenis, d]) => [jenis, d, n || l.length === 1 ? 1 : .45])); }, { datar: 0, tegak: el.matches('.tipis') ? .5 : 1 }); });   // lapisan paling belakang dibuat pudar

/* tanda centang berupa kotak yang digores dan diarsir */

$$('.centang').forEach((el, i) => { const p = pena(i + 160); el.classList.add('sketsa'); el.setAttribute('viewBox', '0 0 26 26'); el.innerHTML = `<path pathLength="1" class="tegas" d="${p.kotak(4, 4, 18, 18, 3)}"/><path pathLength="1" class="arsir" d="${p.arsir([[22, 6], [22, 22], [6, 22]], 122, 3).join('')}"/><path pathLength="1" class="cawang" d="M8 13.500l4 5q5-10 12-15"/>`; });
// kotak centang berkas KPR
$$('.berkas input').forEach((x, i) => { const p = pena(i + 90); x.insertAdjacentHTML('afterend', `<svg class="sketsa" viewBox="0 0 26 26" aria-hidden="true"><path class="tegas" d="${p.kotak(4, 4, 18, 18, 3)}"/><path class="cawang" d="M8 13.500l4 5q5-10 12-15"/></svg>`); });
$('.berkas').addEventListener('change', () => { $('.berkas output').textContent = `${$$('.berkas :checked').length} dari ${$$('.berkas input').length} siap`; });
kanvas($('.lain'), 260, 160, () => SKETSA.ruang(5), { pelan: 1600, tegak: 1 });
// bidang biru solid: rumah dan pohon di sisi kanan, arsirannya memudar ke arah tulisan. Di formulir rumahnya berderet sampai tepi.
$$('.bidang-biru').forEach((el, i) => kanvas(el, 0, 0, (w, h) => { const k = kertas(i + 400), y = h - 10, arsiran = pena(i + 420).arsir(persegi(w * .34, -6, w * .66 + 6, h + 12), 118, 6).reverse().map((d, n, semua) => ['arsir', d, .04 + .9 * n / semua.length]);
  const keping = el.querySelector('.keping');
  if (keping) { const hp = keping.offsetTop > 90, s = hp ? .7 : .86, dasar = hp ? keping.offsetTop - 14 : h - 14, awal = hp ? w * .46 : keping.offsetLeft + [...keping.children].reduce((n, x) => n + x.offsetWidth + 8, 0) + 34;
    for (let x = awal, n = 0; x < w; n++) { x += rumah(k, x, dasar, s, [3, 0, 2][n % 3]) + 26 * s; k.pohon(x - 10 * s, dasar - 15 * s, 8 * s); x += 14 * s; } k.garis(awal - 18, dasar, w + 8, dasar, 6); }
  else if (w < 340) { rumah(k, w - 92, y, .64, [0, 2, 3][i % 3]); k.garis(w - 104, y, w + 8, y, 6); }
  else { rumah(k, w - 142, y, .7, [0, 2, 3][i % 3]); k.pohon(w - 24, y - 16, 8.5); k.garis(w - 160, y, w + 8, y, 6); }
  return [...arsiran, ...k.hasil()]; }, { datar: 0, tegak: 0, pelan: 1000 }));
/* ===== Tekstur bahan: bidang warna tanpa garis, supaya tidak semuanya arsiran ===== */
const TINT = [0, 1, 2, 3, 4].map(i => `var(--t${i})`);
const pecahan = (r, x, y, j) => { const n = 4 + Math.floor(r() * 3), a = r() * 6.28; return `M${Array.from({ length: n }, (_, i) => { const t = a + i / n * 6.28, k = j * (.55 + r() * .45); return `${(x + k * Math.cos(t)).toFixed(1)} ${(y + k * Math.sin(t)).toFixed(1)}`; }).join('L')}z`; };
const ubin = (x, y, w, h, warna) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${warna}"/>`, pola = (id, w, h, isi, x = 0, y = 0) => `<pattern id="b-${id}" x="${x}" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${isi}</pattern>`;
const BAHAN = (() => { const { r } = pena(31), acak = (a, b) => TINT[a + Math.floor(r() * (b - a + 1))]; let teraso = ubin(0, 0, 90, 90, TINT[0]), mozaik = '', batu = '', parket = '';
  for (let i = 0; i < 40; i++) { const x = r() * 90, y = r() * 90, d = pecahan(r, 0, 0, 1.2 + r() * 3.2), w = acak(2, 4); [-90, 0, 90].forEach(a => [-90, 0, 90].forEach(b => { if (x + a > -8 && x + a < 98 && y + b > -8 && y + b < 98) teraso += `<path fill="${w}" transform="translate(${(x + a).toFixed(1)} ${(y + b).toFixed(1)})" d="${d}"/>`; })); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) mozaik += ubin(i * 6, j * 6, 5.2, 5.2, acak(1, 4));
  for (let b = 0; b < 6; b++) [0, 1, 2].forEach(n => { const w = acak(0, 2), x = n * 32 - (b % 2) * 16; parket += ubin(x, b * 8, 31.2, 7.3, w); if (b % 2 && n === 0) parket += ubin(x + 96, b * 8, 31.2, 7.3, w); });
  [[0, 0, 26, 15], [28, 0, 20, 12], [50, 0, 28, 17], [0, 17, 18, 15], [20, 17, 28, 15], [50, 19, 14, 13], [66, 19, 12, 13], [28, 13.500, 20, 2]].forEach(([x, y, w, h]) => { batu += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3.500" fill="${acak(1, 3)}"/>`; });
  const rumput = Array.from({ length: 34 }, () => `<circle cx="${(r() * 40).toFixed(1)}" cy="${(r() * 40).toFixed(1)}" r="${(.7 + r() * 1.1).toFixed(1)}" fill="${acak(3, 4)}"/>`).join('');
  return `<defs>${pola('teraso', 90, 90, teraso)}${pola('mozaik', 36, 36, mozaik, 236, 66)}${pola('parket', 96, 48, parket, 66, 66)}${pola('batu', 80, 34, batu, 150, 386)}${pola('rumput', 40, 40, rumput)}${pola('catur', 32, 32, ubin(0, 0, 32, 32, TINT[0]) + ubin(0, 0, 16, 16, TINT[2]) + ubin(16, 16, 16, 16, TINT[2]), 310, 221)}</defs>`; })();
// lantai tiap ruang di denah: [bahan, x, y, lebar, tinggi]
const LANTAI = [['parket', 66, 66, 159, 139], ['parket', 316, 66, 138, 139], ['mozaik', 236, 66, 69, 89], ['teraso', 66, 216, 236, 158], ['teraso', 226, 166, 90, 50], ['catur', 302, 216, 152, 158], ['batu', 150, 386, 180, 34], ['rumput', 62, 392, 84, 40], ['rumput', 334, 392, 124, 40]];
// denah besar di samping pernyataan: dinding diarsir, garis as memanjang keluar, taman di sekelilingnya
{ const k = kertas(7), X = [60, 230, 310, 460], Y = [60, 210, 380], D = 11;
  X.forEach(x => { k.garis(x, 34, x, 424, 5, 1); k.lingkar(x, 22, 11); }); Y.forEach(y => { k.garis(34, y, 474, y, 5, 1); k.lingkar(22, y, 11); });
  for (let i = 1; i < 9; i++) k.garis(310 + i * 16, 221, 310 + i * 16, 374, 0, 1); for (let i = 1; i < 10; i++) k.garis(300, 221 + i * 16, 454, 221 + i * 16, 0, 1); 
  k.garis(90, 57, 150, 57, 0); k.garis(90, 64, 150, 64, 0, 1); k.garis(370, 57, 430, 57, 0); k.garis(370, 64, 430, 64, 0, 1); k.garis(57, 250, 57, 310, 0); k.garis(64, 250, 64, 310, 0, 1);   // jendela
  [[82, 74, 70, 92], [368, 74, 70, 92]].forEach(([x, y, w, h]) => { k.kotak(x, y, w, h, { lebih: 3 }); k.kotak(x + 6, y + 5, 26, 14, { lebih: 1, kali: 1 }); k.kotak(x + w - 32, y + 5, 26, 14, { lebih: 1, kali: 1 }); k.arsir(persegi(x, y + 30, w, h - 30), 62, 6); k.kotak(x - 13, y + 2, 11, 14, { lebih: 1, kali: 1 }); }); [[180, 70, 26, 60], [322, 70, 26, 60]].forEach(([x, y, w, h]) => { k.kotak(x, y, w, h, { lebih: 2 }); k.garis(x, y, x + w, y + h, 0, 1); k.garis(x + w, y, x, y + h, 0, 1); });
  k.kotak(80, 228, 26, 84, { lebih: 2, s: 58, j: 5 }); k.kotak(80, 312, 84, 24, { lebih: 2, s: 58, j: 5 }); k.kotak(120, 254, 46, 36, { lebih: 3 }); k.kotak(110, 244, 66, 56, { lebih: 1, kali: 1 }); k.kotak(282, 256, 78, 44, { s: 58, j: 4.4, lebih: 3 }); [0, 1, 2].forEach(i => [241, 303].forEach(y => k.kotak(288 + i * 25, y, 17, 12, { lebih: 1, kali: 1 })));
  k.kotak(416, 236, 38, 138, { lebih: 2 }); k.kotak(422, 256, 24, 30, { lebih: 1 }); [330, 350].forEach(y => [428, 443].forEach(x => k.lingkar(x, y, 5))); k.kotak(243, 70, 22, 28, { lebih: 2 }); k.lingkar(254, 86, 7); k.kotak(276, 70, 24, 18, { lebih: 2 });
  [[55, 55, 35, D], [150, 55, 220, D], [430, 55, 35, D], [55, 66, D, 184], [55, 310, D, 75], [454, 66, D, 319], [66, 374, 144, D], [260, 374, 194, D], [225, 66, D, 100], [66, 205, 170, D], [305, 66, D, 100], [305, 205, 149, D], [236, 155, 14, D], [290, 155, 15, D]].forEach(([x, y, w, h]) => k.kotak(x, y, w, h, { s: -48, j: 3 }));
  k.tambah('tegas', 'M210 374v-50a50 50 0 0 1 50 50M225 166h-38a39 39 0 0 0 38 39M316 166h38a39 39 0 0 1-38 39M250 155v-39a40 40 0 0 1 40 39');   // pintu
  k.tambah('tegas', pena(8).kotak(150, 386, 180, 34, 5)); for (let i = 0; i < 4; i++) k.kotak(214, 421 + i * 5, 44, 5, { lebih: 1, kali: 1 }); [[96, 412, 15], [126, 424, 9], [364, 410, 13], [396, 420, 17], [436, 412, 11]].forEach(([x, y, j]) => { k.lingkar(x, y, j); k.lingkar(x, y, j * .7); k.arsir(persegi(x, y - j * .5, j * .8, j * 1.2), 45, 2.6); });
  const teks = (x, y, t, m = '') => `<text class="${m}" x="${x}" y="${y}">${t}</text>`;
  const lapis = isi => `<svg viewBox="0 0 480 440" aria-hidden="true">${isi}</svg>`, denah = $('.denah');
  denah.innerHTML = lapis(BAHAN + `${LANTAI.map(([b, ...q]) => ubin(...q, `url(#b-${b})`)).join('')}`); kanvas(denah, 480, 440, () => k.hasil(), { pelan: 1700, tebal: 1.25 });
  denah.insertAdjacentHTML('beforeend', lapis(X.map((x, i) => teks(x, 26, 'ABCD'[i], 'as')).join('') + Y.map((y, i) => teks(22, y + 4, i + 1, 'as')).join('') + teks(150, 194, 'Kamar 1') + teks(384, 194, 'Kamar 2') + teks(270, 113, 'Mandi') + teks(214, 240, 'Ruang keluarga') + teks(374, 356, 'Dapur') + teks(240, 408, 'Teras'))); }

// wadah ikon sertifikat dan perabot: kotak sketsa, diarsir di dua sudut supaya ikon di tengahnya tetap jelas
const kotakSketsa = benih => { const q = pena(benih); return `<svg class="sketsa" viewBox="0 0 48 48" aria-hidden="true"><path class="tegas" d="${q.kotak(3, 3, 42, 42, 3)}"/><path class="arsir" d="${[...q.arsir([[45, 25], [45, 45], [25, 45]], -48, 3.2), ...q.arsir([[3, 3], [18, 3], [3, 18]], -48, 3.2)].join('')}"/></svg>`; };
// luas: skala kotaknya sesuai angka
const petaLuas = (p, benih) => { const q = pena(benih), s = p.lt ? 42 * Math.min(1, Math.sqrt(p.lb / p.lantai / p.lt)) : 42; return `<svg class="sketsa" viewBox="0 0 48 48" aria-hidden="true"><path class="tegas" d="${p.lt ? q.kotak(3, 3, 42, 42, 3) : ''}${q.kotak(3, 45 - s, s, s, 2)}"/><path class="arsir" d="${q.arsir(persegi(3, 45 - s, s, s), -48, 3.2).join('')}"/></svg>`; };

const URUTAN_SKETSA = ['kolonade', 'tangga', 'massa', 'denah', 'massa', 'kolonade', 'denah', 'tangga'];   // sketsa di kartu ke-1 sampai ke-8, lalu berulang
// penjelasan yang muncul saat kotak info disentuh atau ditekan
const SURAT = { SHM: ['shm', 'Hak milik penuh'], HGB: ['hgb', 'Berjangka waktu'], Lengkap: ['lengkap', 'Siap ditempati'], Kosong: ['kosong', 'Tanpa perabot'] };   // ikon dan arti singkatnya
const rincian = p => { const tapak = Math.round(p.lb / p.lantai); return { tidur: `${p.kt} kamar tidur di bangunan ${p.lantai > 1 ? `${p.lantai} lantai` : 'satu lantai'}.`, mandi: `${p.km} kamar mandi untuk ${p.kt} kamar tidur.`, luas: p.lt ? `Tapak bangunan sekitar ${tapak} m², sisanya ${p.lt - tapak} m² halaman.` : `Luas unit ${p.lb} m², semuanya satu lantai.` }; };
$('.daftar').innerHTML = PROPERTI.map((p, i) => { const sewa = p.status === 'Disewa'; return `<article class="kartu" data-id="${p.id}" data-jenis="${p.jenis}">
  <div class="foto">${foto(p, '(max-width: 700px) 100vw, 62vw', `alt="${p.alt}" loading="lazy" decoding="async"`)}<div class="badge"><span class="cap ${sewa ? 'sewa' : ''}">${p.status}</span>${p.kabar ? `<button class="kabar" type="button" aria-expanded="false">${ikon('tambah')}${p.kabar[0]}<span><span>${p.kabar[1]}</span></span></button>` : ''}</div></div>
  <div class="keterangan"><div class="judul"><h3>${p.nama}</h3><p>${p.area}</p></div>
  <div class="spek"><button type="button" data-info="tidur" aria-pressed="false"><small>Kamar tidur</small><span class="hitungan"><b>${p.kt}</b><span class="unit">${ikon('kasur', p.kt)}</span></span></button><button type="button" data-info="mandi" aria-pressed="false"><small>Kamar mandi</small><span class="hitungan"><b>${p.km}</b><span class="unit">${ikon('mandi', p.km)}</span></span></button>
  <button type="button" data-info="luas" aria-pressed="false"><small>Luas</small><span class="luas">${petaLuas(p, i + 60)}<span>${p.lt ? `LT ${p.lt} m²<br>LB ${p.lb} m²` : `Unit ${p.lb} m²`}</span></span></button><div><small>${sewa ? 'Perabot' : 'Sertifikat'}</small><span class="surat"><span class="kotak-ikon">${kotakSketsa(i + 80)}${ikon(SURAT[p.sertifikat || p.perabot][0])}</span><span><b>${p.sertifikat || p.perabot}</b><small>${SURAT[p.sertifikat || p.perabot][1]}</small></span></span></div></div>
  <p class="info" aria-live="polite"><span>${p.ket}</span></p>
  <div class="beli"><p class="harga"><b>${rupiah(p.harga)}</b><span>${sewa ? 'per bulan' : `cicilan mulai ${rupiah(hitungKpr({ harga: p.harga, dp: 20, tahun: 20, bunga: 8 }).cicilan)}`}</span></p>
  <div class="aksi"><a class="tombol" href="#kontak" data-wa data-mau="survei" data-properti="${p.id}">Jadwalkan survei</a>${sewa ? `<a class="tombol kedua" href="#kontak" data-wa="Halo Selasar Properti, saya mau bertanya tentang ${p.nama} (${p.area}).">Tanya unit</a>` : `<button class="tombol kedua" type="button" data-kpr="${p.id}">Hitung KPR</button>`}</div></div></div>
</article>`; }).join('');
$$('.kartu .judul').forEach((el, i) => kanvas(el, 260, 160, () => SKETSA[URUTAN_SKETSA[i % 8]](i + 11), { pelan: 1300 }));

const hargaPendek = p => rupiah(p.harga) + (p.status === 'Disewa' ? ' / bulan' : '');
$('.rel').innerHTML = Object.entries(KOTA).map(([k, alt]) => { const isi = PROPERTI.filter(p => p.kota === k), jual = isi.filter(p => p.status === 'Dijual'), murah = [...(jual.length ? jual : isi)].sort((a, b) => a.harga - b.harga)[0]; return `<article class="tempat" data-kota="${k}"><div class="bingkai"><div class="potret"><img src="${alamatFoto(k.toLowerCase(), 900, 1150)}" width="900" height="1150" alt="${alt}" loading="lazy" decoding="async"></div><span class="lempeng">${ikon('pin')}</span><ul class="isi-kota">${isi.slice(0, 3).map(p => `<li><button type="button" data-lihat="${p.id}"><b>${p.nama}</b><span>${hargaPendek(p)}</span></button></li>`).join('') || '<li><p>Belum ada properti di sini.</p></li>'}</ul></div><div class="info-kota"><div><h3>${k}</h3><p>${isi.length} properti${murah ? `, <span class="utuh">${jual.length ? 'mulai' : 'sewa'} ${hargaPendek(murah)}</span>` : ''}</p></div><button type="button" aria-label="Lihat semua properti di ${k}">${ikon('panah')}</button></div></article>`; }).join('');
// baris properti: arsiran selebar panel yang makin pudar ke kanan, lalu sketsa kecil di antara nama dan harga
$$('[data-lihat]').forEach((b, i) => kanvas(b.parentElement, 0, 0, (w, h) => { const k = kertas(i + 200), p = cari(b.dataset.lihat), arsiran = pena(i + 300).arsir(persegi(-6, -6, w + 12, h + 12), 118, 5).reverse().map((d, n, semua) => ['arsir', d, 1.1 - 1.04 * n / semua.length]);
  // sketsanya hanya digambar kalau muat di sela nama dan harga, supaya tidak pernah menimpa tulisan
  const [nama, harga] = b.children, kiri = b.offsetLeft + nama.offsetLeft + nama.offsetWidth, sela = b.offsetLeft + harga.offsetLeft - kiri, x = kiri + (sela - 54) / 2, y = h - 5; if (sela < 84) return arsiran;
  if (p.jenis === 'Apartemen') { k.kotak(x + 9, y - 40, 24, 40, { s: 90, j: 5, lebih: 2 }); k.bidang([[x + 33, y - 40], [x + 45, y - 35], [x + 45, y], [x + 33, y]], { s: 62, j: 2.8, lebih: 2 }); [32, 24, 16, 8].forEach(v => k.garis(x + 9, y - v, x + 33, y - v, 0, 1)); } else rumah(k, x, y, .44, p.jenis === 'Vila' ? 1 : [0, 3, 4, 1][i % 4]);
  k.garis(x - 4, y, x + 58, y, 5); return [...arsiran, ...k.hasil().map(([jenis, d]) => [jenis, d, .8])]; }, { datar: 0, tegak: 0, pelan: 700 }));
// layar sentuh tidak punya hover: kartu yang melewati tengah layar terbuka sendiri
if (matchMedia('(hover: none), (max-width: 700px)').matches) { const tengah = new IntersectionObserver(e => e.forEach(x => x.target.classList.toggle('buka', x.isIntersecting)), { rootMargin: '0px -46% 0px -46%' }); $$('.tempat').forEach(x => tengah.observe(x)); }
$('.kendali .keping').innerHTML = PROPERTI.filter(p => p.status === 'Dijual').map((p, i) => `<label><input type="radio" name="properti" value="${p.id}" ${i ? '' : 'checked'}><span>${p.nama}</span></label>`).join('');
$('.formulir [name="properti"]').insertAdjacentHTML('beforeend', PROPERTI.map(p => pilihan(p.id, p.nama)).join(''));

/* ===== Pencarian dan saringan: satu keadaan untuk formulir pembuka, keping status, dan kartu kota ===== */
const saring = { status: '', kota: '', jenis: '', maks: '' }, fCari = $('.cari'), fSaring = $('.saring');
fCari.elements.kota.insertAdjacentHTML('beforeend', Object.keys(KOTA).map(k => pilihan(k)).join(''));
fCari.elements.jenis.insertAdjacentHTML('beforeend', [...new Set(PROPERTI.map(p => p.jenis))].map(j => pilihan(j)).join(''));
const isiHarga = () => { const st = fCari.elements.status.value; fCari.elements.maks.innerHTML = pilihan('', 'Berapa saja') + BATAS_HARGA[st].map(h => pilihan(h, rupiah(h) + (st === 'Disewa' ? ' / bulan' : ''))).join(''); fCari.elements.maks.dispatchEvent(new Event('change')); };
/* pilihan kustom: <select> asli tetap menyimpan nilainya, jadi formulir berjalan seperti biasa. Browser lama memakai select bawaan. */
if ('popover' in HTMLElement.prototype) $$('.isian select').forEach((sel, n) => {
  const tombol = document.createElement('button'), kotak = document.createElement('div'), label = sel.getAttribute('aria-labelledby'); let kini = 0, ketik = '', jeda;
  tombol.type = 'button'; tombol.className = 'pilih'; tombol.id = `pilih-${n}`; kotak.className = 'pilihan'; kotak.popover = 'auto'; kotak.innerHTML = `<ul role="listbox" id="daftar-${n}" aria-labelledby="${label}" data-lenis-prevent></ul>`;
  Object.entries({ role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': `daftar-${n}`, 'aria-labelledby': `${label} pilih-${n}` }).forEach(([k, v]) => tombol.setAttribute(k, v));
  sel.hidden = true; sel.after(tombol, kotak); tombol.popoverTargetElement = kotak; const daftar = kotak.firstChild;
  const tulis = () => { tombol.textContent = sel.selectedOptions[0]?.textContent || ''; };
  const sorot = i => { const li = [...daftar.children]; kini = Math.max(0, Math.min(li.length - 1, i)); li.forEach((x, k) => x.classList.toggle('sorot', k === kini)); tombol.setAttribute('aria-activedescendant', li[kini].id); };
  const tampilkan = () => { const a = daftar.children[kini]; if (a.offsetTop < daftar.scrollTop) daftar.scrollTop = a.offsetTop - 6; else if (a.offsetTop + a.offsetHeight > daftar.scrollTop + daftar.clientHeight) daftar.scrollTop = a.offsetTop + a.offsetHeight - daftar.clientHeight + 6; };
  const pakai = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); kotak.hidePopover(); };
  kotak.addEventListener('beforetoggle', e => { const akanBuka = e.newState === 'open'; tombol.setAttribute('aria-expanded', String(akanBuka)); if (!akanBuka) return tombol.removeAttribute('aria-activedescendant'); tombol.focus();
    daftar.innerHTML = [...sel.options].map((o, i) => `<li role="option" id="opsi-${n}-${i}" aria-selected="${o.selected}">${o.textContent}</li>`).join(''); sorot(sel.selectedIndex); requestAnimationFrame(buka); });
  // posisi dan bingkai dihitung begitu daftar tampil, sebelum layar digambar: ke bawah kalau muat, kalau tidak ke atas
  const buka = () => { const t = tombol.getBoundingClientRect(); kotak.style.width = `${t.width}px`; const h = kotak.offsetHeight, bawah = innerHeight - t.bottom; kotak.style.left = `${t.left}px`; kotak.style.top = `${bawah > h + 20 || bawah > t.top ? t.bottom + 6 : t.top - h - 14}px`;
    const p = pena(n + 70), w = t.width; $('svg', kotak)?.remove(); kotak.insertAdjacentHTML('beforeend', `<svg class="sketsa" width="${w}" height="${h}" aria-hidden="true"><path class="tegas" d="${p.kotak(0, 0, w, h, 6)}"/><path class="arsir" d="${[...p.arsir(persegi(w, 8, 8, h), -48, 4), ...p.arsir(persegi(8, h, w - 8, 8), -48, 4)].join('')}"/></svg>`); tampilkan(); };
  addEventListener('scroll', () => kotak.matches(':popover-open') && kotak.hidePopover(), { passive: true }); addEventListener('resize', () => kotak.matches(':popover-open') && kotak.hidePopover());
  daftar.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li) sorot([...daftar.children].indexOf(li)); }); daftar.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pakai([...daftar.children].indexOf(li)); });
  tombol.addEventListener('keydown', e => { const terbuka = kotak.matches(':popover-open'), geser = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (geser) { e.preventDefault(); if (terbuka) { sorot(kini + geser); tampilkan(); } else kotak.showPopover(); }
    else if (terbuka && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); sorot(e.key === 'Home' ? 0 : 1e3); tampilkan(); }
    else if (terbuka && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pakai(kini); }
    else if (terbuka && e.key === 'Tab') kotak.hidePopover();
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey) { clearTimeout(jeda); jeda = setTimeout(() => { ketik = ''; }, 600); ketik += e.key.toLowerCase(); if (!terbuka) kotak.showPopover(); const i = [...sel.options].findIndex(o => o.textContent.toLowerCase().startsWith(ketik)); if (i >= 0) { sorot(i); tampilkan(); } } });
  sel.addEventListener('change', tulis); tulis();
});
isiHarga(); $$('[name="status"]', fCari).forEach(x => x.addEventListener('change', isiHarga));
const terapkan = (baru, gulir) => {
  Object.assign(saring, baru);
  const kartu = $$('.kartu'), tampil = kartu.filter(k => { k.hidden = !cocok(cari(k.dataset.id), saring); return !k.hidden; });
  // arah masuk saat digulir: kartu paling kiri dari kiri (-1), paling kanan dari kanan (1), tengah dari bawah (0). Kartu lebar bergantian.
  susunLebar(tampil.length).forEach((w, i) => { const u = i % 4 ? i % 4 - 1 : 0; Object.assign(tampil[i].dataset, { kolom: w, urut: u, arah: w === 12 ? (Math.ceil(i / 4) % 2 ? 1 : -1) : w === 6 ? u * 2 - 1 : u - 1 }); });
  const { status, kota, jenis, maks } = saring;
  $('output', fSaring).textContent = [tampil.length, jenis ? jenis.toLowerCase() : 'properti', status.toLowerCase(), kota && `di ${kota}`, maks && `sampai ${rupiah(+maks)}`].filter(x => x !== '').join(' ');
  $('button', fSaring).hidden = !(status || kota || jenis || maks); fSaring.elements.status.value = status; $('.kosong').hidden = !!tampil.length;
  $('#wa-kosong').dataset.wa = `Halo Selasar Properti, saya mencari ${jenis || 'properti'} ${status.toLowerCase()} ${kota && `di ${kota}`} ${maks && `sampai ${rupiah(+maks)}`}`.replace(/\s+/g, ' ').trim() + '.'; segarkan();
  sesudahSaring(); if (gulir) gulirKe($('#properti'));
};
fCari.addEventListener('submit', e => { e.preventDefault(); terapkan(Object.fromEntries(new FormData(fCari)), true); });
fSaring.addEventListener('change', () => terapkan({ status: fSaring.elements.status.value, maks: '' }));   // batas harga jual dan sewa tidak sebanding, jadi dilepas
$('button', fSaring).addEventListener('click', () => terapkan({ status: '', kota: '', jenis: '', maks: '' }));
// kartu kota: menekan nama properti membuka kartunya, menekan bagian lain menampilkan semua properti di kota itu
$('.rel').addEventListener('click', e => { const kota = e.target.closest('.tempat'), satu = e.target.closest('[data-lihat]'); if (!kota) return; terapkan({ status: '', kota: kota.dataset.kota, jenis: '', maks: '' }, !satu); if (satu) gulirKe($(`.kartu[data-id="${satu.dataset.lihat}"]`)); });
terapkan({});

/* ===== Kartu interaktif: kotak info, badge, dan tombol Hitung KPR ===== */
{ const daftar = $('.daftar');
  const jelaskan = (kartu, b) => { const p = cari(kartu.dataset.id), teks = b ? rincian(p)[b.dataset.info] : p.ket, info = $('.info', kartu); $$('.spek button', kartu).forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (info.textContent !== teks) info.innerHTML = `<span>${teks}</span>`; };
  const kotak = e => e.target.closest('.spek button');
  daftar.addEventListener('pointerover', e => { const b = kotak(e); if (b && e.pointerType === 'mouse') jelaskan(b.closest('.kartu'), b); });
  daftar.addEventListener('pointerover', e => { const s = e.target.closest('.spek'); if (s && e.pointerType === 'mouse' && !kotak(e)) jelaskan(s.closest('.kartu')); });
  daftar.addEventListener('pointerout', e => { const s = e.target.closest('.spek'); if (s && e.pointerType === 'mouse' && !s.contains(e.relatedTarget)) jelaskan(s.closest('.kartu')); });
  daftar.addEventListener('focusin', e => { const b = kotak(e); if (b) jelaskan(b.closest('.kartu'), b); });
  daftar.addEventListener('click', e => {
    const b = kotak(e), kabar = e.target.closest('.kabar'), kpr = e.target.closest('[data-kpr]');
    if (b) jelaskan(b.closest('.kartu'), b);
    if (kabar) kabar.setAttribute('aria-expanded', String(kabar.getAttribute('aria-expanded') !== 'true'));
    if (kpr) { const f = $('.kendali'); f.elements.properti.value = kpr.dataset.kpr; f.dispatchEvent(new Event('input')); gulirKe($('#kpr .kepala')); }
  }); }

/* ===== Kepala halaman dan tombol bawah ===== */
{ const kop = $('.kop'), bawah = $('.pesan-bawah'), tutup = new Set(); let lama = scrollY;
  const atur = () => bawah.classList.toggle('tampil', scrollY > innerHeight * .8 && !tutup.size);
  const o = new IntersectionObserver(e => { e.forEach(x => tutup[x.isIntersecting ? 'add' : 'delete'](x.target)); atur(); }, { rootMargin: '-30% 0px -30% 0px' }); $$('.properti, .layanan, .cara, .kpr, #kontak').forEach(x => o.observe(x));   // bagian yang sudah punya tombol utama sendiri
  addEventListener('scroll', () => { const y = scrollY; const padat = y > 20; if (padat !== kop.classList.contains('padat')) { kop.classList.toggle('padat', padat); if (padat) { kop.classList.add('menghapus'); setTimeout(() => kop.classList.remove('menghapus'), 700); } } if (Math.abs(y - lama) > 4) { kop.classList.toggle('sembunyi', y > lama && y > 200); lama = y; } atur(); }, { passive: true });
  $('#menu-hp').addEventListener('click', e => e.target.matches('a') && $('#menu-hp').hidePopover()); }

/* ===== Tema terang dan gelap. Pilihan pengunjung diingat. Browser tanpa View Transitions langsung berganti. ===== */
{ const akar = document.documentElement, warna = $('meta[name="theme-color"]'), tombol = $$('.tema');
  const tandai = () => { const gelap = akar.dataset.tema === 'gelap'; tombol.forEach(b => b.setAttribute('aria-pressed', String(gelap))); warna.content = gelap ? '#050506' : '#ffffff'; };
  const ganti = () => { akar.dataset.tema = akar.dataset.tema === 'gelap' ? '' : 'gelap'; try { localStorage.tema = akar.dataset.tema; } catch {} tandai(); semuaKanvas.forEach(lukisUlang); };
  tombol.forEach(b => b.addEventListener('click', () => { if (!document.startViewTransition || tenang) ganti(); else document.startViewTransition(ganti); })); tandai(); }

/* ===== Pembuka: bilah melebar bergantian sampai pengunjung memilih sendiri ===== */
{ const b = $$('.bilah button'); let i = 1, jeda = tenang;
  const buka = n => { i = n; b.forEach((x, k) => x.setAttribute('aria-pressed', String(k === n))); };
  b.forEach((x, k) => { x.addEventListener('click', () => { jeda = true; buka(k); }); x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { jeda = true; buka(k); } }); });
  setInterval(() => { if (!jeda && scrollY < innerHeight * .5 && !document.hidden) buka((i + 1) % b.length); }, 4500); }

/* ===== Layanan: satu panel terbuka ===== */
{ const b = $$('.panel button'), wa = $('#wa-layanan');
  const buka = x => { b.forEach(y => y.setAttribute('aria-expanded', String(y === x))); $('#nama-layanan').textContent = x.dataset.layanan; wa.dataset.wa = `Halo Selasar Properti, saya mau bertanya tentang layanan ${x.dataset.layanan}.`; segarkan(); };
  b.forEach(x => { x.addEventListener('click', () => buka(x)); x.addEventListener('pointerenter', e => e.pointerType === 'mouse' && buka(x)); }); buka(b[0]); }

/* ===== Simulasi KPR ===== */
{ const f = $('.kendali'), img = $('.hitung img');
  $$('.ruas', f).forEach(r => { const x = $('input', r), n = (x.max - x.min) / x.step + 1; r.style.setProperty('--n', n); $('span', r).innerHTML = '<i></i>'.repeat(n); });
  const ubah = () => {
    const d = Object.fromEntries(new FormData(f)), p = cari(d.properti), r = hitungKpr({ harga: p.harga, dp: +d.dp, tahun: +d.tahun, bunga: +d.bunga });
    $$('.ruas', f).forEach(w => { const x = $('input', w); $$('i', w).forEach((s, k) => s.classList.toggle('on', k <= (x.value - x.min) / x.step)); });
    const teks = { dp: `${d.dp}%, ${rupiah(r.uangMuka)}`, tahun: `${d.tahun} tahun`, bunga: `${(+d.bunga).toLocaleString('id-ID')}%` }; $$('output', f).forEach(o => { o.textContent = teks[o.htmlFor.value]; });
    $('#cicilan').textContent = rupiah(r.cicilan); $('#rincian').textContent = `Pinjaman ${rupiah(r.pinjaman)} dari harga ${rupiah(p.harga)}. Simulasi bunga tetap, hitungan bank bisa berbeda.`;
    if (img.dataset.kini !== p.id) { img.dataset.kini = p.id; const src = alamatFoto(p.id, 1600, 1067), baru = new Image(); baru.src = src; baru.decode().catch(() => {}).then(() => { if (img.dataset.kini !== p.id) return; img.parentElement.style.backgroundImage = `url("${img.src}")`; img.removeAttribute('srcset'); img.src = src; img.alt = `Foto ${p.nama}`; if (!tenang) img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)' }); }); }
    Object.assign($('#wa-kpr').dataset, { mau: 'mengajukan KPR untuk', properti: p.id, hitungan: `Uang muka ${teks.dp}, tenor ${teks.tahun}, bunga ${teks.bunga}, cicilan ${rupiah(r.cicilan)} per bulan.` }); segarkan();
  };
  // HP: pilihan rumah berupa baris yang digeser, jadi yang terpilih dibawa ke tengah
  const tengahkan = () => { const x = $('.keping', f), l = $(':checked', x).parentElement; x.scrollTo({ left: l.offsetLeft - x.offsetLeft - (x.clientWidth - l.offsetWidth) / 2, behavior: tenang ? 'auto' : 'smooth' }); };
  f.addEventListener('input', () => { ubah(); tengahkan(); }); f.addEventListener('submit', e => e.preventDefault()); ubah(); }

/* ===== Formulir ke WhatsApp ===== */
{ const f = $('.formulir'); f.elements.tanggal.min = new Date().toLocaleDateString('sv');
  f.addEventListener('submit', e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); d.tanggal = new Date(d.tanggal + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); open(urlWa(susunPesan(d)), '_blank', 'noopener'); }); }
segarkan();
