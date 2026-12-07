---
name: portfolio-design
description: Use when building or restyling the portfolio UI (index.html, css/styles.css) — design tokens, dark tech aesthetic, glassmorphism, typography, responsive layout, accessibility and SEO conventions. Trigger terms: diseño del portafolio, hero, navbar, paleta, tipografía, responsive, glassmorphism, CSS variables, cards.
---

# Portfolio Design

Portafolio de desarrollador (IA, automatización, IoT, 3D). Sitio estático en español con HTML + CSS + JS puro, sin build step.

## Estructura del proyecto

```
portafolio/
├── index.html
├── css/styles.css
├── js/main.js
├── assets/
│   ├── img/
│   └── favicon.svg
└── .opencode/skills/
```

## Tokens

Definir siempre en `:root` y reutilizar; nunca colores sueltos en los componentes.

```css
:root {
  --bg: #0a0a0f;
  --surface: #12121a;
  --surface-2: #1a1a26;
  --text: #f5f5f7;
  --muted: #9a9aa8;
  --accent: #6c5ce7;
  --accent-2: #00d2ff;
  --line: rgba(255, 255, 255, 0.08);
  --radius: 16px;
  --maxw: 1120px;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 2rem;
  --space-4: 4rem;
  --space-5: 6rem;
}
```

## Reglas de layout

- Mobile-first. Breakpoints: `640px`, `900px`, `1200px`.
- Tipografía fluida: `font-size: clamp(2rem, 5vw, 3.5rem)`.
- Contenedor: `width: 100%; max-width: var(--maxw); margin-inline: auto; padding-inline: var(--space-2);`
- Secciones: `<section id="...">` + `<h2>` + padding vertical `var(--space-5)`.
- Grid de proyectos: `repeat(auto-fit, minmax(280px, 1fr))`.

## Componentes base

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1.4rem;
  border-radius: 999px;
  font-weight: 600;
  transition: transform 0.25s var(--ease), background 0.25s var(--ease);
}
.btn:hover { transform: translateY(-2px); }
.btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #08080c; }
.btn-ghost { border: 1px solid var(--line); color: var(--text); }

.glass {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--line);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: var(--radius);
}

.card {
  padding: var(--space-3);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  transition: transform 0.3s var(--ease), border-color 0.3s var(--ease);
}
.card:hover { transform: translateY(-6px); border-color: var(--accent); }

.gradient-text {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
```

## Reglas de calidad

- Animar solo `transform` y `opacity`; nunca `top`, `left`, `width`, `height`.
- `:focus-visible` visible con outline de `var(--accent)`.
- Contraste AA sobre `--bg`; `--muted` solo para texto secundario.
- Imágenes con `alt`, `width`/`height` y `loading="lazy"` (excepto hero).
- Respetar `prefers-reduced-motion: reduce` (desactivar animaciones y 3D).
- HTML semántico: `header`, `nav`, `main`, `section`, `footer`.
- SEO: `<title>` único, `meta description`, Open Graph, `lang="es"`, favicon SVG.
- Sin dependencias de build: todo debe abrir con doble clic en `index.html` (CDNs en `<script>`).

## Secciones esperadas

Navbar fija · Hero con CTA de cotización · Sobre mí · Servicios · Proyectos (RAG multicanal, procesador de documentos, gemelo digital IoT + visión IA 3D) · Stack · Proceso · Testimonios · Contacto/Cotización · Footer.
