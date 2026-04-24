/* =========================================================
   RALKO LIMITED — motion layer
   Lenis smooth-scroll + GSAP reveals, timeline, counters, magnetic
   ========================================================= */

(() => {
  const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Year stamp ----------
  const yEl = document.querySelector('[data-year]');
  if (yEl) yEl.textContent = new Date().getFullYear();

  // ---------- GSAP core ----------
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ---------- Lenis smooth scroll ----------
  let lenis = null;
  if (!prefersReduce && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
    });

    if (window.gsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // Internal-link smooth scroll through Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -40, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: prefersReduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // ---------- Hero headline split reveal ----------
  if (window.gsap) {
    const splitLines = document.querySelectorAll('[data-split] .line > span');
    if (splitLines.length) {
      gsap.set(splitLines, { yPercent: 110 });
      gsap.to(splitLines, {
        yPercent: 0,
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.12,
        delay: 0.15,
      });
    }

    // ---------- Generic reveals ----------
    const reveals = gsap.utils.toArray('[data-reveal]');
    reveals.forEach((el) => {
      gsap.to(el, {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // ---------- Parallax layers ----------
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      gsap.to(el, {
        yPercent: -speed * 60,
        ease: 'none',
        scrollTrigger: {
          trigger: el.parentElement,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    // ---------- Stat counters ----------
    document.querySelectorAll('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const counter = { v: 0 };
      gsap.to(counter, {
        v: end,
        duration: 2,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = Math.round(counter.v) + suffix;
        },
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });
    });

    // ---------- Timeline progress line ----------
    const tl = document.querySelector('[data-timeline]');
    if (tl) {
      ScrollTrigger.create({
        trigger: tl,
        start: 'top 70%',
        end: 'bottom 70%',
        scrub: true,
        onUpdate: (self) => {
          tl.style.setProperty('--tl', self.progress.toFixed(3));
        },
      });
    }
  }

  // ---------- Magnetic button ----------
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    if (prefersReduce) return;
    const inner = btn.querySelector('.btn-magnetic__inner') || btn;
    const strength = 18;
    const strengthInner = 8;

    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      const nx = x / (r.width / 2);
      const ny = y / (r.height / 2);
      if (window.gsap) {
        gsap.to(btn, { x: nx * strength, y: ny * strength, duration: 0.4, ease: 'power3.out' });
        gsap.to(inner, { x: nx * strengthInner, y: ny * strengthInner, duration: 0.5, ease: 'power3.out' });
      } else {
        btn.style.transform = `translate(${nx * strength}px, ${ny * strength}px)`;
      }
    });

    btn.addEventListener('pointerleave', () => {
      if (window.gsap) {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        gsap.to(inner, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      } else {
        btn.style.transform = '';
      }
    });
  });

  // ---------- Nav active state ----------
  const navLinks = document.querySelectorAll('.nav__links a');
  if (navLinks.length && window.gsap) {
    navLinks.forEach((a) => {
      const id = a.getAttribute('href');
      const section = document.querySelector(id);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: 'top 40%',
        end: 'bottom 40%',
        onToggle: (self) => {
          if (self.isActive) {
            navLinks.forEach((n) => n.style.color = '');
            a.style.color = 'var(--fg)';
          }
        },
      });
    });
  }
})();
