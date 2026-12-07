---
name: gsap-animations
description: Use when animating the portfolio with GSAP — hero timelines, scroll reveals, parallax, hover micro-interactions and ScrollTrigger setup. Trigger terms: gsap, scrolltrigger, animación, parallax, reveal, timeline, hover, stagger.
---

# GSAP animations (CDN)

## Carga

Orden estricto: core de GSAP, luego plugins, luego el código del sitio.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="js/main.js" defer></script>
```

```js
gsap.registerPlugin(ScrollTrigger);
```

## Timeline de entrada (hero)

```js
gsap
  .timeline({ defaults: { ease: 'power3.out', duration: 1 } })
  .from('.nav', { y: -40, opacity: 0 })
  .from('.hero h1', { y: 40, opacity: 0 }, '-=0.6')
  .from('.hero p, .hero-cta', { y: 24, opacity: 0, stagger: 0.12 }, '-=0.7');
```

## Reveal al hacer scroll

Marcar elementos con `data-reveal`:

```js
gsap.utils.toArray('[data-reveal]').forEach((el) => {
  gsap.from(el, {
    y: 32,
    opacity: 0,
    duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
      once: true,
    },
  });
});
```

## Parallax

```js
gsap.utils.toArray('[data-parallax]').forEach((el) => {
  gsap.to(el, {
    yPercent: -20,
    ease: 'none',
    scrollTrigger: {
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
});
```

## Micro-interacciones hover

```js
document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('mouseenter', () => {
    gsap.to(card, { y: -6, duration: 0.3, ease: 'power2.out' });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' });
  });
});
```

Preferir CSS para hovers simples; usar GSAP solo si hay coreografía.

## Reglas

- Animar únicamente `transform` y `opacity`. Nunca `top`, `left`, `width`, `height`.
- `once: true` en reveals para no re-disparar.
- Respetar movimiento reducido:

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduce) {
  gsap.set('[data-reveal], .hero h1, .hero p, .hero-cta', { clearProps: 'all' });
} else {
  initAnimations();
}
```

- Refrescar ScrollTrigger después de cargar fuentes e imágenes:

```js
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
```

- Un solo `js/main.js`; agrupar animaciones por sección en funciones con nombre.
- No crear ScrollTriggers duplicados en resize; usar `ScrollTrigger.matchMedia()` si cambia el layout por breakpoint.

## Errores a evitar

- No cargar ScrollTrigger antes que `gsap.min.js`.
- No animar elementos que también controla Lenis o un `requestAnimationFrame` propio sin coordinarlos.
- No usar `scroll-behavior: smooth` en CSS junto con GSAP/Lenis.
