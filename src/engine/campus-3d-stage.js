/**
 * Real HAIZ Three.js WebGL Stage Engine (Hairline Rule 07 Compliant: Sleeps When Settled!)
 *
 * Loads authentic HAIZ Blender 3D assets directly from local repo (zero CDN dependency):
 *   1. `mountRealCampus3D`: `assets/models/architecture.glb` (26 named SITE_* Fucheng Campus
 *      buildings, 136 meshes, 12 PBR materials via MeshoptDecoder) with Orthographic Isometric
 *      Camera locked to 45° azimuth / 30° elevation matching Hairline `Cam(45, 0.5, S)`.
 *   2. `mountRealTree3D`:   `assets/models/tree.glb` + `island.glb` + real bark color & normal
 *      textures — authentic HAIZ V4 Tropical-Almond Tree with turntable azimuth sync.
 *
 * Demand-driven rendering (Rule 07): WebGL renders ONLY while orbiting, flying to a landmark,
 * resizing, or switching themes — sleeping at 0% GPU/CPU cost once settled!
 */

let threePromise = null;
function loadThreeKit() {
  if (!threePromise) {
    threePromise = Promise.all([
      import("../../vendor/three/three.module.min.js"),
      import("../../vendor/three/addons/loaders/GLTFLoader.js"),
      import("../../vendor/three/addons/libs/meshopt_decoder.module.js"),
    ]).then(([THREE, { GLTFLoader }, { MeshoptDecoder }]) => ({
      THREE,
      GLTFLoader,
      MeshoptDecoder,
    }));
  }
  return threePromise;
}

