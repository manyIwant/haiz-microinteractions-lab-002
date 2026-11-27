/**
 * HAIZ · Microinteractions Lab 002 — Main Orchestrator
 * Unifies:
 * - Untouched Hairline kernel (HL.inject)
 * - Muse-upgraded Direction A Left Rail + Draggable 1px Hairline Seam
 * - Muse-upgraded Desktop & Mobile Bottom Function Dock (with Mobile Single-Gesture Touch Scrub!)
 * - Dual-Preview Global Command Lens (⌘K / `/`)
 * - All Real-Asset HAIZ Modules + 001↔002 Live Comparison Lab
 */

import { RAIL_ITEMS, INITIAL_SIGNALS } from "./data/haiz-real-data.js";
import { applyReducedMotion } from "./engine/motion.js";
import { mountRailAndSeam } from "./components/rail-seam.js";
import { mountBottomDock } from "./components/bottom-dock.js";
import { mountCommandPalette } from "./components/command-palette.js";
import { mountContextAndDesk } from "./components/context-ribbon.js";

import { mountCampusMap } from "./modules/campus-map.js";
import { mountChronicleRings } from "./modules/chronicle-rings.js";
import { mountExperimentarium } from "./modules/experimentarium.js";
import { mountNewsCoCreation } from "./modules/news-cocreation.js";
import { mountRuhuaPortal } from "./modules/ruhua-portal.js";
import { mountCompareLab } from "./modules/compare-lab.js";
import { mountSystemSpec } from "./modules/system-spec.js";

const STORAGE_KEY = "haiz-micro-lab-002-v1";

