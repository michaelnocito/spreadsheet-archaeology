/* ============================================================================
 * Getting It Wrong Gets You There Faster — SHARED CORE
 * ----------------------------------------------------------------------------
 * Pieces used by BOTH game modes:
 *   - the Academy (academy.js)  — teach the skill, calm and clean
 *   - the Job     (engine.js)   — apply the skill under the Predecessor's mess
 *
 * Keeping these in one place means a spreadsheet renders identically whether
 * the mentor is walking you through it or you're sweating over a cursed file.
 * ========================================================================== */

(function () {
  "use strict";

  // ----- Safe check evaluator (NO eval) --------------------------------------
  // Evaluates "selected_header_row == 4" against a state object.
  const OPS = {
    "==": (a, b) => a == b, // eslint-disable-line eqeqeq
    "!=": (a, b) => a != b, // eslint-disable-line eqeqeq
    ">=": (a, b) => a >= b,
    "<=": (a, b) => a <= b,
    ">": (a, b) => a > b,
    "<": (a, b) => a < b
  };

  function evalCheck(expr, state) {
    if (!expr) return false;
    const m = String(expr).match(/^\s*([A-Za-z_]\w*)\s*(==|!=|>=|<=|>|<)\s*(.+?)\s*$/);
    if (!m) { console.warn("Unparseable check:", expr); return false; }
    const [, varName, op, rawRight] = m;
    let left = state[varName];
    let right = rawRight.replace(/^["']|["']$/g, "");
    if (left !== null && left !== undefined && right !== "" &&
        !isNaN(Number(left)) && !isNaN(Number(right))) {
      left = Number(left); right = Number(right);
    }
    return OPS[op](left, right);
  }

  // ----- 3D pictures (Fluent Emoji 3D by Microsoft, MIT) ----------------------
  // art("light_bulb") -> a decorative <img>. The page sets SA_ART_BASE when it
  // lives in a sub-folder. Objects only: no people, hands or faces.
  const ART_BASE = window.SA_ART_BASE || "assets/art/";
  function art(name, cls) {
    return `<img class="art3d emo${cls ? " " + cls : ""}" src="${ART_BASE}${name}_3d_v01.webp" alt="" aria-hidden="true" width="20" height="20" decoding="async">`;
  }

  // Progress mark for lists: gray filled circle with a check, or an empty ring.
  function mark(done) {
    return done
      ? `<span class="mark done" role="img" aria-label="Done"></span>`
      : `<span class="mark todo" role="img" aria-label="Not done yet"></span>`;
  }

  // Show choices in a fresh order each time, so the right one has no usual spot.
  function shuffled(list) {
    const a = (list || []).slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const colLetter = (i) => String.fromCharCode(65 + i);

  // Pull the expected answer out of a check like "selected_header_row == 4"
  // or "selected_cell == 'C2'". Used by the dev controls to reveal / auto-solve.
  function rhsValue(expr) {
    const m = String(expr || "").match(/(?:==|>=|<=|>|<)\s*(.+?)\s*$/);
    if (!m) return null;
    const raw = m[1].replace(/^["']|["']$/g, "");
    return raw !== "" && !isNaN(Number(raw)) ? Number(raw) : raw;
  }

  // ----- Spreadsheet renderer -------------------------------------------------
  // renderSheet(host, artifact, opts)
  //   opts.selectable       : clickable row gutter (calls opts.onSelectRow(rowNum))
  //   opts.onSelectRow      : callback(rowNum)
  //   opts.highlightRow     : draw a soft "look here" highlight on this row
  //   opts.selectableCells  : every cell is clickable (calls opts.onSelectCell(addr))
  //   opts.onSelectCell     : callback("B3")
  //   opts.highlightCell    : "B3" — soft glow on a single cell (teach mode)
  //   opts.selectableCols   : column headers (A,B,C…) are clickable
  //   opts.onSelectCol      : callback("B")
  //   opts.highlightCol     : "B" — soft glow on a whole column (teach mode)
  //   opts.locked           : ignore clicks
  // Artifact-intrinsic visuals (read off `a`, not opts): merged_title_row,
  //   blank_rows[], and marker_cells[] (e.g. ["C2","C3"]) — the green corner
  //   flag marking numbers stored as text (Module 4).
  function renderSheet(host, a, opts) {
    opts = opts || {};
    host.innerHTML = "";
    if (!a || a.kind !== "sheet") return;

    const nCols = a.rows.reduce((m, r) => Math.max(m, r.length), 0);
    const table = document.createElement("table");
    table.className = "sheet-table";

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    hr.appendChild(cell("th", "", "corner"));
    for (let c = 0; c < nCols; c++) {
      const letter = colLetter(c);
      const th = cell("th", letter, "colhead");
      th.dataset.col = letter;
      if (opts.highlightCol === letter) th.classList.add("col-highlight");
      if (opts.selectableCols) {
        th.classList.add("clickable-col");
        th.tabIndex = 0;
        th.setAttribute("role", "button");
        th.setAttribute("aria-label", `Select column ${letter}`);
        th.addEventListener("click", () => selectCol(letter));
        th.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCol(letter); }
        });
      }
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    function select(rnum) {
      if (opts.locked) return;
      tbody.querySelectorAll("tr").forEach((tr) =>
        tr.classList.toggle("selected", Number(tr.dataset.row) === rnum));
      if (opts.onSelectRow) opts.onSelectRow(rnum);
    }

    function selectCell(addr, td) {
      if (opts.locked) return;
      tbody.querySelectorAll("td.cell-selected").forEach((c) => c.classList.remove("cell-selected"));
      td.classList.add("cell-selected");
      if (opts.onSelectCell) opts.onSelectCell(addr);
    }

    function selectCol(letter) {
      if (opts.locked) return;
      // Clear any prior column selection (header + cells).
      thead.querySelectorAll("th.col-selected").forEach((c) => c.classList.remove("col-selected"));
      tbody.querySelectorAll("td.col-selected").forEach((c) => c.classList.remove("col-selected"));
      // Apply to this column's header AND every td in the column.
      const head = thead.querySelector(`th[data-col="${letter}"]`);
      if (head) head.classList.add("col-selected");
      tbody.querySelectorAll(`td[data-col="${letter}"]`).forEach((c) => c.classList.add("col-selected"));
      if (opts.onSelectCol) opts.onSelectCol(letter);
    }

    a.rows.forEach((row, ri) => {
      const rnum = ri + 1;
      const tr = document.createElement("tr");
      tr.dataset.row = rnum;

      const rh = cell("th", String(rnum), "rowhead");
      if (opts.selectable) {
        rh.tabIndex = 0;
        rh.setAttribute("role", "button");
        rh.setAttribute("aria-label", `Select row ${rnum} as the header row`);
        rh.addEventListener("click", () => select(rnum));
        rh.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(rnum); }
        });
      }
      tr.appendChild(rh);

      const isBlank = (a.blank_rows || []).includes(rnum);
      if (rnum === a.merged_title_row) {
        const td = cell("td", row[0], "merged-title");
        td.colSpan = nCols;
        tr.appendChild(td);
        tr.classList.add("is-title");
      } else {
        for (let c = 0; c < nCols; c++) {
          const td = cell("td", row[c] != null ? row[c] : "", isBlank ? "blank" : "");
          const colL = colLetter(c);
          const addr = colL + rnum;
          td.dataset.addr = addr;
          td.dataset.col = colL;
          // "Numbers stored as text" marker — Excel's little green corner flag.
          // Intrinsic to the file's data (like blank_rows), so it travels with
          // the artifact and renders identically in Academy and Job.
          if ((a.marker_cells || []).includes(addr)) {
            td.classList.add("text-number");
            const flag = document.createElement("span");
            flag.className = "tn-flag";
            flag.setAttribute("aria-hidden", "true");
            td.appendChild(flag);
          }
          if (opts.highlightCell === addr) td.classList.add("cell-highlight");
          if (opts.highlightCol === colL) td.classList.add("col-highlight");
          if (opts.selectableCells) {
            td.classList.add("clickable-cell");
            td.tabIndex = 0;
            td.setAttribute("role", "button");
            td.setAttribute("aria-label", `Select cell ${addr}`);
            td.addEventListener("click", (e) => { e.stopPropagation(); selectCell(addr, td); });
            td.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCell(addr, td); }
            });
          }
          tr.appendChild(td);
        }
        if (isBlank) tr.classList.add("is-blank");
      }

      if (opts.highlightRow === rnum) tr.classList.add("highlight");
      if (opts.selectable) tr.addEventListener("click", () => select(rnum));
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    host.appendChild(table);
  }

  function cell(tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    return el;
  }

  // ----- Multiple-choice renderer --------------------------------------------
  // renderOptions(host, options, opts)
  //   options          : [{ id, label, note? }]
  //   opts.onSelect    : callback(id)
  //   opts.highlight   : id to softly pre-highlight (guided / teach modes)
  //   opts.locked      : ignore clicks
  //   Choices are shuffled on every render, except in locked worked examples.
  // Appends to host (so a reference sheet can be rendered above it first).
  function renderOptions(host, options, opts) {
    opts = opts || {};
    const wrap = document.createElement("div");
    wrap.className = "options" + (opts.locked ? " options-locked" : "");
    (opts.locked ? (options || []) : shuffled(options)).forEach((o) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-card";
      btn.dataset.opt = o.id;
      if (!opts.locked) btn.setAttribute("aria-pressed", "false");
      if (opts.highlight === o.id) btn.classList.add("option-highlight");
      btn.innerHTML =
        `<span class="option-label">${o.label}</span>` +
        (o.note ? `<span class="option-note">${o.note}</span>` : "");
      btn.addEventListener("click", () => {
        if (opts.locked) return;
        wrap.querySelectorAll(".option-card.option-selected")
          .forEach((c) => { c.classList.remove("option-selected"); c.setAttribute("aria-pressed", "false"); });
        btn.classList.add("option-selected");
        btn.setAttribute("aria-pressed", "true");
        if (opts.onSelect) opts.onSelect(o.id);
      });
      wrap.appendChild(btn);
    });
    host.appendChild(wrap);
  }

  // ----- Shared screen helpers -------------------------------------------------
  const isPhone = () =>
    typeof window.matchMedia === "function" && window.matchMedia("(max-width: 720px)").matches;

  // A long note folds to a few lines, fades at the cut and gets "Show more".
  // A note that fits is left alone: no fold, no fade, no button.
  function fitNote(box, toggle) {
    box.classList.add("is-clamped");
    const long = box.scrollHeight > box.clientHeight + 2;
    box.classList.toggle("is-clamped", long);
    if (!toggle) return;
    toggle.textContent = "Show more";
    toggle.hidden = !long;
  }

  // The left column can be taller than the window. The CSS needs its height to
  // let it scroll with the page until its last line shows, and only then stick.
  function watchRail(rail) {
    if (!rail) return;
    const set = () => rail.style.setProperty("--railh", rail.offsetHeight + "px");
    set();
    if (typeof ResizeObserver === "function") new ResizeObserver(set).observe(rail);
  }

  // On phones the brief is a screen away from the file, so the question is
  // repeated right above the choices (or above the sheet you click in).
  // The CSS shows it on narrow screens only. Call with no task to take it away.
  function placeQuestion(host, task, prompt) {
    const old = host.parentNode.querySelector(".ask-here");
    if (old) old.remove();
    if (!task) return;
    const box = document.createElement("div");
    box.className = "ask-here";
    box.innerHTML = `<span class="ask-eyebrow">Your question</span><p class="ask-here-do">${task}</p>` +
      (prompt ? `<p class="ask-here-more">${prompt}</p>` : "");
    const choices = host.querySelector(".options");
    if (choices) host.insertBefore(box, choices);
    else host.parentNode.insertBefore(box, host);
  }

  // Phones: bring a new step into view. With a question on screen, start at the
  // file when both fit; otherwise keep the question in the middle of the screen.
  function showStep(top, question) {
    if (!isPhone() || !top) return;
    const y = (el) => window.scrollY + el.getBoundingClientRect().top - 12;
    let to = y(top);
    if (question) to = Math.max(to, y(question) - window.innerHeight * 0.4);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, to), behavior: calm ? "auto" : "smooth" });
  }

  window.SACore = { isPhone, fitNote, watchRail, placeQuestion, showStep, art, mark, evalCheck, colLetter, renderSheet, renderOptions, rhsValue };
})();
