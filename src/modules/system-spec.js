/**
 * Module 06 · Hairline 规范、双时钟与 4 件 Skill 原生校验原件 (System Spec)
 */

const HAIRLINE_RULES = [
  ["01 · hit", "命中区永不移动", "建筑、年轮与档案均基于静息平面 unproj 命中，零闪烁循环。"],
  ["02 · order", "按距离错峰扩散", "delay = |i − a| × 42ms，并在 Lab 002 延伸为相邻图标微倾耦合。"],
  ["03 · reach", "克制边界衰减", "弹簧振幅、光圈半径与视角阻尼均有严格边界夹紧。"],
  ["04 · accent", "仅以亮线作强调", "保持单色笔触秩序，真实色彩仅通过物理显影幕按需揭露。"],
  ["05 · rest", "静息态即构图", "无人操作时呈现清晰建筑层级，零杂乱营销卡片。"],
  ["06 · honesty", "诚实遮挡构造", "按 x+y 由远及近绘制不透明板块；3D 正交相机与 Hairline 45°/30° 同源。"],
  ["07 · cost", "离屏与静止即休眠", "所有图标、胶囊、光圈均汇入 HL.register 单一帧循环。"],
  ["08 · clock", "双时钟分离", "连续输入（悬停/拉幕/拖拽）用弹簧；离散切换用 700ms EASE_LIFT。"],
  ["09 · radius", "圆角去竖棱", "立体以双圆角环凸包构成轮廓与单条暗折痕，优雅衔接写实建筑。"],
  ["10 · quiet", "图形内零文字噪音", "线稿内部无文字标签，真实摄影与热区按需浮现。"],
];

const SKILL_FIGURES = [
  { name: "haiz-campus", title: "01 / 府城校园地形 · haiz-campus", href: "./figures/hairline-haiz-campus.html", metrics: "Frame 43% · Ink 71% · 0 errors", desc: "11 处府城地标弹簧地形，现已作为 Lab 002 真实 3D 校园的线稿上层。" },
  { name: "haiz-rings",  title: "02 / 百年同轴年轮 · haiz-rings",  href: "./figures/hairline-haiz-rings.html",  metrics: "Frame 38% · Ink 83% · 0 errors", desc: "1923–2023 六重年轮断面，现已贯通史料影像与真实《一卷 V4》。" },
  { name: "haiz-folio",  title: "03 / 青春双叶档案 · haiz-folio",  href: "./figures/hairline-haiz-folio.html",  metrics: "Frame 35% · Ink 132% · 0 errors", desc: "双叶凹口共创托盘，现已匹配真实校园实拍与双叶接力。" },
  { name: "haiz-bench",  title: "04 / 物理实验滑轨 · haiz-bench",  href: "./figures/hairline-haiz-bench.html",  metrics: "Frame 33% · Ink 68% · 0 errors", desc: "7 枚弹簧校准棱柱，现已衔接 101 项真实全学科 Experimentarium。" },
];

