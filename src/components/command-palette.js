/**
 * Global Command Lens (⌘K / `/`) — Lab 002 Upgraded
 * Simultaneously live-previews BOTH the Hairline isometric geometry AND the real HAIZ
 * photograph/render for any building, historical era, experiment, folio, or Ruhua viewpoint!
 */

import { CAMPUS_BUILDINGS, CHRONICLE_ERAS, EXPERIMENTS, CHRONICLE_FOLIOS, RUHUA_VIEWS, RAIL_ITEMS } from "../data/haiz-real-data.js";

function buildSearchIndex() {
  const entries = [];
  RAIL_ITEMS.filter((r) => r.id !== "search").forEach((r) => {
    entries.push({
      id: `mod-${r.id}`,
      type: "模块",
      title: r.label,
      sub: r.hint,
      key: r.shortcut,
      kind: "module",
      module: r.id,
      photo: r.id === "ruhua" ? "./assets/renders/tree_poster.jpg" : "./assets/renders/oblique_ne.jpg",
      shape: r.id === "chronicle" ? "ring" : r.id === "lab" ? "bench" : "prism",
    });
  });
  CAMPUS_BUILDINGS.forEach((b) => {
    entries.push({
      id: `bldg-${b.id}`,
      type: "校园建筑",
      title: b.name,
      sub: `${b.categoryLabel} · ${b.en}`,
      key: `M·${b.code}`,
      kind: "building",
      module: "map",
      buildingId: b.id,
      h: b.h,
      dome: !!b.dome,
      photo: b.photo,
      shape: "building",
    });
  });
  CHRONICLE_ERAS.forEach((e) => {
    entries.push({
      id: `era-${e.year}`,
      type: "校史年轮",
      title: `${e.year} · ${e.title}`,
      sub: e.tag,
      key: e.year,
      kind: "era",
      module: "chronicle",
      eraYear: e.year,
      r: e.r,
      photo: e.photo,
      shape: "ring",
    });
  });
  EXPERIMENTS.forEach((ex) => {
    entries.push({
      id: `exp-${ex.id}`,
      type: "交互实验",
      title: ex.title,
      sub: `${ex.subject} · ${ex.formula}`,
      key: ex.code,
      kind: "experiment",
      module: "lab",
      expId: ex.id,
      photo: "./assets/photos/campus_keji.jpg",
      shape: "bench",
    });
  });
  CHRONICLE_FOLIOS.forEach((f) => {
    entries.push({
      id: `folio-${f.id}`,
      type: f.kindLabel,
      title: f.title,
      sub: `${f.date} · ${f.place}`,
      key: `#${f.num}`,
      kind: "folio",
      module: "news",
      folioId: f.id,
      photo: f.photo,
      shape: "folio",
    });
  });
  RUHUA_VIEWS.forEach((v) => {
    entries.push({
      id: `ruhua-${v.id}`,
      type: "入画视点",
      title: v.name,
      sub: v.note,
      key: `${v.az}°`,
      kind: "ruhua",
      module: "ruhua",
      viewId: v.id,
      photo: v.image,
      shape: "aperture",
    });
  });
  return entries;
}

