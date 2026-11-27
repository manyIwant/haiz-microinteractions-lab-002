/**
 * Extended motion & spatial telemetry utilities layered over the untouched HL kernel.
 */

export function createVelocityTracker() {
  let lastX = 0, lastY = 0, lastT = 0;
  let vx = 0, vy = 0, speed = 0;
  return {
    sample(x, y, now = performance.now()) {
      if (lastT > 0) {
        const dt = Math.max(4, now - lastT);
        const ivx = (x - lastX) / dt;
        const ivy = (y - lastY) / dt;
        vx = vx * 0.45 + ivx * 0.55;
        vy = vy * 0.45 + ivy * 0.55;
        speed = Math.hypot(vx, vy);
      }
      lastX = x;
      lastY = y;
      lastT = now;
      return { vx, vy, speed };
    },
    reset() {
      lastT = 0;
      vx = 0;
      vy = 0;
      speed = 0;
    },
    get speed() { return speed; },
    get vx() { return vx; },
    get vy() { return vy; },
  };
}

export function applyReducedMotion(on) {
  document.documentElement.dataset.reducedMotion = on ? "true" : "false";
  if (window.HL && typeof window.HL.setReducedMotion === "function") {
    window.HL.setReducedMotion(!!on);
  }
}

export function campusWalkStats(a, b) {
  const distUnits = Math.hypot(a.walkAnchor[0] - b.walkAnchor[0], a.walkAnchor[1] - b.walkAnchor[1]);
  const meters = Math.max(25, Math.round(distUnits * 3.1));
  const seconds = Math.round(meters / 1.25);
  const mins = seconds < 60 ? `${seconds} 秒` : `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
  return { meters, mins };
}
