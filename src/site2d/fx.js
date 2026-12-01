document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- copie de l'e-mail (marche même sans GSAP) ---------- */
  var copyBtn = document.querySelector('.copy-mail');
  if (copyBtn) {
    var status = document.getElementById('copy-status');
    copyBtn.addEventListener('click', function () {
      var mail = copyBtn.getAttribute('data-mail');
      var done = function () {
        copyBtn.classList.add('ok'); copyBtn.textContent = 'Copié ✓';
        if (status) status.textContent = 'Adresse e-mail copiée';
        setTimeout(function () { copyBtn.classList.remove('ok'); copyBtn.textContent = 'Copier'; if (status) status.textContent = ''; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(done, fallback); else fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = mail; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { }
        ta.remove();
      }
    });
  }


  /* ---------- fil doré : se dessine au scroll et finit en signature « IZ » ---------- */
  function initFil() {
    var svg = document.getElementById('fil'); if (!svg) return;
    var SIG = 'C10 70 22 40 30 8 C33 -2 46 0 44 10 C40 34 34 62 30 96 C34 70 50 24 72 18 C90 16 104 16 120 15 C108 34 84 66 66 94 C86 90 108 88 130 90 C146 91 158 80 168 66';
    var segs = [], head = svg.querySelector('.fil-head');
    var Y = function (el) { return el.getBoundingClientRect().top + scrollY; };
    function P(x, y) { return Math.round(x) + ' ' + Math.round(y); }
    function build() {
      // le fil ne doit pas compter dans la hauteur mesurée : sinon il garde l'ancienne hauteur de page
      // (barre d'adresse mobile, rotation…) et laisse un vide en bas qu'on peut scroller
      svg.style.height = '0px';
      var W = root.clientWidth, H = innerHeight, DH = root.scrollHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + DH); svg.style.height = DH + 'px';
      var wrap = document.querySelector('main.wrap'), wr = wrap.getBoundingClientRect(), cs = getComputedStyle(wrap);
      var gx = Math.max(10, wr.left + parseFloat(cs.paddingLeft) - 32), gxr = Math.min(W - 10, wr.right - parseFloat(cs.paddingRight) + 32);
      var portrait = W / H < 1.05;
      var hero = document.querySelector('.hero'), heroTop = Y(hero), heroBot = heroTop + hero.offsetHeight;
      var works = document.querySelector('.works'), wh = works.querySelector('.sec-head');
      var pinST = window.ScrollTrigger && ScrollTrigger.getAll().filter(function (t) { return t.pin === works; })[0];
      var worksTop = pinST ? pinST.start : Y(works);
      var ex = gx, ey = worksTop + wh.offsetTop + wh.offsetHeight * 0.4;
      var sx = portrait ? W * 0.5 : W * 0.79, sy = heroTop + (portrait ? H * 0.23 : H * 0.5);
      var d1 = portrait
        ? 'M' + P(sx, sy) + ' C' + P(W * 0.85, sy + H * 0.08) + ' ' + P(W - 12, sy + H * 0.2) + ' ' + P(W - 12, sy + H * 0.4) +
          ' L' + P(W - 12, heroBot - H * 0.08) + ' C' + P(W - 12, heroBot + H * 0.04) + ' ' + P(gx, ey - H * 0.12) + ' ' + P(ex, ey)
        : 'M' + P(sx, sy) + ' C' + P(sx, sy + H * 0.4) + ' ' + P(W * 0.7, heroBot - H * 0.1) + ' ' + P(W * 0.5, heroBot - H * 0.02) +
          ' C' + P(W * 0.25, heroBot + H * 0.04) + ' ' + P(ex, ey - H * 0.12) + ' ' + P(ex, ey);
      var sv = document.getElementById('services'), sh = sv.querySelector('.sec-head');
      var ab = document.getElementById('about'), slot = document.querySelector('.sig-slot');
      var k = portrait ? 0.9 : 1.15, sw = 168 * k, ox = W / 2 - sw / 2, slotY = Y(slot), oy = slotY + (slot.offsetHeight - 106 * k) / 2;
      var a = { x: gx, y: Y(sh) + sh.offsetHeight * 0.4 }, b = { x: gx, y: Y(sv) + sv.offsetHeight - 60 };
      var c = { x: gxr, y: Y(ab) + 70 }, d = { x: gxr, y: slotY - 40 }, s0 = { x: ox, y: oy + 96 * k };
      var i = 0;
      var sig = SIG.replace(/-?\d+(\.\d+)?/g, function (n) { var v = parseFloat(n); return Math.round((i++ % 2 ? oy + v * k : ox + v * k) * 10) / 10; });
      var d2 = 'M' + P(a.x, a.y) + ' L' + P(b.x, b.y) + ' C' + P(b.x, b.y + 150) + ' ' + P(c.x, c.y - 150) + ' ' + P(c.x, c.y) +
        ' L' + P(d.x, d.y) + ' C' + P(d.x, d.y + 140) + ' ' + P(s0.x - 60, s0.y + 50) + ' ' + P(s0.x, s0.y) + ' ' + sig;
      var maxS = DH - H;
      var ranges = [[0, Math.max(H * 0.4, worksTop - H * 0.3)], [Math.max(0, a.y - H * 0.8), Math.min(maxS, slotY + slot.offsetHeight - H * 0.6)]];
      segs = [d1, d2].map(function (d, n) {
        var g = svg.querySelectorAll('.fil-seg')[n], ps = g.querySelectorAll('path');
        ps.forEach(function (p) { p.setAttribute('d', d); });
        var L = ps[0].getTotalLength();
        ps.forEach(function (p) { p.style.strokeDasharray = L + ' ' + L; });
        return { ps: ps, L: L, r: ranges[n] };
      });
      update();
    }
    function update() {
      var y = scrollY, active = null;
      segs.forEach(function (sg) {
        var p = reduce ? 1 : Math.min(1, Math.max(0, (y - sg.r[0]) / Math.max(1, sg.r[1] - sg.r[0])));
        sg.ps.forEach(function (pp) { pp.style.strokeDashoffset = sg.L * (1 - p); });
        if (p > 0.002 && p < 0.998) active = [sg, p];
      });
      if (head) {
        if (active) {
          var pt = active[0].ps[0].getPointAtLength(active[0].L * active[1]);
          head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y); head.style.opacity = 1;
        } else head.style.opacity = 0;
      }
    }
    var ticking = false;
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
    var t; var later = function () { clearTimeout(t); t = setTimeout(build, 150); };
    addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
    if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', build);
    addEventListener('load', build);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
    build();
  }

  /* ---------- nom géant : lettres découpées, révélées au scroll, réactives à la souris ---------- */
  function initBigName() {
    var big = document.querySelector('.bigname'); if (!big) return null;
    var chars = [];
    big.querySelectorAll('.bn-line').forEach(function (line) {
      var txt = line.textContent; line.textContent = '';
      Array.from(txt).forEach(function (ch) {
        var o = document.createElement('span'); o.className = 'bc';
        var i = document.createElement('span'); i.className = 'bi'; i.textContent = ch === ' ' ? ' ' : ch;
        o.appendChild(i); line.appendChild(o); chars.push(o);
      });
    });
    if (canHover) {
      var inners = chars.map(function (c) { return c.firstChild; });
      big.addEventListener('pointermove', function (e) {
        inners.forEach(function (el) {
          var b = el.getBoundingClientRect(), dx = Math.abs(e.clientX - (b.left + b.width / 2)), dy = Math.abs(e.clientY - (b.top + b.height / 2));
          var f = Math.max(0, 1 - Math.hypot(dx, dy * 0.6) / (innerWidth * 0.16));
          el.style.setProperty('--f', (f * f).toFixed(3));
        });
      });
      big.addEventListener('pointerleave', function () { inners.forEach(function (el) { el.style.setProperty('--f', 0); }); });
    }
    return chars;
  }

  /* ---------- vidéo dorée : lecture seulement quand elle est visible ---------- */
  var vid = document.querySelector('.contact-video');
  if (vid) {
    var saveData = navigator.connection && navigator.connection.saveData;
    if (reduce || saveData) { vid.removeAttribute('autoplay'); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { vid.preload = 'auto'; var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
          else vid.pause();
        });
      }, { rootMargin: '200px 0px' }).observe(vid);
    }
  }

  var bigChars = initBigName();
  if (!window.gsap || !window.ScrollTrigger) { initFil(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* ---------- scroll fluide (Lenis), synchronisé avec GSAP ---------- */
  if (window.Lenis && canHover && !reduce) {
    var lenis = new Lenis({ lerp: 0.12, anchors: true, stopInertiaOnNavigate: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  var setVW = function () { root.style.setProperty('--vw', root.clientWidth + 'px'); };
  setVW(); addEventListener('resize', setVW);

  /* ---------- 1. projets en défilement horizontal (ordinateur uniquement) ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 861px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', function () {
    var works = document.querySelector('.works');
    var items = Array.prototype.slice.call(works.querySelectorAll(':scope > .project'));
    if (items.length < 2) return;
    var n = items.length;
    var anchor = document.createComment('projets');
    items[0].before(anchor);
    var view = document.createElement('div'); view.className = 'h-view';
    var track = document.createElement('div'); track.className = 'h-track';
    items.forEach(function (p) { track.appendChild(p); });
    view.appendChild(track); works.appendChild(view);
    var prog = document.createElement('div'); prog.className = 'h-progress'; prog.setAttribute('aria-hidden', 'true');
    prog.innerHTML = '<span class="h-count"><b>01</b> / ' + String(n).padStart(2, '0') + '</span><span class="h-bar"><i></i></span><span class="h-hint">Défilez pour parcourir</span>';
    works.appendChild(prog);
    var bar = prog.querySelector('.h-bar i'), count = prog.querySelector('.h-count b');
    root.classList.add('hscroll');

    // timeline : une pause sur chaque projet, puis un glissement vers le suivant (pas d'aimantation forcée)
    var HOLD = 0.9, MOVE = 1;
    var w = function () { return view.clientWidth; };
    var tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.to({}, { duration: HOLD });
    for (var k = 1; k < n; k++) {
      (function (k) {
        tl.to(track, { x: function () { return -k * w(); }, duration: MOVE, ease: 'power1.inOut' });
        tl.to({}, { duration: HOLD });
      })(k);
    }
    var total = n * HOLD + (n - 1) * MOVE;
    var cur = -1;
    ScrollTrigger.create({
      trigger: works, start: 'top top',
      end: function () { return '+=' + Math.round(total * w() * 0.62); },
      pin: true, scrub: 0.5, animation: tl, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: function (self) {
        bar.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
        var i = Math.min(n - 1, Math.max(0, Math.round(-gsap.getProperty(track, 'x') / w())));
        if (i !== cur) { cur = i; count.textContent = String(i + 1).padStart(2, '0'); }
      }
    });

    return function () {   // retour à la mise en page verticale (ex. passage en mobile)
      root.classList.remove('hscroll');
      items.forEach(function (p) { anchor.before(p); });
      anchor.remove(); view.remove(); prog.remove();
      gsap.set(track, { clearProps: 'all' });
    };
  });

  /* ---------- 2. titres révélés lettre par lettre ---------- */
  if (window.SplitText && !reduce) {
    var start = function () {
      var heads = document.querySelectorAll('.sec-head h2, .project h3, .svc h3, .contact h2');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          gsap.to(e.target._chars, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.022, delay: 0.1 });
        });
      }, { threshold: 0.35 });
      heads.forEach(function (h) {
        var s = SplitText.create(h, { type: 'lines,chars', mask: 'lines', linesClass: 'sl', charsClass: 'sc' });
        h._chars = s.chars;
        gsap.set(s.chars, { yPercent: 115 });
        io.observe(h);
      });
      ScrollTrigger.refresh();
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  }

  /* ---------- 3. cartes services inclinables ---------- */
  document.querySelectorAll('.svc').forEach(function (card) {
    var inner = card.querySelector('.svc-in');
    gsap.set(inner, { transformPerspective: 900 });
    var rx = gsap.quickTo(inner, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    var ry = gsap.quickTo(inner, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    card.addEventListener('pointermove', function (e) {
      var b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      inner.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      inner.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      if (canHover && !reduce) { ry((x - 0.5) * 14); rx(-(y - 0.5) * 12); }
    });
    card.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });

  /* ---------- 4. boutons magnétiques ---------- */
  if (canHover && !reduce) {
    document.querySelectorAll('.visit, .mail, .copy-mail, .socials a, .scrollcue').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      var my = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      var strength = el.classList.contains('mail') ? 0.18 : 0.32;
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        mx((e.clientX - (b.left + b.width / 2)) * strength);
        my((e.clientY - (b.top + b.height / 2)) * strength);
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  if (bigChars && !reduce) {
    gsap.set(bigChars, { yPercent: 105 });
    gsap.to(bigChars, { yPercent: 0, ease: 'none', stagger: 0.04,
      scrollTrigger: { trigger: '.bigname', start: 'top 98%', end: 'max', scrub: 0.6 } });
  }
  initFil();
  addEventListener('load', function () { ScrollTrigger.refresh(); });
});