export function mountCommandPalette({ rootEl, onSelect, onToggleTheme, onToggleMotion }) {
  const HL = window.HL;
  const index = buildSearchIndex();
  let open = false;
  let query = "";
  let filtered = index.slice(0, 10);
  let selectedIdx = 0;

  rootEl.innerHTML = `
    <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="HAIZ 全局命令仪">
      <div class="cmd-head">
        <span class="mono" style="color:var(--muted);font-size:12px">⌘K</span>
        <input class="cmd-input" type="text" placeholder="搜索海南中学真实建筑、1923–2025 校史、实验手册、双叶共创或动作…" autocomplete="off" />
        <button class="btn-hairline mono" data-cmd-close>ESC</button>
      </div>
      <div class="cmd-body">
        <div class="cmd-list" data-cmd-list></div>
        <div class="cmd-preview">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="plate-eyebrow" data-pv-type>WIREFRAME × REALITY</span>
            <span class="mono" style="font-size:10.5px;color:var(--muted)" data-pv-key>—</span>
          </div>
          <div class="cmd-dual-preview">
            <div class="cmd-preview-stage" data-pv-stage></div>
            <div class="cmd-preview-photo-wrap">
              <img class="cmd-preview-photo" data-pv-photo src="./assets/photos/campus_yihao.jpg" alt="" />
              <span class="mono cmd-photo-tag">REAL ASSET</span>
            </div>
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--ink)" data-pv-title>—</div>
          <div style="font-size:11.5px;color:var(--ink-2);line-height:1.5" data-pv-sub>上下键同时预览 Hairline 线稿与真实校园影像，Enter 直达。</div>
        </div>
      </div>
    </div>
  `;

  const inputEl = rootEl.querySelector(".cmd-input");
  const listEl = rootEl.querySelector("[data-cmd-list]");
  const pvStage = rootEl.querySelector("[data-pv-stage]");
  const pvPhoto = rootEl.querySelector("[data-pv-photo]");
  const pvType = rootEl.querySelector("[data-pv-type]");
  const pvKey = rootEl.querySelector("[data-pv-key]");
  const pvTitle = rootEl.querySelector("[data-pv-title]");
  const pvSub = rootEl.querySelector("[data-pv-sub]");

  pvStage.setAttribute("data-hairline", "cmd-preview");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, pvStage);
  const C = HL.Cam(45, 0.5, 1.9);
  HL.fit(C, [[-44, -44, -6], [44, 44, -6], [-44, 44, -6], [44, -44, -6], [0, 0, 56]], 200, 174);
  const P = HL.proj(C), front = HL.facing(C);
  const g = HL.mk("g", {}, svg);
  const [br, bi] = HL.rings(-44, -44, 44, 44, 10, 2.2);
  HL.put(HL.solid(g), HL.prism(P, front, br, bi, -6, 0));
  const mainEl = HL.solid(g);
  const capEl = HL.solid(g);
  const hSp = HL.spring(24, { k: 130, c: 18, m: 1, eps: 0.04 });
  const rSp = HL.spring(28, { k: 130, c: 18, m: 1, eps: 0.04 });
  let currentShape = "building", currentDome = false;

  const pvBoard = HL.register(pvStage, (dt) => {
    let m = false;
    if (HL.stepS(hSp, dt)) m = true;
    if (HL.stepS(rSp, dt)) m = true;
    const h = Math.max(4, hSp.x);
    const rad = Math.max(10, rSp.x);
    if (currentShape === "ring") {
      const o = HL.circ(rad, 40), inn = HL.circ(rad - 2, 40);
      HL.put(mainEl, HL.prism(P, front, o, inn, 0, h * 0.45));
      const o2 = HL.circ(rad * 0.56, 36), inn2 = HL.circ(rad * 0.56 - 1.6, 36);
      HL.put(capEl, HL.prism(P, front, o2, inn2, h * 0.45 + 6, h * 0.45 + 15));
    } else if (currentShape === "bench") {
      const [r1, i1] = HL.rings(-34, -14, 34, 14, 4, 1.5);
      HL.put(mainEl, HL.prism(P, front, r1, i1, 0, 10));
      const [r2, i2] = HL.rings(-12, -10, 12, 10, 3.5, 1.2);
      HL.put(capEl, HL.prism(P, front, r2, i2, 10, 10 + h * 0.7));
    } else {
      const [r1, i1] = HL.rings(-rad * 0.85, -rad * 0.65, rad * 0.85, rad * 0.65, 5, 1.8);
      HL.put(mainEl, HL.prism(P, front, r1, i1, 0, h));
      if (currentDome) {
        const o2 = HL.circ(11, 28), inn2 = HL.circ(9.2, 28);
        HL.put(capEl, HL.prism(P, front, o2, inn2, h, h + 9));
      } else {
        capEl.sil.setAttribute("d", "");
        capEl.cr.setAttribute("d", "");
      }
    }
    mainEl.sil.classList.add("hi");
    capEl.sil.classList.toggle("hi", currentShape === "ring" || currentDome || currentShape === "bench");
    return m;
  });

  function renderPreview(item) {
    if (!item) return;
    pvType.textContent = item.type;
    pvKey.textContent = item.key;
    pvTitle.textContent = item.title;
    pvSub.textContent = item.sub;
    if (item.photo) pvPhoto.src = item.photo;
    currentShape = item.shape || "building";
    currentDome = !!item.dome;
    hSp.t = item.h ? Math.min(44, item.h * 1.25) : item.shape === "ring" ? 30 : 26;
    rSp.t = item.r ? Math.min(36, item.r * 0.56) : 26;
    pvBoard.wake();
  }

  function renderList() {
    const q = query.trim().toLowerCase();
    const base = [
      ...index,
      { id: "act-theme", type: "系统动作", title: "切换明暗主题 (Light / Dark)", sub: "宣纸亮色 ↔ Hairline 暗色", key: "T", kind: "action", action: "theme", photo: "./assets/renders/tree_poster.jpg", shape: "ring" },
      { id: "act-motion", type: "系统动作", title: "切换减少动态 (Reduced Motion)", sub: "无障碍即时落位模式", key: "M", kind: "action", action: "motion", photo: "./assets/renders/oblique_ne.jpg", shape: "bench" },
    ];
    filtered = q
      ? base.filter((it) => `${it.title} ${it.sub} ${it.type}`.toLowerCase().includes(q)).slice(0, 12)
      : base.slice(0, 10);
    selectedIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));
    listEl.innerHTML = filtered.length
      ? filtered.map((it, idx) => `
          <button class="cmd-item ${idx === selectedIdx ? "is-selected" : ""}" data-idx="${idx}">
            <div style="min-width:0">
              <div style="font-size:13px;font-weight:500;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.title}</div>
              <div style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.type} · ${it.sub}</div>
            </div>
            <span class="kbd">${it.key}</span>
          </button>
        `).join("")
      : `<div style="padding:20px;text-align:center;color:var(--muted);font-size:12.5px">未找到「${query}」对应的校园要素</div>`;

    listEl.querySelectorAll(".cmd-item").forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.addEventListener("pointerenter", () => {
        selectedIdx = idx;
        listEl.querySelectorAll(".cmd-item").forEach((n, j) => n.classList.toggle("is-selected", j === idx));
        renderPreview(filtered[idx]);
      });
      el.addEventListener("click", () => commit(filtered[idx]));
    });

    if (filtered[selectedIdx]) renderPreview(filtered[selectedIdx]);
  }

  function commit(item) {
    if (!item) return;
    closePalette();
    if (item.kind === "action") {
      if (item.action === "theme") onToggleTheme();
      if (item.action === "motion") onToggleMotion();
      return;
    }
    onSelect(item.module, item);
  }

  function openPalette(prefill = "") {
    open = true;
    query = prefill;
    selectedIdx = 0;
    inputEl.value = query;
    rootEl.classList.add("is-open");
    renderList();
    requestAnimationFrame(() => inputEl.focus());
  }

  function closePalette() {
    open = false;
    rootEl.classList.remove("is-open");
    inputEl.blur();
  }

  inputEl.addEventListener("input", () => { query = inputEl.value; selectedIdx = 0; renderList(); });
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length); renderList(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); renderList(); }
    else if (e.key === "Enter") { e.preventDefault(); commit(filtered[selectedIdx]); }
    else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
  });

  rootEl.addEventListener("click", (e) => { if (e.target === rootEl) closePalette(); });
  rootEl.querySelector("[data-cmd-close]").addEventListener("click", closePalette);

  return { open: openPalette, close: closePalette, isOpen: () => open };
}
