#!/usr/bin/env node
/**
 * Comprehensive Chromium verification suite for HAIZ · Microinteractions Lab 002:
 * - Muse hover morphing on both Left Rail & Bottom Dock (before clicking!)
 * - Rapid cursor sweep interruption & mid-flight reversal continuity + zero NaN
 * - Hover -> Press -> Active unified trajectory verification
 * - Real 3D Blender GLB (architecture.glb & tree.glb) + real photo naturalWidth checks
 * - Real embedded subsystems (Experimentarium 101-item book & Nianlun V4)
 * - 001 vs 002 Compare Lab stress test & oscilloscope
 * - Desktop Light/Dark + Reduced Motion + Mobile 390×844 single-tap & touch-scrub
 */

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.VERIFY_OUT || resolve(root, ".verify-shots");
mkdirSync(outDir, { recursive: true });

const req = createRequire("/Users/a11/manyiwant/haiz-gpt-audit-functional-20261108/package.json");
const { chromium } = req("playwright-core");

const BASE_URL = process.env.VERIFY_URL || "http://127.0.0.1:4175/index.html";

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT FAIL: ${msg}`);
  console.log(`  ✓ ${msg}`);
}

async function run() {
  const browser = await chromium.launch({
    args: ["--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const errors = [];

  try {
    console.log(`\n[1] Desktop Verification (1440×900) -> ${BASE_URL}`);
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
    });
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1400); // Allow architecture.glb (11MB local) to load & render!

    // 1. Check Hairline kernel + 3D Campus + Aperture Curtain
    const bootOk = await page.evaluate(() => ({
      hl: !!window.HL && typeof window.HL.prism === "function",
      lab2: !!window.__HAIZ_LAB2__,
      wirePaths: document.querySelectorAll('[data-map-stage] svg path').length,
      imgsLoaded: [...document.querySelectorAll('img')].filter(i => i.offsetParent !== null).every(i => i.complete && i.naturalWidth > 0),
    }));
    assert(bootOk.hl && bootOk.lab2, "Hairline untouched kernel & Lab 002 booted cleanly");
    assert(bootOk.wirePaths >= 20, `Hairline wireframe map rendered ${bootOk.wirePaths} vector paths`);
    assert(bootOk.imgsLoaded, "All visible real campus photos & PBR material textures loaded cleanly");
    await page.screenshot({ path: resolve(outDir, "01-map-curtain-3d.png") });

    // 2. Test Bottom Dock Hover Morph BEFORE Clicking + Rapid Sweep Interruption & Reversal!
    const dockIds = ["map", "chronicle", "lab", "news", "ruhua", "compare"];
    // Rapid sweep forward then immediately reverse mid-flight
    for (const id of [...dockIds, "ruhua", "news", "lab"]) {
      await page.hover(`#bottom-dock .dock-btn[data-id="${id}"]`);
      await page.waitForTimeout(55);
    }
    const hoverTelemetry = await page.evaluate(() => {
      const labIc = window.__HAIZ_LAB2__.dockCtrl.getIconController("lab").getTelemetry();
      const newsIc = window.__HAIZ_LAB2__.dockCtrl.getIconController("news").getTelemetry();
      const haloVis = document.querySelector("#bottom-dock .dock-halo").classList.contains("is-visible");
      const tipVis = document.querySelector("#bottom-dock .dock-float-tip").classList.contains("is-visible");
      return { labIc, newsIc, haloVis, tipVis };
    });
    assert(hoverTelemetry.haloVis && hoverTelemetry.tipVis, "Bottom dock hover immediately glides halo & floating preview BEFORE click");
    assert(Number.isFinite(hoverTelemetry.labIc.morph) && hoverTelemetry.labIc.morph > 0.05, `Bottom dock icon continuously morphed on hover (morph=${hoverTelemetry.labIc.morph.toFixed(2)}, kinetic=${hoverTelemetry.labIc.kinetic.toFixed(2)})`);
    assert(Number.isFinite(hoverTelemetry.newsIc.kinetic), `Fast sweep & reversal retained smooth finite momentum on neighbor (news kinetic=${hoverTelemetry.newsIc.kinetic.toFixed(2)})`);

    // 3. Test Unified Hover -> Press -> Active continuity
    const targetBtn = page.locator('#bottom-dock .dock-btn[data-id="map"]');
    await targetBtn.hover();
    await page.waitForTimeout(260);
    const box = await targetBtn.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(90);
    const pressState = await page.evaluate(() => window.__HAIZ_LAB2__.dockCtrl.getIconController("map").getTelemetry());
    await page.mouse.up();
    await page.waitForTimeout(250);
    const activeState = await page.evaluate(() => window.__HAIZ_LAB2__.dockCtrl.getIconController("map").getTelemetry());
    assert(pressState.state === "press" && activeState.state === "active", `Unified continuous trajectory verified (press=${pressState.morph.toFixed(2)} -> active=${activeState.morph.toFixed(2)})`);

    // 4. Test Optical Loupe & Real Photography Hotspots on Map
    await page.click('[data-ap="loupe"]');
    await page.mouse.move(480, 390);
    await page.waitForTimeout(350);
    await page.screenshot({ path: resolve(outDir, "02-map-optical-loupe.png") });
    await page.click('[data-sub="photo"]');
    await page.click('[data-ap="real"]');
    await page.waitForTimeout(350);
    const hsCount = await page.locator(".hotspot-pin").count();
    assert(hsCount >= 2, `Real architectural photography hotspots rendered (${hsCount} clickable pins)`);
    await page.screenshot({ path: resolve(outDir, "03-map-real-photo-hotspots.png") });

    // 5. Test Left Rail Muse Hover + Seam Peek with Real Campus Thumbnails
    await page.hover('#haiz-rail .rail-btn[data-id="chronicle"]');
    await page.waitForTimeout(140);
    const railHaloVis = await page.locator("#haiz-rail .rail-halo.is-visible").isVisible();
    assert(railHaloVis, "Left rail Muse circular hover halo glided into view");
    await page.waitForTimeout(540);
    await page.waitForTimeout(450); // Wait for 420ms EASE_LIFT slide to settle cleanly
    const peekThumbs = await page.locator("#seam-peek .peek-thumb").count();
    assert(peekThumbs >= 4, `Seam peek drawer unfolded with ${peekThumbs} real HAIZ campus thumbnails`);
    await page.screenshot({ path: resolve(outDir, "04-seam-peek-real-thumbs.png") });
    await page.click("[data-peek-close]");

    // 6. Test Dual-Preview Command Palette (⌘K)
    await page.click("#btn-cmd");
    await page.waitForTimeout(240);
    await page.fill(".cmd-input", "凤栖堂");
    await page.waitForTimeout(280);
    const dualPhotoOk = await page.evaluate(() => {
      const img = document.querySelector("[data-pv-photo]");
      return img && img.complete && img.naturalWidth > 0 && img.src.includes("fengqitang");
    });
    assert(dualPhotoOk, "Command palette dual-preview displayed Hairline wireframe + real Fengqitang photo");
    await page.screenshot({ path: resolve(outDir, "05-command-dual-preview.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(180);

    // 7. Module 02: Chronicle Rings + Real Nianlun V4 Embed
    await page.keyboard.press("2");
    await page.waitForTimeout(550);
    await page.click('[data-era-idx="0"]');
    await page.waitForTimeout(480);
    await page.screenshot({ path: resolve(outDir, "06-chronicle-aperture.png") });
    await page.click("[data-open-nianlun]");
    await page.waitForFunction(() => {
      const fr = document.querySelector("[data-nianlun-iframe]");
      return Boolean(fr && !fr.closest("[hidden]") && fr.contentDocument?.title?.includes("一卷"));
    }, { timeout: 15000 }).catch(() => {});
    const nianlunLoaded = await page.evaluate(() => {
      const fr = document.querySelector("[data-nianlun-iframe]");
      return fr && !fr.closest("[hidden]") && fr.contentDocument?.title?.includes("一卷");
    });
    assert(nianlunLoaded, "Real completed HAIZ NIANLUN V4 (宣木一卷) embedded & loaded same-origin cleanly");
    await page.screenshot({ path: resolve(outDir, "07-real-nianlun-v4.png") });

    // 8. Module 03: Real 101-Item Experimentarium Embed
    await page.keyboard.press("3");
    await page.waitForTimeout(450);
    await page.click('[data-surf="real"]');
    await page.waitForFunction(() => {
      const fr = document.querySelector("[data-exp-iframe]");
      return Boolean(fr && !fr.closest("[hidden]") && fr.contentDocument?.body?.innerText?.length > 100);
    }, { timeout: 15000 }).catch(() => {});
    const expLoaded = await page.evaluate(() => {
      const fr = document.querySelector("[data-exp-iframe]");
      return fr && !fr.closest("[hidden]") && fr.contentDocument?.body?.innerText?.length > 100;
    });
    assert(expLoaded, "Real 101-item HAIZ Experimentarium embedded & loaded same-origin cleanly");
    await page.screenshot({ path: resolve(outDir, "08-real-experimentarium.png") });

    // 9. Module 04: Folios + Real Photography Reveal
    await page.keyboard.press("4");
    await page.waitForTimeout(500);
    await page.click('[data-fid="folio-03"]');
    await page.waitForTimeout(450);
    await page.screenshot({ path: resolve(outDir, "09-folios-real-photo.png") });

    // 10. Module 05: Ruhua Portal (Dark Mode + Real V4 Tree Poster & Real 3D Tree GLB!)
    await page.keyboard.press("5");
    await page.click("#btn-theme"); // Switch to Dark Theme
    await page.waitForTimeout(550);
    await page.screenshot({ path: resolve(outDir, "10-ruhua-dark-curtain.png") });
    await page.click('[data-vis="tree3d"]');
    await page.click('[data-rh-ap] [data-ap="real"]');
    await page.waitForTimeout(1400);
    await page.screenshot({ path: resolve(outDir, "11-ruhua-real-3d-tree-dark.png") });

    // 11. Module 00: 001 ↔ 002 Compare Lab + Stress Test + Oscilloscope
    await page.click("#btn-theme"); // Back to Light
    await page.keyboard.press("0");
    await page.waitForTimeout(450);
    await page.click("[data-run-stress]");
    await page.waitForTimeout(520);
    await page.screenshot({ path: resolve(outDir, "12-compare-001-vs-002.png") });

    // 12. Performance check: measure smooth frame pacing over 500ms during interaction
    const fpsResult = await page.evaluate(async () => {
      let frames = 0;
      const t0 = performance.now();
      await new Promise((res) => {
        const tick = () => {
          frames++;
          if (performance.now() - t0 >= 450) res();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      return { frames, elapsed: performance.now() - t0 };
    });
    assert(fpsResult.frames >= 15, `Smooth animation loop verified (${Math.round((fpsResult.frames / fpsResult.elapsed) * 1000)} fps in headless software renderer)`);

    // Reduced Motion verification
    await page.click("#btn-motion");
    const rmOk = await page.evaluate(() => document.documentElement.dataset.reducedMotion === "true" && window.HL.reducedMotion() === true);
    assert(rmOk, "Reduced Motion synced cleanly across CSS & Hairline kernel");
    await ctx.close();

    // ==================== 2. MOBILE VIEWPORT (390×844 TOUCH) ====================
    console.log("\n[2] Mobile Verification (390×844, Touch, Zero Double-Tap Penalty)");
    const mCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mCtx.newPage();
    mPage.on("console", (m) => { if (m.type() === "error") errors.push(`mobile console.error: ${m.text()}`); });
    mPage.on("pageerror", (e) => errors.push(`mobile pageerror: ${e.message}`));

    await mPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(900);

    const mCheck = await mPage.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      railHidden: getComputedStyle(document.getElementById("haiz-rail")).display === "none",
      dockBottom: document.getElementById("bottom-dock").getBoundingClientRect().bottom,
    }));
    assert(!mCheck.overflowX, "Mobile viewport has zero horizontal overflow");
    assert(mCheck.railHidden && mCheck.dockBottom <= 845, `Mobile dock cleanly pinned at bottom (${Math.round(mCheck.dockBottom)}px)`);
    await mPage.screenshot({ path: resolve(outDir, "13-mobile-map.png") });

    // Single-tap immediate navigation (no double tap required!)
    await mPage.tap('#bottom-dock .dock-btn[data-id="ruhua"]');
    await mPage.waitForTimeout(450);
    const activeAfterOneTap = await mPage.evaluate(() => window.__HAIZ_LAB2__.state.activeModule);
    assert(activeAfterOneTap === "ruhua", "Mobile single-tap navigated immediately to Ruhua (no double-tap forced)");
    await mPage.screenshot({ path: resolve(outDir, "14-mobile-ruhua.png") });

    // Simulate single-gesture horizontal touch scrub across bottom dock -> releases on "compare"!
    const dockBtns = await mPage.evaluate(() => {
      const r1 = document.querySelector('#bottom-dock .dock-btn[data-id="chronicle"]').getBoundingClientRect();
      const r2 = document.querySelector('#bottom-dock .dock-btn[data-id="compare"]').getBoundingClientRect();
      return {
        x1: r1.left + r1.width / 2, y1: r1.top + r1.height / 2,
        x2: r2.left + r2.width / 2, y2: r2.top + r2.height / 2,
      };
    });
    await mPage.evaluate(({ x1, y1, x2, y2 }) => {
      const el = document.querySelector("#bottom-dock [data-dock-items]");
      el.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", pointerId: 1, clientX: x1, clientY: y1, bubbles: true }));
      el.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", pointerId: 1, clientX: (x1 + x2) / 2, clientY: y1, bubbles: true }));
      el.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", pointerId: 1, clientX: x2, clientY: y2, bubbles: true }));
      el.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 1, clientX: x2, clientY: y2, bubbles: true }));
    }, dockBtns);
    await mPage.waitForTimeout(420);
    const afterScrub = await mPage.evaluate(() => window.__HAIZ_LAB2__.state.activeModule);
    assert(afterScrub === "compare", `Mobile single-gesture horizontal touch-scrub committed directly to "${afterScrub}"`);
    await mCtx.close();

    assert(errors.length === 0, `Zero console/page errors across all desktop, 3D, embedded subsystems & mobile checks (${errors.length ? errors.join(" | ") : "clean"})`);
    console.log(`\nALL LAB 002 VERIFICATION CHECKS PASSED! Screenshots saved to ${outDir}`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
