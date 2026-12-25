/* ============================================================================
 * Getting It Wrong Gets You There Faster (Tableau): WELCOME / LANDING
 * ----------------------------------------------------------------------------
 * The first thing a new player sees: the premise, what the app holds, one main
 * action, then the full path (10 training modules + 5 files on the job).
 *
 * Reads:  MENTOR, ACADEMY_PLAN, LESSONS (lessons.js), WAVES (waves.js)
 * Calls:  opts.onStart(idx)   when "Start Module 1" is pressed
 *         opts.onJumpLesson   when a module in the list is pressed
 *         opts.onJumpWave     when a file in the list is pressed
 * ========================================================================== */

(function () {
  "use strict";

  function render(host, opts) {
    const lessonsHtml = `
      <div class="syl-section">
        <h3>${SACore.art("graduation_cap")} Training modules
          <span class="syl-progress">${lessonsDone()} of ${ACADEMY_PLAN.length} done</span>
        </h3>
        <ol class="syl-list">
          ${ACADEMY_PLAN.map((d) => syllabusItem("lesson", d)).join("")}
        </ol>
      </div>`;

    const wavesHtml = `
      <div class="syl-section">
        <h3>${SACore.art("briefcase")} On the job
          <span class="syl-progress">${wavesDone()} of ${WAVES.length} done</span>
        </h3>
        <ol class="syl-list">
          ${WAVES.map((w, i) => syllabusItem("wave", {
            day: i + 1, name: w.concept.name, built: true, idx: i
          })).join("")}
        </ol>
      </div>`;

    host.innerHTML = `
      <div class="welcome">
        <div class="welcome-card">
          <div class="welcome-title">
            <span class="welcome-pic" aria-hidden="true"></span>
            <div>
              <h1>You just got hired.</h1>
              <p class="welcome-sub">First week, <b>Tableau</b> desk. A job simulator you play one click at a time.</p>
            </div>
          </div>

          <div class="welcome-premise">
            <p><b>Here's the deal.</b> The person who had this desk before you, the Predecessor, left in a hurry. The Tableau workbooks they left are a mess: cursed dashboards, mystery sheets, too many tabs named "FINAL", no notes. You inherit all of it.</p>
            <p><b>First, you train.</b> Ten short modules with <b>${MENTOR.name}</b>, your mentor. Clean workbooks, one skill at a time: the canvas, dimensions and measures, your first chart, aggregation, the Marks card, choosing a chart, filters, tidying up, asking the right question and presenting a dashboard. You work from pictures of Tableau, so there is nothing to install.</p>
            <p><b>Then you're on the job.</b> Five problems from the Predecessor's workbook, same skills, more mess. Backup is there when you ask for it.</p>
            <p class="welcome-taglineline">Every wrong pick teaches you something. <b>Getting it wrong gets you there faster.</b></p>
          </div>

          <div class="welcome-cta">
            <button id="welcome-start" class="primary primary-xl">Start Module 1</button>
            <p class="welcome-foot">Or jump to any module or file below. The <b>Curriculum</b> button opens the same list from every screen.</p>
          </div>

          <div class="syllabus">
            <h2>Your training path</h2>
            <div class="syl-stack">
              ${lessonsHtml}
              ${wavesHtml}
            </div>
            ${hasProgress() ? `<button id="welcome-reset" class="ghost-btn welcome-reset" type="button">Start over (clear my progress)</button>` : ""}
          </div>
        </div>
      </div>`;

    // Start button: also the gesture that lets the browser play sound.
    host.querySelector("#welcome-start").addEventListener("click", () => {
      if (window.Celebrate) Celebrate.armAudio();
      opts.onStart(0);
    });

    host.querySelectorAll(".syl-item.is-built").forEach((el) => {
      el.addEventListener("click", () => {
        if (el.dataset.type === "lesson") opts.onJumpLesson(Number(el.dataset.idx));
        else opts.onJumpWave(Number(el.dataset.idx));
      });
    });

    // Start over: the first tap asks, the second one clears and re-renders.
    const resetBtn = host.querySelector("#welcome-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      if (!resetBtn.dataset.sure) {
        resetBtn.dataset.sure = "1";
        resetBtn.textContent = "Tap again to clear your progress";
        return;
      }
      if (window.Progress) Progress.reset();
      render(host, opts);
    });
  }

  // ----- Completion helpers (read window.Progress; degrade to "nothing done") -
  function itemDone(type, idx) {
    if (!window.Progress || idx < 0) return false;
    return type === "lesson" ? Progress.isLessonDone(LESSONS[idx].id)
                             : Progress.isWaveDone(WAVES[idx].concept.id);
  }
  function lessonsDone() {
    return ACADEMY_PLAN.reduce((n, d) => {
      const idx = LESSONS.findIndex((l) => l.day === d.day);
      return n + (d.built && itemDone("lesson", idx) ? 1 : 0);
    }, 0);
  }
  function wavesDone() {
    return WAVES.reduce((n, _w, i) => n + (itemDone("wave", i) ? 1 : 0), 0);
  }
  function hasProgress() {
    return !!window.Progress && (Progress.counts().lessons + Progress.counts().waves) > 0;
  }

  // One row of the path. Lessons map by day to a LESSONS index; waves carry idx.
  function syllabusItem(type, item) {
    const idx = type === "lesson"
      ? LESSONS.findIndex((l) => l.day === item.day)
      : (item.idx != null ? item.idx : -1);
    const clickable = item.built && idx >= 0;
    const done = clickable && itemDone(type, idx);
    const cls = "syl-item" + (clickable ? " is-built" : " is-locked") + (done ? " is-done" : "");
    const icon = clickable ? SACore.mark(done) : SACore.art("locked");
    const label = `${type === "lesson" ? "Module" : "File"} ${item.day}: ${item.name}`;
    return `<li class="${cls}" data-type="${type}" data-idx="${idx}">
      <button type="button" class="syl-btn"${clickable ? "" : " disabled"}><span class="syl-icon">${icon}</span><span class="syl-label">${label}</span></button>
    </li>`;
  }

  window.Welcome = { render };
})();
