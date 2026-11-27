/**
 * Continuous Abstract ↔ Real Geometric Aperture Engine
 *
 * Replaces cheap opacity crossfades with physical geometric reveals:
 *   - "wireframe": Pure Hairline monochrome vector (split = 0)
 *   - "curtain":   Draggable Hairline caliper seam peeling back wireframe to reveal real HAIZ layer
 *   - "loupe":     Cursor-tracking circular Hairline optical lens exposing real HAIZ directly under pointer
 *   - "real":      Full unobstructed real HAIZ world (split = 1) — zero forced animation delay
 */

export function mountRealityAperture({
  hostEl,
  wireEl,
  realEl,
  initialMode = "curtain",
  initialSplit = 0.52,
  onChange,
}) {
  const HL = window.HL;
  const bag = HL.disposer();

  let mode = initialMode; // wireframe | curtain | loupe | real
  const splitSp = HL.spring(initialSplit, { k: 180, c: 22, m: 1, eps: 0.002 });
  const loupeX = HL.spring(0.5, { k: 220, c: 24, m: 1, eps: 0.002 });
  const loupeY = HL.spring(0.5, { k: 220, c: 24, m: 1, eps: 0.002 });
  const loupeR = HL.spring(0, { k: 190, c: 21, m: 1, eps: 0.2 });

  // Create caliper curtain bar + optical loupe reticle overlay
  const curtainBar = document.createElement("div");
  curtainBar.className = "aperture-bar";
  curtainBar.setAttribute("role", "slider");
  curtainBar.setAttribute("aria-label", "拖动几何显影幕切换线稿与真实校园");
  curtainBar.setAttribute("aria-valuemin", "0");
  curtainBar.setAttribute("aria-valuemax", "100");
  curtainBar.innerHTML = `
    <div class="aperture-line"></div>
    <div class="aperture-knob" title="左右拖动揭露真实校园">
      <span>◂</span><i class="aperture-dot"></i><span>▸</span>
    </div>
    <span class="aperture-tag left mono">HAIRLINE 线稿</span>
    <span class="aperture-tag right mono">REAL HAIZ 实景</span>
  `;

  const loupeRing = document.createElement("div");
  loupeRing.className = "aperture-loupe-ring";
  loupeRing.innerHTML = `<span class="mono">OPTICAL LOUPE</span>`;

  hostEl.appendChild(curtainBar);
  hostEl.appendChild(loupeRing);

  let draggingCurtain = false;
  let pointerInside = false;

  function applyGeometry() {
    const s = HL.clamp(splitSp.x, 0, 1);
    const pct = (s * 100).toFixed(2);
    const invPct = ((1 - s) * 100).toFixed(2);

    if (mode === "wireframe") {
      realEl.style.clipPath = "inset(0 0 0 100%)";
      wireEl.style.clipPath = "inset(0 0 0 0)";
      wireEl.style.pointerEvents = "auto";
      realEl.style.pointerEvents = "none";
      curtainBar.classList.remove("is-show");
      loupeRing.classList.remove("is-show");
    } else if (mode === "real") {
      realEl.style.clipPath = "inset(0 0 0 0)";
      wireEl.style.clipPath = "inset(0 100% 0 0)";
      wireEl.style.pointerEvents = "none";
      realEl.style.pointerEvents = "auto";
      curtainBar.classList.remove("is-show");
      loupeRing.classList.remove("is-show");
    } else if (mode === "curtain") {
      // Left side (0 .. 1-s): Hairline vector; Right side (1-s .. 1): Real HAIZ
      // So split=0 => 100% Hairline, split=1 => 100% Real!
      const cutX = ((1 - s) * 100).toFixed(2);
      realEl.style.clipPath = `inset(0 0 0 ${cutX}%)`;
      wireEl.style.clipPath = `inset(0 ${pct}% 0 0)`;
      wireEl.style.pointerEvents = s < 0.5 ? "auto" : "none";
      realEl.style.pointerEvents = s >= 0.5 ? "auto" : "none";
      curtainBar.style.left = `${cutX}%`;
      curtainBar.setAttribute("aria-valuenow", String(Math.round(s * 100)));
      curtainBar.classList.add("is-show");
      loupeRing.classList.remove("is-show");
    } else if (mode === "loupe") {
      const r = Math.max(0, loupeR.x);
      const lx = (loupeX.x * 100).toFixed(2);
      const ly = (loupeY.x * 100).toFixed(2);
      realEl.style.clipPath = `circle(${r.toFixed(1)}px at ${lx}% ${ly}%)`;
      wireEl.style.clipPath = "inset(0 0 0 0)";
      wireEl.style.pointerEvents = "auto";
      realEl.style.pointerEvents = "none";
      curtainBar.classList.remove("is-show");
      loupeRing.classList.toggle("is-show", r > 8);
      loupeRing.style.left = `${lx}%`;
      loupeRing.style.top = `${ly}%`;
      loupeRing.style.width = `${(r * 2).toFixed(1)}px`;
      loupeRing.style.height = `${(r * 2).toFixed(1)}px`;
    }
  }

  const board = HL.register(hostEl, (dt) => {
    let m = false;
    if (HL.stepS(splitSp, dt)) m = true;
    if (HL.stepS(loupeX, dt)) m = true;
    if (HL.stepS(loupeY, dt)) m = true;
    if (HL.stepS(loupeR, dt)) m = true;
    applyGeometry();
    return m;
  });
  bag.add(board.unregister);

  // Curtain drag interaction (works on desktop mouse and mobile touch!)
  const updateFromClientX = (clientX) => {
    const rect = hostEl.getBoundingClientRect();
    if (!rect.width) return;
    const cutNorm = HL.clamp((clientX - rect.left) / rect.width, 0.04, 0.96);
    const nextSplit = 1 - cutNorm;
    splitSp.t = nextSplit;
    if (draggingCurtain) {
      splitSp.x = nextSplit;
      splitSp.v = 0;
    }
    board.wake();
    onChange?.({ mode, split: nextSplit });
  };

  curtainBar.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    draggingCurtain = true;
    curtainBar.classList.add("is-dragging");
    curtainBar.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });
  curtainBar.addEventListener("pointermove", (e) => {
    if (!draggingCurtain) return;
    e.stopPropagation();
    updateFromClientX(e.clientX);
  });
  const endDrag = (e) => {
    if (!draggingCurtain) return;
    draggingCurtain = false;
    curtainBar.classList.remove("is-dragging");
    try { curtainBar.releasePointerCapture(e.pointerId); } catch {}
  };
  curtainBar.addEventListener("pointerup", endDrag);
  curtainBar.addEventListener("pointercancel", endDrag);

  // Optical Loupe pointer tracking
  const onHostMove = (e) => {
    if (mode !== "loupe") return;
    const rect = hostEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerInside = true;
    loupeX.t = HL.clamp((e.clientX - rect.left) / rect.width, 0.05, 0.95);
    loupeY.t = HL.clamp((e.clientY - rect.top) / rect.height, 0.05, 0.95);
    loupeR.t = Math.min(138, Math.max(84, rect.width * 0.19));
    board.wake();
  };
  const onHostLeave = () => {
    pointerInside = false;
    if (mode === "loupe") {
      // Rest gently centered at smaller inspection radius so user sees what Loupe does!
      loupeX.t = 0.52;
      loupeY.t = 0.48;
      loupeR.t = 74;
      board.wake();
    }
  };
  hostEl.addEventListener("pointermove", onHostMove);
  hostEl.addEventListener("pointerdown", onHostMove);
  hostEl.addEventListener("pointerleave", onHostLeave);
  bag.add(() => {
    hostEl.removeEventListener("pointermove", onHostMove);
    hostEl.removeEventListener("pointerdown", onHostMove);
    hostEl.removeEventListener("pointerleave", onHostLeave);
    curtainBar.remove();
    loupeRing.remove();
  });

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === "wireframe") {
      splitSp.t = 0;
      loupeR.t = 0;
    } else if (mode === "real") {
      splitSp.t = 1;
      loupeR.t = 0;
    } else if (mode === "curtain") {
      if (splitSp.t < 0.12 || splitSp.t > 0.88) splitSp.t = 0.54;
      loupeR.t = 0;
    } else if (mode === "loupe") {
      loupeR.t = pointerInside ? 120 : 88;
    }
    board.wake();
    onChange?.({ mode, split: splitSp.t });
  }

  function setSplit(val) {
    const v = HL.clamp(val, 0, 1);
    splitSp.t = v;
    if (mode === "wireframe" && v > 0.05) mode = "curtain";
    if (mode === "real" && v < 0.95) mode = "curtain";
    board.wake();
    onChange?.({ mode, split: v });
  }

  setMode(initialMode);
  applyGeometry();

  return {
    setMode,
    setSplit,
    getState: () => ({ mode, split: splitSp.t }),
    destroy: bag.dispose,
  };
}
