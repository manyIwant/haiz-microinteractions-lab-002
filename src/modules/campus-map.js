/**
 * Module 01 · 真实校园地图 (Hairline Wireframe ↔ Real Blender 3D GLB & Real Photography Reveal)
 *
 * Continuous Abstract → Real Journey:
 * 1. Left/Top Hairline Vector Layer (`HL.prism` + `HL.rings`): 2D↔3D folding isometric plan + walking route
 * 2. Underneath Real Layer:
 *    - Real 26-building Blender 3D Fucheng Campus (`assets/models/architecture.glb` in Three.js)
 *      with orthographic isometric projection locked to Hairline's 45° / 30° camera!
 *    - Switchable to Real Phase-2 Architectural Renders & Campus Photography with interactive
 *      architectural observation hotspots (`architecture.json`) & real PBR material swatches!
 * 3. Connected via `mountRealityAperture`: drag the Hairline Caliper Curtain, sweep the Optical
 *    Drafting Loupe, or click straight into Full Real 3D with zero forced animation delay!
 */

import { CAMPUS_BUILDINGS, REAL_MATERIALS } from "../data/haiz-real-data.js";
import { campusWalkStats } from "../engine/motion.js";
import { mountRealityAperture } from "../engine/reality-aperture.js";
import { mountRealCampus3D } from "../engine/campus-3d-stage.js";

