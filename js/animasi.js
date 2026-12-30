/* ===== Gerak scroll (GSAP + Lenis). Tanpa keduanya halaman tetap lengkap. ===== */
if (window.gsap && window.ScrollTrigger && window.SplitText && !tenang) {
  gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    // tinggi halaman bisa berubah sesaat sebelum ini (daftar tersaring), jadi posisi Lenis disamakan dulu dengan posisi sebenarnya
    gulirKe = el => { const y = el.id === 'atas' ? 0 : el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0); lenis.resize(); lenis.scrollTo(scrollY, { immediate: true, force: true }); lenis.scrollTo(y, { duration: 1.3 }); };
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); gulirKe(t); } }));
  }
  sesudahSaring = () => ScrollTrigger.refresh();
  // Muncul saat digulir turun, mundur saat digulir naik
  const balik = a => ({ start: `top ${a}%`, end: `top ${a - 12}%`, toggleActions: 'play play reverse reverse' });

  // Tarik atau usap baris yang digeser oleh gulir. perPx: berapa px halaman bergulir untuk 1 px tarikan.
  const tarik = (baris, perPx) => {
    let asal = null, menarik = false; const batal = new AbortController(), o = { signal: batal.signal };
    baris.addEventListener('pointerdown', e => { menarik = false; if (e.isPrimary && e.button === 0) asal = { x: e.clientX, y: e.clientY, gulir: scrollY }; }, o);
    baris.addEventListener('pointermove', e => {
      if (!asal) return; const dx = e.clientX - asal.x;
      if (!menarik) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - asal.y)) return; menarik = true; baris.setPointerCapture(e.pointerId); }
      scrollTo({ top: asal.gulir - dx * perPx, behavior: 'instant' });
    }, o);
    ['pointerup', 'pointercancel'].forEach(n => baris.addEventListener(n, () => { asal = null; }, o));
    baris.addEventListener('click', e => { if (menarik) { e.preventDefault(); e.stopPropagation(); menarik = false; } }, { ...o, capture: true });   // tarikan yang berakhir di tombol tidak menekannya
    return () => batal.abort();
  };

  // pembuka: bilah naik bergantian, lalu fotonya bergeser pelan saat halaman digulir
  gsap.from('.bilah button', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'power4.out', stagger: .08, clearProps: 'clipPath' });
  gsap.from('.muka-isi > *', { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, delay: .35 });
  gsap.fromTo('.bilah img', { yPercent: 0 }, { yPercent: 4.5, ease: 'none', scrollTrigger: { trigger: '.muka', start: 'top top', end: 'bottom top', scrub: .6 } });

  const mulai = () => {
    // judul: tiap baris naik dari balik garisnya
    $$('[data-judul]').forEach(el => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 105, duration: 1, ease: 'power4.out', stagger: .09, scrollTrigger: { trigger: el, ...balik(88) } }) }));
    $$('[data-muncul]').forEach(el => gsap.from(el, { x: el.dataset.muncul === 'kiri' ? -80 : 80, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, ...balik(92) } }));
    // Semua gerak di bawah hanya menggeser, memudarkan, atau membesarkan lapisan yang sudah jadi (transform dan opacity), supaya guliran tetap ringan.
    // kartu properti: ikon terisi satu per satu, lalu keterangan surat masuk
    $$('.kartu').forEach(k => gsap.timeline({ scrollTrigger: { trigger: $('.keterangan', k), ...balik(80) } })
      .from($$('.unit .ikon', k), { x: -14, opacity: .1, duration: .4, ease: 'power2.out', stagger: .05 }, .25)
      .from($$('.surat', k), { x: -28, opacity: 0, duration: .6, ease: 'power3.out' }, .4));
    // sketsa di antara bagian terbuka dari kiri ke kanan: tirainya bergeser ke kanan, gambarnya bergeser ke arah sebaliknya sehingga tetap di tempat
    $$('.sela').forEach(el => gsap.timeline({ defaults: { duration: 1, ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 98%', end: el.matches('.tipis') ? 'top 62%' : 'clamp(top 45%)', scrub: .5 } }).fromTo($('.tirai', el), { xPercent: -100 }, { xPercent: 0 }, 0).fromTo($('canvas', el), { xPercent: 100 }, { xPercent: 0 }, 0));
    // tanda centang digambar begitu fotonya terbuka
    $$('.centang').forEach(c => gsap.fromTo(c.children, { strokeDasharray: '1 1', strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut', stagger: .35, delay: .2, scrollTrigger: { trigger: c, ...balik(88) } }));
    // pernyataan: kata menyala satu per satu, lalu lantai denah terisi bahan setelah garisnya tergores
    gsap.fromTo(SplitText.create('.kata > p', { type: 'words' }).words, { opacity: .3 }, { opacity: 1, ease: 'none', stagger: .08, scrollTrigger: { trigger: '.kata', start: 'top 72%', end: 'top 12%', scrub: true } });
    gsap.from('.denah svg', { opacity: 0, duration: 1.1, delay: .7, stagger: .35, scrollTrigger: { trigger: '.denah', ...balik(82) } });
    gsap.from('.angka div', { x: -90, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '.angka', ...balik(92) } });

    gsap.matchMedia().add({ lebar: '(min-width: 701px)', sempit: '(max-width: 700px)' }, c => {
      // HP: begitu masuk layar, kartu langsung terbuka. Layar lebar: mengikuti gulir.
      const hp = c.conditions.sempit, picu = g => hp ? { trigger: g.trigger, ...balik(94) } : { scrub: .6, ...g };
      // arah: -1 dari kiri, 1 dari kanan, 0 dari bawah. HP: bergantian kiri dan kanan.
      const masuk = (el, urutan, g) => {
        const d = () => hp ? (urutan % 2 ? 1 : -1) : +el.dataset.arah, gambar = $('img', el);
        const tl = gsap.timeline({ scrollTrigger: picu({ trigger: el, start: 'top 100%', end: 'top 58%', invalidateOnRefresh: true, ...g }) }).fromTo(el, { x: () => d() * innerWidth * (hp ? .4 : .26), y: () => d() ? 0 : 90, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'power2.out', duration: 1 }, 0);
        if (gambar) tl.fromTo(gambar, { xPercent: () => d() * 14, yPercent: () => d() ? 0 : 14, scale: 1.32 }, { xPercent: 0, yPercent: 0, scale: 1, ease: 'power2.out', duration: 1 }, 0);
      };
      ['.kartu', '.petak figure', '.kutipan figure'].forEach(s => $$(s).forEach((el, i) => masuk(el, i)));
      $$('.panel button').forEach((el, i) => { el.dataset.arah = i < 2 ? -1 : 1; masuk(el, i, { trigger: '.panel', start: 'top 95%', end: 'top 45%' }); });
      [['.hitung figure', -1, '.hitung'], ['.kendali', 1, '.hitung'], ['.berkas', -1, '.tanya-isi'], ['.daftar-tanya', 1, '.tanya-isi'], ['.formulir', 1, '.formulir']].forEach(([s, d, trigger]) => gsap.from(s, { x: () => d * innerWidth * (hp ? .3 : .16), opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: hp ? s : trigger, ...balik(82) } }));

      // langkah: layar ditahan, foto berikutnya naik menutup yang lama
      const gambar = $$('.layar img'), li = $$('.langkah li'); let kini = 0;
      const tandai = () => li.forEach((x, i) => x.classList.toggle('aktif', i === kini)); tandai();
      gsap.set(gambar.slice(1), { yPercent: 100 });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.cara', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.2), pin: true, scrub: .4, invalidateOnRefresh: true } });
      tl.eventCallback('onUpdate', () => { const k = Math.min(Math.floor(tl.time() + .5), li.length - 1); if (k !== kini) { kini = k; tandai(); } });
      li.forEach((_, i) => { if (i) tl.to(gambar[i], { yPercent: 0, duration: .6, ease: 'power2.inOut' }, i - .7).to(gambar[i - 1], { yPercent: -22, duration: .6, ease: 'power2.inOut' }, i - .7); });
      tl.to({}, { duration: .35 });

      // kota: rel kartu bergeser ke samping selama layar ditahan
      const kota = $('.kota'), rel = $('.rel'); rel.scrollLeft = 0; kota.classList.add('tertahan');
      const sisa = () => Math.max(0, rel.scrollWidth - innerWidth), perPx = hp ? .5 : .8;
      const geser = gsap.to(rel, { x: () => -sisa(), ease: 'none', scrollTrigger: { trigger: kota, start: 'top top', end: () => '+=' + sisa() * perPx, pin: true, scrub: .6, invalidateOnRefresh: true } }).scrollTrigger;
      const lepasTarik = tarik(rel, perPx);
      // keyboard: berpindah dengan Tab ikut menggeser rel sampai kartunya terlihat
      const ikutFokus = e => { const k = e.target.closest('.tempat'); if (k && e.target.matches(':focus-visible')) scrollTo({ top: geser.start + Math.min(1, Math.max(0, k.offsetLeft - 80) / (sisa() || 1)) * (geser.end - geser.start), behavior: 'instant' }); }; rel.addEventListener('focusin', ikutFokus);
      return () => { lepasTarik(); rel.removeEventListener('focusin', ikutFokus); kota.classList.remove('tertahan'); li.forEach(x => x.classList.remove('aktif')); };
    });

    $$('[data-paralaks]').forEach(i => { const a = +i.dataset.paralaks; gsap.fromTo(i, { yPercent: -a, scale: 1 + a / 40 }, { yPercent: a, scale: 1 + a / 40, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });

    gsap.timeline({ scrollTrigger: { trigger: '.merek', start: 'top 100%', end: 'clamp(top 55%)', scrub: .6 } }).from(SplitText.create('.merek .huruf', { type: 'chars' }).chars, { yPercent: 105, ease: 'power2.out', stagger: .06, duration: .6 }).from('.merek .bayang', { opacity: 0, duration: .25 });
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  };
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(mulai);
}
