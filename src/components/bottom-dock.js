/**
 * Unified Desktop & Mobile Bottom Hairline Function Dock (Lab 002 Signature Upgrade)
 *
 * Addresses the user's core request directly:
 * - Desktop: Hovering ANY bottom function entry immediately drives full Muse continuous geometric
 *   evolution (Rest -> Hover -> Press -> Active on ONE spring trajectory), glides a shared soft
 *   hover halo horizontally between adjacent icons, couples neighbors symmetrically, and floats
 *   a crisp spring-tracked preview capsule right above the hovered icon!
 * - Mobile (Touch — ZERO hover dependency & ZERO double-tap penalty!):
 *   1. Quick tap (< 14px drag) navigates IMMEDIATELY in one tap with tactile compression pulse.
 *   2. Press & slide thumb horizontally across the dock triggers Magnetic Touch Scrubbing:
 *      icons continuously morph under your thumb, a floating preview capsule tracks 46px above
 *      your finger (never occluded), and releasing commits directly in ONE single gesture!
 */

import { mountMuseIcon } from "../engine/muse-icons.js";
import { createVelocityTracker } from "../engine/motion.js";

const DOCK_ITEMS = [
  { id: "map",       label: "地图",   full: "真实地图 · 3D & 实拍" },
  { id: "chronicle", label: "年轮",   full: "校史年轮 · 一卷 V4" },
  { id: "lab",       label: "实验",   full: "交互实验 · 101 项真实手册" },
  { id: "news",      label: "共创",   full: "资讯共创 · 摄影显影" },
  { id: "ruhua",     label: "入画",   full: "榄仁入画 · 3D 树体与实景" },
  { id: "compare",   label: "对照",   full: "001 ↔ 002 动效与真实揭露" },
];

