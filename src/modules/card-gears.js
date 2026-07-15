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
    // filmski tone mapping — meki gradijenti na glossy površinama
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    slot.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50);
    camera.position.set(0.5, 3.8, 4.3);
    camera.lookAt(0, -0.1, 0);

    const group = new THREE.Group();
    scene.add(group);

    // glatki glossy materijal (kao referenca) — gradijent dolazi od svetla
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x2b8a12,
      metalness: 0.3,
      roughness: 0.3,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });

    // koncentrični PRSTENOVI SA RAZMACIMA (urolana traka odozgo) —
    // ekstruzija sa bevelom daje zaobljene vrhove kao na referenci
    const ringMesh = (inner, outer, h) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.05,
        bevelSegments: 3,
        curveSegments: 64,
      });
      geo.rotateX(-Math.PI / 2); // ekstruzija po y osi
      const mesh = new THREE.Mesh(geo, bodyMat);
      mesh.position.y = -1; // dna poravnata
      return mesh;
    };
    group.add(ringMesh(1.24, 1.5, 1.75));
    group.add(ringMesh(0.82, 1.08, 1.6));
    group.add(ringMesh(0.44, 0.66, 1.45));
    // puno jezgro u centru
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 1.35, 48),
      bodyMat,
    );
    core.position.y = -1 + 1.35 / 2;
    group.add(core);

    // gust pojas zuba na spoljnom zidu, NIŽI od vrha prstenova —
    // poluprovidne prizme koje hvataju svetlo u gradijentu
    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0x8fe95c,
      metalness: 0.15,
      roughness: 0.25,
      transmission: 0.35,
      thickness: 0.4,
      transparent: true,
      opacity: 0.8,
    });
    const TEETH = 72;
    const toothGeo = new THREE.BoxGeometry(0.055, 1.15, 0.16);
    for (let i = 0; i < TEETH; i++) {
      const a = (i / TEETH) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, toothMat);
      tooth.position.set(Math.cos(a) * 1.6, -0.42, Math.sin(a) * 1.6);
      tooth.rotation.y = -a;
      group.add(tooth);
    }

    // spoljna traka sa vidljivim krajem (urolana spirala, pojednostavljena)
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.82, 1.82, 0.5, 96, 1, true, 0.6, 5.2),
      new THREE.MeshPhysicalMaterial({
        color: 0x2f8a14,
        metalness: 0.3,
        roughness: 0.3,
        clearcoat: 0.5,
        side: THREE.DoubleSide,
      }),
    );
    ribbon.position.y = -0.5;
    scene.add(ribbon);

    // veliko meko svetlo gore-levo pravi gradijent svetlo→tamno preko
    // cele forme (kao na referenci); lime rim za ivice, tama dole-desno
    scene.add(new THREE.AmbientLight(0x101c0a, 0.5));
    // key jako sa STRANE gore-levo: desna polovina pada u senku pa se
    // dobija gradijent svetlo→tamno preko forme kao na referenci
    const key = new THREE.DirectionalLight(0xf2ffe0, 1.7);
    key.position.set(-4.5, 4, 1);
    scene.add(key);
    const rim = new THREE.PointLight(0x86ff4d, 9, 9);
    rim.position.set(-3.2, 1.5, 2.6);
    scene.add(rim);
    const back = new THREE.PointLight(0x1f5c0e, 2.5, 8);
    back.position.set(2.8, 1.5, -2.5);
    scene.add(back);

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