export function mountSystemSpec({ container, actions }) {
  const HL = window.HL;
  const bag = HL.disposer();

  container.innerHTML = `
    <div class="mod-stack module-enter">
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">06 / ARCHITECTURE · 保留 Lab 001 核心成果 + 真实 HAIZ 资产矩阵</div>
            <h2 class="plate-title">Hairline 双时钟实时验证与 4 件 Skill 校验原件</h2>
          </div>
          <button class="btn-primary" data-clock-pulse>触发同步跃迁</button>
        </div>
        <div style="padding:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
          <div style="border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--surface-subtle)">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <span class="mono" style="font-size:11px;color:var(--ink)">CONTINUOUS · HL.spring(k=100, c=18)</span>
              <span class="mono" style="font-size:11px;color:var(--muted)" data-sp-v>0.00</span>
            </div>
            <div style="height:28px;position:relative;border-radius:7px;background:var(--surface);border:1px solid var(--line)">
              <div data-sp-dot style="position:absolute;top:5px;left:6px;width:16px;height:16px;border-radius:50%;border:1.5px solid var(--ink);background:var(--surface)"></div>
            </div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:8px">用于：Muse 连续图标状态机、折痕显影幕、光学透视镜、3D 相机跟随</div>
          </div>
          <div style="border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--surface-subtle)">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <span class="mono" style="font-size:11px;color:var(--ink)">DISCRETE · HL.tween(700ms EASE_LIFT)</span>
              <span class="mono" style="font-size:11px;color:var(--muted)" data-tw-v>0.00</span>
            </div>
            <div style="height:28px;position:relative;border-radius:7px;background:var(--surface);border:1px solid var(--line)">
              <div data-tw-dot style="position:absolute;top:5px;left:6px;width:16px;height:16px;border-radius:4px;background:var(--ink)"></div>
            </div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:8px">用于：年轮年代剖开、双叶档案翻页、折痕抽屉展开</div>
          </div>
        </div>
      </div>

      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">HAIRLINE SKILL VALIDATED ARTIFACTS · 原封保留</div>
            <h3 class="plate-title">四件通过 validate.mjs & look.mjs 校验的 Hairline 原生作品</h3>
          </div>
          <span class="crumb-badge mono">4 / 4 PASS</span>
        </div>
        <div style="padding:16px" class="figures-grid">
          ${SKILL_FIGURES.map((f) => `
            <div style="border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--surface)">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong style="font-size:13.5px;color:var(--ink)">${f.title}</strong>
                <span class="mono" style="font-size:10px;color:var(--accent)">VALIDATED</span>
              </div>
              <p class="ledger-p" style="font-size:12px">${f.desc}</p>
              <div class="mono" style="font-size:10.5px;color:var(--ink-2)">${f.metrics}</div>
              <div><a class="btn-hairline" href="${f.href}" target="_blank" rel="noopener" style="text-decoration:none">打开原生 Bench 演示 ↗</a></div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">HAIRLINE TEN RULES → HAIZ LAB 002</div>
            <h3 class="plate-title">十则工程约束在「抽象 → 真实」系统中的延续</h3>
          </div>
        </div>
        <div style="padding:16px" class="rules-grid">
          ${HAIRLINE_RULES.map(([k, title, desc]) => `
            <div class="rule-card">
              <div class="mono" style="font-size:11px;color:var(--muted);margin-bottom:4px">${k}</div>
              <div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:4px">${title}</div>
              <div style="font-size:12px;color:var(--ink-2);line-height:1.55">${desc}</div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;

  const spDot = container.querySelector("[data-sp-dot]");
  const twDot = container.querySelector("[data-tw-dot]");
  const spV = container.querySelector("[data-sp-v]");
  const twV = container.querySelector("[data-tw-v]");
  const sp = HL.spring(0, { k: 100, c: 18, m: 1, eps: 0.002 });
  const tw = HL.tween(0, 700);
  let dir = 0;

  const board = HL.register(container, (dt, now) => {
    let m = false;
    if (HL.stepS(sp, dt)) m = true;
    const tv = HL.tval(tw, now);
    if (!HL.tdone(tw, now)) m = true;
    spDot.style.left = `calc(6px + ${(sp.x * 100).toFixed(2)}% - ${(sp.x * 28).toFixed(1)}px)`;
    twDot.style.left = `calc(6px + ${(tv * 100).toFixed(2)}% - ${(tv * 28).toFixed(1)}px)`;
    spV.textContent = sp.x.toFixed(2);
    twV.textContent = tv.toFixed(2);
    return m;
  });
  bag.add(board.unregister);

  container.querySelector("[data-clock-pulse]").addEventListener("click", () => {
    dir = dir ? 0 : 1;
    sp.t = dir;
    HL.tset(tw, dir, performance.now(), 0);
    board.wake();
  });

  actions.setContext({
    message: "完整保留 Lab 001 原生 Hairline 引擎与 4 件 Skill 原件，并无缝承接真实 HAIZ 资产",
    actions: [
      { label: "打开 001↔002 对照", module: "compare" },
      { label: "返回真实校园地图", module: "map" },
    ],
  });

  return () => bag.dispose();
}