function loadPersisted() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}
function savePersisted(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

const MODULES = {
  map:       { title: "真实地图",   badge: "3D GLB × Hairline", mount: mountCampusMap },
  chronicle: { title: "校史年轮",   badge: "史料 × 一卷 V4",     mount: mountChronicleRings },
  lab:       { title: "实验手册",   badge: "101 项真实实验书",   mount: mountExperimentarium },
  news:      { title: "资讯共创",   badge: "双叶 × 校园实拍",    mount: mountNewsCoCreation },
  ruhua:     { title: "榄仁入画",   badge: "V4 3D 树体 × 画境",  mount: mountRuhuaPortal },
  compare:   { title: "001↔002",    badge: "动效与真实揭露对照", mount: mountCompareLab },
  system:    { title: "规范原件",   badge: "Hairline 十则",      mount: mountSystemSpec },
};

export function bootHaizLab002() {
  const HL = window.HL;
  if (!HL) throw new Error("Hairline kernel (window.HL) not loaded.");
  HL.inject(document);

  const persisted = loadPersisted();
  const sysReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
  const params = new URLSearchParams(location.search);

  const state = {
    activeModule: params.get("mod") && MODULES[params.get("mod")] ? params.get("mod") : "map",
    theme: params.get("theme") || persisted.theme || "light",
    reducedMotion: params.get("reduced") === "1" ? true : (persisted.reducedMotion ?? sysReduced),
    saved: Array.isArray(persisted.saved) ? persisted.saved : [],
    labRows: Array.isArray(persisted.labRows) ? persisted.labRows : [],
    relays: persisted.relays && typeof persisted.relays === "object" ? persisted.relays : {},
    signals: INITIAL_SIGNALS.map((s) => ({ ...s })),
  };

  function persist() {
    savePersisted({
      theme: state.theme,
      reducedMotion: state.reducedMotion,
      saved: state.saved,
      labRows: state.labRows,
      relays: state.relays,
    });
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    const btn = document.getElementById("btn-theme");
    if (btn) btn.textContent = state.theme === "dark" ? "暗色" : "宣纸亮色";
  }

  function syncMotion() {
    applyReducedMotion(state.reducedMotion);
    const btn = document.getElementById("btn-motion");
    if (btn) {
      btn.setAttribute("aria-pressed", String(state.reducedMotion));
      btn.textContent = state.reducedMotion ? "减少动态: 开" : "动态: 完整";
    }
  }

  const railEl = document.getElementById("haiz-rail");
  const seamEl = document.getElementById("seam-track");
  const pillEl = document.getElementById("rail-pill");
  const peekEl = document.getElementById("seam-peek");
  const stageContainer = document.getElementById("workspace-host");
  const ribbonEl = document.getElementById("context-ribbon");
  const drawerEl = document.getElementById("desk-drawer");
  const cmdEl = document.getElementById("cmd-backdrop");
  const dockEl = document.getElementById("bottom-dock");
  const crumbTitle = document.getElementById("crumb-title");
  const crumbBadge = document.getElementById("crumb-badge");

  let activeCleanup = null;

  const actions = {
    navigate(moduleId, payload = {}) {
      if (!MODULES[moduleId]) return;
      state.activeModule = moduleId;
      if (activeCleanup) { activeCleanup(); activeCleanup = null; }
      const mod = MODULES[moduleId];
      crumbTitle.textContent = mod.title;
      crumbBadge.textContent = mod.badge;
      stageContainer.scrollTop = 0;
      activeCleanup = mod.mount({ container: stageContainer, state, actions, payload });
      syncChrome();
    },
    setContext(ctx) { deskCtrl.renderRibbon(ctx); },
    toggleSaved(item) {
      const idx = state.saved.findIndex((s) => s.id === item.id);
      if (idx >= 0) state.saved.splice(idx, 1);
      else state.saved.unshift(item);
      persist();
      syncChrome();
    },
    addLabRow(row) { state.labRows.push(row); persist(); syncChrome(); },
    clearLabRows() { state.labRows = []; persist(); syncChrome(); },
    addRelay(folioId, entry) {
      if (!state.relays[folioId]) state.relays[folioId] = [];
      state.relays[folioId].push(entry);
      persist();
    },
    toggleTheme() { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); persist(); },
    toggleMotion() { state.reducedMotion = !state.reducedMotion; syncMotion(); persist(); },
  };

  const deskCtrl = mountContextAndDesk({
    ribbonEl,
    drawerEl,
    onNavigate: (mod, payload) => actions.navigate(mod, payload),
    onClearSignals: () => { state.signals.forEach((s) => { s.unread = false; }); syncChrome(); },
    onRemoveSaved: (id) => { state.saved = state.saved.filter((s) => s.id !== id); persist(); syncChrome(); },
  });

  const cmdCtrl = mountCommandPalette({
    rootEl: cmdEl,
    onSelect: (mod, payload) => actions.navigate(mod, payload),
    onToggleTheme: actions.toggleTheme,
    onToggleMotion: actions.toggleMotion,
  });

  const railCtrl = mountRailAndSeam({
    railEl,
    seamEl,
    pillEl,
    peekEl,
    onSelectModule: (mod, payload) => actions.navigate(mod, payload),
    onOpenCommand: () => cmdCtrl.open(),
    onToggleDesk: () => { deskCtrl.toggleDrawer(); deskCtrl.renderDrawer(state); },
    getState: () => state,
  });

  const dockCtrl = mountBottomDock({
    dockEl,
    onSelect: (mod) => { railCtrl.closePeek(); actions.navigate(mod); },
  });

  function syncChrome() {
    const unread = state.signals.filter((s) => s.unread).length;
    railCtrl.syncActive(state.activeModule, unread + state.saved.length);
    dockCtrl.syncActive(state.activeModule);
    deskCtrl.renderDrawer(state);
    const deskCount = document.getElementById("desk-count");
    if (deskCount) deskCount.textContent = String(state.saved.length + state.labRows.length);
  }

  document.getElementById("btn-cmd").addEventListener("click", () => cmdCtrl.open());
  document.getElementById("btn-seam-peek").addEventListener("click", () => {
    if (railCtrl.isPeekOpen()) railCtrl.closePeek();
    else railCtrl.openPeek(state.activeModule);
  });
  document.getElementById("btn-theme").addEventListener("click", actions.toggleTheme);
  document.getElementById("btn-motion").addEventListener("click", actions.toggleMotion);
  document.getElementById("btn-desk").addEventListener("click", () => {
    deskCtrl.toggleDrawer();
    deskCtrl.renderDrawer(state);
  });

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdCtrl.isOpen()) cmdCtrl.close(); else cmdCtrl.open();
      return;
    }
    if (e.key === "Escape") {
      if (cmdCtrl.isOpen()) cmdCtrl.close();
      else if (railCtrl.isPeekOpen()) railCtrl.closePeek();
      else if (deskCtrl.isOpen()) deskCtrl.setOpen(false);
      return;
    }
    if (typing) return;
    if (e.key === "/") { e.preventDefault(); cmdCtrl.open(); return; }
    const keyMap = { "0": "compare", "1": "map", "2": "chronicle", "3": "lab", "4": "news", "5": "ruhua", "6": "system" };
    if (keyMap[e.key]) {
      e.preventDefault();
      railCtrl.closePeek();
      actions.navigate(keyMap[e.key]);
    } else if (e.key.toLowerCase() === "d") {
      deskCtrl.toggleDrawer(); deskCtrl.renderDrawer(state);
    } else if (e.key.toLowerCase() === "t") {
      actions.toggleTheme();
    }
  });

  applyTheme();
  syncMotion();
  actions.navigate(state.activeModule);

  window.__HAIZ_LAB2__ = {
    state,
    navigate: actions.navigate,
    railCtrl,
    dockCtrl,
    openCommand: cmdCtrl.open,
    closeCommand: cmdCtrl.close,
    toggleTheme: actions.toggleTheme,
    toggleMotion: actions.toggleMotion,
    modules: RAIL_ITEMS.map((i) => i.id),
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootHaizLab002);
} else {
  bootHaizLab002();
}
