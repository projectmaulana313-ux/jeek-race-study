// js/app.js — Controller Terpadu Jeek Race Study v2 (3D PBR Studio + 2D HD + Kuis PMKR + Turnamen + Drag 402m)
(function () {
  const STORAGE_KEY = "jeek_race_study_leaderboard_v2";

  const state = {
    mode: "solo",
    className: "XI TKR 1",
    qCount: 10,
    topic: "ALL",
    tourneyRosterNames: ["Andi (TKR 1)", "Budi (TKR 1)", "Citra (TKR 1)"],
    players: [],
    currentPlayerIdx: 0,
    brandFilter: "ALL",
    garageViewMode: "3d", // "3d" | "2d"
    quizState: null,
    showroomSnapshots: null
  };

  let showroom3D = null;
  let garage3D = null;
  let raceEngine = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentPlayer() {
    return state.players[state.currentPlayerIdx] || null;
  }

  function createPlayer(name, className) {
    return {
      id: "p_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name,
      className,
      carId: window.JEEK_CARS[0].id,
      mods: {},
      paintHex: null,
      points: 0,
      earnedPoints: 0,
      correctCount: 0,
      totalQuestions: 0,
      bestET: null,
      topSpeedKmh: 0,
      perfectShifts: 0,
      wonRace: false
    };
  }

  function getCarById(id) {
    return window.JEEK_CARS.find((c) => c.id === id) || window.JEEK_CARS[0];
  }

  function getCarPaint(player, car) {
    return (player && player.paintHex) || car.defaultColor;
  }

  function updateHeaderPoints() {
    const p = currentPlayer();
    const nameEl = $("header-player-name");
    const ptsEl = $("header-points");
    if (!p) {
      nameEl.textContent = "Siap Main";
      ptsEl.textContent = "0 PTS";
      return;
    }
    nameEl.textContent = state.mode === "tournament"
      ? `${p.name} (${state.currentPlayerIdx + 1}/${state.players.length})`
      : p.name;
    ptsEl.textContent = `${p.points} PTS`;
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("active"));

    const target = $(`screen-${screenId}`);
    if (target) target.classList.add("active");
    const activeBtn = document.querySelector(`.nav-btn[data-target="${screenId}"]`);
    if (activeBtn) activeBtn.classList.add("active");

    if (screenId !== "race" && raceEngine) {
      raceEngine.stopRace();
      raceEngine.setAmbientActive(false);
    }

    if (screenId === "showroom") {
      renderShowroom();
      if (showroom3D) setTimeout(() => showroom3D.resize(), 60);
    }
    if (screenId === "garage") {
      renderGarage();
      if (garage3D) setTimeout(() => garage3D.resize(), 60);
    }
    if (screenId === "race") {
      syncRaceArena();
      if (raceEngine) raceEngine.setAmbientActive(true);
    }
    if (screenId === "podium") renderPodiumScreen();

    window.scrollTo({ top: 0, behavior: "instant" });
    updateHeaderPoints();
  }

  // ===== 1. LOBI & TURNAMEN =====
  function renderTourneyRoster() {
    const wrap = $("tourney-players-list");
    wrap.innerHTML = "";
    state.tourneyRosterNames.forEach((name, idx) => {
      const chip = document.createElement("span");
      chip.className = "tourney-chip";
      chip.innerHTML = `${escapeHtml(name)} <button type="button" title="Hapus">×</button>`;
      chip.querySelector("button").addEventListener("click", () => {
        state.tourneyRosterNames.splice(idx, 1);
        renderTourneyRoster();
      });
      wrap.appendChild(chip);
    });
  }

  function initLobby() {
    document.querySelectorAll(".mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".mode-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        state.mode = tab.dataset.mode;
        $("form-solo").hidden = state.mode !== "solo";
        $("form-tournament").hidden = state.mode !== "tournament";
      });
    });

    renderTourneyRoster();

    $("btn-add-tourney-player").addEventListener("click", () => {
      const inp = $("tourney-add-name");
      const val = inp.value.trim();
      if (!val) return;
      if (state.tourneyRosterNames.length >= 6) {
        alert("Maksimal 6 peserta dalam 1 sesi turnamen cepat.");
        return;
      }
      state.tourneyRosterNames.push(val);
      inp.value = "";
      renderTourneyRoster();
    });

    $("form-solo").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("solo-name").value.trim() || "Siswa TKR";
      const cls = $("solo-class").value.trim() || "XI TKR 1";
      state.mode = "solo";
      state.className = cls;
      state.qCount = Number($("solo-qcount").value) || 10;
      state.topic = $("solo-topic").value || "ALL";
      state.players = [createPlayer(name, cls)];
      state.currentPlayerIdx = 0;
      showScreen("showroom");
    });

    $("form-tournament").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.tourneyRosterNames.length < 2) {
        alert("Tambahkan minimal 2 siswa/kelompok untuk Turnamen Kelas!");
        return;
      }
      const cls = $("tourney-class").value.trim() || "Turnamen TKR";
      state.mode = "tournament";
      state.className = cls;
      state.qCount = Number($("tourney-qcount").value) || 5;
      state.topic = "ALL";
      state.players = state.tourneyRosterNames.map((n) => createPlayer(n, cls));
      state.currentPlayerIdx = 0;
      showScreen("showroom");
    });

    $("btn-open-leaderboard").addEventListener("click", () => showScreen("podium"));
    $("btn-open-learning")?.addEventListener("click", () => showScreen("learning"));
  }

  function syncHoodButtonUI(btn, open) {
    if (!btn) return;
    btn.classList.toggle("open", open);
    btn.textContent = open ? "🔧 Tutup Kap Mesin" : "🔧 Buka Kap Mesin";
  }

  // ===== 2. SHOWROOM 3D ASIA =====
  function syncShowroomLivePreview() {
    const p = currentPlayer();
    const selectedId = p ? p.carId : window.JEEK_CARS[0].id;
    const car = getCarById(selectedId);

    $("showroom-preview-name").textContent = `${car.brand} ${car.name} (STD)`;
    $("showroom-preview-specs").textContent = `${car.engine} • ${car.basePower} bhp • ${car.baseWeight} kg`;

    const stage = $("showroom-stage-3d");
    if (window.JeekCar3DViewer) {
      if (!showroom3D) {
        showroom3D = new window.JeekCar3DViewer(stage, {
          perfEl: $("showroom-perf-hud"),
          onHoodChange: (open) => syncHoodButtonUI($("btn-showroom-hood"), open)
        });
        showroom3D.setCameraPreset("front34");
      }
      showroom3D.updateCar(car, {}, car.defaultColor);
    } else {
      stage.innerHTML = `<canvas id="showroom-hero-2d" width="460" height="210" style="width:100%;height:100%;object-fit:contain;"></canvas>`;
      const c = $("showroom-hero-2d");
      window.JeekCar2D.drawRealisticCar2D(c.getContext("2d"), car, {}, car.defaultColor, { x: 0, y: 18, scale: 1 });
    }
  }

  function renderShowroom() {
    const p = currentPlayer();
    $("showroom-turn-badge").textContent = p
      ? (state.mode === "tournament"
        ? `GILIRAN PESERTA ${state.currentPlayerIdx + 1}/${state.players.length}: ${p.name.toUpperCase()}`
        : `SISWA: ${p.name.toUpperCase()} (${p.className})`)
      : "PEMILIHAN KENDARAAN STANDAR";

    if (!state.showroomSnapshots && window.JeekCar3DViewer) {
      state.showroomSnapshots = window.JeekCar3DViewer.renderShowroomSnapshots(window.JEEK_CARS);
    }
    syncShowroomLivePreview();

    const grid = $("showroom-grid");
    grid.innerHTML = "";
    const selectedId = p ? p.carId : window.JEEK_CARS[0].id;

    const cars = window.JEEK_CARS.filter((c) =>
      state.brandFilter === "ALL" ? true : c.brand.toUpperCase() === state.brandFilter
    );

    cars.forEach((car) => {
      const isSelected = car.id === selectedId;
      const snapUrl = state.showroomSnapshots && state.showroomSnapshots[car.id];
      const pwrPct = Math.min(100, Math.round((car.basePower / 320) * 100));
      const wgtPct = Math.min(100, Math.round((car.baseWeight / 2200) * 100));
      const grpPct = Math.min(100, Math.round(car.baseGrip));
      const card = document.createElement("div");
      card.className = `car-card ${isSelected ? "selected" : ""}`;
      card.innerHTML = `
        <div class="car-photo-wrap">
          <span class="brand-badge ${car.brand.toLowerCase()}">${escapeHtml(car.brand)} • STD</span>
          <div class="car-spec-pills">
            <span class="car-pill-tag">${escapeHtml(car.year || "JDM")}</span>
            <span class="car-pill-tag">${escapeHtml(car.drivetrain)}</span>
          </div>
          ${isSelected ? `<span class="car-selected-tag">AKTIF • DIPILIH</span>` : ""}
          ${snapUrl
            ? `<img class="showroom-3d-snap" src="${snapUrl}" alt="${escapeHtml(car.name)} 3D" />`
            : `<canvas class="showroom-2d-fallback" width="460" height="200"></canvas>`
          }
        </div>
        <div class="car-card-body">
          <h3>${escapeHtml(car.name)}</h3>
          <p class="engine-code">${escapeHtml(car.engine)} • ${escapeHtml(car.displacement)}</p>
          <p class="car-desc">${escapeHtml(car.description)}</p>
          <div class="car-mini-bars">
            <div class="car-mini-bar-item">
              <small>POWER</small>
              <strong>${car.basePower} bhp</strong>
              <div class="mini-bar-track"><div class="mini-bar-fill pwr" style="width:${pwrPct}%"></div></div>
            </div>
            <div class="car-mini-bar-item">
              <small>BOBOT</small>
              <strong>${car.baseWeight} kg</strong>
              <div class="mini-bar-track"><div class="mini-bar-fill wgt" style="width:${wgtPct}%"></div></div>
            </div>
            <div class="car-mini-bar-item">
              <small>GRIP STD</small>
              <strong>${car.baseGrip} pts</strong>
              <div class="mini-bar-track"><div class="mini-bar-fill grp" style="width:${grpPct}%"></div></div>
            </div>
          </div>
          <div class="mini-specs">
            <span>🔁 ${car.gears}-Speed</span>
            <span>📈 Redline ${(car.redline || 7500).toLocaleString("id-ID")} RPM</span>
            <span>${car.turbo ? "🐌 Turbo" : "🌀 NA"}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-select" data-id="${car.id}">
              ${isSelected ? "✓ Aktif di Stage 3D" : "Pratinjau 3D"}
            </button>
            <button type="button" class="btn-go-garage" data-id="${car.id}">Pilih &amp; Soal PMKR →</button>
          </div>
        </div>
      `;
      grid.appendChild(card);

      if (!snapUrl) {
        const fbCanvas = card.querySelector(".showroom-2d-fallback");
        if (fbCanvas) {
          window.JeekCar2D.drawRealisticCar2D(fbCanvas.getContext("2d"), car, {}, car.defaultColor, { x: 0, y: 14, scale: 1 });
        }
      }
    });

    grid.querySelectorAll(".btn-select").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!currentPlayer()) {
          alert("Isi nama siswa di Lobi terlebih dahulu.");
          showScreen("lobby");
          return;
        }
        currentPlayer().carId = btn.dataset.id;
        currentPlayer().paintHex = null;
        renderShowroom();
      });
    });

    grid.querySelectorAll(".btn-go-garage").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!currentPlayer()) {
          alert("Isi nama siswa di Lobi terlebih dahulu.");
          showScreen("lobby");
          return;
        }
        const player = currentPlayer();
        player.carId = btn.dataset.id;
        player.paintHex = null;
        player.mods = {};
        startQuizForCurrentPlayer();
      });
    });
  }

  // ===== 3. KUIS PILIHAN GANDA PMKR =====
  function startQuizForCurrentPlayer() {
    const p = currentPlayer();
    const questions = window.JeekQuestions.sample(state.qCount, state.topic);
    state.quizState = {
      questions,
      index: 0,
      correct: 0,
      streak: 0,
      earnedPoints: 0,
      answered: false
    };
    p.totalQuestions = questions.length;
    p.correctCount = 0;
    p.earnedPoints = 0;
    p.points = 0;

    $("quiz-question-card").hidden = false;
    $("quiz-summary").hidden = true;
    renderQuestion();
    showScreen("quiz");
  }

  function renderQuestion() {
    const p = currentPlayer();
    const qz = state.quizState;
    const q = qz.questions[qz.index];
    const car = getCarById(p.carId);

    $("quiz-player-info").textContent = `SISWA: ${p.name.toUpperCase()} • MOBIL: ${car.brand.toUpperCase()} ${car.name.toUpperCase()}`;
    $("quiz-topic-badge").textContent = state.topic === "ALL" ? "Evaluasi Sistem PMKR Lengkap" : state.topic;
    $("quiz-progress-text").textContent = `${qz.index + 1} / ${qz.questions.length}`;
    $("quiz-correct-count").textContent = String(qz.correct);
    $("quiz-streak-count").textContent = `${qz.streak}x`;
    $("quiz-earned-pts").textContent = `${qz.earnedPoints} PTS`;
    $("quiz-progress-bar").style.width = ((qz.index / qz.questions.length) * 100) + "%";

    $("q-topic-tag").textContent = q.topic;
    const bonusPreview = qz.streak >= 2 ? 50 : 0;
    $("q-reward-tag").textContent = bonusPreview > 0
      ? `Benar: +150 PTS (+${bonusPreview} Bonus Streak) • Salah: 0 PTS`
      : "Benar: +150 PTS • Salah: 0 PTS";
    $("q-text").textContent = q.question;

    const optsWrap = $("q-options");
    optsWrap.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "q-opt-btn";
      btn.innerHTML = `<span class="q-letter">${letters[idx]}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener("click", () => handleQuizAnswer(idx));
      optsWrap.appendChild(btn);
    });

    $("q-explanation").hidden = true;
    qz.answered = false;
  }

  function handleQuizAnswer(selectedIdx) {
    const qz = state.quizState;
    if (qz.answered) return;
    qz.answered = true;

    const q = qz.questions[qz.index];
    const isCorrect = selectedIdx === q.answer;
    const p = currentPlayer();

    const buttons = $("q-options").querySelectorAll(".q-opt-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add("correct");
      else if (idx === selectedIdx && !isCorrect) btn.classList.add("wrong");
    });

    let gained = 0;
    if (isCorrect) {
      qz.correct += 1;
      qz.streak += 1;
      const streakBonus = qz.streak >= 3 ? 50 : qz.streak === 2 ? 25 : 0;
      gained = 150 + streakBonus;
      qz.earnedPoints += gained;
      p.correctCount = qz.correct;
      p.earnedPoints = qz.earnedPoints;
      p.points = qz.earnedPoints;
      window.JeekAudio.playCorrect();
    } else {
      qz.streak = 0;
      window.JeekAudio.playWrong();
    }

    $("quiz-correct-count").textContent = String(qz.correct);
    $("quiz-streak-count").textContent = `${qz.streak}x`;
    $("quiz-earned-pts").textContent = `${qz.earnedPoints} PTS`;
    updateHeaderPoints();

    const badge = $("exp-badge");
    badge.className = "exp-badge " + (isCorrect ? "ok" : "bad");
    badge.textContent = isCorrect
      ? `BENAR! +${gained} PTS untuk Modifikasi Mobil`
      : "SALAH! +0 PTS (Tidak mendapat poin modifikasi)";

    $("exp-text").textContent = q.explanation;
    $("btn-next-question").textContent = qz.index + 1 >= qz.questions.length
      ? "LIHAT HASIL & MASUK GARASI ▶"
      : "SOAL BERIKUTNYA ▶";
    $("q-explanation").hidden = false;
  }

  function showQuizSummary() {
    const p = currentPlayer();
    const qz = state.quizState;
    const total = qz.questions.length;
    const wrong = total - qz.correct;
    const score = Math.round((qz.correct / total) * 100);

    $("quiz-progress-bar").style.width = "100%";
    $("quiz-question-card").hidden = true;
    $("quiz-summary").hidden = false;

    $("sum-correct").textContent = `${qz.correct} / ${total}`;
    $("sum-wrong").textContent = String(wrong);
    $("sum-score").textContent = String(score);
    $("sum-pts").textContent = `${qz.earnedPoints} PTS`;
    $("summary-headline").textContent = score >= 80
      ? `Luar Biasa, ${p.name}! Poin Modif Melimpah!`
      : score >= 50
        ? `Bagus, ${p.name}! Atur Strategi Modifikasi di Garasi 3D.`
        : `Tetap Semangat, ${p.name}! Pelajari Pembahasan PMKR di Kelas.`;
  }

  // ===== 4. MY GARAGE (3D PBR TURNTABLE + 2D HD STUDIO) =====
  function renderGarage() {
    const p = currentPlayer();
    if (!p) return;
    const car = getCarById(p.carId);
    const mods = p.mods;
    const paint = getCarPaint(p, car);
    const stats = window.calcJeekStats(car, mods);

    $("garage-car-name").textContent = `${car.brand} ${car.name}`;
    $("garage-car-engine").textContent = `${car.engine} • ${car.drivetrain}`;
    $("garage-owner-info").textContent = `Mekanik: ${p.name} (${p.className}) • Benar PMKR: ${p.correctCount}/${p.totalQuestions}`;
    $("garage-wallet-pill").textContent = `Saldo: ${p.points} PTS`;

    const stage3D = $("stage-3d");
    const stage3DWrap = $("stage-3d-wrap");
    const stage2D = $("stage-2d");
    const camBar = $("camera-presets-bar");
    const garage3DActions = $("garage-3d-actions");
    const canUse3D = typeof window.JeekCar3DViewer !== "undefined";
    const use3D = state.garageViewMode === "3d" && canUse3D;

    if (use3D) {
      if (stage3DWrap) stage3DWrap.hidden = false;
      stage2D.hidden = true;
      camBar.hidden = false;
      if (garage3DActions) garage3DActions.hidden = false;
      if (!garage3D) {
        garage3D = new window.JeekCar3DViewer(stage3D, {
          perfEl: $("garage-perf-hud"),
          onHoodChange: (open) => syncHoodButtonUI($("btn-garage-hood"), open)
        });
      }
      garage3D.updateCar(car, mods, paint);
    } else {
      if (stage3DWrap) stage3DWrap.hidden = true;
      stage2D.hidden = false;
      camBar.hidden = true;
      if (garage3DActions) garage3DActions.hidden = true;
      const c2d = $("garage-2d-canvas");
      const ctx = c2d.getContext("2d");
      ctx.clearRect(0, 0, c2d.width, c2d.height);
      window.JeekCar2D.drawRealisticCar2D(ctx, car, mods, paint, { x: 75, y: 40, scale: 1.18 });
    }

    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === (use3D ? "3d" : "2d"));
    });

    const activeVisuals = [];
    window.JEEK_UPGRADES.forEach((upg) => {
      const lvl = mods[upg.id] || 0;
      if (lvl > 0) activeVisuals.push(`${upg.name} Stg.${lvl}`);
    });
    if ((mods.induction || 0) >= 2) activeVisuals.push("FMIC Intercooler");
    if ((mods.engine_cooling || 0) >= 2) activeVisuals.push("Carbon Hood Scoop");
    if ((mods.exhaust || 0) >= 1) activeVisuals.push("Titanium Exhaust");
    if ((mods.wheels_tires || 0) >= 1) activeVisuals.push("Velg Forged TE37");
    if ((mods.aero_wing || 0) >= 2) activeVisuals.push("Carbon GT Wing");
    $("visual-mods-tags").innerHTML = activeVisuals.length
      ? activeVisuals.map((v) => `<span class="mod-pill">✓ ${escapeHtml(v)}</span>`).join("")
      : `<span class="mod-pill std">Kondisi Standar Pabrikan (STD)</span>`;

    const pwrDelta = stats.power - car.basePower;
    const wgtDelta = stats.weight - car.baseWeight;
    const grpDelta = stats.grip - car.baseGrip;
    $("stat-power-val").innerHTML = `${stats.power} bhp${pwrDelta > 0 ? `<span class="stat-delta">+${pwrDelta}</span>` : ""}`;
    $("stat-power-bar").style.width = `${Math.min(100, (stats.power / 700) * 100)}%`;
    $("stat-weight-val").innerHTML = `${stats.weight} kg${wgtDelta !== 0 ? `<span class="stat-delta">${wgtDelta > 0 ? "+" : ""}${wgtDelta}</span>` : ""}`;
    $("stat-weight-bar").style.width = `${Math.min(100, (stats.weight / 2200) * 100)}%`;
    $("stat-grip-val").innerHTML = `${stats.grip} pts${grpDelta > 0 ? `<span class="stat-delta">+${grpDelta}</span>` : ""}`;
    $("stat-grip-bar").style.width = `${Math.min(100, stats.grip)}%`;

    const paintWrap = $("paint-picker");
    paintWrap.innerHTML = "";
    window.JEEK_PAINTS.forEach((pt) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = `paint-swatch ${paint === pt.hex ? "active" : ""}`;
      swatch.style.background = pt.hex;
      swatch.title = `${pt.name} (GRATIS)`;
      swatch.addEventListener("click", () => {
        p.paintHex = pt.hex;
        renderGarage();
      });
      paintWrap.appendChild(swatch);
    });

    const upgGrid = $("upgrades-grid");
    upgGrid.innerHTML = "";
    const groups = [
      { title: "⚡ Powertrain, Induksi & EMS", sub: "Efisiensi Pembakaran & Boost", ids: ["induction", "engine_cooling", "ecu_fuel", "exhaust"] },
      { title: "🏁 Sasis, Roda & Aerodinamika", sub: "Traksi Launch & Stabilitas 402m", ids: ["wheels_tires", "aero_wing"] }
    ];

    groups.forEach((grp) => {
      const items = window.JEEK_UPGRADES.filter((u) => grp.ids.includes(u.id));
      if (!items.length) return;
      const grpEl = document.createElement("div");
      grpEl.className = "upg-group";
      grpEl.innerHTML = `<div class="upg-group-head"><span>${grp.title}</span><small>${grp.sub}</small></div><div class="upg-group-cards"></div>`;
      const cardsWrap = grpEl.querySelector(".upg-group-cards");

      items.forEach((upg) => {
        const curStage = mods[upg.id] || 0;
        const next = upg.stages[curStage];
        const box = document.createElement("div");
        box.className = `upgrade-card ${curStage >= 3 ? "maxed" : (curStage > 0 ? "installed" : "")}`;
        box.dataset.upgCard = upg.id;
        box.innerHTML = `
          <div class="upg-top">
            <div><h4>${escapeHtml(upg.name)}</h4><small class="pmkr-tag">${escapeHtml(upg.pmkrTopic)}</small></div>
            <div class="upg-stage-wrap">
              <span class="stage-badge">Stage ${curStage}/3</span>
              <div class="stage-pips" aria-hidden="true">
                <span class="${curStage >= 1 ? "lit" : ""}"></span>
                <span class="${curStage >= 2 ? "lit" : ""}"></span>
                <span class="${curStage >= 3 ? "lit" : ""}"></span>
              </div>
            </div>
          </div>
          <p class="upg-visual-hint">Visual: ${escapeHtml(upg.visualDesc)}</p>
          ${next ? `
            <div class="upg-next">
              <strong>Next: ${escapeHtml(next.title)}</strong>
              <div class="upg-deltas">
                ${next.power ? `<span>+${next.power} bhp</span>` : ""}
                ${next.weight ? `<span>${next.weight > 0 ? "+" : ""}${next.weight} kg</span>` : ""}
                ${next.grip ? `<span>+${next.grip} grip</span>` : ""}
              </div>
            </div>
            <button type="button" class="btn-upgrade" data-upg="${upg.id}" ${p.points < next.cost ? "disabled" : ""}>
              Pasang Stage ${next.stage} (${next.cost} PTS)
            </button>
          ` : `<div class="upg-maxed">★ MAX STAGE 3 TERPASANG</div>`}
        `;
        cardsWrap.appendChild(box);
      });

      upgGrid.appendChild(grpEl);
    });

    upgGrid.querySelectorAll(".btn-upgrade").forEach((btn) => {
      btn.addEventListener("click", () => {
        const upg = window.JEEK_UPGRADES.find((u) => u.id === btn.dataset.upg);
        const curStage = mods[upg.id] || 0;
        const next = upg.stages[curStage];
        if (!next || p.points < next.cost) return;
        p.points -= next.cost;
        mods[upg.id] = curStage + 1;
        window.JeekAudio.playUpgrade();
        updateHeaderPoints();
        renderGarage();
      });
    });

    const raceBtn = $("btn-garage-to-race");
    if (state.mode === "tournament" && state.currentPlayerIdx + 1 < state.players.length) {
      raceBtn.textContent = `Simpan & Giliran Peserta ${state.currentPlayerIdx + 2}/${state.players.length} →`;
    } else if (state.mode === "tournament") {
      raceBtn.textContent = "Semua Siap! Masuk Arena Drag 402m →";
    } else {
      raceBtn.textContent = "Uji Drag 402m →";
    }
  }

  // ===== 5. ARENA DRAG RACE 402M =====
  function populateRivalCarSelect(playerCar) {
    const sel = $("select-rival-car");
    if (!sel) return;
    const prev = sel.value || "auto";
    const others = window.JEEK_CARS.filter((c) => c.id !== playerCar.id);
    sel.innerHTML = `<option value="auto">Auto (JEEK_CARS)</option>` +
      others.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.brand)} ${escapeHtml(c.name)}</option>`).join("");
    sel.value = others.some((c) => c.id === prev) ? prev : "auto";
  }

  function buildSoloRival(car) {
    const diffs = window.JEEK_DIFFICULTIES || {};
    const tier = ($("select-rival") && $("select-rival").value) || "intermediate";
    const diff = diffs[tier] || diffs.intermediate || { key: "intermediate", label: "Intermediate", mods: { exhaust: 1 } };
    const chosenId = $("select-rival-car") ? $("select-rival-car").value : "auto";
    const pool = window.JEEK_CARS.filter((c) => c.id !== car.id);
    let rivalCar = chosenId && chosenId !== "auto" ? pool.find((c) => c.id === chosenId) : null;
    if (!rivalCar) {
      const prefOrder = tier === "beginner"
        ? ["ae86-trueno", "pajero-dakar", "eclipse-gsx"]
        : tier === "intermediate"
          ? ["eclipse-gsx", "gr-yaris", "evo-ix"]
          : tier === "expert"
            ? ["supra-mk4", "evo-ix", "gr-yaris"]
            : ["evo-ix", "gr-yaris", "supra-mk4"];
      rivalCar = prefOrder.map((id) => pool.find((c) => c.id === id)).find(Boolean) || pool[0];
    }

    const aiStats = window.calcJeekStats(rivalCar, diff.mods || {});
    let rivalPaint = rivalCar.defaultColor;
    if (tier === "expert" && rivalCar.id === "supra-mk4") rivalPaint = "#ea580c";
    else if (tier === "expert" && rivalCar.id === "evo-ix") rivalPaint = "#eab308";

    return {
      name: `${rivalCar.name} (${diff.label})`,
      car: rivalCar,
      power: aiStats.power,
      weight: aiStats.weight,
      grip: aiStats.grip,
      paintHex: rivalPaint,
      mods: diff.mods || {},
      difficulty: diff.key || tier
    };
  }

  function syncRaceArena() {
    const p = currentPlayer();
    if (!p) return;
    const car = getCarById(p.carId);
    const stats = window.calcJeekStats(car, p.mods);
    const paint = getCarPaint(p, car);

    const isTourney = state.mode === "tournament";
    $("solo-rival-wrap").hidden = isTourney;
    if (!isTourney) populateRivalCarSelect(car);

    let rivalCfg;
    if (isTourney) {
      const oppIdx = (state.currentPlayerIdx + 1) % state.players.length;
      const opp = state.players[oppIdx];
      const oppCar = getCarById(opp.carId);
      const oppStats = window.calcJeekStats(oppCar, opp.mods);
      rivalCfg = {
        name: `${opp.name} (${oppCar.name})`,
        car: oppCar,
        power: oppStats.power,
        weight: oppStats.weight,
        grip: oppStats.grip,
        paintHex: getCarPaint(opp, oppCar),
        mods: opp.mods,
        difficulty: "professional"
      };
      $("race-heat-label").textContent = `TURNAMEN KELAS • HEAT ${state.currentPlayerIdx + 1} DARI ${state.players.length}`;
      $("race-car-title").textContent = `${p.name} (${car.name} • ${stats.power} bhp) vs ${opp.name} (${oppStats.power} bhp)`;
    } else {
      rivalCfg = buildSoloRival(car);
      $("race-heat-label").textContent = "TOKYO NIGHT • SHUTO EXPRESSWAY 402M";
      $("race-car-title").textContent = `${p.name}: ${car.brand} ${car.name} (${stats.power} bhp • ${stats.weight} kg)`;
    }

    $("race-result-banner").hidden = true;
    $("race-result-banner").classList.remove("foul", "victory", "defeat");
    $("btn-start-race").disabled = false;

    const recs = window.DragRaceEngine.getRecords();
    const carRec = recs.byCar && recs.byCar[car.id];
    const recEl = $("drag-track-record-pill");
    if (recEl) {
      recEl.textContent = carRec
        ? `🏆 Rekor ${car.name}: ${carRec.et.toFixed(3)}s (${Math.round(carRec.trapSpeedKmh)} km/h)`
        : (recs.trackBest ? `🏆 Rekor Lintasan: ${recs.trackBest.et.toFixed(3)}s` : "🏆 Rekor Lintasan: Belum Ada");
    }

    if (!raceEngine) {
      raceEngine = new window.DragRaceEngine(
        $("drag-3d-stage"),
        $("drag-canvas"),
        $("tach-canvas"),
        {
          onModeSync: (is3D) => {
            if ($("btn-drag-mode-3d")) $("btn-drag-mode-3d").classList.toggle("active", is3D);
            if ($("btn-drag-mode-2d")) $("btn-drag-mode-2d").classList.toggle("active", !is3D);
          },
          onHudUpdate: (hud) => {
            $("hud-timer").textContent = hud.time.toFixed(3).padStart(6, "0") + " s";
            $("hud-speed").textContent = `${Math.round(hud.speedKmh)} km/h`;
            $("hud-gear").textContent = `G${hud.gear} • ${Math.round(hud.rpm)}`;
            $("hud-dist").textContent = `${Math.round(hud.distance)} / 402 m`;

            const rpmReadout = $("hud-rpm-readout");
            const rpmBar = $("hud-rpm-bar");
            if (rpmReadout && rpmBar) {
              const redline = hud.redline || 7500;
              const rpmRatio = Math.max(0.06, Math.min(1, hud.rpm / (redline * 1.05)));
              const activeCount = Math.max(1, Math.round(rpmRatio * 18));
              rpmReadout.textContent = `${Math.round(hud.rpm)} RPM • G${hud.gear} (SHIFT ${Math.round(redline * 0.88)})`;
              const leds = rpmBar.children;
              for (let i = 0; i < leds.length; i++) {
                const zone = i < 9 ? "low" : i < 13 ? "mid" : i < 15 ? "high" : "shift";
                leds[i].className = i < activeCount ? `on ${zone}` : "";
              }
              rpmBar.classList.toggle("shift-flash", hud.rpm >= redline * 0.88 && hud.state === "racing");
            }

            if ($("hud-boost")) {
              $("hud-boost").textContent = (hud.hasTurbo && hud.boostBar !== null)
                ? `${hud.boostBar.toFixed(2)} BAR`
                : "N/A (NA)";
            }
            if ($("hud-rt")) {
              $("hud-rt").textContent = hud.falseStart
                ? "FOUL (+0.5s)"
                : (hud.reactionTime !== null ? `${hud.reactionTime.toFixed(3)} s` : "--.-- s");
            }
            if ($("hud-trap")) {
              $("hud-trap").textContent = hud.trapSpeedKmh > 0
                ? `${Math.round(hud.trapSpeedKmh)} km/h`
                : "-- km/h";
            }
            if ($("hud-traction")) {
              const hookLbl = hud.wheelSpin ? "SPIN!" : `${hud.tractionPct}%`;
              $("hud-traction").textContent = `${hookLbl} • ${hud.tireTempC}°C`;
            }

            if ($("drag-overlay-splits")) {
              const stgLabel = hud.state === "idle"
                ? (hud.stagePhase === "staged" ? "STAGED ✓" : (hud.burnoutActive ? "BURNOUT!" : "BURNOUT BOX"))
                : (hud.state === "rolling_stage" ? "ROLLING TO STAGE" : `60ft: ${hud.split60ft ? hud.split60ft.toFixed(3) + "s" : "--.--s"} • 201m: ${hud.split201m ? hud.split201m.toFixed(3) + "s" : "--.--s"}`);
              $("drag-overlay-splits").textContent = stgLabel;
            }
            if ($("drag-overlay-boost")) {
              const boostTxt = (hud.hasTurbo && hud.boostBar !== null) ? `BOOST: ${hud.boostBar.toFixed(2)} BAR` : "NA ENGINE";
              $("drag-overlay-boost").textContent = hud.braking
                ? "🛑 REM AKTIF"
                : (hud.burnoutActive
                  ? `🔥 BURNOUT (${hud.tireTempC}°C)`
                  : (hud.wheelSpin ? `🔥 WHEEL SPIN (${hud.tractionPct}%)` : boostTxt));
              $("drag-overlay-boost").classList.toggle("active", (hud.hasTurbo && hud.boostBar > 0.7) || hud.wheelSpin || hud.burnoutActive);
              $("drag-overlay-boost").classList.toggle("braking", !!hud.braking);
            }
            if ($("btn-brake-pedal")) {
              $("btn-brake-pedal").classList.toggle("active", !!hud.braking);
            }
            if ($("btn-start-race")) {
              $("btn-start-race").disabled = (hud.state === "rolling_stage" || hud.state === "staging" || hud.state === "racing" || hud.state === "finishing");
            }
            if ($("btn-burnout")) {
              $("btn-burnout").classList.toggle("active", !!hud.burnoutActive);
              $("btn-burnout").disabled = hud.state !== "idle" || hud.stagePhase === "staged";
            }
            if ($("btn-stage-roll")) {
              const isStaged = hud.stagePhase === "staged" || hud.state !== "idle";
              $("btn-stage-roll").classList.toggle("staged", isStaged);
              $("btn-stage-roll").textContent = isStaged ? "✓ Staged" : "📍 Stage";
              $("btn-stage-roll").disabled = hud.state === "staging" || hud.state === "racing" || hud.state === "finishing";
            }

            const fb = $("drag-feedback-banner");
            if (fb) {
              if (hud.shiftFeedback) {
                fb.hidden = false;
                fb.textContent = hud.shiftFeedback;
                fb.className = `drag-feedback-banner ${hud.shiftFeedbackKind || ""}`;
              } else {
                fb.hidden = true;
              }
            }

            const paddle = $("btn-shift-paddle");
            const pText = $("paddle-main-text");
            if (paddle && pText) {
              const inGreenShift = hud.state === "racing" && hud.rpm >= hud.redline * 0.84;
              if (hud.state === "idle") {
                pText.textContent = hud.stagePhase === "staged" ? "SIAP START" : "MASUK STAGE";
                paddle.classList.remove("wait-stage", "ready-shift");
              } else if (hud.state === "staging" && hud.treeStage >= 1) {
                pText.textContent = "TUNGGU HIJAU...";
                paddle.classList.add("wait-stage");
                paddle.classList.remove("ready-shift");
              } else if (hud.goWindowOpen) {
                pText.textContent = "⚡ LAUNCH!";
                paddle.classList.remove("wait-stage");
                paddle.classList.add("ready-shift");
              } else {
                pText.textContent = "SHIFT UP";
                paddle.classList.remove("wait-stage");
                paddle.classList.toggle("ready-shift", inGreenShift);
              }
            }

            $("minimap-player").style.left = `${Math.min(100, (hud.distance / 402) * 100)}%`;
            $("minimap-ai").style.left = `${Math.min(100, (hud.aiDistance / 402) * 100)}%`;
          },
          onFinish: (res) => {
            const player = currentPlayer();
            const curCar = getCarById(player.carId);
            const curStats = window.calcJeekStats(curCar, player.mods);

            player.bestET = player.bestET ? Math.min(player.bestET, res.time) : res.time;
            player.topSpeedKmh = Math.max(player.topSpeedKmh, Math.round(res.trapSpeedKmh));
            player.perfectShifts = Math.max(player.perfectShifts, res.perfectShifts || 0);
            if (res.won) player.wonRace = true;

            const rewardPts = res.rewardPts || 0;
            if (rewardPts > 0) {
              player.points += rewardPts;
              player.earnedPoints += rewardPts;
              updateHeaderPoints();
            }

            saveResultToLeaderboard(player, curStats.power);

            const banner = $("race-result-banner");
            banner.hidden = false;
            banner.classList.remove("foul", "victory", "defeat");
            banner.classList.add(res.falseStart ? "foul" : (res.won ? "victory" : "defeat"));
            banner.style.animation = "none";
            void banner.offsetWidth;
            banner.style.animation = "";
            $("btn-start-race").disabled = false;

            const bestCarEt = Math.min(res.time, (res.records?.byCar?.[curCar.id]?.et || res.time));
            if (recEl) {
              recEl.textContent = `🏆 Rekor ${curCar.name}: ${bestCarEt.toFixed(3)}s (${Math.round(res.records?.byCar?.[curCar.id]?.trapSpeedKmh || res.trapSpeedKmh)} km/h)`;
            }

            const hasNextHeat = state.mode === "tournament" && state.currentPlayerIdx + 1 < state.players.length;
            const nextBtnLabel = hasNextHeat
              ? `Heat Berikutnya: ${state.players[state.currentPlayerIdx + 1].name} ▶`
              : "Lihat Podium Juara 1 🏆";

            const rtStr = res.falseStart
              ? `FOUL (+${res.penaltyTime.toFixed(3)}s)`
              : (res.reactionTime !== null ? `${res.reactionTime.toFixed(3)} s` : "0.180 s");
            const aiRtStr = `${(res.aiReactionTime ?? 0.25).toFixed(3)} s`;
            const diffSign = res.won ? "-" : "+";
            const marginTxt = `${diffSign}${res.marginSec.toFixed(3)} s`;

            banner.innerHTML = `
              <div class="result-top-row">
                <div>
                  <strong>${res.falseStart ? "🚨 FALSE START — KALAH FOUL!" : (res.won ? "🏆 MENANG DRAG 402m!" : "🏁 FINISH 402m — KALAH!")}</strong>
                  <span style="margin-left:8px;color:var(--muted);">vs ${escapeHtml(res.rivalName || rivalCfg.name)} (${res.aiTime.toFixed(3)} s • Selisih ${marginTxt})</span>
                </div>
                <div class="banner-actions">
                  ${res.isNewTrackRecord ? `<span class="reward-pill record">👑 TRACK RECORD BARU!</span>` : (res.isNewCarBest ? `<span class="reward-pill record">🏅 PERSONAL BEST BARU!</span>` : "")}
                  <span class="reward-pill">+${rewardPts} PTS Garasi</span>
                  <button type="button" id="btn-banner-retry" class="btn-secondary">🔁 Rematch</button>
                  <button type="button" id="btn-banner-next" class="btn-primary">${nextBtnLabel}</button>
                </div>
              </div>
              <div class="result-compare-grid">
                <div class="res-split-box">
                  <small>WAKTU 402M (ANDA vs RIVAL)</small>
                  <strong style="color:${res.won ? "#4ade80" : "#f87171"};">${res.time.toFixed(3)} s</strong>
                  <span class="cmp-sub">Rival: ${res.aiTime.toFixed(3)} s (${marginTxt})</span>
                </div>
                <div class="res-split-box">
                  <small>TRAP SPEED</small>
                  <strong style="color:#38bdf8;">${Math.round(res.trapSpeedKmh)} km/h</strong>
                  <span class="cmp-sub">Rival: ${Math.round(res.aiTrapSpeedKmh)} km/h</span>
                </div>
                <div class="res-split-box">
                  <small>REACTION TIME</small>
                  <strong>${rtStr}</strong>
                  <span class="cmp-sub">Rival (${escapeHtml(res.difficulty || "AI")}): ${aiRtStr}</span>
                </div>
                <div class="res-split-box">
                  <small>SPLIT 60FT / 201M</small>
                  <strong>${res.split60ft ? res.split60ft.toFixed(3) : "-"} / ${res.split201m ? res.split201m.toFixed(3) + "s" : "-"}</strong>
                  <span class="cmp-sub">Shift: ${res.perfectShifts}x Perfect • ${res.overRevs}x Over-Rev</span>
                </div>
                <div class="res-split-box">
                  <small>BEST RECORD MOBIL</small>
                  <strong style="color:#fbbf24;">${bestCarEt.toFixed(3)} s</strong>
                  <span class="cmp-sub">${res.records?.trackBest ? `Rekor Lintasan: ${res.records.trackBest.et.toFixed(3)} s` : "Rekor Pertama"}</span>
                </div>
              </div>
            `;

            $("btn-banner-retry").addEventListener("click", () => {
              banner.hidden = true;
              $("btn-start-race").disabled = true;
              raceEngine.startRace();
            });
            $("btn-banner-next").addEventListener("click", () => {
              if (hasNextHeat) {
                state.currentPlayerIdx += 1;
                showScreen("race");
              } else {
                showScreen("podium");
              }
            });
          }
        }
      );
    }

    const transMode = $("btn-trans-auto")?.classList.contains("active") ? "auto" : "manual";
    raceEngine.setTransmission(transMode);
    raceEngine.configure(car, stats, p.mods, paint, rivalCfg);
  }

  // ===== 6. PODIUM, KLASEMEN & PANEL GURU =====
  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLeaderboard(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {}
  }

  function saveResultToLeaderboard(player, finalPower) {
    const entries = loadLeaderboard();
    const car = getCarById(player.carId);
    const quizPct = player.totalQuestions > 0
      ? Math.round((player.correctCount / player.totalQuestions) * 100)
      : 0;
    const speedBonus = player.bestET ? Math.max(0, Math.round((20 - player.bestET) * 25)) : 0;
    const totalScore = player.correctCount * 150 + speedBonus + (player.wonRace ? 100 : 0);

    const record = {
      id: player.id,
      name: player.name,
      className: player.className,
      carId: car.id,
      carName: `${car.brand} ${car.name}`,
      paintHex: getCarPaint(player, car),
      mods: { ...(player.mods || {}) },
      correctCount: player.correctCount,
      totalQuestions: player.totalQuestions,
      quizPct,
      finalPower,
      bestET: player.bestET || 15.0,
      totalScore,
      timestamp: new Date().toISOString()
    };

    const idx = entries.findIndex((x) => x.id === player.id);
    if (idx >= 0) entries[idx] = record;
    else entries.push(record);

    entries.sort((a, b) => b.totalScore - a.totalScore || a.bestET - b.bestET);
    saveLeaderboard(entries);
  }

  function resolveEntryCar(item) {
    if (item.carId) {
      const byId = window.JEEK_CARS.find((c) => c.id === item.carId);
      if (byId) return byId;
    }
    const nm = String(item.carName || "").toLowerCase();
    return window.JEEK_CARS.find((c) => nm.includes(c.name.toLowerCase())) || window.JEEK_CARS[0];
  }

  function renderPodiumScreen() {
    if (!state.showroomSnapshots && window.JeekCar3DViewer) {
      state.showroomSnapshots = window.JeekCar3DViewer.renderShowroomSnapshots(window.JEEK_CARS);
    }

    const entries = loadLeaderboard();
    const podiumWrap = $("podium-top3");
    const tbody = $("leaderboard-tbody");

    const top3 = entries.slice(0, 3);
    podiumWrap.innerHTML = "";
    if (!top3.length) {
      podiumWrap.innerHTML = `<div class="leaderboard-box" style="grid-column:1/-1;text-align:center;">Belum ada catatan balap. Selesaikan Kuis PMKR &amp; Drag Race 402m untuk menentukan Juara 1!</div>`;
    } else {
      const medals = { 0: "👑 JUARA 1", 1: "🥈 JUARA 2", 2: "🥉 JUARA 3" };
      top3.forEach((item, realRank) => {
        const car = resolveEntryCar(item);
        const snapUrl = state.showroomSnapshots && state.showroomSnapshots[car.id];
        const useCustom2D = (!snapUrl) || (item.paintHex && item.paintHex.toLowerCase() !== (car.defaultColor || "").toLowerCase() && window.JeekCar2D);
        const card = document.createElement("div");
        card.className = `podium-card rank-${realRank + 1}`;
        card.innerHTML = `
          <div class="podium-medal">${medals[realRank] || `#${realRank + 1}`}</div>
          <div class="podium-car-stage">
            ${(!useCustom2D && snapUrl)
              ? `<img class="podium-car-img" src="${snapUrl}" alt="${escapeHtml(car.name)}" />`
              : `<canvas class="podium-car-canvas" width="460" height="185"></canvas>`
            }
            <span class="podium-car-badge">${escapeHtml(car.engine.split(" ")[0])} • ${item.finalPower} bhp</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <div class="podium-meta">${escapeHtml(item.className)} • ${escapeHtml(item.carName)}</div>
          <div class="podium-stats">
            <span>PMKR: ${item.correctCount}/${item.totalQuestions} (${item.quizPct}%)</span>
            <span>ET: ${item.bestET.toFixed(3)}s</span>
          </div>
          <div style="margin-top:8px;font-family:var(--font-mono);font-weight:900;color:var(--accent-gold);">Skor Total: ${item.totalScore}</div>
        `;
        podiumWrap.appendChild(card);

        if (useCustom2D) {
          const cv = card.querySelector(".podium-car-canvas");
          if (cv && window.JeekCar2D) {
            window.JeekCar2D.drawRealisticCar2D(cv.getContext("2d"), car, item.mods || {}, item.paintHex || car.defaultColor, { x: 0, y: 4, scale: 0.96 });
          }
        }
      });
    }

    tbody.innerHTML = "";
    if (!entries.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--muted);">Belum ada riwayat siswa.</td></tr>`;
    } else {
      entries.forEach((item, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>#${idx + 1}</strong></td>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td>${escapeHtml(item.className)}</td>
          <td>${escapeHtml(item.carName)}</td>
          <td><span class="txt-green">${item.correctCount}/${item.totalQuestions}</span> (${item.quizPct}%)</td>
          <td>${item.finalPower} bhp</td>
          <td style="font-family:monospace;color:var(--accent-cyan);">${item.bestET.toFixed(3)} s</td>
          <td><strong class="txt-gold">${item.totalScore}</strong></td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  function exportCSV() {
    const entries = loadLeaderboard();
    if (!entries.length) {
      alert("Belum ada data klasemen untuk diekspor.");
      return;
    }
    const header = ["Peringkat", "Nama Siswa", "Kelas", "Mobil", "Benar", "Jumlah Soal", "Nilai (%)", "Power (bhp)", "Waktu 402m (s)", "Skor Total"];
    const rows = entries.map((e, i) => [
      i + 1,
      `"${e.name.replace(/"/g, '""')}"`,
      `"${e.className.replace(/"/g, '""')}"`,
      `"${e.carName}"`,
      e.correctCount,
      e.totalQuestions,
      e.quizPct,
      e.finalPower,
      e.bestET.toFixed(3),
      e.totalScore
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nilai_pmkr_jeek_race_study.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  window.JeekEnsurePracticePlayer = function (defaultName = "Peserta Mandiri", defaultClass = "TKRO • Praktik") {
    if (currentPlayer()) return currentPlayer();
    const p = createPlayer(defaultName, defaultClass);
    p.points = 1500;
    state.mode = "solo";
    state.className = defaultClass;
    state.players = [p];
    state.currentPlayerIdx = 0;
    updateHeaderPoints();
    return p;
  };

  function initEvents() {
    initLobby();

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target;
        if (target === "lobby" || target === "podium" || target === "learning") {
          showScreen(target);
          return;
        }
        if (!currentPlayer()) {
          alert("Silakan isi data siswa di Lobi terlebih dahulu.");
          return;
        }
        if (target === "quiz" && !state.quizState) {
          startQuizForCurrentPlayer();
          return;
        }
        showScreen(target);
      });
    });

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.brandFilter = btn.dataset.brand;
        renderShowroom();
      });
    });

    $("btn-showroom-start-quiz").addEventListener("click", () => {
      if (!currentPlayer()) {
        alert("Silakan isi data siswa di Lobi terlebih dahulu.");
        showScreen("lobby");
        return;
      }
      currentPlayer().mods = {};
      startQuizForCurrentPlayer();
    });

    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.garageViewMode = btn.dataset.mode;
        renderGarage();
      });
    });

    document.querySelectorAll(".sr-cam-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sr-cam-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (showroom3D) showroom3D.setCameraPreset(btn.dataset.cam);
      });
    });

    $("btn-showroom-hood").addEventListener("click", () => {
      if (showroom3D) showroom3D.toggleHood();
    });

    $("btn-showroom-export-glb").addEventListener("click", async () => {
      if (!showroom3D) return;
      const p = currentPlayer();
      const car = getCarById(p ? p.carId : window.JEEK_CARS[0].id);
      try {
        await showroom3D.exportGLB(`${car.model3dId || car.id}_std.glb`);
      } catch (err) {
        alert("Gagal mengekspor GLB: " + err);
      }
    });

    document.querySelectorAll(".cam-btn[data-cam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cam-btn[data-cam]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (garage3D) garage3D.setCameraPreset(btn.dataset.cam);
      });
    });

    $("btn-garage-hood").addEventListener("click", () => {
      if (garage3D) garage3D.toggleHood();
    });

    $("btn-garage-export-glb").addEventListener("click", async () => {
      if (!garage3D) return;
      const p = currentPlayer();
      const car = getCarById(p ? p.carId : window.JEEK_CARS[0].id);
      const stats = window.calcJeekStats(car, p ? p.mods : {});
      try {
        await garage3D.exportGLB(`${car.model3dId || car.id}_pmkr_stg${stats.totalStage}.glb`);
      } catch (err) {
        alert("Gagal mengekspor GLB: " + err);
      }
    });

    window.addEventListener("jeek:3d-ready", () => {
      if ($("screen-showroom").classList.contains("active")) renderShowroom();
      if ($("screen-garage").classList.contains("active")) renderGarage();
      if ($("screen-race").classList.contains("active") && raceEngine) {
        raceEngine.setRenderMode(true);
      }
    });

    $("chk-autorotate").addEventListener("change", (e) => {
      if (garage3D) garage3D.setAutoRotate(e.target.checked);
    });

    $("btn-next-question").addEventListener("click", () => {
      const qz = state.quizState;
      qz.index += 1;
      if (qz.index < qz.questions.length) {
        renderQuestion();
      } else {
        showQuizSummary();
      }
    });

    $("btn-go-garage").addEventListener("click", () => showScreen("garage"));

    $("btn-reset-mods").addEventListener("click", () => {
      const p = currentPlayer();
      if (!p) return;
      p.mods = {};
      p.points = p.earnedPoints;
      updateHeaderPoints();
      renderGarage();
    });

    $("btn-garage-to-race").addEventListener("click", () => {
      if (state.mode === "tournament" && state.currentPlayerIdx + 1 < state.players.length) {
        state.currentPlayerIdx += 1;
        showScreen("showroom");
      } else {
        state.currentPlayerIdx = 0;
        showScreen("race");
      }
    });

    $("select-rival").addEventListener("change", () => {
      if (state.mode === "solo") syncRaceArena();
    });

    if ($("select-rival-car")) {
      $("select-rival-car").addEventListener("change", () => {
        if (state.mode === "solo") syncRaceArena();
      });
    }

    $("btn-start-race").addEventListener("click", () => {
      $("race-result-banner").hidden = true;
      $("btn-start-race").disabled = true;
      raceEngine.startRace();
    });

    if ($("btn-burnout")) {
      const releaseBurnout = () => { if (raceEngine) raceEngine.setBurnout(false); };
      $("btn-burnout").addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (raceEngine) raceEngine.setBurnout(true);
      });
      $("btn-burnout").addEventListener("pointerup", releaseBurnout);
      $("btn-burnout").addEventListener("pointerleave", releaseBurnout);
      $("btn-burnout").addEventListener("pointercancel", releaseBurnout);
    }

    if ($("btn-stage-roll")) {
      $("btn-stage-roll").addEventListener("click", () => {
        if (raceEngine) raceEngine.rollToStage(false);
      });
    }

    const syncTransUI = (mode) => {
      const isAuto = mode === "auto";
      if ($("btn-trans-manual")) $("btn-trans-manual").classList.toggle("active", !isAuto);
      if ($("btn-trans-auto")) $("btn-trans-auto").classList.toggle("active", isAuto);
      if (raceEngine) raceEngine.setTransmission(isAuto ? "auto" : "manual");
    };
    if ($("btn-trans-manual")) {
      $("btn-trans-manual").addEventListener("click", () => syncTransUI("manual"));
    }
    if ($("btn-trans-auto")) {
      $("btn-trans-auto").addEventListener("click", () => syncTransUI("auto"));
    }

    $("btn-shift-paddle").addEventListener("click", () => {
      if (raceEngine) raceEngine.shiftUp();
    });

    if ($("btn-brake-pedal")) {
      const releaseBrake = () => { if (raceEngine) raceEngine.setBraking(false); };
      $("btn-brake-pedal").addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (raceEngine) raceEngine.setBraking(true);
      });
      $("btn-brake-pedal").addEventListener("pointerup", releaseBrake);
      $("btn-brake-pedal").addEventListener("pointerleave", releaseBrake);
      $("btn-brake-pedal").addEventListener("pointercancel", releaseBrake);
    }

    document.querySelectorAll(".drag-cam-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".drag-cam-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (raceEngine) raceEngine.setCameraMode(btn.dataset.dragcam);
      });
    });

    if ($("btn-drag-night")) {
      $("btn-drag-night").addEventListener("click", (e) => {
        if (!raceEngine) return;
        const next = !raceEngine.nightMode;
        raceEngine.setNightMode(next);
        e.currentTarget.classList.toggle("active", next);
        e.currentTarget.textContent = next ? "🌙 Lampu Malam: ON" : "☀️ Lampu Malam: OFF";
      });
    }

    $("btn-drag-rain").addEventListener("click", (e) => {
      if (!raceEngine) return;
      const next = !raceEngine.rainEnabled;
      raceEngine.setRainEnabled(next);
      e.currentTarget.classList.toggle("active", next);
      e.currentTarget.textContent = next ? "🌧 Hujan: ON" : "🌧 Hujan: OFF";
    });

    $("btn-drag-mode-3d").addEventListener("click", () => {
      if (raceEngine) raceEngine.setRenderMode(true);
    });

    $("btn-drag-mode-2d").addEventListener("click", () => {
      if (raceEngine) raceEngine.setRenderMode(false);
    });

    const syncMute = (muted) => {
      window.JeekAudio.setMuted(muted);
      $("chk-mute").checked = muted;
      $("btn-sound-top").textContent = muted ? "🔇" : "🔊";
    };

    $("chk-mute").addEventListener("change", (e) => syncMute(e.target.checked));
    $("btn-sound-top").addEventListener("click", () => syncMute(!window.JeekAudio.muted));

    window.addEventListener("keydown", (e) => {
      const raceActive = $("screen-race").classList.contains("active");
      if (!raceActive || !raceEngine) return;
      if (e.code === "Space" || e.code === "ArrowUp") {
        if (raceEngine.state === "idle" || raceEngine.state === "racing" || raceEngine.state === "staging") {
          e.preventDefault();
          raceEngine.shiftUp();
        }
      } else if (e.code === "KeyX") {
        if (!e.repeat && raceEngine.state === "idle") {
          e.preventDefault();
          raceEngine.setBurnout(true);
        }
      } else if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "KeyB") {
        e.preventDefault();
        raceEngine.setBraking(true);
      } else if (e.code === "KeyL" && !e.repeat && $("btn-drag-night")) {
        $("btn-drag-night").click();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (!raceEngine) return;
      if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "KeyB") {
        raceEngine.setBraking(false);
      } else if (e.code === "KeyX") {
        raceEngine.setBurnout(false);
      }
    });

    $("btn-export-csv").addEventListener("click", exportCSV);
    $("btn-teacher-csv").addEventListener("click", exportCSV);
    $("btn-play-again").addEventListener("click", () => {
      state.players = [];
      state.currentPlayerIdx = 0;
      state.quizState = null;
      showScreen("lobby");
    });

    $("btn-clear-leaderboard").addEventListener("click", () => {
      if (confirm("Hapus semua data klasemen siswa yang tersimpan?")) {
        localStorage.removeItem(STORAGE_KEY);
        renderPodiumScreen();
      }
    });

    $("btn-teacher").addEventListener("click", () => {
      const allQ = window.JeekQuestions.ALL;
      $("teacher-q-count").textContent = `Total Soal PMKR: ${allQ.length} Soal (6 Topik Inti TKR)`;
      $("bank-soal-list").innerHTML = allQ.map((q, idx) => `
        <div class="bank-item">
          <span class="topic-badge">${idx + 1}. ${escapeHtml(q.topic)}</span>
          <strong>${escapeHtml(q.question)}</strong>
          <div class="txt-green"><b>Jawaban Benar:</b> ${escapeHtml(q.options[q.answer])}</div>
          <div style="color:var(--muted);margin-top:4px;">Pembahasan: ${escapeHtml(q.explanation)}</div>
        </div>
      `).join("");
      $("modal-teacher").hidden = false;
    });

    $("btn-close-teacher").addEventListener("click", () => {
      $("modal-teacher").hidden = true;
    });

    $("btn-teacher-bonus").addEventListener("click", () => {
      const p = currentPlayer();
      if (!p) {
        alert("Pilih atau daftarkan siswa terlebih dahulu di Lobi.");
        return;
      }
      p.points += 500;
      p.earnedPoints += 500;
      updateHeaderPoints();
      if ($("screen-garage").classList.contains("active")) renderGarage();
      alert(`+500 PTS simulasi ditambahkan untuk ${p.name}!`);
    });

    $("btn-seed-demo").addEventListener("click", () => {
      const demo = [
        { id: "demo1", name: "Raka Pratama", className: "XI TKR 1", carId: "supra-mk4", carName: "Toyota Supra RZ MK4 A80", paintHex: "#dc2626", correctCount: 10, totalQuestions: 10, quizPct: 100, finalPower: 530, bestET: 10.420, totalScore: 1840, timestamp: new Date().toISOString() },
        { id: "demo2", name: "Dimas Saputra", className: "XI TKR 1", carId: "evo-ix", carName: "Mitsubishi Lancer Evolution IX", paintHex: "#1e3a8a", correctCount: 9, totalQuestions: 10, quizPct: 90, finalPower: 465, bestET: 10.890, totalScore: 1678, timestamp: new Date().toISOString() },
        { id: "demo3", name: "Fajar Nugroho", className: "XI TKR 2", carId: "gr-yaris", carName: "Toyota GR Yaris RZ", paintHex: "#f8fafc", correctCount: 7, totalQuestions: 10, quizPct: 70, finalPower: 358, bestET: 11.950, totalScore: 1251, timestamp: new Date().toISOString() }
      ];
      saveLeaderboard(demo);
      $("modal-teacher").hidden = true;
      showScreen("podium");
    });

    // Pengaturan Audio & Kualitas Grafis 3D PBR
    const SETTINGS_KEY = "jeek_settings_v1";
    const defaultSettings = { masterVolume: 85, engineVolume: 90, sfxEnabled: true, quality: "high" };
    let sysSettings = { ...defaultSettings };
    try {
      const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        sysSettings = {
          masterVolume: Number.isFinite(parsed.masterVolume) ? parsed.masterVolume : 85,
          engineVolume: Number.isFinite(parsed.engineVolume) ? parsed.engineVolume : 90,
          sfxEnabled: typeof parsed.sfxEnabled === "boolean" ? parsed.sfxEnabled : true,
          quality: ["low", "medium", "high"].includes(parsed.quality) ? parsed.quality : "high"
        };
      }
    } catch (e) {}

    const saveAndApplySettings = () => {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(sysSettings));
      } catch (e) {}
      if (window.JeekAudio?.setSettings) {
        window.JeekAudio.setSettings({
          masterVolume: sysSettings.masterVolume / 100,
          engineVolume: sysSettings.engineVolume / 100,
          sfxEnabled: sysSettings.sfxEnabled
        });
      }
      if (window.JeekGraphicsQuality?.set) {
        window.JeekGraphicsQuality.set(sysSettings.quality);
      }
      if ($("set-master-vol")) $("set-master-vol").value = sysSettings.masterVolume;
      if ($("set-master-val")) $("set-master-val").textContent = `${sysSettings.masterVolume}%`;
      if ($("set-engine-vol")) $("set-engine-vol").value = sysSettings.engineVolume;
      if ($("set-engine-val")) $("set-engine-val").textContent = `${sysSettings.engineVolume}%`;
      if ($("set-sfx-enabled")) $("set-sfx-enabled").checked = sysSettings.sfxEnabled;
      document.querySelectorAll(".quality-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.quality === sysSettings.quality);
      });
      if ($("settings-gpu-info")) {
        const qLabels = { low: "Low (Hemat • DPR 1.0 • Shadow Off)", medium: "Medium (Seimbang • DPR 1.35x)", high: "High (Ultra PBR • DPR Maks)" };
        const webglOk = !!window.JeekGraphicsQuality;
        $("settings-gpu-info").textContent = `Aktif: ${qLabels[sysSettings.quality]} • ${webglOk ? "WebGL 3D PBR Ready" : "Memuat WebGL / 2D Fallback"}`;
      }
    };

    saveAndApplySettings();
    window.addEventListener("jeek:3d-ready", saveAndApplySettings);

    if ($("btn-settings")) {
      $("btn-settings").addEventListener("click", () => {
        saveAndApplySettings();
        $("modal-settings").hidden = false;
      });
    }
    if ($("btn-close-settings")) {
      $("btn-close-settings").addEventListener("click", () => {
        $("modal-settings").hidden = true;
      });
    }
    if ($("modal-settings")) {
      $("modal-settings").addEventListener("click", (e) => {
        if (e.target === $("modal-settings")) $("modal-settings").hidden = true;
      });
    }
    if ($("modal-teacher")) {
      $("modal-teacher").addEventListener("click", (e) => {
        if (e.target === $("modal-teacher")) $("modal-teacher").hidden = true;
      });
    }
    if ($("set-master-vol")) {
      $("set-master-vol").addEventListener("input", (e) => {
        sysSettings.masterVolume = parseInt(e.target.value, 10) || 0;
        saveAndApplySettings();
      });
    }
    if ($("set-engine-vol")) {
      $("set-engine-vol").addEventListener("input", (e) => {
        sysSettings.engineVolume = parseInt(e.target.value, 10) || 0;
        saveAndApplySettings();
      });
    }
    if ($("set-sfx-enabled")) {
      $("set-sfx-enabled").addEventListener("change", (e) => {
        sysSettings.sfxEnabled = !!e.target.checked;
        saveAndApplySettings();
      });
    }
    if ($("btn-test-audio")) {
      $("btn-test-audio").addEventListener("click", () => {
        window.JeekAudio.playUpgrade();
        setTimeout(() => window.JeekAudio.playBackfire(), 180);
      });
    }
    document.querySelectorAll(".quality-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        sysSettings.quality = btn.dataset.quality;
        saveAndApplySettings();
      });
    });

    // Cycle or choose Indonesian Time-of-Day JDM Background
    const timeOrder = ["auto", "pagi", "siang", "sore", "malam"];
    let timeCycleIdx = 0;
    $("time-bg-badge").addEventListener("click", () => {
      timeCycleIdx = (timeCycleIdx + 1) % timeOrder.length;
      const slot = timeOrder[timeCycleIdx];
      if (window.setJdmTime) window.setJdmTime(slot);
      $("select-time-slot").value = slot;
    });

    $("select-timezone").addEventListener("change", (e) => {
      if (window.setJdmTimezone) window.setJdmTimezone(e.target.value);
    });

    $("select-time-slot").addEventListener("change", (e) => {
      const val = e.target.value;
      timeCycleIdx = Math.max(0, timeOrder.indexOf(val));
      if (window.setJdmTime) window.setJdmTime(val);
    });
  }

  function initJdmLoader() {
    const overlay = $("jdm-loader-overlay");
    const bar = $("jdm-loader-bar");
    const status = $("jdm-loader-status");
    const skipBtn = $("btn-skip-loader");
    if (!overlay) return;

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      if (bar) bar.style.width = "100%";
      if (status) status.textContent = "Siap Mengaspal • Tokyo Night Spec!";
      setTimeout(() => overlay.classList.add("done"), 180);
    };

    if (skipBtn) skipBtn.addEventListener("click", dismiss);
    if (bar) bar.style.width = "52%";

    const markReady = () => {
      if (bar) bar.style.width = "88%";
      if (status) status.textContent = "Engine 3D PBR & Showroom Aktif...";
      setTimeout(dismiss, 420);
    };

    if (window.JeekCar3DViewer) {
      markReady();
    } else {
      window.addEventListener("jeek:3d-ready", markReady, { once: true });
      setTimeout(dismiss, 1400);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    initJdmLoader();
    showScreen("lobby");
  });
})();
