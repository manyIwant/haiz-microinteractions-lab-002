/**
 * Module 00 · 「001 ↔ 002 进化对照实验室」 (Direct Interactive A/B Verification Bench)
 *
 * Explicitly contrasts Lab 001 vs Lab 002 across all four user-specified dimensions:
 * 1. Hover Kinetics & Fast-Sweep Interruption / Reversal (Live Side-by-Side Strips + 60Hz Stress Test)
 * 2. Continuous Hover → Press → Active Curve Telemetry (Real-time Spring Displacement Oscilloscope)
 * 3. Abstract Hairline White-Model ↔ Real HAIZ Campus Reveal (Draggable Curtain + Optical Loupe)
 * 4. Desktop Mouse vs Mobile Single-Gesture Touch-Scrub Strategy Table
 */

import { mountLab001BaselineIcon, mountMuseIcon } from "../engine/muse-icons.js";
import { mountRealityAperture } from "../engine/reality-aperture.js";

const COMPARE_IDS = [
  { id: "map", label: "地图" },
  { id: "chronicle", label: "年轮" },
  { id: "lab", label: "实验" },
  { id: "news", label: "共创" },
  { id: "search", label: "检索" },
  { id: "system", label: "原件" },
];

export function mountCompareLab({ container, actions }) {
  const HL = window.HL;
  const bag = HL.disposer();

  container.innerHTML = `
    <div class="mod-stack module-enter">
      <!-- Header Summary -->
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">00 / EXPERIMENT 001 ↔ 002 DIFF · 动效精修与真实校园揭露对照台</div>
            <h2 class="plate-title">从抽象线稿走向真实校园：四项核心升级的现场可测对比</h2>
          </div>
          <button class="btn-primary" data-run-stress>模拟快速扫过与中途反转 (压力测试)</button>
        </div>
        <div class="ledger-body" style="padding:14px 16px">
          <p class="ledger-p">
            Experiment 002 完整保留 001 的折痕骨架与 Hairline 原生引擎，并在 <strong>悬停几何演化、快速扫过打断/反转、悬停-按下-激活单一连续物理轨迹、真实 HAIZ 资产几何显影与移动端单手横滑</strong> 五个维度实现跨越式精修。下方全部面板均可直接操作对比。
          </p>
        </div>
      </div>

      <!-- Contrast 01 & 02: Side-by-side Hover / Sweep / Interrupt / Click Curve -->
      <div class="compare-two-col">
        <div class="plate-card">
          <div class="plate-header">
            <div>
              <div class="plate-eyebrow">LAB 001 BASELINE · 单弹簧静态切态</div>
              <h3 class="plate-title">旧版 001：无邻域耦合、悬停与激活同值、打断无动量</h3>
            </div>
            <span class="chip mono" data-st-001>rest</span>
          </div>
          <div class="compare-dock-stage">
            <div class="compare-strip" data-strip-001></div>
            <p class="compare-note">悬停直接跳至 target=1，点击无下压蓄力与二阶展开；快速扫过各图标彼此孤立。</p>
          </div>
        </div>

        <div class="plate-card" style="border-color:var(--ink)">
          <div class="plate-header">
            <div>
              <div class="plate-eyebrow">LAB 002 MUSE CONTINUOUS · 统一连续状态机</div>
              <h3 class="plate-title">新版 002：静息(0)→悬停(0.64)→按压(0.46)→激活(1.0)</h3>
            </div>
            <span class="crumb-badge mono" data-st-002>rest</span>
          </div>
          <div class="compare-dock-stage">
            <div class="compare-strip is-v2" data-strip-002>
              <div class="compare-halo" data-cmp-halo></div>
            </div>
            <p class="compare-note">自带 Muse 式 45° 镜片翻转 / 3D 翻页 / 四形交错翻转 + 速度方向冲量 + 邻位微倾 + 零跳跃打断反转。</p>
          </div>
        </div>
      </div>

      <!-- Live 60fps Displacement Oscilloscope -->
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">LIVE SPRING OSCILLOSCOPE · 实时连续运动曲线示波器</div>
            <h3 class="plate-title">悬停与点击共用一条物理曲线（浅灰虚线 = 001，实线 = 002 morph，绿线 = 002 kinetic 动量）</h3>
          </div>
          <div class="control-group">
            <button class="btn-hairline" data-sim-click>演示「悬停 → 按下 → 激活」连续衔接</button>
          </div>
        </div>
        <div style="padding:12px 16px">
          <canvas class="compare-scope-canvas" data-scope width="960" height="148"></canvas>
        </div>
      </div>

      <!-- Contrast 03: Abstract Hairline ↔ Real HAIZ Geometric Aperture -->
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">CONTRAST 03 · 抽象白模 ↔ 真实校园资产（非简单透明度淡入）</div>
            <h3 class="plate-title">拖动折痕拉幕或切换光学透视镜：Hairline 线稿直接剥离出真实海中建筑与榄仁树</h3>
          </div>
          <div class="seg-pills" data-cmp-ap>
            <button class="seg-pill is-active" data-ap="curtain">折痕拉幕</button>
            <button class="seg-pill" data-ap="loupe">光学透视镜</button>
            <button class="seg-pill" data-ap="real">全实景</button>
          </div>
        </div>
        <div class="aperture-stage" style="height:340px" data-cmp-host>
          <div class="aperture-layer aperture-real" data-cmp-real>
            <img class="era-real-photo" src="./assets/renders/oblique_ne.jpg" alt="海南中学一号教学楼 Blender Phase-2 真实材质渲染" />
            <div class="era-photo-meta">
              <span class="mono">LAB 002 · REAL HAIZ</span>
              <span>Blender Phase-2 实景体量 · 红瓦门廊 · 太湖石 · 大叶榄仁树</span>
            </div>
          </div>
          <div class="aperture-layer aperture-wire" data-cmp-wire>
            <span class="stage-tag left mono">LAB 001 · ABSTRACT HAIRLINE</span>
            <span class="stage-tag right mono">pure monochrome vector</span>
            <div class="wire-stage-fit" data-cmp-svg-host></div>
          </div>
        </div>
      </div>

      <!-- Contrast 04: Full Matrix (Desktop & Mobile) -->
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">CONTRAST 04 · 001 vs 002 工程对照与移动端触屏方案</div>
            <h3 class="plate-title">不强迫双击、不靠廉价淡入、不拖慢高频直达</h3>
          </div>
        </div>
        <div style="padding:12px 16px;overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr><th>维度</th><th>Experiment 001</th><th>Experiment 002 (当前)</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>悬停与点击关系</strong></td>
                <td>悬停与激活均映射到 <code>1.0</code>，缺少按下蓄力与状态递进</td>
                <td>单一弹簧 <code>0 → 0.64(悬停) → 0.46(按下) → 1.0(激活)</code> 连续演化</td>
              </tr>
              <tr>
                <td><strong>快速扫过与反转</strong></td>
                <td>离开即重置，快速扫过无波纹残影</td>
                <td>速度方向冲量 + <code>sympathy</code> 邻位耦合，保留瞬时速度平滑反向</td>
              </tr>
              <tr>
                <td><strong>校园内容真实度</strong></td>
                <td>以抽象白模 + 文字为主</td>
                <td>复用真实 3D <code>architecture.glb</code> / <code>tree.glb</code>、实拍热区、101 项实验书与《一卷 V4》</td>
              </tr>
              <tr>
                <td><strong>抽象→真实过渡</strong></td>
                <td>无实景揭露层</td>
                <td>折痕拉幕 (<code>clip-path: inset</code>) + 光学透视镜 (<code>circle</code>)，零延迟直达全实景</td>
              </tr>
              <tr>
                <td><strong>移动端等价反馈</strong></td>
                <td>仅点击后短促脉冲，缺少悬停等价预览</td>
                <td><strong>单次点按直接进入</strong>（绝不强迫两次点击）+ <strong>按住底栏横滑磁吸预览，松手即达</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // ==================== Mount A/B Strips ====================
  const strip1 = container.querySelector("[data-strip-001]");
  const strip2 = container.querySelector("[data-strip-002]");
  const halo2 = container.querySelector("[data-cmp-halo]");
  const st1El = container.querySelector("[data-st-001]");
  const st2El = container.querySelector("[data-st-002]");

  const ctrls1 = [], ctrls2 = [];
  let active1 = 0, active2 = 0;

  const haloX = HL.spring(0, { k: 270, c: 25, m: 1, eps: 0.1 });
  const hBoard = HL.register(strip2, (dt) => {
    const m = HL.stepS(haloX, dt);
    halo2.style.transform = `translate3d(${haloX.x.toFixed(1)}px, 0, 0)`;
    return m;
  });
  bag.add(hBoard.unregister);

  COMPARE_IDS.forEach((item, idx) => {
    // 001 button
    const b1 = document.createElement("button");
    b1.className = `cmp-icon-btn ${idx === active1 ? "is-active" : ""}`;
    b1.innerHTML = `<span class="cmp-ic"></span><span class="mono">${item.label}</span>`;
    strip1.appendChild(b1);
    const c1 = mountLab001BaselineIcon(b1.querySelector(".cmp-ic"), item.id);
    c1.setActive(idx === active1);
    ctrls1.push(c1);
    bag.add(() => c1.destroy());

    b1.addEventListener("pointerenter", () => { c1.setHover(true); st1El.textContent = `hover: ${item.label}`; });
    b1.addEventListener("pointerleave", () => { c1.setHover(false); st1El.textContent = "rest"; });
    b1.addEventListener("click", () => {
      active1 = idx;
      ctrls1.forEach((c, i) => c.setActive(i === idx));
      strip1.querySelectorAll(".cmp-icon-btn").forEach((b, i) => b.classList.toggle("is-active", i === idx));
    });

    // 002 button
    const b2 = document.createElement("button");
    b2.className = `cmp-icon-btn ${idx === active2 ? "is-active" : ""}`;
    b2.innerHTML = `<span class="cmp-ic"></span><span class="mono">${item.label}</span>`;
    strip2.appendChild(b2);
    const c2 = mountMuseIcon(b2.querySelector(".cmp-ic"), item.id);
    c2.setActive(idx === active2);
    ctrls2.push(c2);
    bag.add(() => c2.destroy());

    let lastIdx = -1;
    b2.addEventListener("pointerenter", () => {
      const dir = lastIdx < 0 ? 1 : idx >= lastIdx ? 1 : -1;
      lastIdx = idx;
      c2.setHover(true, dir * 1.4);
      ctrls2.forEach((c, i) => c.setSympathy(Math.abs(i - idx) === 1 ? (i - idx) * 0.28 * dir : 0));
      const r = b2.getBoundingClientRect(), pr = strip2.getBoundingClientRect();
      haloX.t = r.left - pr.left;
      halo2.classList.add("is-visible");
      hBoard.wake();
      st2El.textContent = `hover(0.64): ${item.label}`;
    });
    b2.addEventListener("pointerleave", () => {
      c2.setHover(false, 0);
      c2.setPress(false);
    });
    b2.addEventListener("pointerdown", () => { c2.setPress(true); st2El.textContent = `press(0.46): ${item.label}`; });
    b2.addEventListener("pointerup", () => { c2.setPress(false); });
    b2.addEventListener("click", () => {
      active2 = idx;
      ctrls2.forEach((c, i) => c.setActive(i === idx));
      strip2.querySelectorAll(".cmp-icon-btn").forEach((b, i) => b.classList.toggle("is-active", i === idx));
      st2El.textContent = `active(1.0): ${item.label}`;
    });
  });

  strip2.addEventListener("pointerleave", () => {
    halo2.classList.remove("is-visible");
    ctrls2.forEach((c) => c.setSympathy(0));
    st2El.textContent = "rest";
  });

  // ==================== Oscilloscope plotting 001 vs 002 spring curves ====================
  const scope = container.querySelector("[data-scope]");
  const sctx = scope.getContext("2d");
  const hist1 = new Array(180).fill(0);
  const hist2 = new Array(180).fill(0);
  const histK = new Array(180).fill(0);

  let scopeRaf = 0;
  function drawScope() {
    scopeRaf = requestAnimationFrame(drawScope);
    // Sample icon index 4 ("search" — most expressive lens flip!) or whichever is moving most
    let pickIdx = 4;
    let maxActivity = -1;
    ctrls2.forEach((c, i) => {
      const t = c.getTelemetry();
      const act = Math.abs(t.morphV) + Math.abs(t.kinetic) * 2 + (t.state === "hover" || t.state === "press" ? 5 : 0);
      if (act > maxActivity) { maxActivity = act; pickIdx = i; }
    });
    const t1 = ctrls1[pickIdx].getTelemetry();
    const t2 = ctrls2[pickIdx].getTelemetry();
    hist1.push(t1.morph); hist1.shift();
    hist2.push(t2.morph); hist2.shift();
    histK.push(t2.kinetic); histK.shift();

    const w = scope.width, h = scope.height;
    const isDark = document.documentElement.dataset.theme === "dark";
    sctx.clearRect(0, 0, w, h);

    // Baseline guides (0.0, 0.46, 0.64, 1.0)
    sctx.strokeStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
    sctx.lineWidth = 1;
    [0, 0.46, 0.64, 1].forEach((lv) => {
      const y = h - 22 - lv * (h - 44);
      sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(w, y); sctx.stroke();
    });

    const plot = (arr, color, dash = [], scale = 1, offset = 0) => {
      sctx.save();
      sctx.strokeStyle = color;
      sctx.lineWidth = 2;
      sctx.setLineDash(dash);
      sctx.beginPath();
      arr.forEach((v, i) => {
        const x = (i / (arr.length - 1)) * w;
        const y = h - 22 - (v * scale + offset) * (h - 44);
        if (i === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
      });
      sctx.stroke();
      sctx.restore();
    };

    plot(hist1, isDark ? "#6c707c" : "#a3a5ae", [5, 5], 1, 0);
    plot(histK, isDark ? "#74b096" : "#275845", [], 0.32, 0.5);
    plot(hist2, isDark ? "#dde2ec" : "#1d1e21", [], 1, 0);
  }
  drawScope();
  bag.add(() => cancelAnimationFrame(scopeRaf));

  // ==================== Stress Tests ====================
  const timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };
  bag.add(() => timers.forEach(clearTimeout));

  // Fast sweep forward then sudden reversal mid-flight!
  container.querySelector("[data-run-stress]").addEventListener("click", () => {
    const seq = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0];
    seq.forEach((idx, step) => {
      later(() => {
        const dir = step < 6 ? 1 : -1;
        ctrls1.forEach((c, i) => c.setHover(i === idx));
        ctrls2.forEach((c, i) => {
          c.setHover(i === idx, dir * 1.9);
          c.setSympathy(Math.abs(i - idx) === 1 ? (i - idx) * 0.3 * dir : 0);
        });
        const b2 = strip2.querySelectorAll(".cmp-icon-btn")[idx];
        const r = b2.getBoundingClientRect(), pr = strip2.getBoundingClientRect();
        haloX.t = r.left - pr.left;
        halo2.classList.add("is-visible");
        hBoard.wake();
        st2El.textContent = `快速${dir > 0 ? "正向" : "中途反转"} → ${COMPARE_IDS[idx].label}`;
      }, step * 95);
    });
    later(() => {
      ctrls1.forEach((c) => c.setHover(false));
      ctrls2.forEach((c) => { c.setHover(false, 0); c.setSympathy(0); });
      halo2.classList.remove("is-visible");
      st2El.textContent = "零跳跃平滑落定 ✓";
    }, seq.length * 95 + 160);
  });

  // Demonstrate continuous Rest -> Hover -> Press -> Active
  container.querySelector("[data-sim-click]").addEventListener("click", () => {
    const target = 4; // search
    ctrls1[target].setActive(false);
    ctrls2[target].setActive(false);
    later(() => { ctrls1[target].setHover(true); ctrls2[target].setHover(true, 1.5); st2El.textContent = "Phase 1 · Hover (0.64)"; }, 60);
    later(() => { ctrls2[target].setPress(true); st2El.textContent = "Phase 2 · Press Preload (0.46)"; }, 420);
    later(() => { ctrls2[target].setPress(false); ctrls1[target].setActive(true); ctrls2[target].setActive(true); st2El.textContent = "Phase 3 · Active Commit (1.0)"; }, 640);
    later(() => { ctrls1[target].setHover(false); ctrls2[target].setHover(false, 0); }, 980);
  });

  // ==================== Contrast 03: Hairline Wireframe ↔ Real Phase-2 Render ====================
  const cmpHost = container.querySelector("[data-cmp-host]");
  const cmpReal = container.querySelector("[data-cmp-real]");
  const cmpWire = container.querySelector("[data-cmp-wire]");
  const cmpSvgHost = container.querySelector("[data-cmp-svg-host]");

  cmpSvgHost.setAttribute("data-hairline", "cmp-wire");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, cmpSvgHost);
  const C = HL.Cam(45, 0.5, 1.56);
  HL.fit(C, [[-8, -8, -6], [136, 122, -6], [136, -8, -6], [-8, 122, -6], [64, 58, 52]], 200, 168);
  const P = HL.proj(C), front = HL.facing(C);
  const g = HL.mk("g", {}, svg);
  const [pr, pi] = HL.rings(-8, -8, 136, 122, 10, 2.2);
  HL.reflect(svg, g, P, front, pr, -6, 12);
  HL.put(HL.solid(g), HL.prism(P, front, pr, pi, -6, 0));
  [
    [10, 8, 26, 22, 16], [52, 8, 32, 24, 25], [96, 10, 30, 22, 24],
    [11, 42, 26, 26, 5], [46, 43, 40, 18, 22], [98, 42, 26, 20, 19],
    [43, 70, 46, 19, 28, true], [98, 72, 28, 30, 31], [45, 99, 16, 16, 20], [68, 104, 22, 11, 12],
  ].forEach(([x, y, w, d, h, hi]) => {
    const [r, i] = HL.rings(x, y, x + w, y + d, 3.6, 1.4);
    const el = HL.solid(g);
    HL.put(el, HL.prism(P, front, r, i, 0, h));
    if (hi) el.sil.classList.add("hi");
  });

  const cmpAp = mountRealityAperture({
    hostEl: cmpHost,
    wireEl: cmpWire,
    realEl: cmpReal,
    initialMode: "curtain",
    initialSplit: 0.5,
    onChange: ({ mode }) => {
      container.querySelectorAll("[data-cmp-ap] [data-ap]").forEach((b) => b.classList.toggle("is-active", b.dataset.ap === mode));
    },
  });
  bag.add(() => cmpAp.destroy());

  container.querySelectorAll("[data-cmp-ap] [data-ap]").forEach((btn) => {
    btn.addEventListener("click", () => cmpAp.setMode(btn.dataset.ap));
  });

  actions.setContext({
    message: "001 ↔ 002 进化对照：点击「压力测试」观察 60Hz 快速扫过与中途反转的物理曲线差异",
    actions: [
      { label: "进入真实 3D 校园地图", module: "map" },
      { label: "展开真实 101 项实验书", module: "lab", payload: { openRealBook: true } },
    ],
  });

  return () => bag.dispose();
}