export function mountCampusMap({ container, state, actions, payload = {} }) {
  const HL = window.HL;
  const bag = HL.disposer();

  let selectedId = payload.buildingId || "yihao";
  let routeFromId = "beimen";
  let routeActive = false;
  let activeCategory = "all";
  let foldFactor = 1.0;
  let realSubMode = "3d"; // "3d" | "photo"
  let activeHotspotIdx = 0;
  let over = null;

  container.innerHTML = `
    <div class="mod-grid module-enter">
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">01 / ABSTRACT → REALITY · 府城校区几何显影地图</div>
            <h2 class="plate-title">Hairline 等距白模 ↔ 真实 Blender 3D 校园与建筑实拍</h2>
          </div>
          <div class="seg-pills" data-ap-modes>
            <button class="seg-pill" data-ap="wireframe">纯线稿</button>
            <button class="seg-pill is-active" data-ap="curtain">折痕拉幕</button>
            <button class="seg-pill" data-ap="loupe">光学透视镜</button>
            <button class="seg-pill" data-ap="real">全实景</button>
          </div>
        </div>

        <div class="aperture-stage" data-aperture-host>
          <!-- Real HAIZ World Layer underneath -->
          <div class="aperture-layer aperture-real" data-real-layer>
            <div class="real-3d-host" data-3d-host></div>
            <div class="real-photo-host" data-photo-host hidden>
              <img class="real-photo-img" data-photo-img src="" alt="" />
              <div class="hotspot-layer" data-hotspot-layer></div>
              <div class="hotspot-caption" data-hotspot-caption></div>
            </div>
          </div>

          <!-- Hairline Monochrome Vector Layer on top (peeled back geometrically) -->
          <div class="aperture-layer aperture-wire" data-wire-layer>
            <span class="stage-tag left mono">haiz-fucheng · 12 landmarks</span>
            <span class="stage-tag right mono" data-map-read>04 一号教学楼</span>
            <div class="wire-stage-fit" data-map-stage></div>
          </div>
        </div>

        <div class="stage-controls">
          <div class="control-group">
            <span class="control-label">2D↔3D 折叠</span>
            <input type="range" class="hl-range" data-fold-range min="0" max="1" step="0.01" value="1" aria-label="2D到3D建筑展开程度" />
            <span class="mono" style="font-size:11px;min-width:34px" data-fold-val>100%</span>
            <button class="btn-hairline" data-route-toggle>测算步行路径</button>
          </div>
          <div class="control-group">
            <div class="seg-pills" data-real-sub>
              <button class="seg-pill is-active" data-sub="3d">真实 3D 模型</button>
              <button class="seg-pill" data-sub="photo">实拍与热区</button>
            </div>
            <button class="btn-hairline" data-3d-reset title="复位 45° 等距全景">全景复位</button>
          </div>
        </div>
      </div>

      <div class="plate-card">
        <div class="ledger-body" data-inspector></div>
        <div style="padding:0 16px 10px">
          <div class="seg-pills" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr)" data-cat-pills>
            <button class="seg-pill is-active" data-cat="all">全部</button>
            <button class="seg-pill" data-cat="academic">教学科研</button>
            <button class="seg-pill" data-cat="garden">园林水景</button>
            <button class="seg-pill" data-cat="life">艺体校门</button>
          </div>
        </div>
        <div class="list-rows" style="max-height:195px;overflow-y:auto" data-bldg-list></div>
      </div>
    </div>
  `;

  const apertureHost = container.querySelector("[data-aperture-host]");
  const realLayer = container.querySelector("[data-real-layer]");
  const wireLayer = container.querySelector("[data-wire-layer]");
  const threeHost = container.querySelector("[data-3d-host]");
  const photoHost = container.querySelector("[data-photo-host]");
  const photoImg = container.querySelector("[data-photo-img]");
  const hotspotLayer = container.querySelector("[data-hotspot-layer]");
  const hotspotCaption = container.querySelector("[data-hotspot-caption]");
  const stageEl = container.querySelector("[data-map-stage]");
  const readEl = container.querySelector("[data-map-read]");
  const foldRange = container.querySelector("[data-fold-range]");
  const foldVal = container.querySelector("[data-fold-val]");
  const routeToggle = container.querySelector("[data-route-toggle]");
  const inspectorEl = container.querySelector("[data-inspector]");
  const listEl = container.querySelector("[data-bldg-list]");

  // 1. Mount real Three.js Blender Campus (`architecture.glb`)
  const threeCtrl = mountRealCampus3D({
    container: threeHost,
    fallbackImage: "./assets/renders/oblique_ne.jpg",
  });
  bag.add(() => threeCtrl.destroy());

  // 2. Mount Continuous Geometric Reality Aperture
  const apertureCtrl = mountRealityAperture({
    hostEl: apertureHost,
    wireEl: wireLayer,
    realEl: realLayer,
    initialMode: "curtain",
    initialSplit: 0.52,
    onChange: ({ mode }) => {
      container.querySelectorAll("[data-ap]").forEach((b) => b.classList.toggle("is-active", b.dataset.ap === mode));
    },
  });
  bag.add(() => apertureCtrl.destroy());

  // 3. Mount Hairline Monochrome Isometric Layer
  stageEl.setAttribute("data-hairline", "haiz-campus-002");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);
  const C = HL.Cam(45, 0.5, 1.54);
  HL.fit(C, [[-8, -8, -6], [138, 124, -6], [138, -8, -6], [-8, 124, -6], [66, 58, 56]], 200, 168);
  const P = HL.proj(C), front = HL.facing(C);

  const g = HL.mk("g", {}, svg);
  const [pr, pi] = HL.rings(-8, -8, 138, 124, 10, 2.2);
  HL.reflect(svg, g, P, front, pr, -6, 12);
  HL.put(HL.solid(g), HL.prism(P, front, pr, pi, -6, 0));

  HL.mk("path", { d: HL.seg(P(66, 8, 0.15), P(66, 114, 0.15)), class: "nf dash lo" }, g);
  const routePath = HL.mk("path", { class: "nf dash hi", d: "" }, g);
  const routeDotsG = HL.mk("g", {}, g);
  const routeStartDot = HL.flatDot(routeDotsG, C, 1.3, "dot m");
  const routeEndDot = HL.flatDot(routeDotsG, C, 1.5, "dot");
  routeDotsG.style.display = "none";

  const items = CAMPUS_BUILDINGS.slice()
    .sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2))
    .map((b) => {
      const cx = b.x + b.w / 2, cy = b.y + b.d / 2;
      const [ring, inner] = b.round
        ? [
            HL.circ(b.w / 2, 28).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy })),
            HL.circ(b.w / 2 - 1.5, 28).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy })),
          ]
        : HL.rings(b.x, b.y, b.x + b.w, b.y + b.d, b.r, 1.4);
      const el = HL.solid(g);
      let cap = null, capR = null, capI = null;
      if (b.dome) {
        capR = HL.circ(7.4, 26).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
        capI = HL.circ(5.9, 26).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
        cap = HL.solid(el.g);
      }
      return { ...b, cx, cy, ring, inner, el, cap, capR, capI, sp: HL.spring(b.h, { eps: 0.04 }), drawn: NaN };
    });

  const mark = HL.mk("g", {}, g);
  const beaconDots = [
    HL.flatDot(mark, C, 0.95, "dot"),
    HL.flatDot(mark, C, 0.55, "dot m"),
    HL.flatDot(mark, C, 0.55, "dot m"),
  ];
  let hoveredItem = null, mountedMarkOn = null;

  function matchesCategory(b) {
    if (activeCategory === "all") return true;
    if (activeCategory === "life") return b.category === "life" || b.category === "landmark";
    return b.category === activeCategory;
  }

  function targetHeightFor(it) {
    const base = 0.8 + (it.h - 0.8) * foldFactor;
    const catScale = matchesCategory(it) ? 1 : 0.28;
    let boost = 0;
    if (over) {
      const dist = Math.hypot(it.cx - over[0], it.cy - over[1]);
      const u = HL.clamp(dist / 48, 0, 1.5);
      const f = u <= 0.42 ? 1 - (u / 0.42) * 0.65 : u <= 1 ? 0.35 - ((u - 0.42) / 0.58) * 0.27 : 0.08;
      boost = 15 * f * (0.25 + 0.75 * foldFactor) * catScale;
    } else if (it.id === selectedId) {
      boost = 5.5 * foldFactor;
    }
    return HL.clamp(base * catScale + boost, 0.8, 50);
  }

  function retarget() {
    if (over) {
      let best = items[0], bestD = Infinity;
      for (const it of items) {
        const d = Math.hypot(it.cx - over[0], it.cy - over[1]);
        if (d < bestD) { bestD = d; best = it; }
      }
      hoveredItem = best;
      readEl.textContent = `${best.code} ${best.name}`;
    } else {
      hoveredItem = null;
      const sel = items.find((i) => i.id === selectedId);
      readEl.textContent = sel ? `${sel.code} ${sel.name}` : "rest";
    }
    for (const it of items) it.sp.t = targetHeightFor(it);
    B.wake();
  }

  function drawRoute() {
    if (!routeActive) {
      routePath.setAttribute("d", "");
      routeDotsG.style.display = "none";
      return;
    }
    const a = CAMPUS_BUILDINGS.find((b) => b.id === routeFromId) || CAMPUS_BUILDINGS[0];
    const b = CAMPUS_BUILDINGS.find((x) => x.id === selectedId) || CAMPUS_BUILDINGS[3];
    const pts = [
      P(a.walkAnchor[0], a.walkAnchor[1], 0.4),
      P(66, a.walkAnchor[1], 0.4),
      P(66, b.walkAnchor[1], 0.4),
      P(b.walkAnchor[0], b.walkAnchor[1], 0.4),
    ];
    routePath.setAttribute("d", HL.open(pts));
    HL.place(routeStartDot, pts[0]);
    HL.place(routeEndDot, pts[pts.length - 1]);
    routeDotsG.style.display = "";
  }

  const B = HL.register(stageEl, (dt) => {
    let moving = false;
    const focus = hoveredItem || items.find((i) => i.id === selectedId) || items[0];
    for (const it of items) {
      if (HL.stepS(it.sp, dt)) moving = true;
      const h = Math.max(0.8, it.sp.x);
      if (Number.isNaN(it.drawn) || Math.abs(h - it.drawn) > 0.01) {
        it.drawn = h;
        HL.put(it.el, HL.prism(P, front, it.ring, it.inner, 0, h));
        if (it.cap) {
          const capH = 6.2 * foldFactor;
          if (capH > 0.4) HL.put(it.cap, HL.prism(P, front, it.capR, it.capI, h, h + capH));
          else { it.cap.sil.setAttribute("d", ""); it.cap.cr.setAttribute("d", ""); }
        }
      }
      const isHi = it === focus;
      it.el.sil.classList.toggle("hi", isHi);
      if (it.cap) it.cap.sil.classList.toggle("hi", isHi);
    }
    if (focus !== mountedMarkOn) {
      mountedMarkOn = focus;
      mountedMarkOn.el.g.after(mark);
    }
    const z = Math.max(1, focus.sp.x) + (focus.dome ? 6.2 * foldFactor : 0);
    HL.place(beaconDots[0], P(focus.cx, focus.cy, z));
    HL.place(beaconDots[1], P(focus.cx - 3.6, focus.cy, z));
    HL.place(beaconDots[2], P(focus.cx + 3.6, focus.cy, z));
    return moving;
  });
  bag.add(B.unregister);

  bag.add(HL.pointer(stageEl, {
    move: (p) => { over = HL.unproj(C, p[0], p[1], 0); retarget(); },
    down: (p) => {
      over = HL.unproj(C, p[0], p[1], 0);
      retarget();
      if (hoveredItem) selectBuilding(hoveredItem.id);
    },
    leave: () => { over = null; retarget(); },
  }));

  function renderPhotoHotspots(b) {
    photoImg.src = b.photo;
    photoImg.alt = `${b.name} 校园实拍`;
    const hs = b.hotspots || [];
    activeHotspotIdx = Math.min(activeHotspotIdx, Math.max(0, hs.length - 1));
    hotspotLayer.innerHTML = hs.map((h, i) => `
      <button class="hotspot-pin ${i === activeHotspotIdx ? "is-active" : ""}" style="left:${h.x}%;top:${h.y}%" data-hs-idx="${i}" title="${h.title}">
        <span class="mono">${i + 1}</span>
      </button>
    `).join("");
    const cur = hs[activeHotspotIdx];
    hotspotCaption.innerHTML = cur
      ? `<strong>${cur.title}</strong> · ${cur.text}`
      : `${b.name} 实景观察`;
    hotspotLayer.querySelectorAll("[data-hs-idx]").forEach((pin) => {
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        activeHotspotIdx = Number(pin.dataset.hsIdx);
        renderPhotoHotspots(b);
      });
    });
  }

  function renderInspector() {
    const b = CAMPUS_BUILDINGS.find((x) => x.id === selectedId) || CAMPUS_BUILDINGS[3];
    const fromB = CAMPUS_BUILDINGS.find((x) => x.id === routeFromId) || CAMPUS_BUILDINGS[0];
    const walk = campusWalkStats(fromB, b);
    const saved = state.saved.some((s) => s.id === `bldg-${b.id}`);
    const mats = (b.materials || []).map((k) => REAL_MATERIALS[k]).filter(Boolean);

    inspectorEl.innerHTML = `
      <div class="ledger-kicker">
        <span class="plate-eyebrow">${b.code} · ${b.categoryLabel}</span>
        <button class="btn-hairline ${saved ? "is-active" : ""}" data-save-bldg>
          ${saved ? "✓ 已在课桌" : "+ 收藏"}
        </button>
      </div>
      <div class="media-reveal-card" data-open-photo-view title="点击在主画布展开实拍观察热区">
        <img src="${b.photo}" alt="${b.name}" />
        <div class="media-reveal-overlay">
          <span class="mono">${b.en}</span>
          <span>点击切换实拍热区 ↗</span>
        </div>
      </div>
      <div>
        <h3 class="ledger-h2">${b.name}</h3>
        <div class="ledger-en">${b.year} · ${b.floors ? `${b.floors}F · ~${Math.round(b.h * 0.78)}m` : "园林景观"} · 自「${fromB.name}」约 ${walk.meters}m (${walk.mins})</div>
      </div>
      <p class="ledger-p">${b.summary}</p>
      ${mats.length ? `
        <div>
          <div class="plate-eyebrow" style="margin-bottom:6px">真实建筑材质采样 (PBR)</div>
          <div class="mat-row">
            ${mats.map((m) => `
              <div class="mat-chip" title="${m.note}">
                <img src="${m.texture}" alt="${m.name}" />
                <div>
                  <strong>${m.name}</strong>
                  <span class="mono">${m.en}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
      <div class="tag-row">
        <button class="btn-hairline" data-set-origin>设为路径起点</button>
        ${b.relatedEra ? `<button class="btn-hairline" data-jump-era>${b.relatedEra} 年轮 →</button>` : ""}
        ${b.relatedLab ? `<button class="btn-hairline" data-jump-lab>实验台 →</button>` : ""}
        <a class="btn-hairline" href="https://manyiwant.github.io/haiz-world-reconstruction-r2-preview/" target="_blank" rel="noopener" style="text-decoration:none">府城重构 R2 ↗</a>
      </div>
      <div class="provenance-note">资产出处：${b.provenance}</div>
    `;

    inspectorEl.querySelector("[data-open-photo-view]").addEventListener("click", () => {
      setRealSubMode("photo");
      apertureCtrl.setMode("real");
    });
    inspectorEl.querySelector("[data-save-bldg]").addEventListener("click", () => {
      actions.toggleSaved({
        id: `bldg-${b.id}`,
        title: b.name,
        kind: `校园地图 · ${b.categoryLabel}`,
        module: "map",
        payload: { buildingId: b.id },
      });
      renderInspector();
    });
    inspectorEl.querySelector("[data-set-origin]").addEventListener("click", () => {
      routeFromId = b.id;
      routeActive = true;
      routeToggle.classList.add("is-active");
      routeToggle.textContent = "隐藏路径";
      drawRoute();
      renderInspector();
    });
    const eraBtn = inspectorEl.querySelector("[data-jump-era]");
    if (eraBtn) eraBtn.addEventListener("click", () => actions.navigate("chronicle", { eraYear: b.relatedEra }));
    const labBtn = inspectorEl.querySelector("[data-jump-lab]");
    if (labBtn) labBtn.addEventListener("click", () => actions.navigate("lab", { expId: b.relatedLab }));

    actions.setContext({
      message: `正在考察真实地标「${b.name}」 · 拖动中央折痕标尺，在 Hairline 白模与真实 3D/实拍间无缝显影`,
      actions: [
        { label: "光学透视镜", run: () => apertureCtrl.setMode("loupe") },
        { label: "全实景 3D", run: () => { setRealSubMode("3d"); apertureCtrl.setMode("real"); } },
        { label: "看实拍热区", run: () => { setRealSubMode("photo"); apertureCtrl.setMode("real"); } },
      ],
    });
  }

  function renderList() {
    listEl.innerHTML = CAMPUS_BUILDINGS.map((b) => `
      <button class="list-row ${b.id === selectedId ? "is-active" : ""}" data-pick-bldg="${b.id}">
        <span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ink)">
          <img src="${b.photo}" alt="" style="width:24px;height:18px;border-radius:4px;object-fit:cover;border:1px solid var(--line)" loading="lazy" />
          <span class="mono" style="color:var(--muted)">${b.code}</span>${b.name}
        </span>
        <span class="mono" style="font-size:10.5px;color:var(--muted)">${b.categoryLabel}</span>
      </button>
    `).join("");
    listEl.querySelectorAll("[data-pick-bldg]").forEach((btn) => {
      btn.addEventListener("click", () => selectBuilding(btn.dataset.pickBldg));
    });
  }

  function setRealSubMode(next) {
    realSubMode = next;
    threeHost.hidden = next !== "3d";
    photoHost.hidden = next !== "photo";
    container.querySelectorAll("[data-sub]").forEach((b) => b.classList.toggle("is-active", b.dataset.sub === next));
  }

  function selectBuilding(id) {
    selectedId = id;
    activeHotspotIdx = 0;
    const b = CAMPUS_BUILDINGS.find((x) => x.id === id) || CAMPUS_BUILDINGS[3];
    threeCtrl.focusSite(b.siteNode, 1.65);
    renderPhotoHotspots(b);
    drawRoute();
    renderInspector();
    renderList();
    retarget();
  }

  container.querySelectorAll("[data-ap]").forEach((btn) => {
    btn.addEventListener("click", () => apertureCtrl.setMode(btn.dataset.ap));
  });
  container.querySelectorAll("[data-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setRealSubMode(btn.dataset.sub);
      if (apertureCtrl.getState().mode === "wireframe") apertureCtrl.setMode("curtain");
    });
  });
  container.querySelector("[data-3d-reset]").addEventListener("click", () => {
    setRealSubMode("3d");
    threeCtrl.resetView();
  });
  foldRange.addEventListener("input", () => {
    foldFactor = HL.clamp(Number(foldRange.value), 0, 1);
    foldVal.textContent = `${Math.round(foldFactor * 100)}%`;
    retarget();
  });
  routeToggle.addEventListener("click", () => {
    routeActive = !routeActive;
    routeToggle.classList.toggle("is-active", routeActive);
    routeToggle.textContent = routeActive ? "隐藏路径" : "测算步行路径";
    drawRoute();
  });
  container.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      container.querySelectorAll("[data-cat]").forEach((p) => p.classList.toggle("is-active", p === btn));
      retarget();
    });
  });

  selectBuilding(selectedId);
  return () => bag.dispose();
}
