"use strict";

(function () {
  const $ = (id) => document.getElementById(id);
  const SUBJECTS = [
    ["physics", "Physics"],
    ["chemistry", "Chemistry"],
    ["maths", "Maths"]
  ];

  let fSubject = "physics";
  let qSubject = "physics";
  let updates = [];
  const score = { physics: [0, 0], chemistry: [0, 0], maths: [0, 0] }; // [correct, answered]

  function makeTabs(container, current, onPick, items = SUBJECTS) {
    container.replaceChildren();
    for (const [key, label] of items) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(key === current));
      b.addEventListener("click", () => onPick(key));
      container.appendChild(b);
    }
  }

  /* ---------- formula sheets ---------- */
  function drawFormulas() {
    makeTabs($("ftabs"), fSubject, (k) => {
      fSubject = k;
      drawFormulas();
    });

    const query = $("fsearch").value.trim().toLowerCase();
    const list = $("flist");
    list.replaceChildren();
    let shown = 0;

    for (const chap of FORMULAS[fSubject]) {
      const chapterMatch = chap.ch.toLowerCase().includes(query);
      const items = chap.f.filter(
        ([label, eq]) => !query || chapterMatch || label.toLowerCase().includes(query) || eq.toLowerCase().includes(query)
      );
      if (!items.length) continue;
      shown += 1;

      const d = document.createElement("details");
      d.className = "chap";
      if (query) d.open = true;

      const sum = document.createElement("summary");
      sum.textContent = chap.ch;
      d.appendChild(sum);

      const ul = document.createElement("ul");
      ul.className = "fl";
      for (const [label, eq] of items) {
        const li = document.createElement("li");
        const n = document.createElement("span");
        n.className = "f-name";
        n.textContent = label;
        const e = document.createElement("span");
        e.className = "f-eq";
        e.textContent = eq;
        li.append(n, e);
        ul.appendChild(li);
      }
      d.appendChild(ul);
      list.appendChild(d);
    }

    if (!shown) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No formulas match your search. Try a shorter word.";
      list.appendChild(p);
    }
  }

  $("fsearch").addEventListener("input", drawFormulas);
  $("fprint").addEventListener("click", () => {
    document.querySelectorAll("#flist details").forEach((d) => (d.open = true));
    window.print();
  });

  /* ---------- question bank ---------- */
  function updateScore() {
    const [right, done] = score[qSubject];
    $("qscore").textContent = done ? `Score: ${right} / ${done} answered` : "Tap an option to answer.";
  }

  function drawQuestions() {
    makeTabs($("qtabs"), qSubject, (k) => {
      qSubject = k;
      drawQuestions();
    });

    const wrap = $("qlist");
    wrap.replaceChildren();
    score[qSubject] = [0, 0];
    updateScore();

    QUESTIONS[qSubject].forEach((item, qi) => {
      const card = document.createElement("div");
      card.className = "item qcard";

      const tag = document.createElement("span");
      tag.className = "tag reach";
      tag.textContent = item.ch;

      const q = document.createElement("p");
      q.className = "qtext";
      q.textContent = `${qi + 1}. ${item.q}`;

      const opts = document.createElement("div");
      opts.className = "opts";
      const sol = document.createElement("p");
      sol.className = "sol hidden";
      const buttons = [];

      item.o.forEach((text, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt";
        b.textContent = `${String.fromCharCode(65 + i)}. ${text}`;
        b.addEventListener("click", () => {
          buttons.forEach((x, xi) => {
            x.disabled = true;
            if (xi === item.a) x.classList.add("correct");
          });
          if (i !== item.a) b.classList.add("wrong");
          const right = i === item.a;
          sol.textContent = (right ? "Correct. " : `Not quite. The answer is ${String.fromCharCode(65 + item.a)}. `) + item.s;
          sol.classList.remove("hidden");
          score[qSubject][1] += 1;
          if (right) score[qSubject][0] += 1;
          updateScore();
        });
        buttons.push(b);
        opts.appendChild(b);
      });

      card.append(tag, q, opts, sol);
      wrap.appendChild(card);
    });
  }

  $("qreset").addEventListener("click", drawQuestions);


  /* ---------- roadmaps (2-month study plan + admission process) ---------- */
  let rmKind = "prep";
  const rmDone = {}; // roadmap name -> Set of finished step numbers

  function loadDone(kind) {
    try {
      const saved = JSON.parse(localStorage.getItem(ROADMAPS[kind].key) || "[]");
      return new Set(Array.isArray(saved) ? saved.filter(Number.isInteger) : []);
    } catch {
      return new Set();
    }
  }

  function saveDone(kind) {
    try {
      localStorage.setItem(ROADMAPS[kind].key, JSON.stringify([...rmDone[kind]]));
    } catch {
      /* progress just will not persist */
    }
  }

  function stepTotal(rm) {
    return rm.phases.reduce((sum, ph) => sum + ph.steps.length, 0);
  }

  function updateRoadmapProgress(kind) {
    const total = stepTotal(ROADMAPS[kind]);
    $("rmbar").max = total;
    $("rmbar").value = rmDone[kind].size;
    $("rmtext").textContent = `${rmDone[kind].size} of ${total} steps done`;
  }

  function drawRoadmap() {
    const kind = rmKind;
    const rm = ROADMAPS[kind];
    if (!rmDone[kind]) rmDone[kind] = loadDone(kind);
    const done = rmDone[kind];

    makeTabs(
      $("rmtabs"),
      kind,
      (k) => {
        rmKind = k;
        drawRoadmap();
      },
      Object.entries(ROADMAPS).map(([k, v]) => [k, v.label])
    );
    $("rmtitle").textContent = rm.title;
    $("rmsub").textContent = rm.sub;

    const note = $("rmnote");
    note.replaceChildren();
    const parts = rm.note.split("{link}");
    note.appendChild(document.createTextNode(parts[0]));
    if (rm.link && parts.length > 1) {
      const a = document.createElement("a");
      a.href = rm.link.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = rm.link.text;
      note.append(a, document.createTextNode(parts[1]));
    }

    const wrap = $("rmap");
    wrap.replaceChildren();
    let n = 0;

    for (const ph of rm.phases) {
      const head = document.createElement("h3");
      head.className = "phase";
      head.textContent = ph.phase;
      wrap.appendChild(head);

      for (const st of ph.steps) {
        const idx = n++;
        const card = document.createElement("div");
        card.className = "rstep" + (done.has(idx) ? " done" : "");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.id = "rm-" + idx;
        cb.checked = done.has(idx);
        cb.setAttribute("aria-label", "Mark step done: " + st.t);
        cb.addEventListener("change", () => {
          if (cb.checked) done.add(idx);
          else done.delete(idx);
          card.classList.toggle("done", cb.checked);
          saveDone(kind);
          updateRoadmapProgress(kind);
        });

        const body = document.createElement("div");
        const h = document.createElement("h4");
        h.textContent = `Step ${idx + 1}: ${st.t}`;
        const d = document.createElement("p");
        d.textContent = st.d;
        const ul = document.createElement("ul");
        for (const item of st.do) {
          const li = document.createElement("li");
          li.textContent = item;
          ul.appendChild(li);
        }
        const tip = document.createElement("p");
        tip.className = "rtip";
        tip.textContent = "Watch out: " + st.tip;
        body.append(h, d, ul, tip);

        card.append(cb, body);
        wrap.appendChild(card);
      }
    }

    const extras = $("rmextras");
    extras.replaceChildren();
    for (const ex of rm.extras) {
      const det = document.createElement("details");
      det.className = "chap";
      const sum = document.createElement("summary");
      sum.textContent = ex.title;
      const list = document.createElement("ul");
      list.className = "plain";
      for (const item of ex.items) {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
      }
      det.append(sum, list);
      extras.appendChild(det);
    }

    const mistakes = $("rmmistakes");
    mistakes.replaceChildren();
    for (const m of rm.mistakes) {
      const li = document.createElement("li");
      li.textContent = m;
      mistakes.appendChild(li);
    }
    updateRoadmapProgress(kind);
  }

  $("rmreset").addEventListener("click", () => {
    rmDone[rmKind] = new Set();
    saveDone(rmKind);
    drawRoadmap();
  });

  /* ---------- updates feed ---------- */
  async function loadUpdates() {
    try {
      const res = await fetch("/api/updates", { credentials: "same-origin" });
      const data = res.ok ? await res.json() : [];
      updates = Array.isArray(data) ? data : [];
    } catch {
      updates = [];
    }
  }

  function renderUpdates(cat) {
    const panel = $("upd-" + cat);
    panel.replaceChildren();
    const list = updates.filter((u) => u && u.category === cat);

    if (!list.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No recent updates. New notices will show up here as soon as they are published.";
      panel.appendChild(p);
      return;
    }

    for (const u of list) {
      const box = document.createElement("div");
      box.className = "upd-item";
      const h = document.createElement("strong");
      h.textContent = String(u.title || "");
      const date = new Date(u.date);
      const when = document.createElement("span");
      when.className = "muted";
      when.textContent = Number.isNaN(date.getTime())
        ? ""
        : " · " + date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      const t = document.createElement("p");
      t.textContent = String(u.text || "");
      box.append(h, when, t);
      panel.appendChild(box);
    }
  }

  document.querySelectorAll("button[data-cat]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cat = btn.dataset.cat;
      const panel = $("upd-" + cat);
      const opening = panel.classList.contains("hidden");
      if (opening) {
        await loadUpdates(); // always fetch the latest when opened
        renderUpdates(cat);
      }
      panel.classList.toggle("hidden", !opening);
      btn.setAttribute("aria-expanded", String(opening));
      btn.textContent = opening ? "Hide" : "Get alerts";
    });
  });

  /* ---------- theme toggle ---------- */
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch {
    /* storage unavailable: follow the device setting */
  }

  $("theme-btn").addEventListener("click", () => {
    const current =
      root.getAttribute("data-theme") || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* ignore */
    }
  });

  /* ---------- mobile menu ---------- */
  const nav = $("site-nav");
  const menuBtn = $("menu-btn");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- used by the study-material cards ---------- */
  window.MHT = {
    open(target) {
      const [kind, subject] = String(target).split(":");
      if (kind === "formulas") {
        fSubject = subject;
        $("fsearch").value = "";
        drawFormulas();
        $("formulas").scrollIntoView({ behavior: "smooth" });
      } else if (kind === "qbank") {
        qSubject = subject || qSubject;
        drawQuestions();
        $("qbank").scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  drawRoadmap();
  drawFormulas();
  drawQuestions();
})();