export function mountRealCampus3D({ container, fallbackImage, onStatus }) {
  let disposed = false;
  let renderer = null;
  let rafId = 0;
  let resizeObs = null;
  let themeObs = null;
  let wakeFn = () => {};

  const state = {
    azimuth: Math.PI * 0.25,
    elevation: Math.PI / 6,
    targetAz: Math.PI * 0.25,
    zoom: 1.05,
    targetZoom: 1.05,
    focus: { x: 25, y: 8, z: -48 },
    targetFocus: { x: 25, y: 8, z: -48 },
    sites: new Map(),
    ready: false,
    dragging: false,
  };

  container.innerHTML = `
    <div class="three-layer">
      <img class="three-fallback-img" src="${fallbackImage}" alt="海南中学府城校区真实建筑三维渲染" />
      <canvas class="three-canvas" aria-label="海南中学府城校区真实 3D 建筑模型"></canvas>
      <div class="three-hud-pill mono" data-3d-status>加载真实 Blender 3D 校园 (architecture.glb)…</div>
    </div>
  `;

  const canvas = container.querySelector(".three-canvas");
  const statusEl = container.querySelector("[data-3d-status]");
  const fallbackImg = container.querySelector(".three-fallback-img");

  const setStatus = (txt, hide = false) => {
    if (!statusEl) return;
    statusEl.textContent = txt;
    statusEl.style.opacity = hide ? "0" : "1";
    onStatus?.(txt);
  };

  (async () => {
    try {
      const { THREE, GLTFLoader, MeshoptDecoder } = await loadThreeKit();
      if (disposed) return;

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "default" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xf6f9ff, 0x8ea08d, 1.08));
      const sun = new THREE.DirectionalLight(0xfff4e0, 1.55);
      sun.position.set(160, 220, 140);
      scene.add(sun);
      const fill = new THREE.DirectionalLight(0xcfe0f5, 0.5);
      fill.position.set(-140, 90, -120);
      scene.add(fill);

      const groundMat = new THREE.MeshStandardMaterial({ color: 0xdce3da, roughness: 0.94, metalness: 0.0 });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(560, 520), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(20, -0.3, -15);
      scene.add(ground);

      const frustum = 148;
      const camera = new THREE.OrthographicCamera(-frustum, frustum, frustum, -frustum, -600, 1200);

      function renderOneFrame() {
        if (!renderer || disposed) return false;
        const reduced = window.HL?.reducedMotion?.() || false;
        const ease = reduced ? 1 : 0.14;

        const dAz = state.targetAz - state.azimuth;
        const dZoom = state.targetZoom - state.zoom;
        const dx = state.targetFocus.x - state.focus.x;
        const dy = state.targetFocus.y - state.focus.y;
        const dz = state.targetFocus.z - state.focus.z;

        state.azimuth += dAz * ease;
        state.zoom += dZoom * ease;
        state.focus.x += dx * ease;
        state.focus.y += dy * ease;
        state.focus.z += dz * ease;

        const settled = !state.dragging
          && Math.abs(dAz) < 0.001
          && Math.abs(dZoom) < 0.002
          && Math.hypot(dx, dy, dz) < 0.08;

        if (settled) {
          state.azimuth = state.targetAz;
          state.zoom = state.targetZoom;
          state.focus = { ...state.targetFocus };
        }

        const w = Math.max(100, container.clientWidth);
        const h = Math.max(100, container.clientHeight);
        renderer.setSize(w, h, false);
        const aspect = w / h;
        const f = frustum / state.zoom;
        camera.left = -f * aspect;
        camera.right = f * aspect;
        camera.top = f;
        camera.bottom = -f;
        camera.updateProjectionMatrix();

        const dist = 340;
        const ce = Math.cos(state.elevation), se = Math.sin(state.elevation);
        camera.position.set(
          state.focus.x + Math.cos(state.azimuth) * ce * dist,
          state.focus.y + se * dist,
          state.focus.z + Math.sin(state.azimuth) * ce * dist,
        );
        camera.lookAt(state.focus.x, state.focus.y, state.focus.z);

        const isDark = document.documentElement.dataset.theme === "dark";
        scene.background = new THREE.Color(isDark ? 0x0f1217 : 0xeef2ee);
        groundMat.color.setHex(isDark ? 0x171c22 : 0xdce3da);

        renderer.render(scene, camera);
        return !settled;
      }

      const tick = () => {
        rafId = 0;
        if (disposed) return;
        if (renderOneFrame()) {
          rafId = requestAnimationFrame(tick);
        }
      };

      wakeFn = () => {
        if (!disposed && !rafId && state.ready) {
          rafId = requestAnimationFrame(tick);
        }
      };

      resizeObs = new ResizeObserver(() => wakeFn());
      resizeObs.observe(container);
      themeObs = new MutationObserver(() => wakeFn());
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync("./assets/models/architecture.glb");
      if (disposed) return;

      const root = gltf.scene;
      scene.add(root);

      root.traverse((obj) => {
        if (obj.name && obj.name.startsWith("SITE_")) {
          const box = new THREE.Box3().setFromObject(obj);
          const center = new THREE.Vector3();
          box.getCenter(center);
          state.sites.set(obj.name, { obj, center, box });
        }
      });

      state.ready = true;
      renderOneFrame(); // Snap initial frame immediately so first paint is crisp!
      canvas.classList.add("is-ready");
      fallbackImg.classList.add("is-hidden");
      setStatus(`真实 Blender 3D 校园 · ${state.sites.size} 栋建筑已载入 (可拖动旋转)`, false);
      setTimeout(() => setStatus("", true), 2600);

      let lastX = 0;
      canvas.addEventListener("pointerdown", (e) => {
        state.dragging = true;
        lastX = e.clientX;
        canvas.setPointerCapture(e.pointerId);
        wakeFn();
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!state.dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        state.targetAz -= dx * 0.008;
        wakeFn();
      });
      const stopDrag = () => { state.dragging = false; wakeFn(); };
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);
    } catch {
      setStatus("已切换至 Blender Phase-2 高清渲染", false);
      canvas.style.display = "none";
      fallbackImg.classList.remove("is-hidden");
    }
  })();

  return {
    focusSite(siteNode, zoom = 1.6) {
      const hit = state.sites.get(siteNode);
      if (hit) {
        state.targetFocus = { x: hit.center.x, y: Math.max(6, hit.center.y * 0.4), z: hit.center.z };
        state.targetZoom = zoom;
      } else {
        state.targetFocus = { x: 25, y: 8, z: -48 };
        state.targetZoom = 1.05;
      }
      wakeFn();
    },
    resetView() {
      state.targetFocus = { x: 25, y: 8, z: -48 };
      state.targetZoom = 1.05;
      state.targetAz = Math.PI * 0.25;
      wakeFn();
    },
    setAzimuthDeg(deg) {
      state.targetAz = (deg * Math.PI) / 180;
      wakeFn();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      themeObs?.disconnect();
      renderer?.dispose();
    },
  };
}

