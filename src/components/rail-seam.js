/**
 * Direction A Flagship Left Rail + Interactive Vertical Hairline Seam (Lab 002 Upgraded)
 *
 * Upgrades over Lab 001:
 * - Uses Muse-inspired Unified Continuous Icon Physics (`mountMuseIcon`)
 * - Shared spring-gliding circular hover halo behind rail buttons (Muse signature!)
 * - Directional velocity impulses (`vy`) + sympathetic neighbor leaning (`i-1`, `i+1`)
 * - Press-preload (`setPress(true)`) bridging hover -> click on ONE continuous trajectory
 * - Unfolded Crease & Seam Peek Wedge displays BOTH live Hairline miniature figure AND real HAIZ photo cards!
 */

import { RAIL_ITEMS, CAMPUS_BUILDINGS, CHRONICLE_ERAS, EXPERIMENTS, CHRONICLE_FOLIOS, RUHUA_VIEWS } from "../data/haiz-real-data.js";
import { createVelocityTracker } from "../engine/motion.js";
import { mountMuseIcon } from "../engine/muse-icons.js";

function mountPeekMiniFigure(stageEl, readoutEl, moduleId) {
  const HL = window.HL;
  stageEl.replaceChildren();
  stageEl.setAttribute("data-hairline", `peek-${moduleId}`);
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);
  const bag = HL.disposer();
  const C = HL.Cam(45, 0.5, 1.6);

  if (moduleId === "map" || moduleId === "search") {
    HL.fit(C, [[-6, -6, -5], [120, 110, -5], [120, -6, -5], [-6, 110, -5], [56, 52, 48]], 200, 168);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);
    const [pr, pi] = HL.rings(-6, -6, 120, 110, 9, 2);
    HL.put(HL.solid(g), HL.prism(P, front, pr, pi, -5, 0));
    const blocks = [
      { n: "凤栖堂", x: 10, y: 10, w: 24, d: 20, h0: 12 },
      { n: "图书馆", x: 50, y: 10, w: 28, d: 22, h0: 22 },
      { n: "科学馆", x: 88, y: 12, w: 24, d: 22, h0: 18 },
      { n: "砚池", x: 12, y: 46, w: 24, d: 24, h0: 4 },
      { n: "一号楼", x: 46, y: 50, w: 38, d: 18, h0: 24 },
      { n: "科技楼", x: 88, y: 56, w: 24, d: 28, h0: 22 },
      { n: "北门", x: 56, y: 84, w: 22, d: 12, h0: 11 },
    ].map((b) => {
      const [ring, inner] = HL.rings(b.x, b.y, b.x + b.w, b.y + b.d, 3, 1.2);
      return { ...b, cx: b.x + b.w / 2, cy: b.y + b.d / 2, ring, inner, el: HL.solid(g), sp: HL.spring(b.h0, { eps: 0.05 }) };
    });
    let act = 4;
    const B = HL.register(stageEl, (dt) => {
      let m = false;
      blocks.forEach((b, i) => {
        if (HL.stepS(b.sp, dt)) m = true;
        HL.put(b.el, HL.prism(P, front, b.ring, b.inner, 0, Math.max(1, b.sp.x)));
        b.el.sil.classList.toggle("hi", i === act);
      });
      return m;
    });
    bag.add(B.unregister);
    bag.add(HL.pointer(stageEl, {
      move: (p) => {
        const w = HL.unproj(C, p[0], p[1], 0);
        let best = 0, bd = Infinity;
        blocks.forEach((b, i) => {
          const d = Math.hypot(b.cx - w[0], b.cy - w[1]);
          if (d < bd) { bd = d; best = i; }
          b.sp.t = b.h0 + 18 * Math.max(0, 1 - d / 56);
        });
        act = best;
        readoutEl.textContent = blocks[best].n;
        B.wake();
      },
      leave: () => { act = 4; blocks.forEach((b) => { b.sp.t = b.h0; }); readoutEl.textContent = "rest"; B.wake(); },
    }));
  } else if (moduleId === "chronicle") {
    HL.fit(C, [[-64, -64, -5], [64, 64, -5], [-64, 64, -5], [64, -64, -5], [0, 0, 68]], 200, 174);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);
    const rings = CHRONICLE_ERAS.map((e, i) => ({
      ...e, i,
      o: HL.circ(e.r * 0.9, 44),
      inR: HL.circ(Math.max(4, e.r * 0.9 - 1.8), 44),
      el: HL.solid(g),
      tw: HL.tween(e.z0),
    }));
    let act = 5;
    const B = HL.register(stageEl, (_dt, now) => {
      let m = false;
      rings.forEach((r) => {
        const zv = HL.tval(r.tw, now);
        HL.put(r.el, HL.prism(P, front, r.o, r.inR, zv, zv + r.h));
        r.el.sil.classList.toggle("hi", r.i === act);
        if (!HL.tdone(r.tw, now)) m = true;
      });
      return m;
    });
    bag.add(B.unregister);
    bag.add(HL.pointer(stageEl, {
      move: (p) => {
        const idx = HL.clamp(Math.floor(((260 - p[1]) / 180) * rings.length), 0, rings.length - 1);
        if (idx === act) return;
        const now = performance.now();
        act = idx;
        rings.forEach((r) => HL.tset(r.tw, r.i < idx ? r.z0 : r.i === idx ? r.z0 + 5 : r.z0 + 20, now, Math.abs(r.i - idx) * 36));
        readoutEl.textContent = rings[idx].year;
        B.wake();
      },
      leave: () => {
        const now = performance.now();
        act = 5;
        rings.forEach((r) => HL.tset(r.tw, r.z0, now, Math.abs(r.i - 5) * 32));
        readoutEl.textContent = "1923–2025";
        B.wake();
      },
    }));
  } else {
    HL.fit(C, [[-6, -6, -5], [112, 44, -5], [112, -6, -5], [-6, 44, -5], [56, 20, 48]], 200, 174);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);
    const [br, bi] = HL.rings(-6, -6, 112, 44, 7, 1.8);
    HL.put(HL.solid(g), HL.prism(P, front, br, bi, -5, 0));
    const bars = Array.from({ length: 5 }, (_, i) => {
      const x0 = 6 + i * 20;
      const [ring, inner] = HL.rings(x0, 8, x0 + 14, 30, 3, 1.1);
      const h0 = 10 + 18 * Math.exp(-((i - 2) ** 2) / 2.2);
      return { i, cx: x0 + 7, ring, inner, h0, el: HL.solid(g), sp: HL.spring(h0, { eps: 0.05 }) };
    });
    let act = 2;
    const B = HL.register(stageEl, (dt) => {
      let m = false;
      bars.forEach((b) => {
        if (HL.stepS(b.sp, dt)) m = true;
        HL.put(b.el, HL.prism(P, front, b.ring, b.inner, 0, Math.max(2, b.sp.x)));
        b.el.sil.classList.toggle("hi", b.i === act);
      });
      return m;
    });
    bag.add(B.unregister);
    bag.add(HL.pointer(stageEl, {
      move: (p) => {
        const w = HL.unproj(C, p[0], p[1], 0);
        let best = 0, bd = Infinity;
        bars.forEach((b) => {
          const d = Math.abs(b.cx - w[0]);
          if (d < bd) { bd = d; best = b.i; }
          b.sp.t = 10 + 30 * Math.max(0, 1 - d / 44);
        });
        act = best;
        readoutEl.textContent = `0${best + 1}`;
        B.wake();
      },
      leave: () => { act = 2; bars.forEach((b) => { b.sp.t = b.h0; }); readoutEl.textContent = "rest"; B.wake(); },
    }));
  }

  readoutEl.textContent = "rest";
  return () => { bag.dispose(); stageEl.replaceChildren(); };
}

