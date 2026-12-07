import * as THREE from 'three';

const container = document.getElementById('hero-canvas');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4;

if (container && !lowMemory) {
  try {
    createScene(container);
  } catch (error) {
    console.warn('Escena 3D no disponible:', error);
  }
}

function createScene(container) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0, 7);

  const group = new THREE.Group();
  scene.add(group);

  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.35, 1), coreMaterial);
  group.add(core);

  const innerMaterial = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), innerMaterial);
  group.add(inner);

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.42,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.008, 8, 180), ringMaterial);
  ring.rotation.x = Math.PI / 2.3;
  ring.rotation.y = Math.PI / 7;
  group.add(ring);

  const ringTwoMaterial = new THREE.MeshBasicMaterial({
    color: 0xf472b6,
    transparent: true,
    opacity: 0.34,
  });
  const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.006, 8, 200), ringTwoMaterial);
  ringTwo.rotation.x = Math.PI / 1.7;
  ringTwo.rotation.z = Math.PI / 5;
  group.add(ringTwo);

  const count = window.innerWidth < 768 ? 320 : 720;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color(0x8b5cf6),
    new THREE.Color(0x22d3ee),
    new THREE.Color(0xf472b6),
    new THREE.Color(0xa78bfa),
  ];

  for (let i = 0; i < count; i += 1) {
    const radius = 4 + Math.random() * 4.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    const tint = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMaterial = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  group.add(stars);

  const pointer = { x: 0, y: 0 };

  window.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  const clock = new THREE.Clock();
  let frameId = 0;
  let inView = true;

  function applyLayout() {
    const narrow = window.innerWidth < 900;

    group.scale.setScalar(narrow ? 0.8 : 0.94);
    group.position.x = narrow ? 0 : 1.15;
    group.position.y = narrow ? 0.25 : 0;

    coreMaterial.opacity = narrow ? 0.24 : 0.3;
    innerMaterial.opacity = narrow ? 0.09 : 0.12;
    ringMaterial.opacity = narrow ? 0.32 : 0.42;
    ringTwoMaterial.opacity = narrow ? 0.26 : 0.34;
    starMaterial.opacity = narrow ? 0.6 : 0.82;

    camera.position.z = narrow ? 8 : 7.2;
  }

  applyLayout();

  function update(delta) {
    core.rotation.y += delta * 0.16;
    core.rotation.x += delta * 0.04;
    inner.rotation.y -= delta * 0.22;
    inner.rotation.z += delta * 0.07;
    ring.rotation.z += delta * 0.09;
    ringTwo.rotation.z -= delta * 0.06;
    stars.rotation.y -= delta * 0.015;

    const targetX = pointer.x * 0.55;
    const targetY = -pointer.y * 0.4;

    camera.position.x += (targetX - camera.position.x) * 0.045;
    camera.position.y += (targetY - camera.position.y) * 0.045;
    camera.lookAt(0, 0, 0);
  }

  function render() {
    renderer.render(scene, camera);
  }

  function frame() {
    frameId = 0;
    if (document.hidden || !inView) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    update(delta);
    render();
    frameId = requestAnimationFrame(frame);
  }

  function start() {
    if (reduceMotion || frameId) return;
    clock.getDelta();
    frameId = requestAnimationFrame(frame);
  }

  function stop() {
    if (!frameId) return;
    cancelAnimationFrame(frameId);
    frameId = 0;
  }

  const resizeObserver = new ResizeObserver(() => {
    const nextWidth = container.clientWidth;
    const nextHeight = container.clientHeight;
    if (!nextWidth || !nextHeight) return;

    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
    applyLayout();
    renderer.setSize(nextWidth, nextHeight);
    render();
  });
  resizeObserver.observe(container);

  const viewObserver = new IntersectionObserver(
    (entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    },
    { threshold: 0 }
  );
  viewObserver.observe(container);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (inView) start();
  });

  if (reduceMotion) {
    update(0);
    render();
  } else {
    start();
  }
}
