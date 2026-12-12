// js/learning.js — Akademi TKRO: modul materi PMKR, kuis latihan mandiri, dan progres lokal tanpa login
(function () {
  "use strict";
  const KEY = "jeekRaceStudy.learning.v1";
  const state = { opened: new Set(), completed: new Set(), active: null, answers: {}, submitted: false, best: null };
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || "{}");
      state.opened = new Set(Array.isArray(p.opened) ? p.opened : []);
      state.completed = new Set(Array.isArray(p.completed) ? p.completed : []);
      state.best = Number.isFinite(p.bestScore) ? p.bestScore : null;
    } catch (e) {
      console.warn("JRS learning progress unavailable", e);
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        opened: [...state.opened],
        completed: [...state.completed],
        bestScore: state.best,
        updatedAt: new Date().toISOString()
      }));
    } catch (e) {
      console.warn("JRS progress could not be saved", e);
    }
    overview();
  }

  function overview() {
    const modules = window.JEEK_LEARNING_MODULES || [];
    const total = modules.length;
    if ($("learning-modules-count")) $("learning-modules-count").textContent = `${state.completed.size} / ${total}`;
    if ($("learning-best-score")) $("learning-best-score").textContent = state.best === null ? "—" : `${state.best}/100`;
    if ($("learning-status")) {
      $("learning-status").textContent = total > 0 && state.completed.size === total
        ? "Semua Materi Selesai"
        : (state.completed.size || state.opened.size) ? "Sedang Belajar" : "Belum Dimulai";
    }
  }

  function renderModules() {
    const grid = $("learning-module-grid");
    const modules = window.JEEK_LEARNING_MODULES || [];
    if (!grid) return;
    grid.innerHTML = "";
    modules.forEach((m) => {
      const done = state.completed.has(m.id);
      const opened = state.opened.has(m.id);
      const card = document.createElement("article");
      card.className = `learning-module-card ${done ? "is-complete" : ""}`;
      card.innerHTML = `
        <div class="module-card-top">
          <span class="module-number">${escapeHtml(m.number)}</span>
          <span class="module-state">${done ? "✓ SELESAI" : opened ? "SUDAH DIBUKA" : "MATERI"}</span>
        </div>
        <span class="module-category">${escapeHtml(m.category)}</span>
        <h3>${escapeHtml(m.title)}</h3>
        <p>${escapeHtml(m.short)}</p>
        <div class="module-card-bottom">
          <span>${m.sections.length} bagian • ${m.components.length} komponen</span>
          <button type="button" class="module-open-btn" data-module="${escapeHtml(m.id)}">${done ? "Pelajari ulang" : "Buka materi"} →</button>
        </div>`;
      grid.appendChild(card);
    });
    grid.querySelectorAll("[data-module]").forEach((b) => {
      b.addEventListener("click", () => openLesson(b.dataset.module));
    });
  }

  function openLesson(id) {
    const modules = window.JEEK_LEARNING_MODULES || [];
    const m = modules.find((x) => x.id === id);
    if (!m) return;
    state.active = id;
    state.opened.add(id);
    $("lesson-category").textContent = m.category;
    $("lesson-title").textContent = m.title;
    $("lesson-summary").textContent = m.summary;
    $("lesson-content").innerHTML = `
      <div class="lesson-objectives"><h3>Tujuan pembelajaran</h3><ul>${m.objectives.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      <div class="lesson-sections">${m.sections.map((s) => `<section><h3>${escapeHtml(s.heading)}</h3><p>${escapeHtml(s.body)}</p></section>`).join("")}</div>
      <div class="lesson-component-box"><h3>Komponen yang perlu dikenali</h3><div class="lesson-chip-list">${m.components.map((x) => `<span>${escapeHtml(x)}</span>`).join("")}</div></div>
      <div class="lesson-connection"><strong>Koneksi dengan My Garage 3D/2D</strong><p>Materi ini berkaitan dengan jalur upgrade <b>${escapeHtml(m.garageLabel)}</b>. Upgrade di dalam game merupakan simulasi pembelajaran mekanika otomotif, bukan rekomendasi modifikasi kendaraan jalan raya.</p></div>`;
    $("btn-lesson-complete").textContent = state.completed.has(id) ? "Materi sudah selesai ✓" : "Tandai Selesai ✓";
    $("learning-lesson-panel").hidden = false;
    renderModules();
    save();
    $("learning-lesson-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeLesson() {
    if ($("learning-lesson-panel")) $("learning-lesson-panel").hidden = true;
    state.active = null;
  }

  function goGarage() {
    const modules = window.JEEK_LEARNING_MODULES || [];
    const m = modules.find((x) => x.id === state.active);
    if (!m) return;
    // Pastikan peserta dapat langsung meninjau My Garage 3D meskipun masuk langsung tanpa login Lobi
    if (typeof window.JeekEnsurePracticePlayer === "function") {
      window.JeekEnsurePracticePlayer();
    }
    const garageBtn = document.querySelector('.nav-btn[data-target="garage"]');
    if (garageBtn) garageBtn.click();
    setTimeout(() => {
      const target = document.querySelector(`.upgrade-card[data-upg-card="${m.garageUpgrade}"]`)
        || [...document.querySelectorAll(".upgrade-card")].find((el) => el.querySelector(`[data-upg="${m.garageUpgrade}"]`));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("learning-highlight");
        setTimeout(() => target.classList.remove("learning-highlight"), 2200);
      }
    }, 240);
  }

  function quizIntro() {
    state.answers = {};
    state.submitted = false;
    if ($("learning-quiz")) {
      $("learning-quiz").innerHTML = `<div class="quiz-empty"><div class="quiz-empty-icon">?</div><h3>Siap menguji pemahaman?</h3><p>Pilih “Mulai Kuis” untuk membuka 10 soal sistem kendaraan.</p></div>`;
    }
  }

  function startQuiz() {
    state.answers = {};
    state.submitted = false;
    $("learning-quiz")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    renderQuiz();
  }

  function resultMarkup() {
    const qs = window.JEEK_LEARNING_QUIZ || [];
    const correct = qs.reduce((n, q, i) => n + (state.answers[i] === q.answer ? 1 : 0), 0);
    const score = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    return `<div class="quiz-result"><span class="learning-kicker">HASIL KUIS</span><strong class="quiz-score">${score}<small>/100</small></strong>
      <h3>${score >= 80 ? "Pemahaman sangat baik!" : score >= 60 ? "Cukup baik, lanjutkan belajar." : "Pelajari kembali materi dan coba lagi."}</h3>
      <p>Jawaban benar: <b>${correct} dari ${qs.length}</b>. Pembahasan setiap soal ditampilkan di atas.</p>
      <button type="button" id="btn-quiz-again" class="learning-secondary">Coba Lagi</button></div>`;
  }

  function renderQuiz() {
    const qs = window.JEEK_LEARNING_QUIZ || [];
    const count = Object.keys(state.answers).length;
    const box = $("learning-quiz");
    if (!box || !qs.length) return;
    box.innerHTML = `<div class="quiz-progress-row"><span>PERTANYAAN DIJAWAB</span><strong>${count}/${qs.length}</strong></div>
      <div class="quiz-progress-track"><span style="width:${(count / qs.length) * 100}%"></span></div>
      <div class="quiz-question-list">${qs.map((q, i) => {
        const chosen = state.answers[i];
        const correct = chosen === q.answer;
        return `<fieldset class="quiz-question ${state.submitted ? (correct ? "answer-correct" : "answer-wrong") : ""}">
          <legend><span>SOAL ${String(i + 1).padStart(2, "0")}</span>${escapeHtml(q.q)}</legend>
          <div class="quiz-options">${q.options.map((opt, j) => `<label class="quiz-option ${chosen === j ? "selected" : ""} ${state.submitted && j === q.answer ? "correct-option" : ""}">
            <input type="radio" name="question-${i}" value="${j}" ${chosen === j ? "checked" : ""} ${state.submitted ? "disabled" : ""}>
            <span class="option-letter">${String.fromCharCode(65 + j)}</span><span>${escapeHtml(opt)}</span></label>`).join("")}</div>
          ${state.submitted ? `<div class="quiz-explanation"><strong>${correct ? "✓ Benar" : "✕ Belum tepat"}</strong><p>${escapeHtml(q.explanation)}</p></div>` : ""}
        </fieldset>`;
      }).join("")}</div>
      ${state.submitted ? resultMarkup() : `<div class="quiz-submit-row"><span>${count === qs.length ? "Semua soal sudah dijawab." : `Masih ada ${qs.length - count} soal belum dijawab.`}</span><button type="button" id="btn-submit-quiz" class="learning-primary" ${count !== qs.length ? "disabled" : ""}>Periksa Jawaban</button></div>`}`;
    if (!state.submitted) {
      box.querySelectorAll('input[type="radio"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          const match = radio.name.match(/^question-(\d+)$/);
          if (!match) return;
          state.answers[Number(match[1])] = Number(radio.value);
          renderQuiz();
        });
      });
      $("btn-submit-quiz")?.addEventListener("click", submitQuiz);
    } else {
      $("btn-quiz-again")?.addEventListener("click", startQuiz);
    }
  }

  function submitQuiz() {
    const qs = window.JEEK_LEARNING_QUIZ || [];
    if (!qs.length || Object.keys(state.answers).length !== qs.length) return;
    const correct = qs.reduce((n, q, i) => n + (state.answers[i] === q.answer ? 1 : 0), 0);
    const score = Math.round((correct / qs.length) * 100);
    state.submitted = true;
    if (state.best === null || score > state.best) state.best = score;
    if (window.JeekAudio) {
      if (score >= 70) window.JeekAudio.playCorrect();
      else window.JeekAudio.playBeep(440, 0.14);
    }
    save();
    renderQuiz();
  }

  function init() {
    if (!window.JEEK_LEARNING_MODULES || !$("screen-learning")) return;
    load();
    renderModules();
    overview();
    quizIntro();
    $("btn-learning-start")?.addEventListener("click", () => $("learning-module-grid")?.scrollIntoView({ behavior: "smooth" }));
    $("btn-close-lesson")?.addEventListener("click", closeLesson);
    $("btn-lesson-complete")?.addEventListener("click", () => {
      if (!state.active) return;
      state.completed.add(state.active);
      if (window.JeekAudio) window.JeekAudio.playCorrect();
      save();
      renderModules();
      $("btn-lesson-complete").textContent = "Materi sudah selesai ✓";
    });
    $("btn-lesson-garage")?.addEventListener("click", goGarage);
    $("btn-start-quiz")?.addEventListener("click", startQuiz);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