function getPeekEntries(moduleId) {
  if (moduleId === "map") {
    return CAMPUS_BUILDINGS.slice(0, 6).map((b) => ({
      title: b.name,
      meta: b.categoryLabel,
      thumb: b.photo,
      payload: { module: "map", buildingId: b.id },
    }));
  }
  if (moduleId === "chronicle") {
    return CHRONICLE_ERAS.map((e) => ({
      title: `${e.year} · ${e.title}`,
      meta: e.tag,
      thumb: e.photo,
      payload: { module: "chronicle", eraYear: e.year },
    }));
  }
  if (moduleId === "lab") {
    return [
      ...EXPERIMENTS.map((ex) => ({
        title: ex.title,
        meta: ex.code,
        thumb: "./assets/photos/campus_keji.jpg",
        payload: { module: "lab", expId: ex.id },
      })),
      {
        title: "展开完整 101 项 Experimentarium",
        meta: "REAL BOOK",
        thumb: "./assets/photos/campus_kexue.jpg",
        payload: { module: "lab", openRealBook: true },
      },
    ];
  }
  if (moduleId === "news") {
    return CHRONICLE_FOLIOS.slice(0, 5).map((f) => ({
      title: f.title,
      meta: f.kindLabel,
      thumb: f.photo,
      payload: { module: "news", folioId: f.id },
    }));
  }
  if (moduleId === "ruhua") {
    return RUHUA_VIEWS.map((v) => ({
      title: v.name,
      meta: `${v.az}°`,
      thumb: v.image,
      payload: { module: "ruhua", viewId: v.id },
    }));
  }
  if (moduleId === "compare") {
    return [
      { title: "001 vs 002 · 悬停与快速打断反转", meta: "KINETICS", thumb: "./assets/renders/oblique_ne.jpg", payload: { module: "compare" } },
      { title: "抽象线稿 ↔ 真实校园折痕拉幕", meta: "APERTURE", thumb: "./assets/renders/tree_poster.jpg", payload: { module: "compare" } },
    ];
  }
  return [
    { title: "Hairline 十则与双时钟", meta: "Rules 01–10", thumb: "./assets/renders/aerial_n.jpg", payload: { module: "system" } },
    { title: "4 件 Skill 原生验证作品", meta: "4 / 4 PASS", thumb: "./assets/renders/gate_n.jpg", payload: { module: "system" } },
  ];
}

