(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
  const canAnimate = hasGsap && hasScrollTrigger && !reduceMotion;

  if (hasGsap && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = null;

  if (!reduceMotion && hasGsap && hasScrollTrigger && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('menu');

  const setMenu = (open) => {
    if (!nav || !navToggle) return;

    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');

    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      setMenu(!nav.classList.contains('is-open'));
    });
  }

  if (navMenu) {
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav && nav.classList.contains('is-open')) {
      setMenu(false);
    }
  });

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 860 && nav && nav.classList.contains('is-open')) {
        setMenu(false);
      }
    },
    { passive: true }
  );

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;

      let target = null;
      try {
        target = document.querySelector(hash);
      } catch (error) {
        return;
      }
      if (!target) return;

      event.preventDefault();

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }

      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  const progressBar = document.getElementById('progress-bar');

  const updateScrollUi = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  window.addEventListener('scroll', updateScrollUi, { passive: true });
  window.addEventListener('resize', updateScrollUi, { passive: true });
  updateScrollUi();

  const navLinks = Array.from(document.querySelectorAll('.nav__menu a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const counters = document.querySelectorAll('[data-count]');

  const runCounter = (element) => {
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || '';
    if (!Number.isFinite(target)) return;

    if (reduceMotion || typeof requestAnimationFrame !== 'function') {
      element.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  if (canAnimate) {
    const heroTimeline = gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.9 },
    });

    heroTimeline
      .from('.hero__eyebrow', { y: 18, opacity: 0 })
      .from('.hero__title', { y: 34, opacity: 0 }, '-=0.55')
      .from('.hero__lead', { y: 24, opacity: 0 }, '-=0.6')
      .from('.hero__cta .btn', { y: 18, opacity: 0, stagger: 0.1 }, '-=0.55')
      .from('.hero__stats', { y: 20, opacity: 0 }, '-=0.5')
      .from('.hero__scroll', { opacity: 0 }, '-=0.4');

    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.from(batch, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          stagger: { amount: 0.5 },
          overwrite: true,
        }),
    });

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canTilt = finePointer && window.innerWidth > 900;

    if (canTilt) {
      gsap.utils.toArray('[data-tilt]').forEach((tiltEl) => {
        const strength = 5.5;

        const setRotate = (event) => {
          const rect = tiltEl.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;

          gsap.to(tiltEl, {
            rotateX: py * -strength,
            rotateY: px * strength,
            transformPerspective: 1400,
            transformOrigin: 'center',
            duration: 0.4,
            ease: 'power2.out',
            overwrite: true,
          });
        };

        const reset = () => {
          gsap.to(tiltEl, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.7,
            ease: 'power3.out',
            overwrite: true,
          });
        };

        tiltEl.addEventListener('pointermove', setRotate);
        tiltEl.addEventListener('pointerleave', reset);
      });
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const form = document.getElementById('quote-form');

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const payload = {
        nombre: String(data.get('nombre') || '').trim(),
        email: String(data.get('email') || '').trim(),
        tipo: String(data.get('tipo') || '').trim(),
        presupuesto: String(data.get('presupuesto') || '').trim(),
        mensaje: String(data.get('mensaje') || '').trim(),
      };

      const status = document.getElementById('form-status');
      const submit = form.querySelector('button[type="submit"]');
      const originalLabel = submit ? submit.textContent : '';

      const setStatus = (text, type) => {
        if (!status) return;
        status.textContent = text;
        status.classList.add('is-visible');
        status.classList.toggle('is-error', type === 'error');
        status.classList.toggle('is-success', type === 'success');
      };

      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Enviando…';
      }
      setStatus('Enviando tu solicitud…');

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        form.reset();
        setStatus('¡Gracias! Tu solicitud fue registrada. Te responderé en menos de 24 h.', 'success');
      } catch (error) {
        setStatus('No se pudo enviar la solicitud. Intenta de nuevo en un momento.', 'error');
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.textContent = originalLabel;
        }
      }
    });
  }
})();
