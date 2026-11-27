/**
 * Module 05 · 榄仁入画与真实三维树体 (Hairline Turntable ↔ Real Blender V4 Tree GLB & Real Campus Renders)
 *
 * Continuous poetic unfolding:
 * - Hairline 90° magnetic turntable sits on top of REAL HAIZ artistic assets:
 *   1. Real Blender V4 Tropical-Almond Tree (`assets/models/tree.glb` + `island.glb` + real bark normal map)
 *      synchronized in real time to the Hairline Turntable's exact azimuth angle!
 *   2. Real V4 Autumn Tree Hero Render (`tree_poster.jpg`), Blender Phase-2 Renders (`jiaoxuelou.jpg`,
 *      `oblique_ne.jpg`), Fengqitang Glazed Tiles (`fengqitang-1600.jpg`), and Aerial Campus (`aerial_campus.jpg`).
 * - Peel open with Geometric Curtain or Optical Loupe, or enter Quiet Meditative View!
 */

import { RUHUA_VIEWS } from "../data/haiz-real-data.js";
import { mountRealityAperture } from "../engine/reality-aperture.js";
import { mountRealTree3D } from "../engine/campus-3d-stage.js";

export function mountRuhuaPortal({ container, actions, payload = {} }) {
  const HL = window.HL;
  const bag = HL.disposer();

  const initialView = RUHUA_VIEWS.find((v) => v.id === payload.viewId) || RUHUA_VIEWS[0];
  let angle = initialView.az;
  let vel = 0;
  let dragging = false, lastX = 0, lastT = 0;
  let meditative = false;
  let realVisualMode = "scene"; // "scene" (high-art renders/photos) | "tree3d" (live WebGL tree.glb!)
  let activeView = initialView;

  container.innerHTML = `
    <div class="mod-grid module-enter" data-ruhua-wrap>
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">05 / RUHUA APERTURE · 榄仁入画与真实三维树体</div>
            <h2 class="plate-title">拨动线稿转盘，实时揭露 V4 榄仁树、Phase-2 渲染与校园实景</h2>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <div class="seg-pills" data-rh-ap>
              <button class="seg-pill" data-ap="wireframe">纯转盘</button>
              <button class="seg-pill is-active" data-ap="curtain">折痕显影</button>
              <button class="seg-pill" data-ap="loupe">透视镜</button>
              <button class="seg-pill" data-ap="real">全入画</button>
            </div>
            <button class="btn-hairline" data-med-toggle>安静视图</button>
          </div>
        </div>

        <div class="aperture-stage" data-rh-host>
          <!-- Real V4 Renders / Live WebGL 3D Tree Layer -->
          <div class="aperture-layer aperture-real" data-rh-real>
            <div class="ruhua-scene-host" data-scene-host>
              <img class="era-real-photo" data-rh-img src="${activeView.image}" alt="${activeView.name}" />
              <div class="era-photo-meta">
                <span class="mono" data-rh-meta-code>${activeView.code} · ${activeView.az}°</span>
                <span data-rh-meta-name>${activeView.name}</span>
              </div>
            </div>
            <div class="real-3d-host" data-tree-host hidden></div>
          </div>

          <!-- Hairline Turntable Layer -->
          <div class="aperture-layer aperture-wire" data-rh-wire>
            <span class="stage-tag left mono">haiz-ruhua · drag or flick to orbit</span>
            <span class="stage-tag right mono" data-ruhua-read>45° · 榄仁映水</span>
            <div class="wire-stage-fit" data-ruhua-stage style="cursor:grab"></div>
          </div>
        </div>

        <div class="stage-controls">
          <div class="seg-pills" data-view-pills>
            ${RUHUA_VIEWS.map((v) => `<button class="seg-pill ${v.id === activeView.id ? "is-active" : ""}" data-vid="${v.id}">${v.name.split(" · ")[0]} ${v.az}°</button>`).join("")}
          </div>
          <div class="control-group">
            <div class="seg-pills" data-rh-visual>
              <button class="seg-pill is-active" data-vis="scene">实景与 V4 画境</button>
              <button class="seg-pill" data-vis="tree3d">实时 3D 榄仁树</button>
            </div>
            <input type="range" class="hl-range" data-az-range min="0" max="360" step="1" value="${angle}" aria-label="入画方位角" />
          </div>
        </div>
      </div>

      <div class="plate-card" data-ruhua-side>
        <div class="ledger-body" data-ruhua-ledger></div>
      </div>
    </div>
  `;

  const rhHost = container.querySelector("[data-rh-host]");
  const rhReal = container.querySelector("[data-rh-real]");
  const rhWire = container.querySelector("[data-rh-wire]");
  const sceneHost = container.querySelector("[data-scene-host]");
  const treeHost = container.querySelector("[data-tree-host]");
  const rhImg = container.querySelector("[data-rh-img]");
  const rhMetaCode = container.querySelector("[data-rh-meta-code]");
  const rhMetaName = container.querySelector("[data-rh-meta-name]");
  const stageEl = container.querySelector("[data-ruhua-stage]");
  const readEl = container.querySelector("[data-ruhua-read]");
  const azRange = container.querySelector("[data-az-range]");
  const ledgerEl = container.querySelector("[data-ruhua-ledger]");
  const medBtn = container.querySelector("[data-med-toggle]");
  const wrapEl = container.querySelector("[data-ruhua-wrap]");
  const sideEl = container.querySelector("[data-ruhua-side]");

  let treeCtrl = null;
  function ensureTree3D() {
    if (!treeCtrl) {
      treeCtrl = mountRealTree3D({
        container: treeHost,
        fallbackImage: "./assets/renders/tree_poster.jpg",
      });
      bag.add(() => treeCtrl?.destroy());
    }
    treeCtrl.setAzimuthDeg(angle);
  }

  const apertureCtrl = mountRealityAperture({
    hostEl: rhHost,
    wireEl: rhWire,
    realEl: rhReal,
    initialMode: "curtain",
    initialSplit: 0.56,
    onChange: ({ mode }) => {
      container.querySelectorAll("[data-rh-ap] [data-ap]").forEach((b) => b.classList.toggle("is-active", b.dataset.ap === mode));
    },
  });
  bag.add(() => apertureCtrl.destroy());

  // Hairline Turntable
  stageEl.setAttribute("data-hairline", "haiz-ruhua-002");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);
  const g = HL.mk("g", {}, svg);
  const plinthEl = HL.solid(g);
  const ringGroove = HL.mk("path", { class: "nf dash lo" }, g);
  const detentDots = RUHUA_VIEWS.map(() => HL.mk("circle", { r: 1.8, class: "dot off" }, g));

  const structures = [
    { id: "gate",     x: -10, y: 26,  w: 20, d: 10, h: 16, r: 2.5, targetAz: 45 },
    { id: "tree",     x: -32, y: 12,  w: 15, d: 15, h: 24, r: 7.5, round: true, targetAz: 45 },
    { id: "pond",     x: -30, y: -26, w: 22, d: 22, h: 5,  r: 6,   targetAz: 135 },
    { id: "pavilion", x: 10,  y: -32, w: 24, d: 20, h: 22, r: 4,   targetAz: 225 },
    { id: "library",  x: 16,  y: 8,   w: 22, d: 20, h: 28, r: 4.5, dome: true, targetAz: 315 },
  ].map((s) => {
    const cx = s.x + s.w / 2, cy = s.y + s.d / 2;
    const [ring, inner] = s.round
      ? [
          HL.circ(s.w / 2, 24).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy })),
          HL.circ(s.w / 2 - 1.3, 24).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy })),
        ]
      : HL.rings(s.x, s.y, s.x + s.w, s.y + s.d, s.r, 1.3);
    const el = HL.solid(g);
    let cap = null, capR = null, capI = null;
    if (s.dome) {
      capR = HL.circ(6.5, 24).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
      capI = HL.circ(5.2, 24).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
      cap = HL.solid(el.g);
    }
    return { ...s, cx, cy, ring, inner, el, cap, capR, capI };
  });

  const baseOuter = HL.circ(58, 56), baseInner = HL.circ(55.5, 56), grooveRing = HL.circ(49, 48);

  function nearestView(deg) {
    const norm = ((deg % 360) + 360) % 360;
    let best = RUHUA_VIEWS[0], bestDiff = 999;
    for (const v of RUHUA_VIEWS) {
      const diff = Math.abs((((norm - v.az) + 540) % 360) - 180);
      if (diff < bestDiff) { bestDiff = diff; best = v; }
    }
    return best;
  }

  function renderLedger(v) {
    rhImg.src = v.image;
    rhImg.alt = v.name;
    rhMetaCode.textContent = `${v.code} · ${v.az}°`;
    rhMetaName.textContent = v.name;

    ledgerEl.innerHTML = `
      <div class="ledger-kicker">
        <span class="plate-eyebrow">${v.code} · AZIMUTH ${v.az}°</span>
        <span class="chip mono">Turntable × Reality</span>
      </div>
      <div>
        <h3 class="ledger-h2 serif" style="font-size:21px;letter-spacing:0.02em">${v.name}</h3>
        <div class="ledger-en">${v.en}</div>
      </div>
      <blockquote class="serif" style="margin:0;padding:12px 14px;border-left:2px solid var(--ink);background:var(--surface-subtle);border-radius:0 10px 10px 0;font-size:14.5px;line-height:1.85;color:var(--ink)">
        「${v.poem}」
      </blockquote>
      <div class="dual-thumb-row">
        <img src="${v.image}" alt="${v.name} 主视景" />
        <img src="${v.altPhoto}" alt="${v.name} 辅助实景" />
      </div>
      <p class="ledger-p">${v.note}</p>
      <div class="tag-row">
        <button class="btn-primary" data-launch-tree3d>查看实时 3D 榄仁树模型</button>
        <a class="btn-hairline" href="${v.portalUrl}" target="_blank" rel="noopener" style="text-decoration:none">${v.portalLabel}</a>
      </div>
      <div class="provenance-note">资产复用：直接调用 HAIZ V4 榄仁树 GLB、Phase-2 Blender 渲染与府城实拍。</div>
    `;

    ledgerEl.querySelector("[data-launch-tree3d]").addEventListener("click", () => {
      setVisualMode("tree3d");
      apertureCtrl.setMode("real");
    });

    container.querySelectorAll("[data-vid]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.vid === v.id));

    actions.setContext({
      message: `入画视点「${v.name}」(${v.az}°) · 转动方位角同步驱动真实 WebGL 3D 百年榄仁树`,
      actions: [
        { label: realVisualMode === "tree3d" ? "看 V4 渲染画境" : "切入实时 3D 榄仁树", run: () => { setVisualMode(realVisualMode === "tree3d" ? "scene" : "tree3d"); } },
        { label: "001↔002 进化对照", module: "compare" },
      ],
    });
  }

  function setVisualMode(mode) {
    realVisualMode = mode;
    sceneHost.hidden = mode !== "scene";
    treeHost.hidden = mode !== "tree3d";
    container.querySelectorAll("[data-vis]").forEach((b) => b.classList.toggle("is-active", b.dataset.vis === mode));
    if (mode === "tree3d") ensureTree3D();
    renderLedger(activeView);
  }

  let targetSnap = null;
  function drawScene() {
    const C = HL.Cam(angle, 0.5, 1.92);
    C.ox = 200; C.oy = 178;
    const P = HL.proj(C), front = HL.facing(C);

    HL.put(plinthEl, HL.prism(P, front, baseOuter, baseInner, -7, 0));
    ringGroove.setAttribute("d", HL.poly(HL.ringAt(P, grooveRing, 0.3)));

    const v = nearestView(angle);
    if (v.id !== activeView.id) {
      activeView = v;
      renderLedger(v);
    }

    const azRad = HL.rad(angle), sA = Math.sin(azRad), cA = Math.cos(azRad);
    const sorted = structures.slice().sort((a, b) => (a.cx * sA + a.cy * cA) - (b.cx * sA + b.cy * cA));
    sorted.forEach((st) => {
      g.appendChild(st.el.g);
      HL.put(st.el, HL.prism(P, front, st.ring, st.inner, 0, st.h));
      if (st.cap) HL.put(st.cap, HL.prism(P, front, st.capR, st.capI, st.h, st.h + 6.5));
      const isHi = st.targetAz === v.az;
      st.el.sil.classList.toggle("hi", isHi);
      if (st.cap) st.cap.sil.classList.toggle("hi", isHi);
    });

    RUHUA_VIEWS.forEach((rv, i) => {
      const a = HL.rad(rv.az);
      HL.place(detentDots[i], P(Math.cos(a) * 53, Math.sin(a) * 53, 0.4));
      detentDots[i].setAttribute("class", rv.id === v.id ? "dot" : "dot off");
      g.appendChild(detentDots[i]);
    });

    const norm = Math.round(((angle % 360) + 360) % 360);
    readEl.textContent = `${norm}° · ${v.name.split(" · ")[0]}`;
    azRange.value = String(norm);
    treeCtrl?.setAzimuthDeg(angle);
  }

  const B = HL.register(stageEl, (dt) => {
    if (dragging) return false;
    if (HL.reducedMotion()) {
      if (targetSnap !== null) { angle = targetSnap; targetSnap = null; }
      vel = 0; drawScene(); return false;
    }
    if (targetSnap !== null) {
      const diff = ((((targetSnap - angle) % 360) + 540) % 360) - 180;
      if (Math.abs(diff) < 0.15 && Math.abs(vel) < 0.5) {
        angle = targetSnap; vel = 0; targetSnap = null; drawScene(); return false;
      }
      vel += (diff * 55 - vel * 11) * dt;
      angle += vel * dt;
      drawScene();
      return true;
    }
    if (Math.abs(vel) > 1.2) {
      angle += vel * dt;
      vel *= Math.exp(-3.2 * dt);
      drawScene();
      return true;
    }
    const v = nearestView(angle);
    const diff = ((((v.az - angle) % 360) + 540) % 360) - 180;
    if (Math.abs(diff) > 0.25) { targetSnap = v.az; return true; }
    vel = 0; return false;
  });
  bag.add(B.unregister);

  stageEl.addEventListener("pointerdown", (e) => {
    dragging = true; targetSnap = null; vel = 0; lastX = e.clientX; lastT = performance.now();
    stageEl.style.cursor = "grabbing";
    stageEl.setPointerCapture(e.pointerId);
  });
  stageEl.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(8, now - lastT) / 1000;
    angle -= dx * 0.65; vel = -(dx * 0.65) / dt; lastX = e.clientX; lastT = now; drawScene();
  });
  const endOrbit = (e) => { if (!dragging) return; dragging = false; stageEl.style.cursor = "grab"; try { stageEl.releasePointerCapture(e.pointerId); } catch {} B.wake(); };
  stageEl.addEventListener("pointerup", endOrbit);
  stageEl.addEventListener("pointercancel", endOrbit);

  azRange.addEventListener("input", () => { targetSnap = null; vel = 0; angle = Number(azRange.value); drawScene(); });
  container.querySelectorAll("[data-vid]").forEach((btn) => btn.addEventListener("click", () => {
    const v = RUHUA_VIEWS.find((x) => x.id === btn.dataset.vid);
    if (v) { targetSnap = v.az; B.wake(); }
  }));
  container.querySelectorAll("[data-rh-ap] [data-ap]").forEach((btn) => btn.addEventListener("click", () => apertureCtrl.setMode(btn.dataset.ap)));
  container.querySelectorAll("[data-vis]").forEach((btn) => btn.addEventListener("click", () => {
    setVisualMode(btn.dataset.vis);
    if (apertureCtrl.getState().mode === "wireframe") apertureCtrl.setMode("curtain");
  }));
  medBtn.addEventListener("click", () => {
    meditative = !meditative;
    medBtn.classList.toggle("is-active", meditative);
    medBtn.textContent = meditative ? "退出安静视图" : "安静视图";
    sideEl.style.display = meditative ? "none" : "";
    wrapEl.style.gridTemplateColumns = meditative ? "minmax(0, 920px)" : "";
    wrapEl.style.justifyContent = meditative ? "center" : "";
  });

  renderLedger(activeView);
  drawScene();
  return () => bag.dispose();
}
