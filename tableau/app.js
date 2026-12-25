/* ============================================================================
 * Getting It Wrong Gets You There Faster — FLOW CONTROLLER
 * ----------------------------------------------------------------------------
 * Owns the three screens of the experience and the navigation between them:
 *   1. WELCOME  — premise, meet Sam, syllabus, "Start Day 1 →"   (welcome.js)
 *   2. ACADEMY  — Sam teaches the skill                            (academy.js)
 *   3. JOB      — apply it under the Predecessor's mess            (engine.js)
 *
 * Also wires the Curriculum panel (curriculum.js).
 * Curriculum can jump straight to any built lesson or wave from any screen.
 * ========================================================================== */

(function () {
  "use strict";

  let phase = "welcome"; // welcome | academy | job

  function show(screen) {
    phase = screen === "welcome-screen" ? "welcome"
          : screen === "academy-screen" ? "academy"
          : "job";
    document.getElementById("welcome-screen").hidden = screen !== "welcome-screen";
    document.getElementById("academy-screen").hidden = screen !== "academy-screen";
    document.getElementById("job-screen").hidden = screen !== "job-screen";
    // Top-bar orientation chips are noise on the welcome screen.
    document.querySelector(".orient").classList.toggle("on-welcome", phase === "welcome");
    measureBar();
  }

  // Move focus to the new screen's heading, so keyboard and screen reader users
  // start where the change happened. Skipped on the first load.
  let loaded = false;
  function focusHeading(screenId) {
    if (!loaded) { loaded = true; return; }
    const h = document.querySelector("#" + screenId + " h1");
    if (!h) return;
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }

  // The bar wraps to two rows on some widths: tell the CSS how tall it is, so
  // the sticky brief and jumps to a heading stay clear of it.
  function measureBar() {
    const bar = document.querySelector(".topbar");
    document.documentElement.style.setProperty("--toph", bar.offsetHeight + "px");
  }

  function goWelcome() {
    Welcome.render(document.getElementById("welcome-screen"), {
      onStart: () => startAcademy(0),
      onJumpLesson: (i) => startAcademy(i),
      onJumpWave: (i) => startJob(i)
    });
    show("welcome-screen");
    focusHeading("welcome-screen");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startAcademy(idx) {
    show("academy-screen");
    Academy.start({
      initialLesson: idx || 0,
      onGraduate: () => startJob(0)
    });
    focusHeading("academy-screen");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startJob(idx) {
    show("job-screen");
    Job.start(idx || 0, { onDone: goWelcome });
    focusHeading("job-screen");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.addEventListener("DOMContentLoaded", () => {
    // Welcome first.
    goWelcome();

    // Curriculum panel (reachable from every screen)
    Curriculum.init({
      onJumpLesson: (i) => startAcademy(i),
      onJumpWave: (i) => startJob(i),
      onReveal: () => {
        if (phase === "academy") Academy.dev.reveal();
        else if (phase === "job") Job.dev.reveal();
      },
      onAutoRevealToggle: () => {
        // No-op now: the new value is read on each step render.
      },
      onRestart: () => goWelcome()
    });
    window.addEventListener("resize", measureBar);
    window.addEventListener("load", measureBar);
  });
})();
