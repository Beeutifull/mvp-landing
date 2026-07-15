// Three.js rekreacija "gears" scene za Engineering karticu — po referenci
// korisnika (Spline community fajl je remix-gated, pa je mehanizam
// rekreiran kodom): koncentrični stepenasti cilindri, prsten tankih
// "zuba" po obodu i traka koja obavija sredinu. Lime paleta sajta.
// Isti kontrakt kao Spline kartice: lazy mount na prilazak viewportu,
// pauza van njega, bez mouse interakcije, transparentna pozadina.

import { prefersReducedMotion, isDesktop } from './motion.js';

export function initCardGears() {
  if (prefersReducedMotion || !isDesktop) return;

  const slot = document.querySelector('[data-scene="gears"]');
  if (!slot) return;

  let state = null; // { renderer, scene, camera, group, ribbon, running }

  const build = async () => {
    const THREE = await import('three');

    const width = slot.clientWidth;
    const height = slot.clientHeight;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    slot.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    camera.position.set(0, 3.4, 4.6);
    camera.lookAt(0, -0.15, 0);

    const group = new THREE.Group();
    scene.add(group);

    // stepenasti koncentrični cilindri (kao urolana traka iz reference)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x090d05,
      metalness: 0.95,
      roughness: 0.35,
      emissive: 0x142e0a,
      emissiveIntensity: 0.18,
    });
    // spolja najviši, ka centru sve niži (udubljenje kao urolana traka);
    // dna poravnata na -1, vrhovi stepenasti
    const steps = [
      { r: 0.55, h: 1.45 },
      { r: 0.95, h: 1.7 },
      { r: 1.35, h: 1.95 },
    ];
    for (const { r, h } of steps) {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, h, 64),
        coreMat,
      );
      cyl.position.y = h / 2 - 1;
      group.add(cyl);
    }

    // prsten tankih zuba po obodu — poluprovidni lime
    const toothMat = new THREE.MeshStandardMaterial({
      color: 0x9fe86a,
      emissive: 0x2f8a14,
      emissiveIntensity: 0.25,
      metalness: 0.6,
      roughness: 0.3,
      transparent: true,
      opacity: 0.35,
    });
    const TEETH = 64;
    const toothGeo = new THREE.BoxGeometry(0.05, 1.5, 0.18);
    for (let i = 0; i < TEETH; i++) {
      const a = (i / TEETH) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, toothMat);
      tooth.position.set(Math.cos(a) * 1.62, -0.05, Math.sin(a) * 1.62);
      tooth.rotation.y = -a;
      group.add(tooth);
    }

    // traka koja obavija mehanizam — otvoren cilindrični omotač sa
    // vidljivim krajem (spirala iz reference, pojednostavljena)
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.95, 1.95, 0.55, 96, 1, true, 0, 5.4),
      new THREE.MeshStandardMaterial({
        color: 0x0c1806,
        metalness: 0.9,
        roughness: 0.2,
        emissive: 0x1f5c0e,
        emissiveIntensity: 0.3,
        side: THREE.DoubleSide,
      }),
    );
    ribbon.position.y = -0.15;
    scene.add(ribbon);

    scene.add(new THREE.AmbientLight(0xffffff, 0.15));
    // meko nebo odozgo — stepenasti vrhovi prstenova se čitaju
    scene.add(new THREE.HemisphereLight(0xd8ffb0, 0x000000, 0.5));
    const key = new THREE.DirectionalLight(0xf4ffe8, 1.1);
    key.position.set(2.5, 4, 3);
    scene.add(key);
    // lime rim svetlo sleva — daje reljef i gradijent kao na referenci
    const rim = new THREE.PointLight(0x52d827, 7, 10);
    rim.position.set(-3, 1.2, 2);
    scene.add(rim);
    // hladniji fill odozdo-desno, vrlo slab — da senke ne budu mrtve
    const fill = new THREE.PointLight(0x88ff55, 2, 8);
    fill.position.set(2.5, -1.5, -1.5);
    scene.add(fill);

    state = { renderer, scene, camera, group, ribbon, running: false };
  };

  let rafId = 0;
  const tick = () => {
    if (!state || !state.running) return;
    // spor, konstantan mehanički loop; traka ide kontra — "mehanizam"
    state.group.rotation.y += 0.004;
    state.ribbon.rotation.y -= 0.0022;
    state.renderer.render(state.scene, state.camera);
    rafId = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) {
        if (state) state.running = false;
        cancelAnimationFrame(rafId);
        return;
      }
      if (!state) await build();
      if (!state.running) {
        state.running = true;
        rafId = requestAnimationFrame(tick);
      }
    },
    { rootMargin: '200px' },
  );
  io.observe(slot);
}
