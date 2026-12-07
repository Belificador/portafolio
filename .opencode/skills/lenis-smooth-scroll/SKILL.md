---
name: lenis-smooth-scroll
description: Use when adding smooth scrolling to the portfolio and wiring it to GSAP ScrollTrigger — Lenis init, anchors, stop/start, reduced motion and layout resizes. Trigger terms: lenis, smooth scroll, scroll suave, lerp, scrolltrigger integration, anchor, scroll-behavior.
---

# Lenis smooth scroll (CDN)

## Carga

GSAP primero, Lenis después, `main.js` al final.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>
<script src="js/main.js" defer></script>
```

CSS oficial: enlazar `https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.css` o replicarlo exacto:

```css
html.lenis,
html.lenis body {
  height: auto;
}
.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}
.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}
.lenis.lenis-stopped {
  overflow: clip;
}
.lenis.lenis-smooth iframe {
  pointer-events: none;
}
```

Nunca poner `scroll-behavior: smooth` en `html` cuando Lenis está activo.

## Init + integración con ScrollTrigger

```js
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce) {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  window.lenis = lenis;
}
```

Verificar `typeof Lenis !== 'undefined'` antes de instanciar; si el CDN falla, el sitio debe seguir scrolleando normal.

## Anclas internas

```js
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (event) => {
    const hash = a.getAttribute('href');
    if (hash.length < 2) return;
    event.preventDefault();

    if (window.lenis) {
      window.lenis.scrollTo(hash, { offset: -80 });
    } else {
      document.querySelector(hash)?.scrollIntoView();
    }
  });
});
```

El `offset: -80` compensa la navbar fija.

## Menú móvil y cambios de layout

```js
function openMenu() {
  window.lenis?.stop();
}
function closeMenu() {
  window.lenis?.start();
}
```

Tras abrir acordeones, cargar imágenes o cambiar contenido:

```js
window.lenis?.resize();
ScrollTrigger.refresh();
```

## Reglas

- No añadir listeners propios de `wheel`/`touchmove` que compitan con Lenis.
- No aplicar `overflow: hidden` al `body` mientras Lenis corre; usar `lenis.stop()`.
- En Lenis 1.1.x el suavizado táctil es opcional (`syncTouch: true`); por defecto el touch usa scroll nativo, que es lo recomendado.
- Si un contenedor interno necesita scroll propio, crear una instancia Lenis aparte con `wrapper`/`content`, no mezclar.
- Respetar `prefers-reduced-motion`: sin Lenis, sin animaciones de scroll.

## Errores a evitar

- Inicializar Lenis antes de que GSAP esté cargado.
- Usar `lenis.raf` con `setInterval` o un RAF paralelo al de `gsap.ticker`.
- Olvidar `ScrollTrigger.update` en el evento `scroll` de Lenis: las animaciones se desincronizan.