export function mountBottomDock({ dockEl, onSelect }) {
  const HL = window.HL;
  const vel = createVelocityTracker();
  const icons = new Map();
  const btnMap = new Map();

  dockEl.innerHTML = `
    <div class="dock-inner" data-dock-inner>
      <div class="dock-halo" data-dock-halo aria-hidden="true"></div>
      <div class="dock-float-tip" data-dock-tip role="tooltip"></div>
      <div class="dock-items" data-dock-items></div>
    </div>
  `;

  const innerEl = dockEl.querySelector("[data-dock-inner]");
  const haloEl = dockEl.querySelector("[data-dock-halo]");
  const tipEl = dockEl.querySelector("[data-dock-tip]");
  const itemsEl = dockEl.querySelector("[data-dock-items]");

  const haloX = HL.spring(0, { k: 270, c: 25, m: 1, eps: 0.1 });
  const haloW = HL.spring(54, { k: 270, c: 25, m: 1, eps: 0.1 });
  const tipX = HL.spring(0, { k: 250, c: 25, m: 1, eps: 0.1 });

  const board = HL.register(dockEl, (dt) => {
    let m = false;
    if (HL.stepS(haloX, dt)) m = true;
    if (HL.stepS(haloW, dt)) m = true;
    if (HL.stepS(tipX, dt)) m = true;
    haloEl.style.transform = `translate3d(${haloX.x.toFixed(1)}px, 0, 0)`;
    haloEl.style.width = `${haloW.x.toFixed(1)}px`;
    tipEl.style.transform = `translate3d(${tipX.x.toFixed(1)}px, 0, 0) translateX(-50%)`;
    return m;
  });

  function updateNeighbors(centerIdx, dir) {
    DOCK_ITEMS.forEach((it, i) => {
      const ctrl = icons.get(it.id);
      if (!ctrl) return;
      if (centerIdx < 0 || i === centerIdx) ctrl.setSympathy(0);
      else if (Math.abs(i - centerIdx) === 1) ctrl.setSympathy((i - centerIdx) * 0.25 * (dir >= 0 ? 1 : -1));
      else ctrl.setSympathy(0);
    });
  }

  function positionFeedbackFor(id, showTip = true) {
    const btn = btnMap.get(id);
    const meta = DOCK_ITEMS.find((x) => x.id === id);
    if (!btn || !meta) return;
    const innerRect = innerEl.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const xLeft = r.left - innerRect.left;
    let xCenter = xLeft + r.width / 2;

    if (showTip) {
      tipEl.textContent = meta.full;
      const tipW = tipEl.offsetWidth || 168;
      const pad = Math.min(innerRect.width / 2, tipW / 2 + 10);
      xCenter = Math.max(pad, Math.min(innerRect.width - pad, xCenter));
      tipEl.classList.add("is-visible");
    }

    if (!haloEl.classList.contains("is-visible")) {
      haloX.x = xLeft;
      haloW.x = r.width;
      tipX.x = xCenter;
    }
    haloX.t = xLeft;
    haloW.t = r.width;
    tipX.t = xCenter;
    haloEl.classList.add("is-visible");
    board.wake();
  }

  function clearFeedback() {
    haloEl.classList.remove("is-visible");
    tipEl.classList.remove("is-visible");
    updateNeighbors(-1, 1);
  }

  let hoveredId = null;

  DOCK_ITEMS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.className = "dock-btn";
    btn.dataset.id = item.id;
    btn.setAttribute("aria-label", item.full);
    btn.innerHTML = `<span class="dock-ic"></span><span class="dock-lbl">${item.label}</span>`;
    itemsEl.appendChild(btn);
    btnMap.set(item.id, btn);

    const ctrl = mountMuseIcon(btn.querySelector(".dock-ic"), item.id);
    icons.set(item.id, ctrl);

    // Desktop Mouse Continuous Hover & Press Choreography
    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      const v = vel.sample(e.clientX, e.clientY);
      const dirVel = Math.abs(v.vx) > 0.04 ? v.vx * 1.5 : 1;
      hoveredId = item.id;
      ctrl.setHover(true, dirVel);
      updateNeighbors(idx, dirVel);
      positionFeedbackFor(item.id, true);
    });

    btn.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setHover(false, vel.vx);
      ctrl.setPress(false);
      if (hoveredId === item.id) hoveredId = null;
    });

    btn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setPress(true);
    });

    btn.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setPress(false);
    });

    btn.addEventListener("click", (e) => {
      if (touchScrubCommitted) {
        touchScrubCommitted = false;
        e.preventDefault();
        return;
      }
      onSelect(item.id);
    });
  });

  innerEl.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") vel.sample(e.clientX, e.clientY);
  });
  innerEl.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") return;
    vel.reset();
    clearFeedback();
  });

  // ==================== MOBILE SINGLE-GESTURE MAGNETIC TOUCH SCRUB ====================
  let touchActive = false;
  let touchStartX = 0;
  let touchMoved = false;
  let scrubbedId = null;
  let touchScrubCommitted = false;

  function itemAtClientX(clientX) {
    for (const item of DOCK_ITEMS) {
      const btn = btnMap.get(item.id);
      const r = btn.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right) return item.id;
    }
    return null;
  }

  itemsEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    touchActive = true;
    touchStartX = e.clientX;
    touchMoved = false;
    const hit = itemAtClientX(e.clientX);
    scrubbedId = hit;
    if (hit) {
      icons.get(hit)?.setPress(true);
      icons.get(hit)?.setHover(true, 1);
      positionFeedbackFor(hit, true);
    }
  });

  itemsEl.addEventListener("pointermove", (e) => {
    if (!touchActive || e.pointerType !== "touch") return;
    const dx = e.clientX - touchStartX;
    if (Math.abs(dx) > 12) touchMoved = true;
    const v = vel.sample(e.clientX, e.clientY);
    const hit = itemAtClientX(e.clientX);
    if (hit && hit !== scrubbedId) {
      if (scrubbedId) {
        icons.get(scrubbedId)?.setHover(false, v.vx);
        icons.get(scrubbedId)?.setPress(false);
      }
      scrubbedId = hit;
      const idx = DOCK_ITEMS.findIndex((d) => d.id === hit);
      icons.get(hit)?.setHover(true, v.vx * 1.4 || 1);
      updateNeighbors(idx, v.vx || 1);
      positionFeedbackFor(hit, true);
    }
  });

  const endTouchScrub = (e) => {
    if (!touchActive || e.pointerType !== "touch") return;
    touchActive = false;
    const finalId = scrubbedId;
    if (finalId) {
      icons.get(finalId)?.setPress(false);
      icons.get(finalId)?.setHover(false, 0);
    }
    scrubbedId = null;
    clearFeedback();
    if (touchMoved && finalId) {
      touchScrubCommitted = true;
      onSelect(finalId);
    }
  };
  itemsEl.addEventListener("pointerup", endTouchScrub);
  itemsEl.addEventListener("pointercancel", endTouchScrub);

  return {
    syncActive(activeId) {
      DOCK_ITEMS.forEach((it) => {
        const btn = btnMap.get(it.id);
        const active = it.id === activeId;
        btn.classList.toggle("is-active", active);
        icons.get(it.id)?.setActive(active);
      });
    },
    getIconController: (id) => icons.get(id),
  };
}
