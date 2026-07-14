import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  Group,
  Mesh,
  BoxGeometry,
  PlaneGeometry,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  PointLight,
  AmbientLight,
  CanvasTexture,
  SRGBColorSpace,
} from 'three';

const LIME = 0xbdff00;

function makeCodeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, 512, 384);
  ctx.font = '16px monospace';
  const lines = [
    '$ npm run deploy',
    '✓ typecheck',
    '✓ lint',
    '✓ tests (142 passed)',
    '✓ build 1.2s',
    '→ live at prod.your-mvp.com',
  ];
  lines.forEach((line, i) => {
    ctx.fillStyle = line.startsWith('$') ? '#ffffff' : '#bdff00';
    ctx.fillText(line, 24, 48 + i * 32);
  });
  const texture = new CanvasTexture(canvas);
  // bez ovoga tekstura se pere u sivo (linear → sRGB output)
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export default function initHero3d(container) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.z = 6;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const group = new Group();

  // staklasti "terminal" panel
  const glass = new Mesh(
    new BoxGeometry(3.4, 2.5, 0.12),
    new MeshPhysicalMaterial({
      color: 0x0a0a0a,
      transmission: 0.5,
      roughness: 0.2,
      metalness: 0.15,
      emissive: LIME,
      emissiveIntensity: 0.035,
    }),
  );
  group.add(glass);

  // ekran sa "kodom"
  const screen = new Mesh(
    new PlaneGeometry(3.1, 2.2),
    new MeshBasicMaterial({ map: makeCodeTexture() }),
  );
  screen.position.z = 0.08;
  group.add(screen);

  scene.add(group);
  scene.add(new AmbientLight(0xffffff, 0.35));

  const keyLight = new PointLight(LIME, 40);
  keyLight.position.set(-4, 2, 4);
  scene.add(keyLight);

  let mouseX = 0;
  let mouseY = 0;
  const onMove = (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onMove);

  const resize = () => {
    const size = container.clientWidth;
    renderer.setSize(size, size);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let rafId;
  const tick = (t) => {
    group.rotation.y = Math.sin(t / 4000) * 0.35 + mouseX * 0.18;
    group.rotation.x = Math.cos(t / 5000) * 0.15 + mouseY * 0.12;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', resize);
    glass.geometry.dispose();
    glass.material.dispose();
    screen.geometry.dispose();
    screen.material.map.dispose();
    screen.material.dispose();
    renderer.dispose();
    container.innerHTML = '';
  };
}
