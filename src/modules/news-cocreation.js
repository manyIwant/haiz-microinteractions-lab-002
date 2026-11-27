/**
 * Module 04 · 校园资讯与青春共创 (Riffle Twin-Leaf Tray + Real Campus Photography Reveal)
 *
 * Keeps Lab 001's silky Hairline Riffle tray (twin-leaf co-creation notches + distance-staggered
 * 700ms ease-out tweens), and pairs every folio with its authentic Hainan Middle School photograph
 * revealed through a crisp diagonal crease wipe, plus live persisted twin-leaf co-creation relays.
 */

import { CHRONICLE_FOLIOS } from "../data/haiz-real-data.js";

export function mountNewsCoCreation({ container, state, actions, payload = {} }) {
  const HL = window.HL;
  const bag = HL.disposer();
  const N = CHRONICLE_FOLIOS.length;
  const ordered = CHRONICLE_FOLIOS.slice().reverse();

  let selectedId = payload.folioId || CHRONICLE_FOLIOS[0].id;
  let stag = 42;

  container.innerHTML = `
    <div class="mod-grid module-enter">
      <div class="plate-card">
        <div class="plate-header">
          <div>
            <div class="plate-eyebrow">04 / RIFFLE FOLIOS + REAL PHOTO · 校园实录与双叶共创</div>
            <h2 class="plate-title">单叶实录、双叶凹口开放接力，选中即显影真实校园影像</h2>
          </div>
          <span class="crumb-badge mono">7 folios · real photos</span>
        </div>

        <div class="stage-shell">
          <span class="stage-tag left mono">haiz-folio · sweep or click</span>
          <span class="stage-tag right mono" data-folio-read>folio 01</span>
          <div data-folio-stage></div>
        </div>

        <div class="stage-controls">
          <div class="control-group">
            <span class="control-label">翻页错峰</span>
            <input type="range" class="hl-range" data-f-stag min="0" max="90" step="1" value="42" />
            <span class="mono" style="font-size:11px" data-f-stagv>42ms</span>
          </div>
          <div class="seg-pills" data-folio-pills>
            ${CHRONICLE_FOLIOS.map((f) => `<button class="seg-pill ${f.id === selectedId ? "is-active" : ""}" data-fid="${f.id}">#${f.num}</button>`).join("")}
          </div>
        </div>
      </div>

      <div class="plate-card">
        <div class="ledger-body" data-folio-reader></div>
      </div>
    </div>
  `;

  const stageEl = container.querySelector("[data-folio-stage]");
  const readEl = container.querySelector("[data-folio-read]");
  const stagRange = container.querySelector("[data-f-stag]");
  const stagVal = container.querySelector("[data-f-stagv]");
  const readerEl = container.querySelector("[data-folio-reader]");

  stageEl.setAttribute("data-hairline", "haiz-folio-002");
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stageEl);

  const W = 82, H = 52, G = 15, TH = 7, TK = 1.4;
  const REST = -13, BACK = -24, FWD = 19, LIFT = 15;
  const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 19, WR = 6, WT = 2.4;
  const TABS = [8, 52, 30, 8, 50, 30, 10];
  const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

  const C = HL.Cam(45, 0.5, 1.6);
  HL.fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT]], 200, 166);
  const P = HL.proj(C), front = HL.facing(C);
  const outer = HL.rrect(X0, Y0, X1, Y1, WR, 6), inner = HL.rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);

  const g = HL.mk("g", {}, svg);
  HL.reflect(svg, g, P, front, outer, 0, 13);
  HL.mk("path", { d: HL.poly(HL.hull(HL.ringAt(P, outer, 0).concat(HL.ringAt(P, outer, WH)))), class: "sil" }, g);
  HL.mk("path", { d: HL.poly(HL.ringAt(P, inner, WH)), class: "nf" }, g);
  HL.mk("path", { d: HL.open(HL.ringAt(P, HL.run(inner, (q) => !front(q)), 2.5)), class: "nf lo" }, g);

  function folioShape(t0, twin) {
    if (!twin) {
      return HL.fillet(
        [[0, 0], [W, 0], [W, H], [t0 + 22, H], [t0 + 22, H + TH], [t0, H + TH], [t0, H], [0, H]],
        [1, 1, 3, 1.8, 2.4, 2.4, 1.8, 3],
      );
    }
    return HL.fillet(
      [[0, 0], [W, 0], [W, H], [t0 + 26, H], [t0 + 26, H + TH], [t0 + 14.5, H + TH], [t0 + 13, H + 3], [t0 + 11.5, H + TH], [t0, H + TH], [t0, H], [0, H]],
      [1, 1, 3, 1.8, 2.2, 1.6, 1.2, 1.6, 2.2, 1.8, 3],
    );
  }

  function pose(i, t0, twin, shape, th, lift) {
    const yb = i * G, s = Math.sin(HL.rad(th)), c = Math.cos(HL.rad(th));
    const w = (u, v) => P(u, yb + v * s, v * c + lift);
    const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
    const dots = twin
      ? [w(t0 + 6, H + TH * 0.56), w(t0 + 20, H + TH * 0.56)]
      : [w(t0 + 7, H + TH * 0.52), w(t0 + 15, H + TH * 0.52)];
    return {
      back: HL.poly(shape.map((p) => wb(p[0], p[1]))),
      face: HL.poly(shape.map((p) => w(p[0], p[1]))),
      head: HL.seg(w(6, H - 10), w(W - 6, H - 10)),
      rules: [H - 18, H - 26, H - 34].map((v) => HL.seg(w(6, v), w(W - 14, v))).join(""),
      dots,
    };
  }

  const cards = ordered.map((f, i) => {
    const t0 = TABS[i % TABS.length];
    const shape = folioShape(t0, f.twin);
    const grp = HL.mk("g", {}, g);
    const back = HL.mk("path", { class: "lo" }, grp), face = HL.mk("path", { class: "sil" }, grp);
    const head = HL.mk("path", { class: "nf" }, grp), rules = HL.mk("path", { class: "nf lo" }, grp);
    const dots = [HL.mk("circle", { r: 1.15, class: "dot m" }, grp), HL.mk("circle", { r: 1.15, class: "dot off" }, grp)];
    return { ...f, i, t0, shape, back, face, head, rules, dots, a: HL.tween(REST), z: HL.tween(0), lastA: NaN, lastZ: NaN };
  });

  const iF = LR(HL.ringAt(P, HL.run(inner, front), WH));
  const oT = LR(HL.ringAt(P, HL.run(outer, front), WH));
  const oB = LR(HL.ringAt(P, HL.run(outer, front), 0));
  const hx = (X0 + X1) / 2, onF = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  HL.mk("path", { d: HL.poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  HL.mk("path", { d: HL.open(oT), class: "nf lo" }, g);
  HL.mk("path", { d: HL.open(iF), class: "nf" }, g);
  HL.mk("path", { d: HL.open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);
  HL.mk("path", { d: HL.poly(onF(HL.rrect(hx - 12, 6, hx + 12, 12, 3, 5))), class: "nf" }, g);

  const top = (i) => P(W / 2, i * G + H * Math.sin(HL.rad(REST)), H * Math.cos(HL.rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];
  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const s = (qx * ex[1] - qy * ex[0]) / det, r = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(r) > HALF || s < -0.5 || s > N + 0.6) return -1;
    return HL.clamp(Math.round(s), 0, N - 1);
  }

  let activeIdx = cards.findIndex((c) => c.id === selectedId);
  if (activeIdx < 0) activeIdx = N - 1;
  let hoverIdx = -1;

  function applyTarget(a) {
    const now = performance.now();
    const target = a >= 0 ? a : activeIdx;
    cards.forEach((cd, i) => {
      const delay = Math.abs(i - target) * stag;
      const th = i < target ? BACK : i > target ? FWD : 0;
      const z = i === target ? LIFT : 0;
      HL.tset(cd.a, th, now, delay);
      HL.tset(cd.z, z, now, delay);
    });
    readEl.textContent = `folio ${cards[target].num}`;
    B.wake();
  }

  const B = HL.register(stageEl, (_dt, now) => {
    let moving = false;
    const hiIdx = hoverIdx >= 0 ? hoverIdx : activeIdx;
    cards.forEach((cd, i) => {
      const th = HL.tval(cd.a, now), lz = HL.tval(cd.z, now);
      if (th !== cd.lastA || lz !== cd.lastZ) {
        cd.lastA = th; cd.lastZ = lz;
        const q = pose(i, cd.t0, cd.twin, cd.shape, th, lz);
        cd.back.setAttribute("d", q.back);
        cd.face.setAttribute("d", q.face);
        cd.head.setAttribute("d", q.head);
        cd.rules.setAttribute("d", q.rules);
        cd.dots.forEach((el, k) => HL.place(el, q.dots[k]));
      }
      const hi = i === hiIdx;
      cd.face.classList.toggle("hi", hi);
      cd.head.classList.toggle("hi", hi);
      cd.dots[0].setAttribute("class", hi ? "dot" : "dot m");
      cd.dots[1].setAttribute("class", cd.twin ? (hi ? "dot" : "dot m") : "dot off");
      if (!HL.tdone(cd.a, now) || !HL.tdone(cd.z, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  function renderReader(folio) {
    const saved = state.saved.some((s) => s.id === folio.id);
    const userRelays = state.relays[folio.id] || [];
    const allRelays = [...(folio.relays || []), ...userRelays];

    readerEl.innerHTML = `
      <div class="ledger-kicker">
        <span class="plate-eyebrow">#${folio.num} · ${folio.kindLabel} · ${folio.date}</span>
        <button class="btn-hairline ${saved ? "is-active" : ""}" data-save-folio>
          ${saved ? "✓ 已在课桌" : "+ 收藏到课桌"}
        </button>
      </div>
      <div class="media-reveal-card folio-wipe-enter" style="height:165px">
        <img src="${folio.photo}" alt="${folio.title}" />
        <div class="media-reveal-overlay">
          <span class="mono">${folio.place}</span>
          <span>${folio.kindLabel}</span>
        </div>
      </div>
      <div>
        <h3 class="ledger-h2">${folio.title}</h3>
        <div class="ledger-en">${folio.author} · ${folio.place}</div>
      </div>
      <p class="ledger-p" style="color:var(--ink)">${folio.summary}</p>
      <p class="ledger-p">${folio.body}</p>
      <div class="tag-row">${folio.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div>

      ${folio.twin ? `
        <div style="border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="plate-eyebrow">双叶接力记录 (${allRelays.length})</span>
            <span class="mono" style="font-size:10px;color:var(--muted)">本地原型草稿</span>
          </div>
          ${allRelays.map((r) => `
            <div style="padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--surface-subtle)">
              <div class="mono" style="font-size:10.5px;color:var(--muted);margin-bottom:2px">${r.by} · ${r.time}</div>
              <div style="font-size:12.5px;color:var(--ink)">${r.note}</div>
            </div>
          `).join("")}
          <form data-relay-form style="display:flex;flex-direction:column;gap:7px">
            <textarea class="hl-textarea" data-relay-input placeholder="写下一句观察、三行短诗或算法思路，接力到这片双叶档案…"></textarea>
            <div style="display:flex;justify-content:flex-end">
              <button type="submit" class="btn-primary">接力一叶 →</button>
            </div>
          </form>
        </div>
      ` : ""}

      <div class="provenance-note">来源标注：${folio.provenance}</div>
    `;

    readerEl.querySelector("[data-save-folio]").addEventListener("click", () => {
      actions.toggleSaved({
        id: folio.id,
        title: folio.title,
        kind: folio.kindLabel,
        module: "news",
        payload: { folioId: folio.id },
      });
      renderReader(folio);
    });

    const form = readerEl.querySelector("[data-relay-form]");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector("[data-relay-input]");
        const text = input.value.trim();
        if (!text) return;
        actions.addRelay(folio.id, { by: "我（本地草稿）", time: `第 ${allRelays.length + 1} 叶`, note: text });
        renderReader(folio);
      });
    }

    actions.setContext({
      message: `档案 #${folio.num}「${folio.title}」 · 已匹配 HAIZ 真实校园实拍影像`,
      actions: [
        { label: "查看真实校园地图", module: "map" },
        { label: "进入榄仁入画", module: "ruhua" },
      ],
    });
  }

  function selectFolio(id) {
    selectedId = id;
    activeIdx = Math.max(0, cards.findIndex((c) => c.id === id));
    container.querySelectorAll("[data-fid]").forEach((b) => b.classList.toggle("is-active", b.dataset.fid === id));
    applyTarget(activeIdx);
    renderReader(cards[activeIdx]);
  }

  bag.add(HL.pointer(stageEl, {
    move: (p) => { const h = hit(p); if (h !== hoverIdx) { hoverIdx = h; applyTarget(h >= 0 ? h : activeIdx); } },
    down: (p) => { const h = hit(p); if (h >= 0) selectFolio(cards[h].id); },
    leave: () => { hoverIdx = -1; applyTarget(activeIdx); },
  }));

  stagRange.addEventListener("input", () => { stag = Number(stagRange.value); stagVal.textContent = `${stag}ms`; });
  container.querySelectorAll("[data-fid]").forEach((btn) => btn.addEventListener("click", () => selectFolio(btn.dataset.fid)));

  selectFolio(selectedId);
  return () => bag.dispose();
}
