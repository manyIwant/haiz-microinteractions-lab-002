/**
 * HAIZ Lab 002 · Muse-Inspired Unified Continuous Icon Physics Engine
 *
 * Key upgrades over Lab 001 (studied frame-by-frame at 10fps from Muse recording):
 * 1. SINGLE CONTINUOUS STATE CURVE (`morph`):
 *    Rest (0.0) ↔ Hover Anticipation (0.62) ↔ Pointer-Down Preload (0.46) ↔ Active Committed (1.0).
 *    Hover and Click are points on ONE unified spring trajectory — never two disconnected animations.
 * 2. DIRECTIONAL MOMENTUM & SEAMLESS INTERRUPTION (`kinetic` spring):
 *    Brushing rapidly across icons imparts velocity-proportional directional impulses so 3–4 icons
 *    form a propagating living ripple trail simultaneously; reversing direction mid-flight smoothly
 *    conserves momentum with zero jump or keyframe reset.
 * 3. ADJACENT NEIGHBOR COUPLING (`sympathy` spring):
 *    Hovering item i induces a subtle distance-staggered sympathetic micro-lean on i-1 and i+1.
 * 4. BESPOKE 3D-PROJECTED GEOMETRIC MORPHS:
 *    - search:    Muse-signature 45°-axis 3D lens flip into a diagonal needle & elastic open + reticle
 *    - news:      Muse-signature 3D horizontal page-peel fold across spine revealing twin-leaf notch
 *    - map:       2D isometric diamond → 3D extruded building + orbiting corner plinths + roof reticle
 *    - chronicle: concentric tree rings → staggered coaxial terrace + cutaway gap + radial chronometer
 *    - lab:       directional-impulse harmonic pendulum + expanding graduation calipers
 *    - ruhua:     double window shutters parting in 3D perspective + rising pavilion eave & sun dot
 *    - compare:   split wireframe/solid curtain gliding across an isometric diamond
 *    - system:    Muse-signature 4 primitives (△ □ ○ ◇) performing staggered axial 3D flips
 *    - desk:      hinged architectural folio flaps opening outward to lift saved beacon
 *
 * Also exports `mountLab001BaselineIcon` so Module 00 (001 ↔ 002 Compare Lab) can run live A/B tests.
 */

const NS = "http://www.w3.org/2000/svg";

function createSvg(host, cls = "sem-icon") {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 28 28");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add(cls);
  host.replaceChildren(svg);
  const mk = (tag, attrs = {}, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent.appendChild(el);
    return el;
  };
  return { svg, mk };
}

/**
 * Lab 002 Muse Continuous Icon Engine
 */
