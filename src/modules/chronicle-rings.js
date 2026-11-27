/**
 * Module 02 · 校史与真实年轮 (Hairline Strata ↔ Real Archival Photography & Completed Nianlun V4)
 *
 * Bridges:
 * 1. Hairline Coaxial Growth Strata (1923–2025)
 * 2. Geometric Curtain / Optical Loupe revealing real historical photography for each era
 * 3. Instant 1-click unfolding into the ACTUAL completed HAIZ NIANLUN V4 (宣木一卷, real/nianlun/index.html)
 */

import { CHRONICLE_ERAS } from "../data/haiz-real-data.js";
import { mountRealityAperture } from "../engine/reality-aperture.js";

export function mountChronicleRings({ container, state, actions, payload = {} }) {
  const HL = window.HL;
  const bag = HL.disposer();
  const N = CHRONICLE_ERAS.length;

  let lockedIdx = payload.eraYear
    ? Math.max(0, CHRONICLE_ERAS.findIndex((e) => e.year.startsWith(payload.eraYear)))
    : N - 1;
  let hoverIdx = -1;
  let stagger = 45;
  let realNianlunOpen = !!payload.openRealNianlun;

  container.innerHTML = `
    <div class="mod-stack module-enter">
      <div class="mod-grid" data-chron-grid ${realNianlunOpen ? "hidden" : ""}>
        <div class="plate-card">
          <div class="plate-header">
            <div>
              <div class="plate-eyebrow">02 / COAXIAL STRATA ↔ ARCHIVE · 1923–2025 百年校史年轮</div>
              <h2 class="plate-title">同轴生长线稿 ↔ 真实历史影像与《一卷 V4》年轮系统</h2>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <div class="seg-pills" data-ch-ap>
                <button class="seg-pill" data-ap="wireframe">纯年轮</button>
                <button class="seg-pill is-active" data-ap="curtain">折痕显影</button>
                <button class="seg-pill" data-ap="loupe">透视镜</button>
              </div>
              <button class="btn-primary" data-open-nianlun>展开真实《一卷 V4》→</button>
            </div>
          </div>

          <div class="aperture-stage" data-ch-host>
            <div class="aperture-layer aperture-real" data-ch-real>
              <img class="era-real-photo" data-era-photo src="" alt="" />
              <div class="era-photo-meta">
                <span class="mono" data-era-photo-year>—</span>
                <span data-era-photo-cap>—</span>
              </div>
            </div>
            <div class="aperture-layer aperture-wire" data-ch-wire>
              <span class="stage-tag left mono">haiz-rings · 6 eras</span>
              <span class="stage-tag right mono" data-ring-read>2023–25</span>
              <div class="wire-stage-fit" data-ring-stage></div>
            </div>
          </div>

          <div class="stage-controls">
            <div class="control-group">
              <span class="control-label">波纹错峰</span>
              <input type="range" class="hl-range" data-stag-range min="0" max="95" step="1" value="45" />
              <span class="mono" style="font-size:11px;min-width:38px" data-stag-val>45ms</span>
            </div>
            <div class="seg-pills" data-era-pills>
              ${CHRONICLE_ERAS.map((e, i) => `<button class="seg-pill ${i === lockedIdx ? "is-active" : ""}" data-era-idx="${i}">${e.year}</button>`).join("")}
            </div>
          </div>
        </div>

        <div class="plate-card">
          <div class="ledger-body" data-era-ledger></div>
        </div>
      </div>

      <!-- Real Completed HAIZ Nianlun V4 Subsystem Container -->
      <div class="plate-card real-embed-card" data-nianlun-embed ${realNianlunOpen ? "" : "hidden"}>
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">REAL HAIZ SUBSYSTEM · 已完成的《宣木一卷 · NIANLUN V4》</div>
            <h3 class="plate-title">弹性时间卷、年轮端面拨轮与多维校园日程归流（完整真实工程内嵌）</h3>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <a class="btn-hairline" href="./real/nianlun/index.html" target="_blank" rel="noopener" style="text-decoration:none">独立标签打开 ↗</a>
            <button class="btn-primary" data-close-nianlun>← 收回至 Hairline 年轮断面</button>
          </div>
        </div>
        <iframe class="real-subsystem-frame" data-nianlun-iframe title="HAIZ NIANLUN V4 宣木一卷" loading="lazy"></iframe>
      </div>
    </div>
  `;

  const gridEl = container.querySelector("[data-chron-grid]");
  const embedEl = container.querySelector("[data-nianlun-embed]");
  const iframeEl = container.querySelector("[data-nianlun-iframe]");
  const chHost = container.querySelector("[data-ch-host]");
  const chReal = container.querySelector("[data-ch-real]");
  const chWire = container.querySelector("[data-ch-wire]");
  const eraPhoto = container.querySelector("[data-era-photo]");
  const eraPhotoYear = container.querySelector("[data-era-photo-year]");
  const eraPhotoCap = container.querySelector("[data-era-photo-cap]");
  const stageEl = container.querySelector("[data-ring-stage]");
  const readEl = container.querySelector("[data-ring-read]");
  const stagRange = container.querySelector("[data-stag-range]");
  const stagVal = container.querySelector("[data-stag-val]");
  const ledgerEl = container.querySelector("[data-era-ledger]");

  const apertureCtrl = mountRealityAperture({
    hostEl: chHost,
    wireEl: chWire,
    realEl: chReal,
    initialMode: "curtain",
    initialSplit: 0.44,
    onChange: ({ mode }) => {
      container.querySelectorAll("[data-ch-ap] [data-ap]").forEach((b) => b.classList.toggle("is-active", b.dataset.ap === mode));
    },
  });
  bag.add(() => apertureCtrl.destroy());

  // Hairline Coaxial Strata
  stageEl.setAttribute("data-hairline", "haiz-rings-002");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);
  const C = HL.Cam(45, 0.5, 1.88);
  HL.fit(C, [[-68, -68, -6], [68, 68, -6], [-68, 68, -6], [68, -68, -6], [0, 0, 74]], 200, 174);
  const P = HL.proj(C), front = HL.facing(C);

  const g = HL.mk("g", {}, svg);
  const baseR = HL.circ(70, 56), baseI = HL.circ(67.5, 56);
  HL.reflect(svg, g, P, front, baseR, -5, 13);
  HL.put(HL.solid(g), HL.prism(P, front, baseR, baseI, -5, 0));

  const strata = CHRONICLE_ERAS.map((e, i) => {
    const outer = HL.circ(e.r, 56), inner = HL.circ(Math.max(4, e.r - 1.8), 56);
    const el = HL.solid(g);
    const dot = HL.flatDot(el.g, C, 0.95, "dot off");
    const restZ = e.z0 + (i >= 4 ? 2.5 : 0);
    return { ...e, i, outer, inner, el, dot, restZ, z: HL.tween(restZ), drawn: NaN };
  });

  function hit(p) {
    for (let i = N - 1; i >= 0; i--) {
      const s = strata[i];
      const w = HL.unproj(C, p[0], p[1], s.restZ + s.h);
      if (Math.hypot(w[0], w[1]) <= s.r + 1.5) return i;
    }
    return -1;
  }

  let currentShown = lockedIdx;
  function retarget(targetIdx) {
    const now = performance.now();
    const from = targetIdx >= 0 ? targetIdx : currentShown;
    currentShown = targetIdx >= 0 ? targetIdx : lockedIdx;
    for (const s of strata) {
      const delay = Math.abs(s.i - from) * stagger;
      const z = s.i < currentShown ? s.z0 : s.i === currentShown ? s.z0 + 6 : s.z0 + 22;
      HL.tset(s.z, z, now, delay);
    }
    const era = CHRONICLE_ERAS[currentShown];
    readEl.textContent = era.year;
    eraPhoto.src = era.photo;
    eraPhoto.alt = era.title;
    eraPhotoYear.textContent = era.year;
    eraPhotoCap.textContent = era.photoCaption;
    B.wake();
  }

  const B = HL.register(stageEl, (_dt, now) => {
    let moving = false;
    for (const s of strata) {
      const zv = HL.tval(s.z, now);
      const hi = s.i === currentShown;
      if (zv !== s.drawn) {
        s.drawn = zv;
        HL.put(s.el, HL.prism(P, front, s.outer, s.inner, zv, zv + s.h));
        const ang = Math.PI * 0.25 + (s.i - 2.5) * 0.14;
        const radPos = s.r - 4.4;
        HL.place(s.dot, P(Math.cos(ang) * radPos, Math.sin(ang) * radPos, zv + s.h));
      }
      s.el.sil.classList.toggle("hi", hi);
      s.dot.setAttribute("class", hi ? "dot" : (s.i < currentShown ? "dot m" : "dot off"));
      if (!HL.tdone(s.z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  function renderLedger(idx) {
    const e = CHRONICLE_ERAS[idx];
    const saved = state.saved.some((s) => s.id === `era-${e.year}`);
    ledgerEl.innerHTML = `
      <div class="ledger-kicker">
        <span class="plate-eyebrow">${e.year} · ${e.tag}</span>
        <button class="btn-hairline ${saved ? "is-active" : ""}" data-save-era>
          ${saved ? "✓ 已在课桌" : "+ 收藏年轮"}
        </button>
      </div>
      <div class="media-reveal-card" style="height:132px">
        <img src="${e.photo}" alt="${e.title}" />
        <div class="media-reveal-overlay">
          <span class="mono">${e.year}</span>
          <span>${e.photoCaption}</span>
        </div>
      </div>
      <div>
        <h3 class="ledger-h2">${e.title}</h3>
        <div class="ledger-en">${e.en}</div>
      </div>
      <p class="ledger-p">${e.summary}</p>
      <p class="ledger-p" style="font-size:12.5px;color:var(--muted)">${e.detail}</p>
      <div>
        <div class="plate-eyebrow" style="margin-bottom:6px">官网实录校友领域</div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${e.alumni.map((al) => `
            <div style="padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--surface-subtle)">
              <strong style="font-size:12.5px">${al.name}</strong>
              <span class="mono" style="font-size:10.5px;color:var(--muted);margin-left:6px">${al.field}</span>
              <div style="font-size:11.5px;color:var(--ink-2);margin-top:2px">${al.note}</div>
            </div>
          `).join("")}
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <button class="btn-hairline" data-era-prev ${idx === 0 ? "disabled" : ""}>← 上一年代</button>
        <button class="btn-hairline" data-open-nianlun-2>打开真实《一卷 V4》年轮 →</button>
        <button class="btn-hairline" data-era-next ${idx === N - 1 ? "disabled" : ""}>下一年代 →</button>
      </div>
      <div class="provenance-note">史料出处：${e.provenance}</div>
    `;

    ledgerEl.querySelector("[data-save-era]").addEventListener("click", () => {
      actions.toggleSaved({
        id: `era-${e.year}`,
        title: `${e.year} · ${e.title}`,
        kind: "校史年轮",
        module: "chronicle",
        payload: { eraYear: e.year },
      });
      renderLedger(idx);
    });
    ledgerEl.querySelector("[data-era-prev]").addEventListener("click", () => selectEra(Math.max(0, idx - 1)));
    ledgerEl.querySelector("[data-era-next]").addEventListener("click", () => selectEra(Math.min(N - 1, idx + 1)));
    ledgerEl.querySelector("[data-open-nianlun-2]").addEventListener("click", () => toggleRealNianlun(true));

    actions.setContext({
      message: `校史年轮 ${e.year}「${e.title}」 · 拖动折痕显影史料实拍，或一键展开真实《一卷 V4》年轮系统`,
      actions: [
        { label: realNianlunOpen ? "回到 Hairline 年轮" : "展开《一卷 V4》", run: () => toggleRealNianlun(!realNianlunOpen) },
        { label: "查看同期建筑", module: "map" },
      ],
    });
  }

  function toggleRealNianlun(open) {
    realNianlunOpen = open;
    gridEl.hidden = open;
    embedEl.hidden = !open;
    if (open && !iframeEl.getAttribute("src")) {
      iframeEl.src = "./real/nianlun/index.html";
    }
    renderLedger(lockedIdx);
  }

  function selectEra(idx) {
    lockedIdx = idx;
    container.querySelectorAll("[data-era-idx]").forEach((p) => p.classList.toggle("is-active", Number(p.dataset.eraIdx) === idx));
    retarget(idx);
    renderLedger(idx);
  }

  bag.add(HL.pointer(stageEl, {
    move: (p) => { const h = hit(p); if (h !== hoverIdx) { hoverIdx = h; if (h >= 0) { retarget(h); renderLedger(h); } } },
    down: (p) => { const h = hit(p); if (h >= 0) selectEra(h); },
    leave: () => { hoverIdx = -1; retarget(lockedIdx); renderLedger(lockedIdx); },
  }));

  container.querySelectorAll("[data-ch-ap] [data-ap]").forEach((btn) => {
    btn.addEventListener("click", () => apertureCtrl.setMode(btn.dataset.ap));
  });
  container.querySelector("[data-open-nianlun]").addEventListener("click", () => toggleRealNianlun(true));
  container.querySelector("[data-close-nianlun]").addEventListener("click", () => toggleRealNianlun(false));
  stagRange.addEventListener("input", () => { stagger = Number(stagRange.value); stagVal.textContent = `${stagger}ms`; });
  container.querySelectorAll("[data-era-idx]").forEach((btn) => {
    btn.addEventListener("click", () => selectEra(Number(btn.dataset.eraIdx)));
  });

  selectEra(lockedIdx);
  if (realNianlunOpen) toggleRealNianlun(true);
  return () => bag.dispose();
}
