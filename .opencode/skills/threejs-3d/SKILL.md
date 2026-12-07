---
name: threejs-3d
description: Use when adding WebGL/3D to the portfolio with Three.js — import maps, scene setup, GLTF models, particles, shaders, resize, rendering loop, performance and mobile fallback. Trigger terms: three.js, WebGL, 3D, GLTF, partículas, shader, modelo 3d, canvas, escena.
---

# Three.js 3D (CDN, sin build)

Cargar Three.js como ES module con import map. Versión fijada y consistente en ambas entradas.

```html
<script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
    }
  }
</script>
<script type="module" src="js/scene.js"></script>
```

## Escena base

```js
import * as THREE from 'three';

const container = document.querySelector('#hero-canvas');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);
camera.position.set(0, 0, 6);

scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 2);
key.position.set(3, 4, 5);
scene.add(key);
```

El canvas debe tener tamaño propio y `display: block`:

```css
#hero-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#hero-canvas canvas { display: block; }
```

## Loop con pausa

```js
const clock = new THREE.Clock();
let rafId = 0;
let running = true;

function tick() {
  const t = clock.getElapsedTime();
  // actualizar uniforms / rotaciones aquí
  renderer.render(scene, camera);
  if (running) rafId = requestAnimationFrame(tick);
}

tick();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    running = false;
    cancelAnimationFrame(rafId);
  } else if (!running) {
    running = true;
    tick();
  }
});
```

Pausar también cuando el canvas sale del viewport con `IntersectionObserver`.

## Resize

```js
const ro = new ResizeObserver(() => {
  const w = container.clientWidth;
  const h = container.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});
ro.observe(container);
```

## Modelos GLTF (+ Draco)

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

const loader = new GLTFLoader();
loader.setDRACOLoader(draco);
loader.load(
  'assets/models/hero.glb',
  (gltf) => {
    gltf.scene.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    scene.add(gltf.scene);
  },
  undefined,
  (err) => console.error('GLTF:', err)
);
```

## Shader mínimo (gradiente animado)

```js
const uniforms = {
  uTime: { value: 0 },
  uColorA: { value: new THREE.Color('#6c5ce7') },
  uColorB: { value: new THREE.Color('#00d2ff') },
};

const material = new THREE.ShaderMaterial({
  uniforms,
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    void main() {
      float mixValue = sin(vUv.x * 3.0 + uTime) * 0.5 + 0.5;
      gl_FragColor = vec4(mix(uColorA, uColorB, mixValue), 1.0);
    }
  `,
});
```

Actualizar `uniforms.uTime.value = t` dentro del loop.

## Performance

- `setPixelRatio(Math.min(devicePixelRatio, 2))`.
- Hero: menos de 150k triángulos. Comprimir con Draco; texturas en KTX2/Basis si son grandes.
- Reutilizar geometrías/materiales; evitar crear objetos dentro del loop.
- Pausar render fuera de viewport y con pestaña oculta.
- Teardown completo al desmontar: recorrer la escena y llamar `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, luego `renderer.dispose()` y cancelar el RAF.

## Fallback

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowPower = navigator.deviceMemory ? navigator.deviceMemory < 4 : false;
const noWebGL = !document.createElement('canvas').getContext('webgl2');

if (reduce || lowPower || noWebGL) {
  container.classList.add('is-static');
} else {
  initScene();
}
```

El fallback estático es una imagen o gradiente CSS; nunca dejar el hueco vacío.

## Errores a evitar

- No importar Three.js por `<script src>` sin módulos en versiones modernas.
- No mezclar `three@X` en el import map con addons de otra versión.
- No usar `window.innerWidth` para el canvas: usar el contenedor.
- No animar el DOM y Three.js sobre el mismo elemento.