export function mountMuseIcon(host, id) {
  const HL = window.HL;
  const { svg, mk } = createSvg(host, "sem-icon");

  const st = { hover: false, press: false, active: false };

  // Unified continuous geometric evolution: 0 (rest) -> 0.62 (hover) -> 0.46 (press) -> 1.0 (active)
  const morph = HL.spring(0, { k: 210, c: 20, m: 1, eps: 0.0015 });
  // Underdamped kinetic phase impulse for Muse-style directional follow-through & fast-sweep wave
  const kinetic = HL.spring(0, { k: 155, c: 12.5, m: 1, eps: 0.002 });
  // Sympathetic neighbor coupling (-1..1)
  const sympathy = HL.spring(0, { k: 145, c: 17, m: 1, eps: 0.002 });
  // Secondary phase counter for staggered internal layers
  const lag = HL.spring(0, { k: 120, c: 16, m: 1, eps: 0.002 });

  const rootG = mk("g", {});
  let drawFn;

  if (id === "map") {
    // 2D diamond -> 3D extruded main block -> secondary side plinths & roof beacon on active
    const sideBlock = mk("path", { class: "ic-lo" }, rootG);
    const base = mk("path", { class: "ic-lo" }, rootG);
    const wallL = mk("path", { class: "ic-edge" }, rootG);
    const wallR = mk("path", { class: "ic-edge" }, rootG);
    const roof = mk("path", { class: "ic-hi" }, rootG);
    const cross = mk("path", { class: "ic-lo" }, rootG);
    const dot = mk("circle", { r: 1.25, class: "ic-dot" }, rootG);

    drawFn = (m, k, l) => {
      const h = Math.max(0, m * 6.8 + k * 0.45);
      const y0 = 15.8 + m * 2.6;
      const rx = 8.4 - m * 0.5, ry = 4.3;
      const ty = y0 - h;
      base.setAttribute("d", `M14 ${y0 - ry} L${14 + rx} ${y0} L14 ${y0 + ry} L${14 - rx} ${y0} Z`);
      roof.setAttribute("d", `M14 ${ty - ry} L${14 + rx} ${ty} L14 ${ty + ry} L${14 - rx} ${ty} Z`);
      wallL.setAttribute("d", h > 0.25 ? `M${14 - rx} ${ty} L${14 - rx} ${y0} L14 ${y0 + ry} L14 ${ty + ry}` : "");
      wallR.setAttribute("d", h > 0.25 ? `M${14 + rx} ${ty} L${14 + rx} ${y0} L14 ${y0 + ry}` : "");
      // Secondary stepped annex emerges continuously between hover (0.55) and active (1.0)
      const annex = Math.max(0, (l - 0.35) / 0.65);
      if (annex > 0.04) {
        const ah = annex * 3.6;
        const ax = 14 + rx + 1.2, ay = y0 - 1.8;
        sideBlock.setAttribute("d", `M${ax - 2.6} ${ay - ah} L${ax} ${ay - 1.4 - ah} L${ax + 2.4} ${ay - ah} L${ax + 2.4} ${ay} L${ax} ${ay + 1.4}`);
      } else {
        sideBlock.setAttribute("d", "");
      }
      const cr = m * 2.4;
      cross.setAttribute("d", cr > 0.3 ? `M${14 - cr} ${ty} L${14 + cr} ${ty}` : "");
      dot.setAttribute("cx", (14 + k * 0.35).toFixed(2));
      dot.setAttribute("cy", ty.toFixed(2));
      dot.setAttribute("r", (0.9 + m * 0.55).toFixed(2));
      dot.style.opacity = String(Math.min(1, 0.28 + m * 0.72));
    };
  } else if (id === "chronicle") {
    // Concentric rings cascade into staggered coaxial strata + radial chronometer dot
    const r0 = mk("ellipse", { cx: 14, cy: 17, rx: 9.4, ry: 4.9, class: "ic-lo" }, rootG);
    const r1 = mk("ellipse", { cx: 14, cy: 16, rx: 6.5, ry: 3.4, class: "ic-edge" }, rootG);
    const r2 = mk("ellipse", { cx: 14, cy: 15, rx: 3.6, ry: 1.9, class: "ic-hi" }, rootG);
    const needle = mk("path", { class: "ic-edge" }, rootG);
    const dot = mk("circle", { r: 1.2, class: "ic-dot" }, rootG);

    drawFn = (m, k, l) => {
      const yBase = 16.2 + m * 2.6;
      const lift1 = m * 3.4 + k * 0.28;
      const lift2 = m * 6.4 + l * 1.4 + k * 0.55;
      r0.setAttribute("cy", yBase.toFixed(2));
      r1.setAttribute("cy", (yBase - lift1).toFixed(2));
      r2.setAttribute("cy", (yBase - lift2).toFixed(2));
      const ang = -0.6 + m * 1.9 + k * 0.45;
      const nx = 14 + Math.cos(ang) * 6.5;
      const ny = (yBase - lift1) + Math.sin(ang) * 3.4;
      needle.setAttribute("d", m > 0.12 ? `M14 ${(yBase - lift2).toFixed(2)} L${nx.toFixed(2)} ${ny.toFixed(2)}` : "");
      dot.setAttribute("cx", (14 + Math.cos(ang) * 3.2 * m).toFixed(2));
      dot.setAttribute("cy", (yBase - lift2 + Math.sin(ang) * 1.5 * m).toFixed(2));
    };
  } else if (id === "lab") {
    // Precision pendulum frame + velocity-coupled harmonic bob + expanding calipers
    const beam = mk("path", { class: "ic-edge" }, rootG);
    const cord = mk("path", { class: "ic-lo" }, rootG);
    const bob = mk("circle", { r: 3.0, class: "ic-hi" }, rootG);
    const baseTicks = mk("path", { class: "ic-lo" }, rootG);
    const dot = mk("circle", { r: 1.0, class: "ic-dot" }, rootG);

    drawFn = (m, k, l) => {
      const span = 7.2 + m * 1.6;
      beam.setAttribute("d", `M${(14 - span).toFixed(2)} 7.2 L${(14 + span).toFixed(2)} 7.2`);
      const ang = k * 0.42 + (m - l) * 0.35;
      const len = 9.4 + m * 1.5;
      const bx = 14 + Math.sin(ang) * len;
      const by = 7.2 + Math.cos(ang) * len;
      cord.setAttribute("d", `M14 7.2 L${bx.toFixed(2)} ${by.toFixed(2)}`);
      bob.setAttribute("cx", bx.toFixed(2));
      bob.setAttribute("cy", by.toFixed(2));
      const tw = 4.5 + m * 4.2;
      baseTicks.setAttribute("d", `M${(14 - tw).toFixed(2)} 21.8 L${(14 + tw).toFixed(2)} 21.8 M${(14 - tw).toFixed(2)} 20.6 L${(14 - tw).toFixed(2)} 22.8 M${(14 + tw).toFixed(2)} 20.6 L${(14 + tw).toFixed(2)} 22.8`);
      dot.setAttribute("cx", bx.toFixed(2));
      dot.setAttribute("cy", by.toFixed(2));
      dot.style.opacity = String(Math.min(1, 0.25 + m * 0.75));
    };
  } else if (id === "news") {
    // Muse-signature 3D horizontal page-peel fold revealing twin-leaf co-creation notch!
    const back = mk("path", { class: "ic-lo" }, rootG);
    const body = mk("path", { class: "ic-hi" }, rootG);
    const turningLeaf = mk("path", { class: "ic-hi" }, rootG);
    const line1 = mk("path", { class: "ic-edge" }, rootG);
    const line2 = mk("path", { class: "ic-lo" }, rootG);
    const dot = mk("circle", { r: 1.05, class: "ic-dot" }, rootG);

    drawFn = (m, k) => {
      const lift = m * 1.8;
      // Back stack with twin-leaf notch emerging at top
      const notch = m * 2.2;
      back.setAttribute("d", `M7.2 ${(9.4 - notch).toFixed(2)} L11.5 ${(9.4 - notch).toFixed(2)} L12.8 ${(10.5 - notch * 0.4).toFixed(2)} L14.1 ${(9.4 - notch).toFixed(2)} L19.8 ${(9.4 - notch).toFixed(2)} L19.8 20.4 L7.2 20.4 Z`);
      body.setAttribute("d", `M8.2 ${(9.0 - lift * 0.5).toFixed(2)} L20.4 ${(9.0 - lift * 0.5).toFixed(2)} L20.4 ${(20.2 - lift * 0.3).toFixed(2)} L8.2 ${(20.2 - lift * 0.3).toFixed(2)} Z`);
      // Turning page flap swings from right edge across spine (14.2) using cos(phase)!
      const turnAngle = Math.min(Math.PI, Math.max(0, Math.abs(k) * 0.95 + m * 0.55));
      const leafX = 14.2 + Math.cos(turnAngle) * 6.2;
      const bow = Math.sin(turnAngle) * 2.1;
      if (turnAngle > 0.06) {
        turningLeaf.setAttribute("d", `M14.2 ${(9.0 - lift * 0.5).toFixed(2)} Q${((14.2 + leafX) / 2).toFixed(2)} ${(7.6 - bow).toFixed(2)} ${leafX.toFixed(2)} ${(9.0 - bow * 0.6).toFixed(2)} L${leafX.toFixed(2)} ${(20.2 - bow * 0.4).toFixed(2)} Q${((14.2 + leafX) / 2).toFixed(2)} ${(20.8 - bow * 0.4).toFixed(2)} 14.2 ${(20.2 - lift * 0.3).toFixed(2)} Z`);
      } else {
        turningLeaf.setAttribute("d", "");
      }
      line1.setAttribute("d", `M10.6 ${(13.0 - lift * 0.4).toFixed(2)} L17.6 ${(13.0 - lift * 0.4).toFixed(2)}`);
      line2.setAttribute("d", `M10.6 ${(16.2 - lift * 0.4).toFixed(2)} L15.4 ${(16.2 - lift * 0.4).toFixed(2)}`);
      dot.setAttribute("cx", "10.0");
      dot.setAttribute("cy", (9.4 - notch + 0.1).toFixed(2));
      dot.style.opacity = String(Math.min(1, m * 1.15));
    };
  } else if (id === "ruhua") {
    // Double window shutters part inward in 3D perspective revealing arched pavilion + sun dot
    const frame = mk("rect", { x: 6.2, y: 6.8, width: 15.6, height: 14.4, rx: 2.5, class: "ic-edge" }, rootG);
    const shutterL = mk("path", { class: "ic-hi" }, rootG);
    const shutterR = mk("path", { class: "ic-hi" }, rootG);
    const arch = mk("path", { class: "ic-lo" }, rootG);
    const sun = mk("circle", { r: 1.3, class: "ic-dot" }, rootG);

    drawFn = (m, k) => {
      const open = Math.min(1.15, Math.max(0, m + Math.abs(k) * 0.18));
      const w = 7.4 * (1 - open * 0.62);
      const skew = open * 2.0;
      frame.setAttribute("rx", (2.5 + m * 0.6).toFixed(2));
      shutterL.setAttribute("d", `M6.6 7.4 L${(6.6 + w).toFixed(2)} ${(7.4 + skew * 0.5).toFixed(2)} L${(6.6 + w).toFixed(2)} ${(20.6 - skew * 0.5).toFixed(2)} L6.6 20.6 Z`);
      shutterR.setAttribute("d", `M21.4 7.4 L${(21.4 - w).toFixed(2)} ${(7.4 + skew * 0.5).toFixed(2)} L${(21.4 - w).toFixed(2)} ${(20.6 - skew * 0.5).toFixed(2)} L21.4 20.6 Z`);
      arch.setAttribute("d", `M9.2 17.8 Q14 ${(15.8 - open * 2.8).toFixed(2)} 18.8 17.8`);
      sun.setAttribute("cx", (14 + k * 0.7).toFixed(2));
      sun.setAttribute("cy", (14.4 - open * 2.3).toFixed(2));
      sun.style.opacity = String(Math.min(1, 0.2 + open * 0.9));
    };
  } else if (id === "search") {
    // Muse-signature 45°-axis 3D lens flip: circle collapses to razor diagonal needle and rebounds open!
    const lens = mk("ellipse", { cx: 12.6, cy: 12.6, rx: 5.7, ry: 5.7, class: "ic-hi" }, rootG);
    const stem = mk("path", { class: "ic-hi" }, rootG);
    const dot = mk("circle", { cx: 12.6, cy: 12.6, r: 1.25, class: "ic-dot" }, rootG);

    drawFn = (m, k) => {
      // Phase passes cleanly through PI/2 on hover impulse for the exact Muse needle-flip!
      const flip = k * 1.35;
      const cosF = Math.max(0.11, Math.abs(Math.cos(flip)));
      lens.setAttribute("rx", (5.7 * cosF).toFixed(2));
      lens.setAttribute("ry", (5.7 + m * 0.45).toFixed(2));
      lens.setAttribute("transform", `rotate(${(-45 + k * 14).toFixed(1)} 12.6 12.6)`);
      const s0 = 16.8 + m * 0.4;
      stem.setAttribute("d", `M${s0.toFixed(2)} ${s0.toFixed(2)} L${(21.6 + m * 0.5).toFixed(2)} ${(21.6 + m * 0.5).toFixed(2)}`);
      dot.style.opacity = String(Math.min(1, m * 1.15 * cosF));
    };
  } else if (id === "compare") {
    // Split aperture diamond: left wireframe, right hatched/solid with sliding curtain
    const outer = mk("path", { d: "M14 5.8 L22.2 14 L14 22.2 L5.8 14 Z", class: "ic-edge" }, rootG);
    const inner = mk("path", { class: "ic-lo" }, rootG);
    const curtain = mk("path", { class: "ic-hi" }, rootG);
    const handle = mk("circle", { r: 1.35, class: "ic-dot" }, rootG);

    drawFn = (m, k) => {
      const cx = Math.max(8.4, Math.min(19.6, 14 + (m - 0.35) * 6.4 + k * 2.2));
      const dy = 8.2 - Math.abs(cx - 14);
      curtain.setAttribute("d", `M${cx.toFixed(2)} ${(14 - dy - 1.2).toFixed(2)} L${cx.toFixed(2)} ${(14 + dy + 1.2).toFixed(2)}`);
      inner.setAttribute("d", `M${cx.toFixed(2)} ${(14 - dy).toFixed(2)} L22.2 14 L${cx.toFixed(2)} ${(14 + dy).toFixed(2)}`);
      handle.setAttribute("cx", cx.toFixed(2));
      handle.setAttribute("cy", "14");
      outer.style.opacity = "1";
    };
  } else if (id === "system") {
    // Muse-signature 4 primitives (△ □ ○ ◇) flipping around vertical axes in staggered pairs!
    const p1 = mk("polygon", { class: "ic-hi" }, rootG);
    const p2 = mk("rect", { x: 15.8, y: 7.4, width: 4.8, height: 4.8, rx: 1.1, class: "ic-edge" }, rootG);
    const p3 = mk("ellipse", { cx: 10.0, cy: 18.2, rx: 2.5, ry: 2.5, class: "ic-edge" }, rootG);
    const p4 = mk("polygon", { class: "ic-hi" }, rootG);

    drawFn = (m, k, l) => {
      const fA = Math.max(0.18, Math.abs(Math.cos(k * 1.25 + m * 0.55)));
      const fB = Math.max(0.18, Math.abs(Math.cos(k * 1.25 - 0.6 + l * 0.85)));
      const spread = m * 0.9;
      // Top-left triangle
      const tx = 10.0 - spread, ty = 9.8 - spread;
      p1.setAttribute("points", `${tx.toFixed(1)},${(ty - 2.6).toFixed(1)} ${(tx + 2.6 * fA).toFixed(1)},${(ty + 2.2).toFixed(1)} ${(tx - 2.6 * fA).toFixed(1)},${(ty + 2.2).toFixed(1)}`);
      // Top-right rounded square
      const sx = 18.2 + spread, sy = 9.8 - spread, sw = 4.6 * fB;
      p2.setAttribute("x", (sx - sw / 2).toFixed(1));
      p2.setAttribute("y", (sy - 2.3).toFixed(1));
      p2.setAttribute("width", sw.toFixed(1));
      // Bottom-left circle
      p3.setAttribute("cx", (10.0 - spread).toFixed(1));
      p3.setAttribute("cy", (18.2 + spread).toFixed(1));
      p3.setAttribute("rx", (2.5 * fB).toFixed(1));
      // Bottom-right diamond
      const dx = 18.2 + spread, dy = 18.2 + spread, dw = 2.7 * fA;
      p4.setAttribute("points", `${dx.toFixed(1)},${(dy - 2.7).toFixed(1)} ${(dx + dw).toFixed(1)},${dy.toFixed(1)} ${dx.toFixed(1)},${(dy + 2.7).toFixed(1)} ${(dx - dw).toFixed(1)},${dy.toFixed(1)}`);
    };
  } else {
    // Desk / portfolio box with hinged twin flaps folding outward + lifted beacon
    const tray = mk("path", { class: "ic-edge" }, rootG);
    const flapL = mk("path", { class: "ic-hi" }, rootG);
    const flapR = mk("path", { class: "ic-hi" }, rootG);
    const dot = mk("circle", { cx: 14, cy: 13, r: 1.3, class: "ic-dot" }, rootG);

    drawFn = (m, k) => {
      const open = Math.max(0, m + Math.abs(k) * 0.14);
      tray.setAttribute("d", "M7 13.8 L8.4 20.6 L19.6 20.6 L21 13.8");
      flapL.setAttribute("d", `M14 13.8 L${(7 - open * 2.2).toFixed(2)} ${(13.8 - open * 3.8).toFixed(2)} L${(14 - open * 0.8).toFixed(2)} ${(10.2 - open * 2.2).toFixed(2)}`);
      flapR.setAttribute("d", `M14 13.8 L${(21 + open * 2.2).toFixed(2)} ${(13.8 - open * 3.8).toFixed(2)} L${(14 + open * 0.8).toFixed(2)} ${(10.2 - open * 2.2).toFixed(2)}`);
      dot.setAttribute("cy", (13.4 - open * 3.8).toFixed(2));
      dot.style.opacity = String(Math.min(1, 0.4 + open * 0.7));
    };
  }

  function resolveMorphTarget() {
    if (st.press) return st.active ? 0.78 : 0.46;
    if (st.active) return 1.0;
    if (st.hover) return 0.64;
    return 0.0;
  }

  const board = HL.register(host, (dt) => {
    let moving = false;
    if (HL.stepS(morph, dt)) moving = true;
    if (HL.stepS(kinetic, dt)) moving = true;
    if (HL.stepS(sympathy, dt)) moving = true;
    if (HL.stepS(lag, dt)) moving = true;

    // Apply subtle sympathetic tilt/translate from neighbor coupling
    const tx = sympathy.x * 1.1;
    const rot = sympathy.x * 4.5;
    rootG.setAttribute("transform", Math.abs(sympathy.x) > 0.005 ? `translate(${tx.toFixed(2)}, 0) rotate(${rot.toFixed(2)} 14 14)` : "");
    drawFn(morph.x, kinetic.x, lag.x);
    return moving;
  });

  drawFn(0, 0, 0);

  return {
    setHover(on, velocity = 0) {
      if (st.hover === on) return;
      st.hover = on;
      const t = resolveMorphTarget();
      morph.t = t;
      lag.t = t;
      if (on && !HL.reducedMotion()) {
        // Directional momentum impulse (preserves and redirects any in-flight velocity!)
        const dir = velocity === 0 ? 1 : Math.sign(velocity);
        const mag = Math.min(1.8, Math.max(0.85, Math.abs(velocity) * 0.7 + 0.85));
        const base = id === "search" ? 11.5 : id === "news" ? 10.2 : id === "lab" ? 11.0 : id === "system" ? 10.5 : 6.2;
        kinetic.v = kinetic.v * 0.35 + dir * base * mag;
      } else if (!on && !HL.reducedMotion()) {
        // Smooth damped settle reversal — never snaps!
        kinetic.t = 0;
      }
      board.wake();
    },
    setPress(on) {
      if (st.press === on) return;
      st.press = on;
      morph.t = resolveMorphTarget();
      lag.t = morph.t;
      board.wake();
    },
    setActive(on) {
      if (st.active === on) return;
      st.active = on;
      svg.classList.toggle("is-active", on);
      const t = resolveMorphTarget();
      morph.t = t;
      lag.t = t;
      if (on && !HL.reducedMotion()) {
        kinetic.v += 5.2;
      }
      board.wake();
    },
    setSympathy(amount) {
      if (HL.reducedMotion()) return;
      sympathy.t = amount;
      board.wake();
    },
    getTelemetry() {
      return {
        morph: morph.x,
        morphV: morph.v,
        kinetic: kinetic.x,
        state: st.press ? "press" : st.active ? "active" : st.hover ? "hover" : "rest",
      };
    },
    destroy() {
      board.unregister();
    },
  };
}

