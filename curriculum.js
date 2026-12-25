/* ============================================================================
 * Getting It Wrong Gets You There Faster — CURRICULUM PANEL
 * ----------------------------------------------------------------------------
 * A side drawer the player can open anytime (Curriculum button, top right):
 *   - See where they are
 *   - Jump straight to any module or file
 *   - Reveal the answer to the current step
 *   - Toggle "Auto-reveal" so every step opens with the answer (persisted)
 *
 * Calls back to the controller via opts:
 *   opts.onJumpLesson(idx)
 *   opts.onJumpWave(idx)
 *   opts.onReveal()           — context-aware (Academy or Job)
 *   opts.onAutoRevealToggle(on)
 *   opts.onRestart()
 * ========================================================================== */

(function () {
  "use strict";

  const LS_KEY = "sa.autoreveal";
  let opts = null;
  let openState = false;

  function init(o) {
    opts = o;
    // restore auto-reveal toggle
    try { window.DEV_AUTOREVEAL = localStorage.getItem(LS_KEY) === "1"; } catch (e) { window.DEV_AUTOREVEAL = false; }
    buildButton();
    buildDrawer();
    refresh();
  }

  function buildButton() {
    const btn = document.createElement("button");
    btn.id = "curriculum-btn";
    btn.className = "curriculum-btn";
    btn.type = "button";
    btn.innerHTML = SACore.art("clipboard") + " <span>Curriculum</span>";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "curriculum-drawer");
    btn.addEventListener("click", toggle);
    document.querySelector(".topbar").appendChild(btn);
  }

  function buildDrawer() {
    const d = document.createElement("aside");
    d.id = "curriculum-drawer";
    d.className = "curriculum-drawer";
    d.setAttribute("aria-label", "Curriculum");
    d.hidden = true;
    d.innerHTML = `
      <div class="cur-head">
        <h2>Your training path</h2>
        <button id="cur-close" class="icon-btn" aria-label="Close"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
      </div>
      <div class="cur-meta">Jump to any module or file. Stuck on a step? Show the answer and carry on.</div>

      <div class="cur-controls">
        <button id="cur-reveal" class="primary primary-sm">Show the answer to this step</button>
        <label class="cur-toggle">
          <input type="checkbox" id="cur-sound" />
          <span>Sound (chimes)</span>
        </label>
        <label class="cur-toggle">
          <input type="checkbox" id="cur-autoreveal" />
          <span>Show the answer on every step</span>
        </label>
        <button id="cur-restart" class="ghost-btn">Back to the start page</button>
        <button id="cur-reset" class="ghost-btn">Start over (clear my progress)</button>
      </div>

      <div class="cur-section">
        <h3>${SACore.art("graduation_cap")} Training modules <span class="cur-count" id="cur-count-academy"></span></h3>
        <ol id="cur-lesson-list" class="cur-list"></ol>
      </div>

      <div class="cur-section">
        <h3>${SACore.art("briefcase")} On the job <span class="cur-count" id="cur-count-waves"></span></h3>
        <ol id="cur-wave-list" class="cur-list"></ol>
      </div>
    `;
    document.body.appendChild(d);

    d.querySelector("#cur-close").addEventListener("click", close);
    d.querySelector("#cur-reveal").addEventListener("click", () => { opts.onReveal(); });

    // Sound toggle (delegates to Celebrate; persisted by Celebrate itself)
    const snd = d.querySelector("#cur-sound");
    snd.checked = !!(window.Celebrate && Celebrate.isSoundOn());
    snd.addEventListener("change", (e) => {
      if (window.Celebrate) {
        Celebrate.setSoundOn(e.target.checked);
        if (e.target.checked) Celebrate.armAudio(); // gesture counts as unlock
      }
    });

    const cb = d.querySelector("#cur-autoreveal");
    cb.checked = !!window.DEV_AUTOREVEAL;
    cb.addEventListener("change", (e) => {
      window.DEV_AUTOREVEAL = e.target.checked;
      try { localStorage.setItem(LS_KEY, e.target.checked ? "1" : "0"); } catch (err) { /* storage blocked */ }
      if (opts.onAutoRevealToggle) opts.onAutoRevealToggle(e.target.checked);
    });
    d.querySelector("#cur-restart").addEventListener("click", () => { close(); opts.onRestart(); });
    // Start over — wipe completion, then drop back to the (now-cleared) welcome.
    // The first tap asks, the second one clears.
    d.querySelector("#cur-reset").addEventListener("click", (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to clear your progress"; return; }
      delete b.dataset.sure; b.textContent = "Start over (clear my progress)";
      if (window.Progress) Progress.reset();
      refresh();
      close();
      opts.onRestart();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && openState) { close(); document.getElementById("curriculum-btn").focus(); }
    });

    // Click-outside to close
    document.addEventListener("click", (e) => {
      if (!openState) return;
      if (d.contains(e.target)) return;
      if (e.target.closest("#curriculum-btn")) return;
      close();
    });
  }

  function refresh() {
    const lessonList = document.getElementById("cur-lesson-list");
    const waveList = document.getElementById("cur-wave-list");
    const lessonDone = (idx) => idx >= 0 && window.Progress && Progress.isLessonDone(LESSONS[idx].id);
    const waveDone = (id) => window.Progress && Progress.isWaveDone(id);
    lessonList.innerHTML = ACADEMY_PLAN.map((d) => {
      const idx = LESSONS.findIndex((l) => l.day === d.day);
      const built = d.built && idx >= 0;
      const done = built && lessonDone(idx);
      const icon = built ? SACore.mark(done) : SACore.art("locked");
      return `<li class="cur-item ${built ? "is-built" : "is-locked"}${done ? " is-done" : ""}"
                  data-kind="lesson" data-idx="${idx}">
        <button type="button" class="cur-btn"${built ? "" : " disabled"}>
          <span class="cur-icon">${icon}</span>
          <span class="cur-week">M${d.day}</span>
          <span class="cur-name">${d.name}</span>
        </button>
      </li>`;
    }).join("");
    waveList.innerHTML = WAVES.map((w, i) => {
      const done = waveDone(w.concept.id);
      return `<li class="cur-item is-built${done ? " is-done" : ""}" data-kind="wave" data-idx="${i}">
        <button type="button" class="cur-btn">
          <span class="cur-icon">${SACore.mark(done)}</span>
          <span class="cur-week">File ${i + 1}</span>
          <span class="cur-name">${w.concept.name}</span>
        </button>
      </li>`;
    }).join("");

    const lDone = ACADEMY_PLAN.reduce((n, d) => {
      const idx = LESSONS.findIndex((l) => l.day === d.day);
      return n + (d.built && lessonDone(idx) ? 1 : 0);
    }, 0);
    const wDone = WAVES.reduce((n, w) => n + (waveDone(w.concept.id) ? 1 : 0), 0);
    document.getElementById("cur-count-academy").textContent =
      `${lDone} of ${ACADEMY_PLAN.length} done`;
    document.getElementById("cur-count-waves").textContent =
      `${wDone} of ${WAVES.length} done`;

    document.querySelectorAll("#cur-lesson-list .cur-item.is-built").forEach((el) => {
      el.addEventListener("click", () => { close(); opts.onJumpLesson(Number(el.dataset.idx)); });
    });
    document.querySelectorAll("#cur-wave-list .cur-item.is-built").forEach((el) => {
      el.addEventListener("click", () => { close(); opts.onJumpWave(Number(el.dataset.idx)); });
    });
  }

  function toggle() { openState ? close() : open(); }
  function open() {
    refresh();
    document.getElementById("curriculum-drawer").hidden = false;
    document.getElementById("curriculum-btn").setAttribute("aria-expanded", "true");
    document.getElementById("cur-close").focus();
    openState = true;
  }
  function close() {
    document.getElementById("curriculum-drawer").hidden = true;
    document.getElementById("curriculum-btn").setAttribute("aria-expanded", "false");
    const reset = document.getElementById("cur-reset");
    delete reset.dataset.sure; reset.textContent = "Start over (clear my progress)";
    openState = false;
  }

  window.Curriculum = { init, refresh, open, close };
})();