export function mountRailAndSeam({
  railEl,
  seamEl,
  pillEl,
  peekEl,
  onSelectModule,
  onOpenCommand,
  onToggleDesk,
  getState,
}) {
  const HL = window.HL;
  const vel = createVelocityTracker();
  const iconControllers = new Map();
  const orderedIds = [];
  let hoveredId = null;
  let peekModuleId = null;
  let peekOpen = false;
  let peekCleanup = null;
  let dwellTimer = 0;
  let closeTimer = 0;

  railEl.innerHTML = `
    <div class="rail-halo" data-rail-halo aria-hidden="true"></div>
    <div class="rail-group">
      <button class="rail-brand" data-action="home" title="HAIZ · Microinteractions Lab 002" aria-label="HAIZ 首页">
        <span class="rail-brand-mark">HZ</span>
        <span class="rail-ver">02</span>
      </button>
      <div class="rail-divider"></div>
      <div class="rail-group" data-group="campus"></div>
      <div class="rail-divider"></div>
      <div class="rail-group" data-group="tool"></div>
      <div class="rail-divider"></div>
      <div class="rail-group" data-group="lab"></div>
    </div>
    <div class="rail-group">
      <button class="rail-btn" data-id="desk" aria-label="个人课桌与通知">
        <span class="rail-icon-host"></span>
        <span class="rail-badge" data-desk-badge></span>
      </button>
    </div>
  `;

  const haloEl = railEl.querySelector("[data-rail-halo]");
  const groups = {
    campus: railEl.querySelector('[data-group="campus"]'),
    tool: railEl.querySelector('[data-group="tool"]'),
    lab: railEl.querySelector('[data-group="lab"]'),
  };

  RAIL_ITEMS.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "rail-btn";
    btn.dataset.id = item.id;
    btn.setAttribute("aria-label", `${item.label} (${item.shortcut})`);
    btn.innerHTML = `<span class="rail-icon-host"></span>`;
    groups[item.group].appendChild(btn);
    iconControllers.set(item.id, mountMuseIcon(btn.querySelector(".rail-icon-host"), item.id));
    orderedIds.push(item.id);
  });

  const deskBtn = railEl.querySelector('[data-id="desk"]');
  iconControllers.set("desk", mountMuseIcon(deskBtn.querySelector(".rail-icon-host"), "desk"));
  orderedIds.push("desk");

  // Continuous springs for floating label pill AND Muse circular hover halo
  const pillY = HL.spring(80, { k: 240, c: 25, m: 1, eps: 0.1 });
  const haloY = HL.spring(80, { k: 280, c: 26, m: 1, eps: 0.1 });
  const haloScale = HL.spring(0.84, { k: 260, c: 24, m: 1, eps: 0.004 });

  const railBoard = HL.register(railEl, (dt) => {
    let m = false;
    if (HL.stepS(pillY, dt)) m = true;
    if (HL.stepS(haloY, dt)) m = true;
    if (HL.stepS(haloScale, dt)) m = true;
    pillEl.style.transform = `translate3d(0, ${pillY.x.toFixed(1)}px, 0)`;
    haloEl.style.transform = `translate3d(-50%, ${haloY.x.toFixed(1)}px, 0) scale(${haloScale.x.toFixed(3)})`;
    return m;
  });

  function updateSympathy(centerId, dir) {
    const idx = orderedIds.indexOf(centerId);
    orderedIds.forEach((id, i) => {
      if (id === centerId || idx < 0) {
        iconControllers.get(id)?.setSympathy(0);
      } else {
        const dist = i - idx;
        if (Math.abs(dist) === 1) {
          iconControllers.get(id)?.setSympathy(dist * 0.24 * (dir >= 0 ? 1 : -1));
        } else {
          iconControllers.get(id)?.setSympathy(0);
        }
      }
    });
  }

  function showPillAndHalo(btn, item) {
    const railRect = railEl.getBoundingClientRect();
    const rect = btn.getBoundingClientRect();
    const targetPillY = rect.top + rect.height / 2 - 16;
    const targetHaloY = rect.top - railRect.top;

    if (!pillEl.classList.contains("is-visible")) {
      pillY.x = targetPillY;
      pillY.v = 0;
    }
    if (!haloEl.classList.contains("is-visible")) {
      haloY.x = targetHaloY;
      haloY.v = 0;
    }
    pillY.t = targetPillY;
    haloY.t = targetHaloY;
    haloScale.t = 1;
    haloEl.classList.add("is-visible");
    railBoard.wake();

    pillEl.innerHTML = `
      <span class="rail-pill-title">${item.label}</span>
      <span class="rail-pill-key">${item.shortcut}</span>
      <span class="rail-pill-hint">${item.hint}</span>
    `;
    pillEl.classList.add("is-visible");
    pillEl.classList.toggle("is-slow", vel.speed < 0.3);
  }

  function hidePillAndHalo() {
    pillEl.classList.remove("is-visible", "is-slow");
    haloEl.classList.remove("is-visible");
    haloScale.t = 0.84;
    railBoard.wake();
    updateSympathy(null, 1);
  }

  function openPeek(moduleId) {
    if (moduleId === "search" || moduleId === "desk") return;
    clearTimeout(closeTimer);
    const meta = RAIL_ITEMS.find((x) => x.id === moduleId) || RAIL_ITEMS[0];
    if (peekModuleId !== moduleId || !peekOpen) {
      peekModuleId = moduleId;
      if (peekCleanup) { peekCleanup(); peekCleanup = null; }
      peekEl.innerHTML = `
        <div class="peek-head">
          <div>
            <div class="peek-sub">${meta.en} · 折痕实景预展</div>
            <div class="peek-title">${meta.label}</div>
          </div>
          <button class="btn-hairline" data-peek-close aria-label="收起预展">收起</button>
        </div>
        <div class="peek-stage-wrap">
          <div class="peek-stage">
            <span class="peek-readout" data-peek-read>rest</span>
            <div data-peek-stage></div>
          </div>
        </div>
        <div class="peek-body" data-peek-list></div>
        <div class="peek-foot">
          <span class="mono" style="font-size:10.5px;color:var(--muted)">线稿→真实一键直达</span>
          <button class="btn-primary" data-peek-enter>展开完整空间 →</button>
        </div>
      `;
      const stage = peekEl.querySelector("[data-peek-stage]");
      const readout = peekEl.querySelector("[data-peek-read]");
      peekCleanup = mountPeekMiniFigure(stage, readout, moduleId);

      const listEl = peekEl.querySelector("[data-peek-list]");
      getPeekEntries(moduleId).forEach((entry) => {
        const row = document.createElement("button");
        row.className = "peek-item";
        row.innerHTML = `
          <div class="peek-item-left">
            ${entry.thumb ? `<img class="peek-thumb" src="${entry.thumb}" alt="" loading="lazy" />` : ""}
            <span class="peek-item-name">${entry.title}</span>
          </div>
          <span class="peek-item-meta">${entry.meta}</span>
        `;
        row.addEventListener("click", () => {
          closePeek();
          onSelectModule(entry.payload.module, entry.payload);
        });
        listEl.appendChild(row);
      });

      peekEl.querySelector("[data-peek-close]").addEventListener("click", closePeek);
      peekEl.querySelector("[data-peek-enter]").addEventListener("click", () => {
        closePeek();
        onSelectModule(moduleId);
      });
    }
    peekOpen = true;
    peekEl.style.transform = "";
    peekEl.classList.remove("is-dragging");
    peekEl.classList.add("is-open");
    pillEl.classList.remove("is-visible", "is-slow");
  }

  function closePeek() {
    clearTimeout(dwellTimer);
    clearTimeout(closeTimer);
    peekOpen = false;
    peekEl.classList.remove("is-open", "is-dragging");
    peekEl.style.transform = "";
  }

  function scheduleClosePeek() {
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!peekEl.matches(":hover") && !railEl.matches(":hover")) {
        closePeek();
      }
    }, 240);
  }

  railEl.addEventListener("pointermove", (e) => {
    const v = vel.sample(e.clientX, e.clientY);
    pillEl.classList.toggle("is-slow", v.speed < 0.3);
  });

  railEl.querySelectorAll(".rail-btn").forEach((btn) => {
    const id = btn.dataset.id;
    const item = RAIL_ITEMS.find((x) => x.id === id) || {
      id: "desk",
      shortcut: "D",
      label: "个人课桌",
      hint: "收藏地点、实验读数与实时信号",
    };

    btn.addEventListener("pointerenter", (e) => {
      const v = vel.sample(e.clientX, e.clientY);
      hoveredId = id;
      const dirVel = Math.abs(v.vy) > 0.04 ? v.vy * 1.4 : 1;
      iconControllers.get(id)?.setHover(true, dirVel);
      updateSympathy(id, dirVel);
      clearTimeout(dwellTimer);
      clearTimeout(closeTimer);

      if (!peekOpen) {
        showPillAndHalo(btn, item);
      }

      if (id !== "search" && id !== "desk") {
        const delay = peekOpen ? 140 : 540;
        dwellTimer = window.setTimeout(() => {
          if (hoveredId === id && vel.speed < 0.35) {
            openPeek(id);
          }
        }, delay);
      }
    });

    btn.addEventListener("pointerleave", () => {
      iconControllers.get(id)?.setHover(false, vel.vy);
      iconControllers.get(id)?.setPress(false);
      if (hoveredId === id) hoveredId = null;
      clearTimeout(dwellTimer);
    });

    btn.addEventListener("pointerdown", () => {
      iconControllers.get(id)?.setPress(true);
      haloScale.t = 0.91;
      railBoard.wake();
    });

    btn.addEventListener("pointerup", () => {
      iconControllers.get(id)?.setPress(false);
      haloScale.t = 1.0;
      railBoard.wake();
    });

    btn.addEventListener("click", () => {
      clearTimeout(dwellTimer);
      closePeek();
      if (id === "search") onOpenCommand();
      else if (id === "desk") onToggleDesk();
      else onSelectModule(id);
    });
  });

  railEl.querySelector('[data-action="home"]').addEventListener("click", () => {
    closePeek();
    onSelectModule("map");
  });

  railEl.addEventListener("pointerleave", () => {
    hidePillAndHalo();
    vel.reset();
    clearTimeout(dwellTimer);
    if (peekOpen) scheduleClosePeek();
  });

  peekEl.addEventListener("pointerenter", () => clearTimeout(closeTimer));
  peekEl.addEventListener("pointerleave", () => {
    if (peekOpen) scheduleClosePeek();
  });

  // Interactive 1px Hairline Seam (click or drag rightward)
  const seamHit = seamEl.querySelector(".seam-hit");
  const seamBead = seamEl.querySelector(".seam-bead");
  const seamHint = seamEl.querySelector(".seam-hint");

  let dragging = false, dragStartX = 0, dragDelta = 0;

  seamHit.addEventListener("pointerenter", (e) => {
    seamEl.classList.add("is-near");
    seamBead.style.top = `${e.clientY}px`;
    seamHint.style.top = `${e.clientY}px`;
    if (!peekOpen) seamHint.classList.add("is-show");
  });
  seamHit.addEventListener("pointermove", (e) => {
    seamBead.style.top = `${e.clientY}px`;
    seamHint.style.top = `${e.clientY}px`;
    if (!dragging) return;
    dragDelta = Math.max(0, Math.min(300, e.clientX - dragStartX));
    const targetMod = hoveredId && hoveredId !== "search" && hoveredId !== "desk"
      ? hoveredId
      : getState().activeModule;
    if (!peekOpen && dragDelta > 8) {
      openPeek(targetMod);
      peekEl.classList.add("is-dragging");
    }
    if (peekOpen) {
      const pct = -100 + (dragDelta / 300) * 100;
      peekEl.style.transform = `translateX(${pct.toFixed(1)}%)`;
      peekEl.style.opacity = String(Math.min(1, 0.25 + (dragDelta / 300) * 0.75));
    }
  });
  seamHit.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragDelta = 0;
    seamEl.classList.add("is-dragging");
    seamHint.classList.remove("is-show");
    seamHit.setPointerCapture(e.pointerId);
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    seamEl.classList.remove("is-dragging");
    peekEl.classList.remove("is-dragging");
    try { seamHit.releasePointerCapture(e.pointerId); } catch {}
    const targetMod = getState().activeModule;
    if (dragDelta < 8) {
      if (peekOpen) closePeek();
      else openPeek(targetMod);
    } else if (dragDelta > 72) {
      openPeek(peekModuleId || targetMod);
    } else {
      closePeek();
    }
  };
  seamHit.addEventListener("pointerup", endDrag);
  seamHit.addEventListener("pointercancel", endDrag);
  seamHit.addEventListener("pointerleave", () => {
    if (!dragging) {
      seamEl.classList.remove("is-near");
      seamHint.classList.remove("is-show");
    }
  });

  function syncActive(activeModule, badgeCount) {
    railEl.querySelectorAll(".rail-btn").forEach((btn) => {
      const isAct = btn.dataset.id === activeModule;
      btn.classList.toggle("is-active", isAct);
      iconControllers.get(btn.dataset.id)?.setActive(isAct);
    });
    const badge = railEl.querySelector("[data-desk-badge]");
    if (badge) badge.classList.toggle("is-on", badgeCount > 0);
  }

  return {
    syncActive,
    openPeek,
    closePeek,
    isPeekOpen: () => peekOpen,
    getIconController: (id) => iconControllers.get(id),
  };
}
