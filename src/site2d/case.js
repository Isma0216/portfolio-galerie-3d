document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  var nav = document.getElementById('nav');
  addEventListener('scroll', function () { nav.classList.toggle('scrolled', scrollY > 40); }, { passive: true });

  // apparitions au scroll
  var targets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (reduce || !('IntersectionObserver' in window)) targets.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  // scroll fluide
  if (window.Lenis && canHover && !reduce) {
    var lenis = new Lenis({ lerp: 0.12, anchors: true, stopInertiaOnNavigate: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  // sous-titres lettre par lettre (le grand titre reste intact pour la transition de page)
  if (window.SplitText && !reduce) {
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      var hs = document.querySelectorAll('.case-body h2');
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return; io2.unobserve(e.target);
          gsap.to(e.target._chars, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.022, delay: 0.1 });
        });
      }, { threshold: 0.4 });
      hs.forEach(function (h) {
        var s = SplitText.create(h, { type: 'lines,chars', mask: 'lines', linesClass: 'sl', charsClass: 'sc' });
        h._chars = s.chars; gsap.set(s.chars, { yPercent: 115 }); io2.observe(h);
      });
    });
  }

  // boutons magnétiques
  if (canHover && !reduce) {
    document.querySelectorAll('.visit, .cn-arrow').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      var my = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        mx((e.clientX - (b.left + b.width / 2)) * 0.3); my((e.clientY - (b.top + b.height / 2)) * 0.3);
      });
      el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' }); });
    });
  }
});