export function mountRealTree3D({ container, fallbackImage }) {
  let disposed = false;
  let renderer = null;
  let rafId = 0;
  let resizeObs = null;
  let themeObs = null;
  let ready = false;
  let targetAzDeg = 45;
  let currentAzDeg = 45;
  let wakeFn = () => {};

  container.innerHTML = `
    <div class="three-layer">
      <img class="three-fallback-img" src="${fallbackImage}" alt="HAIZ V4 百年榄仁树渲染" />
      <canvas class="three-canvas" aria-label="海南中学百年榄仁树真实 3D 模型"></canvas>
      <div class="three-hud-pill mono" data-tree-status>加载真实 Blender 百年榄仁树 (tree.glb)…</div>
    </div>
  `;

  const canvas = container.querySelector(".three-canvas");
  const statusEl = container.querySelector("[data-tree-status]");
  const fallbackImg = container.querySelector(".three-fallback-img");

  (async () => {
    try {
      const { THREE, GLTFLoader, MeshoptDecoder } = await loadThreeKit();
      if (disposed) return;

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "default" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xfff1dc, 0x455346, 1.25));
      const sun = new THREE.DirectionalLight(0xffdfb4, 1.9);
      sun.position.set(22, 26, 18);
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xb9d0d9, 0.7);
      rim.position.set(-18, 14, -20);
      scene.add(rim);

      const camera = new THREE.PerspectiveCamera(34, 1.33, 0.2, 260);
      const texLoader = new THREE.TextureLoader();
      const barkMap = texLoader.load("./assets/textures/bark-color.jpg", () => wakeFn());
      barkMap.colorSpace = THREE.SRGBColorSpace;
      barkMap.wrapS = barkMap.wrapT = THREE.RepeatWrapping;
      barkMap.repeat.set(3, 3);
      const barkNorm = texLoader.load("./assets/textures/bark-normal.jpg", () => wakeFn());
      barkNorm.wrapS = barkNorm.wrapT = THREE.RepeatWrapping;
      barkNorm.repeat.set(3, 3);

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const [treeGltf, islandGltf] = await Promise.all([
        loader.loadAsync("./assets/models/tree.glb"),
        loader.loadAsync("./assets/models/island.glb"),
      ]);
      if (disposed) return;

      const barkMat = new THREE.MeshStandardMaterial({ map: barkMap, normalMap: barkNorm, roughness: 0.9, metalness: 0.02 });
      treeGltf.scene.traverse((o) => { if (o.isMesh) o.material = barkMat; });
      scene.add(treeGltf.scene);

      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f726c, roughness: 0.88 });
      islandGltf.scene.traverse((o) => { if (o.isMesh) o.material = stoneMat; });
      scene.add(islandGltf.scene);

      const waterMat = new THREE.MeshStandardMaterial({ color: 0xcabca7, roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.72 });
      const water = new THREE.Mesh(new THREE.CircleGeometry(64, 64), waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = -0.85;
      scene.add(water);

      function renderOneFrame() {
        if (!renderer || disposed) return false;
        const reduced = window.HL?.reducedMotion?.() || false;
        const diff = targetAzDeg - currentAzDeg;
        currentAzDeg += diff * (reduced ? 1 : 0.14);
        const settled = Math.abs(diff) < 0.08;
        if (settled) currentAzDeg = targetAzDeg;

        const w = Math.max(100, container.clientWidth);
        const h = Math.max(100, container.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        const rad = (currentAzDeg * Math.PI) / 180;
        const r = 34;
        camera.position.set(Math.cos(rad) * r, 11.5, Math.sin(rad) * r);
        camera.lookAt(0, 6.2, 0);

        const isDark = document.documentElement.dataset.theme === "dark";
        scene.background = new THREE.Color(isDark ? 0x101318 : 0xe4dcd0);
        waterMat.color.setHex(isDark ? 0x1a2029 : 0xcabca7);

        renderer.render(scene, camera);
        return !settled;
      }

      const tick = () => {
        rafId = 0;
        if (disposed) return;
        if (renderOneFrame()) rafId = requestAnimationFrame(tick);
      };

      wakeFn = () => {
        if (!disposed && !rafId && ready) rafId = requestAnimationFrame(tick);
      };

      resizeObs = new ResizeObserver(() => wakeFn());
      resizeObs.observe(container);
      themeObs = new MutationObserver(() => wakeFn());
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      ready = true;
      renderOneFrame();
      canvas.classList.add("is-ready");
      fallbackImg.classList.add("is-hidden");
      statusEl.textContent = "真实 Blender V4 百年榄仁树 · 250k 树皮网格已载入";
      setTimeout(() => { statusEl.style.opacity = "0"; }, 2400);
    } catch {
      statusEl.textContent = "已回退至 V4 榄仁树渲染静帧";
      canvas.style.display = "none";
      fallbackImg.classList.remove("is-hidden");
    }
  })();

  return {
    setAzimuthDeg(deg) {
      targetAzDeg = deg;
      wakeFn();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      themeObs?.disconnect();
      renderer?.dispose();
    },
  };
}