/**
 * Lab 001 Baseline Icon (single-spring, no neighbor wave, no press preload, fixed hover=active=1)
 * Used exclusively inside Module 00 (001 ↔ 002 Compare Lab) for authentic A/B comparison.
 */
export function mountLab001BaselineIcon(host, id) {
  const HL = window.HL;
  const { svg, mk } = createSvg(host, "sem-icon");
  const sp = HL.spring(0, { k: 160, c: 19, m: 1, eps: 0.002 });
  let hover = false, active = false;

  let drawFn;
  if (id === "search") {
    const c = mk("circle", { cx: 12.6, cy: 12.6, r: 5.7, class: "ic-hi" });
    const l = mk("path", { d: "M16.9 16.9 L21.4 21.4", class: "ic-hi" });
    drawFn = (t) => { c.setAttribute("r", (5.7 + t * 0.5).toFixed(2)); l.style.opacity = "1"; };
  } else if (id === "news") {
    const r0 = mk("rect", { x: 6.5, y: 9.5, width: 14.5, height: 11.5, rx: 2, class: "ic-lo" });
    const r1 = mk("rect", { x: 7.5, y: 7.5, width: 14.5, height: 11.5, rx: 2, class: "ic-hi" });
    drawFn = (t) => { r1.setAttribute("transform", `translate(0, ${(-t * 3.0).toFixed(2)})`); r0.style.opacity = "1"; };
  } else if (id === "lab") {
    mk("path", { d: "M6 7.5 L22 7.5", class: "ic-edge" });
    const cord = mk("path", { class: "ic-lo" });
    const bob = mk("circle", { r: 3.0, class: "ic-hi" });
    drawFn = (t) => {
      const by = 17 + t * 1.4;
      cord.setAttribute("d", `M14 7.5 L14 ${by.toFixed(2)}`);
      bob.setAttribute("cx", "14"); bob.setAttribute("cy", by.toFixed(2));
    };
  } else {
    const base = mk("path", { class: "ic-lo" });
    const top = mk("path", { class: "ic-hi" });
    drawFn = (t) => {
      const h = t * 5.2;
      base.setAttribute("d", "M14 12.5 L22 16.5 L14 20.5 L6 16.5 Z");
      top.setAttribute("d", `M14 ${(12.5 - h).toFixed(2)} L22 ${(16.5 - h).toFixed(2)} L14 ${(20.5 - h).toFixed(2)} L6 ${(16.5 - h).toFixed(2)} Z`);
    };
  }

  const board = HL.register(host, (dt) => {
    const m = HL.stepS(sp, dt);
    drawFn(sp.x);
    return m;
  });
  drawFn(0);

  return {
    setHover(on) { hover = on; sp.t = hover || active ? 1 : 0; board.wake(); },
    setPress() {},
    setActive(on) { active = on; svg.classList.toggle("is-active", on); sp.t = hover || active ? 1 : 0; board.wake(); },
    setSympathy() {},
    getTelemetry() { return { morph: sp.x, morphV: sp.v, kinetic: 0, state: active ? "active" : hover ? "hover" : "rest" }; },
    destroy() { board.unregister(); },
  };
}
