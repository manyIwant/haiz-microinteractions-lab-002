/**
 * Module 03 · 交互实验册 (Hairline Instant Instruments ↔ Real 101-Item HAIZ Experimentarium)
 *
 * Preserves Lab 001's ultra-fast zero-latency Hairline physics bench (Hooke's Law spring drag,
 * Projectile launcher, Force synthesis + live CSV notebook), AND unfolds cleanly into the
 * ACTUAL completed 101-item HAIZ Experimentarium (`real/experimentarium/index.html`, same-origin)!
 */

import { EXPERIMENTS } from "../data/haiz-real-data.js";

export function mountExperimentarium({ container, state, actions, payload = {} }) {
  const HL = window.HL;
  let activeExpId = payload.expId || EXPERIMENTS[0].id;
  let realBookOpen = !!payload.openRealBook;
  let stageCleanup = null;

  container.innerHTML = `
    <div class="mod-stack module-enter">
      <!-- Mode Ribbon bridging Quick Hairline Bench & Full Real 101-Item Experimentarium -->
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">03 / EXPERIMENTARIUM · 从轻量线稿仪器到 101 项真实全学科实验手册</div>
            <h2 class="plate-title">即开即测 Hairline 实时仪器 ↔ 完整真实 HAIZ Experimentarium</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <div class="seg-pills" data-lab-surface>
              <button class="seg-pill ${!realBookOpen ? "is-active" : ""}" data-surf="hairline">Hairline 速测台</button>
              <button class="seg-pill ${realBookOpen ? "is-active" : ""}" data-surf="real">真实 101 项实验书</button>
            </div>
            <a class="btn-hairline" href="./real/experimentarium/index.html" target="_blank" rel="noopener" style="text-decoration:none">独立全屏打开 ↗</a>
          </div>
        </div>
      </div>

      <!-- Hairline Fast Precision Bench -->
      <div class="mod-grid" data-hairline-lab ${realBookOpen ? "hidden" : ""}>
        <div class="plate-card">
          <div class="plate-header">
            <div>
              <div class="plate-eyebrow">INSTANT HAIRLINE BENCH · 零延迟线稿仪器</div>
              <h3 class="plate-title" data-exp-title>—</h3>
            </div>
            <div class="seg-pills" data-exp-tabs>
              ${EXPERIMENTS.map((e) => `<button class="seg-pill ${e.id === activeExpId ? "is-active" : ""}" data-exp-id="${e.id}">${e.code}</button>`).join("")}
            </div>
          </div>

          <div class="stage-shell">
            <span class="stage-tag left mono" data-exp-formula>—</span>
            <span class="stage-tag right mono" data-exp-read>rest</span>
            <div data-exp-stage></div>
          </div>

          <div class="stage-controls" data-exp-controls></div>
        </div>

        <div class="plate-card">
          <div class="ledger-body">
            <div class="ledger-kicker">
              <span class="plate-eyebrow" data-exp-subject>—</span>
              <button class="btn-primary" data-record-row>+ 记录当前读数</button>
            </div>
            <p class="ledger-p" data-exp-summary></p>
            <div class="meta-row" data-exp-telemetry></div>

            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span class="plate-eyebrow" data-row-label>实验记录单 (${state.labRows.length} 条)</span>
                <div style="display:flex;gap:6px">
                  <button class="btn-hairline" style="height:24px;font-size:11px" data-copy-csv>复制 CSV</button>
                  <button class="btn-hairline" style="height:24px;font-size:11px" data-clear-rows>清空</button>
                </div>
              </div>
              <div data-lab-table-wrap style="max-height:170px;overflow-y:auto;border:1px solid var(--line);border-radius:10px"></div>
            </div>

            <div class="real-bridge-banner">
              <div>
                <strong>需要物理 / 化学 / 生物 / 数学 / 地理 9 学科全部 101 项真实仿真？</strong>
                <div style="font-size:11.5px;color:var(--muted);margin-top:2px">完整内嵌 HAIZ Experimentarium 真实工程（无需外链跳转）。</div>
              </div>
              <button class="btn-primary" data-jump-realbook>展开真实实验书 →</button>
            </div>

            <div class="provenance-note" data-exp-textbook></div>
          </div>
        </div>
      </div>

      <!-- Real Complete 101-Item Experimentarium Same-Origin Embed -->
      <div class="plate-card real-embed-card" data-real-lab-embed ${realBookOpen ? "" : "hidden"}>
        <iframe class="real-subsystem-frame" data-exp-iframe title="HAIZ Experimentarium 真实全学科实验手册" loading="lazy"></iframe>
      </div>
    </div>
  `;

  const hairlineWrap = container.querySelector("[data-hairline-lab]");
  const realEmbed = container.querySelector("[data-real-lab-embed]");
  const iframeEl = container.querySelector("[data-exp-iframe]");
  const stageEl = container.querySelector("[data-exp-stage]");
  const titleEl = container.querySelector("[data-exp-title]");
  const formulaEl = container.querySelector("[data-exp-formula]");
  const readEl = container.querySelector("[data-exp-read]");
  const controlsEl = container.querySelector("[data-exp-controls]");
  const subjectEl = container.querySelector("[data-exp-subject]");
  const summaryEl = container.querySelector("[data-exp-summary]");
  const telemetryEl = container.querySelector("[data-exp-telemetry]");
  const tableWrap = container.querySelector("[data-lab-table-wrap]");
  const rowLabel = container.querySelector("[data-row-label]");
  const textbookEl = container.querySelector("[data-exp-textbook]");

  let getSnapshot = () => ({ param: "—", result: "—" });

  function setSurface(mode) {
    realBookOpen = mode === "real";
    hairlineWrap.hidden = realBookOpen;
    realEmbed.hidden = !realBookOpen;
    container.querySelectorAll("[data-surf]").forEach((b) => b.classList.toggle("is-active", b.dataset.surf === mode));
    if (realBookOpen && !iframeEl.getAttribute("src")) {
      iframeEl.src = "./real/experimentarium/index.html";
    }
    actions.setContext({
      message: realBookOpen
        ? "已揭露完整真实 HAIZ Experimentarium（覆盖 9 学科 101 项课标交互实验）"
        : "Hairline 速测台 · 直接拖拽弹簧或发射抛体，一键可无缝展开 101 项真实全学科实验书",
      actions: [
        { label: realBookOpen ? "切回 Hairline 速测台" : "展开 101 项真实实验书", run: () => setSurface(realBookOpen ? "hairline" : "real") },
        { label: "定位科技楼", module: "map", payload: { buildingId: "keji" } },
      ],
    });
  }

  function renderTable() {
    const rows = state.labRows;
    rowLabel.textContent = `实验记录单 (${rows.length} 条)`;
    if (!rows.length) {
      tableWrap.innerHTML = `<div style="padding:14px;text-align:center;font-size:12px;color:var(--muted)">拖动左侧等距仪器后点击「记录当前读数」。</div>`;
    } else {
      tableWrap.innerHTML = `
        <table class="data-table mono">
          <thead><tr><th>#</th><th>实验</th><th>参数</th><th>读数</th></tr></thead>
          <tbody>${rows.map((r, i) => `<tr><td>${String(i + 1).padStart(2, "0")}</td><td>${r.code}</td><td>${r.param}</td><td>${r.result}</td></tr>`).join("")}</tbody>
        </table>
      `;
    }
  }

  function mountSpringExp(exp) {
    const bag = HL.disposer();
    stageEl.replaceChildren();
    stageEl.setAttribute("data-hairline", "exp-hooke-002");
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);

    const C = HL.Cam(45, 0.5, 1.56);
    HL.fit(C, [[-10, -8, -6], [136, 48, -6], [136, -8, -6], [-10, 48, -6], [64, 20, 42]], 200, 174);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);

    const [br, bi] = HL.rings(-8, -6, 134, 46, 8, 2);
    HL.reflect(svg, g, P, front, br, -6, 12);
    HL.put(HL.solid(g), HL.prism(P, front, br, bi, -6, 0));

    let ticks = HL.seg(P(14, 20, 0.2), P(124, 20, 0.2));
    for (let x = 20; x <= 120; x += 10) ticks += HL.seg(P(x, 14, 0.2), P(x, 26, 0.2));
    HL.mk("path", { d: ticks, class: "nf lo" }, g);

    const EQ = 64;
    HL.mk("path", { d: HL.seg(P(EQ, 6, 0.3), P(EQ, 34, 0.3)), class: "nf dash" }, g);

    const [wr, wi] = HL.rings(0, 8, 12, 32, 2.5, 1);
    HL.put(HL.solid(g), HL.prism(P, front, wr, wi, 0, 26));

    const coilPath = HL.mk("path", { class: "nf sil" }, g);
    const block = HL.solid(g);
    const blockDot = HL.flatDot(block.g, C, 1.0, "dot");

    let kVal = exp.defaults.k, cVal = exp.defaults.c;
    const sp = HL.spring(EQ, { k: kVal, c: cVal, m: 1, eps: 0.03 });
    let dragging = false;

    function updateTelemetry() {
      const dx = (sp.x - EQ) * 0.25;
      const force = -(kVal * (dx / 100));
      readEl.textContent = `Δx ${dx >= 0 ? "+" : ""}${dx.toFixed(1)}cm`;
      telemetryEl.innerHTML = `
        <div class="meta-cell"><span>形变量 Δx</span><strong class="mono">${dx >= 0 ? "+" : ""}${dx.toFixed(2)} cm</strong></div>
        <div class="meta-cell"><span>恢复弹力 F</span><strong class="mono">${force.toFixed(2)} N</strong></div>
      `;
      getSnapshot = () => ({ param: `k=${kVal} c=${cVal}`, result: `Δx=${dx.toFixed(1)}cm · F=${Math.abs(force).toFixed(2)}N` });
    }

    function draw() {
      const mx = HL.clamp(sp.x, 26, 114);
      const pts = [P(12, 20, 12)];
      const span = mx - 9 - 12, turns = 11;
      for (let i = 1; i < turns; i++) {
        const u = 12 + (span * i) / turns;
        const amp = i % 2 === 0 ? 5.5 : -5.5;
        pts.push(P(u, 20 + amp, 12 + (i % 2 === 0 ? 1.8 : -1.8)));
      }
      pts.push(P(mx - 9, 20, 12));
      coilPath.setAttribute("d", HL.open(pts));
      const [mr, mi] = HL.rings(mx - 9, 10, mx + 9, 30, 3.2, 1.2);
      HL.put(block, HL.prism(P, front, mr, mi, 0, 22));
      block.sil.classList.toggle("hi", dragging || Math.abs(sp.x - EQ) > 0.6);
      HL.place(blockDot, P(mx, 20, 22));
      updateTelemetry();
    }

    const B = HL.register(stageEl, (dt) => {
      if (dragging) { draw(); return false; }
      const m = HL.stepS(sp, dt);
      draw();
      return m;
    });
    bag.add(B.unregister);

    bag.add(HL.pointer(stageEl, {
      down: (p) => { dragging = true; const w = HL.unproj(C, p[0], p[1], 11); sp.x = HL.clamp(w[0], 26, 114); sp.v = 0; sp.t = EQ; draw(); },
      move: (p, e) => { if (!dragging && !(e && e.buttons === 1)) return; const w = HL.unproj(C, p[0], p[1], 11); sp.x = HL.clamp(w[0], 26, 114); sp.v = 0; draw(); },
      leave: () => { if (dragging) { dragging = false; B.wake(); } },
    }));
    const onUp = () => { if (dragging) { dragging = false; B.wake(); } };
    window.addEventListener("pointerup", onUp);
    bag.add(() => window.removeEventListener("pointerup", onUp));

    controlsEl.innerHTML = `
      <div class="control-group">
        <span class="control-label">劲度 k</span>
        <input type="range" class="hl-range" data-k min="40" max="220" step="5" value="${kVal}" />
        <span class="mono" style="font-size:11px;min-width:28px" data-kv>${kVal}</span>
        <span class="control-label">阻尼 c</span>
        <input type="range" class="hl-range" data-c min="4" max="32" step="1" value="${cVal}" />
        <span class="mono" style="font-size:11px;min-width:22px" data-cv>${cVal}</span>
      </div>
      <button class="btn-hairline" data-pluck>拉动并释放 (+12cm)</button>
    `;
    controlsEl.querySelector("[data-k]").addEventListener("input", (e) => { kVal = Number(e.target.value); sp.k = kVal; controlsEl.querySelector("[data-kv]").textContent = String(kVal); updateTelemetry(); });
    controlsEl.querySelector("[data-c]").addEventListener("input", (e) => { cVal = Number(e.target.value); sp.c = cVal; controlsEl.querySelector("[data-cv]").textContent = String(cVal); updateTelemetry(); });
    controlsEl.querySelector("[data-pluck]").addEventListener("click", () => { sp.x = 112; sp.v = 0; sp.t = EQ; B.wake(); });

    sp.x = 96; sp.t = EQ; draw(); B.wake();
    return () => bag.dispose();
  }

  function mountProjectileExp(exp) {
    const bag = HL.disposer();
    stageEl.replaceChildren();
    stageEl.setAttribute("data-hairline", "exp-projectile-002");
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);

    const C = HL.Cam(45, 0.5, 1.52);
    HL.fit(C, [[-8, -8, -6], [136, 56, -6], [136, -8, -6], [-8, 56, -6], [64, 24, 58]], 200, 174);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);

    const [br, bi] = HL.rings(-8, -6, 134, 54, 8, 2);
    HL.reflect(svg, g, P, front, br, -6, 12);
    HL.put(HL.solid(g), HL.prism(P, front, br, bi, -6, 0));

    let grid = HL.seg(P(14, 24, 0.2), P(128, 24, 0.2));
    for (let x = 20; x <= 120; x += 20) grid += HL.seg(P(x, 16, 0.2), P(x, 32, 0.2));
    HL.mk("path", { d: grid, class: "nf lo" }, g);

    const tower = HL.solid(g);
    const trajPath = HL.mk("path", { class: "nf dash" }, g);
    const dots = Array.from({ length: 18 }, () => HL.mk("circle", { r: 1.5, class: "dot off" }, g));
    const ball = HL.mk("circle", { r: 3.4, class: "dot" }, g);

    let v0 = exp.defaults.v0, h0 = exp.defaults.h0;
    const grav = 68;
    let flying = false, tSim = 0;

    const computeFlight = () => {
      const tLand = Math.sqrt((2 * h0) / grav);
      return { tLand, rangeX: Math.min(114, v0 * tLand) };
    };

    function drawStatic() {
      const [tr, ti] = HL.rings(0, 14, 16, 34, 3, 1.2);
      HL.put(tower, HL.prism(P, front, tr, ti, 0, h0));
      tower.sil.classList.add("hi");
      const { tLand, rangeX } = computeFlight();
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const tiVal = (tLand * i) / 20;
        pts.push(P(16 + Math.min(114, v0 * tiVal), 24, Math.max(0.5, h0 - 0.5 * grav * tiVal * tiVal)));
      }
      trajPath.setAttribute("d", HL.open(pts));
      const metersRange = (rangeX * 0.14).toFixed(2);
      const realT = Math.sqrt((2 * (h0 * 0.08)) / 9.8).toFixed(2);
      readEl.textContent = `R ${metersRange}m · t ${realT}s`;
      telemetryEl.innerHTML = `
        <div class="meta-cell"><span>理论水平射程 R</span><strong class="mono">${metersRange} m</strong></div>
        <div class="meta-cell"><span>落地时间 t</span><strong class="mono">${realT} s</strong></div>
      `;
      getSnapshot = () => ({ param: `v₀=${(v0 * 0.14).toFixed(1)}m/s h=${(h0 * 0.08).toFixed(2)}m`, result: `R=${metersRange}m · t=${realT}s` });
    }

    function drawBallAt(tNow) {
      const { tLand } = computeFlight();
      const tc = Math.min(tNow, tLand);
      HL.place(ball, P(16 + Math.min(114, v0 * tc), 24, Math.max(0.8, h0 - 0.5 * grav * tc * tc)));
      dots.forEach((d, idx) => {
        const dtDot = (tLand * (idx + 1)) / dots.length;
        if (dtDot <= tc + 0.01) {
          HL.place(d, P(16 + Math.min(114, v0 * dtDot), 24, Math.max(0.8, h0 - 0.5 * grav * dtDot * dtDot)));
          d.setAttribute("class", idx === dots.length - 1 ? "dot" : "dot m");
        } else {
          d.setAttribute("class", "dot off");
          HL.place(d, P(16, 24, h0));
        }
      });
    }

    const B = HL.register(stageEl, (dt) => {
      if (!flying) return false;
      const { tLand } = computeFlight();
      tSim += dt * 1.1;
      drawBallAt(tSim);
      if (tSim >= tLand) { flying = false; return false; }
      return true;
    });
    bag.add(B.unregister);

    const fire = () => {
      tSim = HL.reducedMotion() ? computeFlight().tLand : 0;
      flying = !HL.reducedMotion();
      drawStatic(); drawBallAt(tSim); B.wake();
    };

    controlsEl.innerHTML = `
      <div class="control-group">
        <span class="control-label">初速度 v₀</span>
        <input type="range" class="hl-range" data-v0 min="22" max="82" step="2" value="${v0}" />
        <span class="mono" style="font-size:11px" data-v0v>${(v0 * 0.14).toFixed(1)}m/s</span>
        <span class="control-label">高度 h₀</span>
        <input type="range" class="hl-range" data-h0 min="16" max="50" step="2" value="${h0}" />
        <span class="mono" style="font-size:11px" data-h0v>${(h0 * 0.08).toFixed(2)}m</span>
      </div>
      <button class="btn-primary" data-fire>发射抛体</button>
    `;
    controlsEl.querySelector("[data-v0]").addEventListener("input", (e) => { v0 = Number(e.target.value); controlsEl.querySelector("[data-v0v]").textContent = `${(v0 * 0.14).toFixed(1)}m/s`; drawStatic(); drawBallAt(computeFlight().tLand); });
    controlsEl.querySelector("[data-h0]").addEventListener("input", (e) => { h0 = Number(e.target.value); controlsEl.querySelector("[data-h0v]").textContent = `${(h0 * 0.08).toFixed(2)}m`; drawStatic(); drawBallAt(computeFlight().tLand); });
    controlsEl.querySelector("[data-fire]").addEventListener("click", fire);
    fire();
    return () => bag.dispose();
  }

  function mountForcesExp() {
    const bag = HL.disposer();
    stageEl.replaceChildren();
    stageEl.setAttribute("data-hairline", "exp-forces-002");
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);

    const C = HL.Cam(45, 0.5, 1.85);
    HL.fit(C, [[-64, -64, -6], [64, 64, -6], [-64, 64, -6], [64, -64, -6], [0, 0, 32]], 200, 174);
    const P = HL.proj(C), front = HL.facing(C);
    const g = HL.mk("g", {}, svg);
    const diskR = HL.circ(62, 56), diskI = HL.circ(59.8, 56);
    HL.reflect(svg, g, P, front, diskR, -5, 12);
    HL.put(HL.solid(g), HL.prism(P, front, diskR, diskI, -5, 0));

    HL.mk("path", { d: HL.seg(P(-54, 0, 0.2), P(54, 0, 0.2)) + HL.seg(P(0, -54, 0.2), P(0, 54, 0.2)), class: "nf lo" }, g);
    const paraGuide = HL.mk("path", { class: "nf dash" }, g);
    const vec1 = HL.mk("path", { class: "nf sil" }, g);
    const vec2 = HL.mk("path", { class: "nf sil" }, g);
    const vecR = HL.mk("path", { class: "nf hi" }, g);
    const p1El = HL.solid(g), p2El = HL.solid(g), resEl = HL.solid(g);

    const f1 = [34, -8];
    const f2x = HL.spring(-8, { eps: 0.05 }), f2y = HL.spring(34, { eps: 0.05 });

    function draw() {
      const a = f1, b = [f2x.x, f2y.x];
      const rx = HL.clamp(a[0] + b[0], -52, 52), ry = HL.clamp(a[1] + b[1], -52, 52);
      paraGuide.setAttribute("d", HL.seg(P(a[0], a[1], 0.4), P(rx, ry, 0.4)) + HL.seg(P(b[0], b[1], 0.4), P(rx, ry, 0.4)));
      vec1.setAttribute("d", HL.seg(P(0, 0, 0.5), P(a[0], a[1], 0.5)));
      vec2.setAttribute("d", HL.seg(P(0, 0, 0.5), P(b[0], b[1], 0.5)));
      vecR.setAttribute("d", HL.seg(P(0, 0, 0.8), P(rx, ry, 0.8)));

      const [r1, i1] = HL.rings(a[0] - 4, a[1] - 4, a[0] + 4, a[1] + 4, 2, 0.8);
      HL.put(p1El, HL.prism(P, front, r1, i1, 0, 10));
      const [r2, i2] = HL.rings(b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4, 2, 0.8);
      HL.put(p2El, HL.prism(P, front, r2, i2, 0, 10));
      const [rr, ir] = HL.rings(rx - 5, ry - 5, rx + 5, ry + 5, 2.5, 1);
      const mag = Math.hypot(rx, ry);
      HL.put(resEl, HL.prism(P, front, rr, ir, 0, HL.clamp(8 + mag * 0.45, 8, 30)));
      resEl.sil.classList.add("hi");

      const f1N = (Math.hypot(a[0], a[1]) * 0.1).toFixed(2);
      const f2N = (Math.hypot(b[0], b[1]) * 0.1).toFixed(2);
      const rN = (mag * 0.1).toFixed(2);
      const deg = Math.round(Math.acos(HL.clamp((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.max(1, Math.hypot(b[0], b[1]))), -1, 1)) * 180 / Math.PI);
      readEl.textContent = `F合 ${rN}N · θ ${deg}°`;
      telemetryEl.innerHTML = `
        <div class="meta-cell"><span>分力 F₁ / F₂</span><strong class="mono">${f1N}N / ${f2N}N</strong></div>
        <div class="meta-cell"><span>合力 F · 夹角 θ</span><strong class="mono">${rN}N · ${deg}°</strong></div>
      `;
      getSnapshot = () => ({ param: `F₁=${f1N}N F₂=${f2N}N θ=${deg}°`, result: `F合=${rN}N` });
    }

    const B = HL.register(stageEl, (dt) => {
      let m = false;
      if (HL.stepS(f2x, dt)) m = true;
      if (HL.stepS(f2y, dt)) m = true;
      draw();
      return m;
    });
    bag.add(B.unregister);
    bag.add(HL.pointer(stageEl, {
      move: (p) => { const w = HL.unproj(C, p[0], p[1], 0); const r = Math.hypot(w[0], w[1]); const s = r > 44 ? 44 / r : 1; f2x.t = w[0] * s; f2y.t = w[1] * s; B.wake(); },
      leave: () => { f2x.t = -8; f2y.t = 34; B.wake(); },
    }));
    controlsEl.innerHTML = `<span class="control-label">在等距力盘上移动指针牵引分力 F₂</span>`;
    draw();
    return () => bag.dispose();
  }

  function loadExp(id) {
    activeExpId = id;
    if (stageCleanup) { stageCleanup(); stageCleanup = null; }
    const exp = EXPERIMENTS.find((e) => e.id === id) || EXPERIMENTS[0];
    titleEl.textContent = exp.title;
    formulaEl.textContent = exp.formula;
    subjectEl.textContent = `${exp.code} · ${exp.subject}`;
    summaryEl.textContent = exp.summary;
    textbookEl.textContent = `教材参考：${exp.textbook}`;
    container.querySelectorAll("[data-exp-id]").forEach((b) => b.classList.toggle("is-active", b.dataset.expId === id));
    if (exp.mode === "spring") stageCleanup = mountSpringExp(exp);
    else if (exp.mode === "projectile") stageCleanup = mountProjectileExp(exp);
    else stageCleanup = mountForcesExp(exp);
  }

  function recordCurrent() {
    const exp = EXPERIMENTS.find((e) => e.id === activeExpId) || EXPERIMENTS[0];
    const snap = getSnapshot();
    actions.addLabRow({ code: exp.code, param: snap.param, result: snap.result });
    renderTable();
  }

  container.querySelectorAll("[data-surf]").forEach((btn) => btn.addEventListener("click", () => setSurface(btn.dataset.surf)));
  container.querySelector("[data-jump-realbook]").addEventListener("click", () => setSurface("real"));
  container.querySelectorAll("[data-exp-id]").forEach((btn) => btn.addEventListener("click", () => loadExp(btn.dataset.expId)));
  container.querySelector("[data-record-row]").addEventListener("click", recordCurrent);
  container.querySelector("[data-clear-rows]").addEventListener("click", () => { actions.clearLabRows(); renderTable(); });
  container.querySelector("[data-copy-csv]").addEventListener("click", (e) => {
    const csv = ["实验,条件参数,测量结果", ...state.labRows.map((r) => `${r.code},"${r.param}","${r.result}"`)].join("\n");
    navigator.clipboard?.writeText(csv).catch(() => {});
    const b = e.currentTarget; b.textContent = "已复制 ✓"; setTimeout(() => { b.textContent = "复制 CSV"; }, 1400);
  });

  renderTable();
  loadExp(activeExpId);
  setSurface(realBookOpen ? "real" : "hairline");

  return () => { if (stageCleanup) stageCleanup(); };
}
