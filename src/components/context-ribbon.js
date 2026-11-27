/**
 * Contextual Intent Ribbon + Personal Desk & Signals Drawer.
 */

export function mountContextAndDesk({ ribbonEl, drawerEl, onNavigate, onClearSignals, onRemoveSaved }) {
  let drawerOpen = false;

  function renderRibbon(context) {
    const actionsHtml = (context.actions || []).map((a, i) => `
      <button class="ribbon-chip" data-rib-act="${i}">${a.label}</button>
    `).join("");

    ribbonEl.innerHTML = `
      <div class="ribbon-left">
        <span class="ribbon-dot"></span>
        <span class="ribbon-text">${context.message}</span>
      </div>
      <div class="ribbon-actions">${actionsHtml}</div>
    `;

    ribbonEl.querySelectorAll("[data-rib-act]").forEach((btn) => {
      const act = context.actions[Number(btn.dataset.ribAct)];
      btn.addEventListener("click", () => {
        if (act.run) act.run();
        else if (act.module) onNavigate(act.module, act.payload || {});
      });
    });
  }

  function renderDrawer(state) {
    const unreadCount = state.signals.filter((s) => s.unread).length;
    drawerEl.innerHTML = `
      <div class="plate-header">
        <div>
          <div class="plate-eyebrow">PERSONAL DESK · 个人课桌</div>
          <h3 class="plate-title">收藏、实验读数与校园信号</h3>
        </div>
        <button class="btn-hairline" data-desk-close>关闭</button>
      </div>
      <div style="flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:18px">
        <section>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span class="plate-eyebrow">实时信号 (${unreadCount} 未读)</span>
            ${unreadCount ? `<button class="btn-hairline" style="height:22px;font-size:11px" data-mark-read>全部已读</button>` : ""}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${state.signals.map((s) => `
              <button class="list-row" style="border:1px solid var(--line);border-radius:9px;align-items:flex-start" data-sig-target="${s.target}">
                <div>
                  <div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">
                    ${s.unread ? `<span class="ribbon-dot"></span>` : ""}
                    <span class="mono" style="font-size:10.5px;color:var(--muted)">${s.tag} · ${s.time}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--ink);line-height:1.45">${s.text}</div>
                </div>
              </button>
            `).join("")}
          </div>
        </section>

        <section>
          <div class="plate-eyebrow" style="margin-bottom:8px">课桌收藏 (${state.saved.length})</div>
          ${state.saved.length ? `
            <div style="display:flex;flex-direction:column;gap:6px">
              ${state.saved.map((it) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:9px">
                  <button style="text-align:left;flex:1;min-width:0" data-saved-open="${it.id}">
                    <div style="font-size:12.5px;font-weight:500;color:var(--ink)">${it.title}</div>
                    <div class="mono" style="font-size:10.5px;color:var(--muted)">${it.kind}</div>
                  </button>
                  <button class="btn-hairline" style="height:24px;font-size:11px" data-saved-del="${it.id}">移出</button>
                </div>
              `).join("")}
            </div>
          ` : `<div style="padding:14px;border:1px dashed var(--line);border-radius:10px;font-size:12px;color:var(--muted)">在地图、校史或资讯中点击「收藏到课桌」，条目会保存在这里。</div>`}
        </section>

        <section>
          <div class="plate-eyebrow" style="margin-bottom:8px">实验记录单 (${state.labRows.length} 条)</div>
          ${state.labRows.length ? `
            <table class="data-table mono">
              <thead><tr><th>实验</th><th>参数</th><th>读数</th></tr></thead>
              <tbody>
                ${state.labRows.slice(-6).map((r) => `<tr><td>${r.code}</td><td>${r.param}</td><td>${r.result}</td></tr>`).join("")}
              </tbody>
            </table>
          ` : `<div style="padding:14px;border:1px dashed var(--line);border-radius:10px;font-size:12px;color:var(--muted)">在「实验手册」中点击记录读数，自动同步至此。</div>`}
        </section>
      </div>
    `;

    drawerEl.querySelector("[data-desk-close]").addEventListener("click", () => setOpen(false));
    const markBtn = drawerEl.querySelector("[data-mark-read]");
    if (markBtn) markBtn.addEventListener("click", () => onClearSignals());
    drawerEl.querySelectorAll("[data-sig-target]").forEach((btn) => {
      btn.addEventListener("click", () => { setOpen(false); onNavigate(btn.dataset.sigTarget); });
    });
    drawerEl.querySelectorAll("[data-saved-open]").forEach((btn) => {
      const found = state.saved.find((s) => s.id === btn.dataset.savedOpen);
      btn.addEventListener("click", () => { if (!found) return; setOpen(false); onNavigate(found.module, found.payload || {}); });
    });
    drawerEl.querySelectorAll("[data-saved-del]").forEach((btn) => {
      btn.addEventListener("click", () => onRemoveSaved(btn.dataset.savedDel));
    });
  }

  function setOpen(next) {
    drawerOpen = !!next;
    drawerEl.classList.toggle("is-open", drawerOpen);
  }

  return { renderRibbon, renderDrawer, toggleDrawer: () => setOpen(!drawerOpen), setOpen, isOpen: () => drawerOpen };
}
