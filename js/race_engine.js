// js/race_engine.js — Deterministic Arcade Drag Race 402m Engine (3D Tokyo Night WebGL Primary + 2D Tokyo HD Fallback)
(function () {
  const TRACK_RECORDS_KEY = "jeek_track_records_v1";

  const DIFFICULTY_PROFILES = {
    beginner: {
      key: "beginner",
      label: "Beginner",
      reactionTime: 0.560,
      tireTempOpt: 0.25,
      shiftRpmRatio: 0.78,
      shiftPauseSec: 0.26,
      launchSkill: 0.84,
      mods: {},
      rewardWinPts: 40,
      rewardFinishPts: 20
    },
    intermediate: {
      key: "intermediate",
      label: "Intermediate",
      reactionTime: 0.340,
      tireTempOpt: 0.55,
      shiftRpmRatio: 0.855,
      shiftPauseSec: 0.16,
      launchSkill: 0.91,
      mods: { exhaust: 1, engine_cooling: 1, wheels_tires: 1 },
      rewardWinPts: 85,
      rewardFinishPts: 40
    },
    professional: {
      key: "professional",
      label: "Professional",
      reactionTime: 0.195,
      tireTempOpt: 0.85,
      shiftRpmRatio: 0.905,
      shiftPauseSec: 0.08,
      launchSkill: 0.965,
      mods: { induction: 2, exhaust: 2, ecu_fuel: 2, wheels_tires: 2, aero_wing: 1 },
      rewardWinPts: 140,
      rewardFinishPts: 65
    },
    expert: {
      key: "expert",
      label: "Expert",
      reactionTime: 0.105,
      tireTempOpt: 1.00,
      shiftRpmRatio: 0.940,
      shiftPauseSec: 0.035,
      launchSkill: 1.00,
      mods: { induction: 3, engine_cooling: 3, exhaust: 3, ecu_fuel: 3, wheels_tires: 3, aero_wing: 2 },
      rewardWinPts: 220,
      rewardFinishPts: 95
    }
  };
  window.JEEK_DIFFICULTIES = DIFFICULTY_PROFILES;

  function createSimCarState(tireTemp = 0.22) {
    return {
      distance: 0,
      speed: 0,
      gear: 1,
      rpm: 1150,
      wheelAngle: 0,
      launched: false,
      reactionTime: null,
      boostBar: null,
      turboBoostTimer: 0,
      shiftPauseTimer: 0,
      tireTemp,
      tractionPct: 80,
      wheelSpin: false,
      justShifted: false,
      split60ft: null,
      split201m: null,
      speed201Kmh: 0,
      finishTime: null,
      trapSpeedKmh: 0
    };
  }

  // Unified deterministic vehicle dynamics solver shared identically between Player & AI Rival
  function stepVehiclePhysics(v, cfg, elapsed, dt, opts = {}) {
    v.justShifted = false;
    const redline = cfg.redline || 7200;
    const maxRpm = cfg.maxRpm || 8500;
    const launchSkill = opts.launchSkill ?? 1.0;

    if (!v.launched) {
      v.rpm = Math.min(redline * 0.78, v.rpm + (redline * 0.68 - v.rpm) * dt * 6);
      v.boostBar = cfg.hasTurbo ? Math.max(0.15, (v.rpm / redline) * 0.65) : null;
      const baseTempFactor = 0.78 + 0.22 * v.tireTemp;
      const wetFactor = cfg.rainEnabled ? 0.90 : 1.0;
      const awdFactor = cfg.isAWD ? 1.06 : 1.0;
      v.tractionPct = Math.round(Math.min(100, cfg.grip * baseTempFactor * wetFactor * awdFactor));
      v.wheelSpin = false;
      return;
    }

    if (v.turboBoostTimer > 0) v.turboBoostTimer = Math.max(0, v.turboBoostTimer - dt);
    const prevElapsed = Math.max(0, elapsed - dt);
    const prevDist = v.distance;

    const powerWatts = cfg.power * 745.7;
    const tempFactor = 0.78 + 0.22 * v.tireTemp;
    const wetFactor = cfg.rainEnabled ? 0.90 : 1.0;
    const awdBonus = cfg.isAWD ? 1.06 : 1.0;
    const effectiveGrip = cfg.grip * tempFactor * wetFactor * awdBonus;
    const effectiveMu = (effectiveGrip / 100) * 1.05 * (cfg.isAWD ? 1.08 : 0.96);
    const maxTractionAccel = effectiveMu * 9.81;

    const gearMult = Math.max(0.35, 1.34 - (v.gear - 1) * 0.17);
    let torqueEff = 1.0;
    if (v.rpm < redline * 0.45) torqueEff = 0.80;
    if (v.rpm > redline * 1.01) torqueEff = 0.26;

    const boostBonus = v.turboBoostTimer > 0 ? 1.10 : 1.0;
    const drivelineEff = 0.77 * torqueEff * Math.min(1.06, 0.78 + gearMult * 0.22) * boostBonus * launchSkill;
    const rawDriveAccel = (powerWatts * drivelineEff) / (cfg.weight * Math.max(9.5, v.speed));

    // Wheel spin occurs deterministically when requested engine drive force exceeds tire grip limit
    v.wheelSpin = v.distance < 55 && v.gear <= 2 && rawDriveAccel > maxTractionAccel;
    let driveAccel = Math.min(rawDriveAccel, maxTractionAccel);

    if (v.wheelSpin) {
      driveAccel = maxTractionAccel * 0.88;
      v.tireTemp = Math.min(1.0, v.tireTemp + dt * 0.08);
      v.tractionPct = Math.round(Math.max(48, Math.min(86, (maxTractionAccel / Math.max(0.1, rawDriveAccel)) * 96)));
    } else {
      v.tractionPct = Math.round(Math.min(100, effectiveGrip));
    }

    const aeroDrag = 0.00062 * v.speed * v.speed + 0.16;

    let accel;
    if (v.shiftPauseTimer > 0) {
      v.shiftPauseTimer = Math.max(0, v.shiftPauseTimer - dt);
      accel = -aeroDrag - 0.35;
    } else {
      accel = Math.max(0.4, driveAccel - aeroDrag);
    }

    v.speed = Math.max(0, v.speed + accel * dt);
    v.distance += v.speed * dt;
    v.wheelAngle += (v.speed / (cfg.wheelR || 0.34)) * (v.wheelSpin ? 1.85 : 1.0) * dt;

    // Exact linear sub-frame interpolation for 60ft (18.288m), 201m, and 402m Finish
    const interp = (targetM) => {
      const span = Math.max(0.0001, v.distance - prevDist);
      const frac = Math.max(0, Math.min(1, (targetM - prevDist) / span));
      return prevElapsed + frac * dt;
    };
    if (v.split60ft === null && prevDist < 18.288 && v.distance >= 18.288) {
      v.split60ft = interp(18.288);
    }
    if (v.split201m === null && prevDist < 201 && v.distance >= 201) {
      v.split201m = interp(201);
      v.speed201Kmh = v.speed * 3.6;
    }
    if (v.finishTime === null && v.distance >= (cfg.trackLength || 402)) {
      v.finishTime = interp(cfg.trackLength || 402);
      v.trapSpeedKmh = v.speed * 3.6;
    }

    const gearTopSpeed = (20 + v.gear * 13.8) * (1 + (cfg.power - 150) / 1350);
    let targetRpm = Math.min(maxRpm, 1600 + (v.speed / gearTopSpeed) * (redline - 1200));
    if (targetRpm > redline * 1.015) {
      targetRpm = redline * 0.99 + Math.sin(elapsed * 85) * 190;
    }
    v.rpm += (targetRpm - v.rpm) * Math.min(1, dt * 14);

    if (cfg.hasTurbo) {
      const maxBoost = 0.85 + (cfg.mods?.induction || 0) * 0.28 + (cfg.mods?.ecu_fuel || 0) * 0.08;
      v.boostBar = Math.min(
        maxBoost,
        Math.max(0.12, (v.rpm / redline) * maxBoost + (v.turboBoostTimer > 0 ? 0.25 : 0))
      );
    } else {
      v.boostBar = null;
    }

    if (opts.autoShift && v.gear < cfg.gears && v.rpm >= redline * (opts.shiftRpmRatio || 0.915) && v.shiftPauseTimer <= 0) {
      v.gear += 1;
      v.shiftPauseTimer = opts.shiftPauseSec ?? 0.07;
      v.rpm = Math.max(2200, v.rpm * 0.62);
      v.justShifted = true;
    }
  }

  class DragRaceEngine {
    constructor(stage3DEl, canvas2D, tachCanvas, callbacks) {
      this.stage3DEl = stage3DEl;
      this.canvas = canvas2D;
      this.ctx = canvas2D.getContext("2d");
      this.tachCanvas = tachCanvas;
      this.tctx = tachCanvas.getContext("2d");
      this.cb = callbacks || {};

      this.trackLength = 402;
      this.state = "idle";
      this.stagePhase = "burnout_box"; // "burnout_box" | "pre_stage" | "staged"
      this.transmissionMode = "manual"; // "manual" | "auto"
      this.autoShift = false;
      this.prefer3D = true;
      this.cameraMode = "cinematic";
      this.rainEnabled = false;
      this.nightMode = true;
      this.manualBrake = false;
      this.burnoutActive = false;
      this.braking = false;
      this.aiBraking = false;
      this.aiJustShifted = false;
      this.rafId = null;
      this.timeouts = [];
      this.lastTime = 0;
      this.animClock = 0;
      this.countdownTimer = 0;
      this.startAfterRoll = false;
      this.slowMoTimer = 0;
      this.shakeTimer = 0;
      this.shakeStrength = 0;

      this.wheelAngle = 0;
      this.aiWheelAngle = 0;
      this.particles = [];
      this.arena3D = null;

      this.player = createSimCarState(0.22);
      this.ai = createSimCarState(0.55);
      this.rivalCar = window.JEEK_CARS[3];
      this.resetState();
    }

    _ensureArena3D() {
      if (!this.prefer3D || !this.stage3DEl || typeof window.JeekDragArena3D !== "function") {
        return false;
      }
      if (!this.arena3D) {
        try {
          this.arena3D = new window.JeekDragArena3D(this.stage3DEl, {
            onContextLost: () => {
              this.prefer3D = false;
              this._syncRendererVisibility();
              this.render();
            }
          });
          this.arena3D.setCameraMode(this.cameraMode);
          this.arena3D.setRainEnabled(this.rainEnabled);
          if (this.arena3D.setNightMode) this.arena3D.setNightMode(this.nightMode);
        } catch (e) {
          console.warn("WebGL DragArena3D fallback to 2D HD:", e);
          this.arena3D = null;
          return false;
        }
      }
      return !!(this.arena3D && this.arena3D.supported);
    }

    isUsing3D() {
      return !!(this.prefer3D && this.arena3D && this.arena3D.supported);
    }

    setRenderMode(use3D) {
      this.prefer3D = !!use3D;
      if (this.prefer3D && !this.arena3D) this._ensureArena3D();
      this._syncRendererVisibility();
      if (this.car && this.isUsing3D()) {
        const rc = this.rivalCfg || {};
        this.arena3D.configure(
          this.car,
          this.paintHex,
          this.mods,
          this.rivalCar,
          rc.paintHex || this.rivalCar.defaultColor,
          rc.mods || {}
        );
        this.arena3D.resize();
      }
      this.render();
      return this.isUsing3D();
    }

    setCameraMode(mode) {
      this.cameraMode = mode;
      if (this.arena3D) {
        this.arena3D.setCameraMode(mode);
        this.arena3D.update(this._build3DPayload(), 0.016, 0.016);
      }
      this.render();
    }

    setRainEnabled(enabled) {
      this.rainEnabled = !!enabled;
      if (this.arena3D) {
        this.arena3D.setRainEnabled(this.rainEnabled);
      }
      this._emitHud();
      this.render();
    }

    setNightMode(enabled) {
      this.nightMode = !!enabled;
      if (this.arena3D && this.arena3D.setNightMode) {
        this.arena3D.setNightMode(this.nightMode);
      }
      this.render();
    }

    setTransmission(mode) {
      this.transmissionMode = mode === "auto" ? "auto" : "manual";
      this.autoShift = this.transmissionMode === "auto";
      this._emitHud();
    }

    setAutoShift(enabled) {
      this.setTransmission(enabled ? "auto" : "manual");
    }

    setBraking(enabled) {
      this.manualBrake = !!enabled;
      if (this.state !== "racing") {
        this.braking = this.manualBrake || this.state === "finishing";
        if (this.state === "idle" || this.state === "finished") {
          this.render();
          this._emitHud();
        }
      }
    }

    setBurnout(enabled) {
      if (this.state !== "idle" || this.stagePhase === "staged") {
        this.burnoutActive = false;
        return;
      }
      this.burnoutActive = !!enabled;
      if (this.burnoutActive && this.car) {
        const hasTurbo = this.car.turbo || (this.mods.induction || 0) >= 1;
        window.JeekAudio.startEngine(this.car.soundProfile, hasTurbo);
      } else if (!this.burnoutActive && this.state === "idle") {
        window.JeekAudio.stopEngine();
      }
      this._emitHud();
    }

    rollToStage(andStart = false) {
      if (this.state !== "idle" && this.state !== "finished" && this.state !== "rolling_stage") return;
      if (this.state === "finished") this.resetState();
      this.burnoutActive = false;
      this.startAfterRoll = !!andStart;

      if (this.stagePhase === "staged" && this.distance >= -0.02) {
        this.distance = 0;
        this.aiDistance = 0;
        if (andStart) this._beginTreeCountdown();
        return;
      }

      this.state = "rolling_stage";
      this.shiftFeedback = "📍 ROLLING TO STAGING BEAM...";
      this.shiftFeedbackKind = "info";
      this.shiftFeedbackTimer = 1.2;
      this._ensureLoop();
    }

    setAmbientActive(active) {
      if (this.ambientRaf) {
        cancelAnimationFrame(this.ambientRaf);
        this.ambientRaf = null;
      }
      if (!active) return;
      let prev = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
        prev = now;
        if (this.state === "idle" || this.state === "finished") {
          this.animClock += dt;
          if (this.state === "idle" && this.car) {
            this._updateBurnoutBox(dt);
          }
          if (this.isUsing3D()) {
            this.arena3D.update(this._build3DPayload(), dt, dt);
          } else {
            this.render2DTokyoFallback();
          }
          if (this.burnoutActive) {
            this.renderTachometer();
            this._emitHud();
          }
        }
        this.ambientRaf = requestAnimationFrame(tick);
      };
      this.ambientRaf = requestAnimationFrame(tick);
    }

    _syncRendererVisibility() {
      const use3D = this.isUsing3D();
      if (this.stage3DEl) this.stage3DEl.hidden = !use3D;
      if (this.canvas) this.canvas.hidden = use3D;
      if (this.cb.onModeSync) this.cb.onModeSync(use3D);
    }

    configure(car, stats, mods, paintHex, rivalCfg = null) {
      this.car = car;
      this.stats = stats;
      this.mods = mods || {};
      this.paintHex = paintHex || car.defaultColor;
      const defaultRivalCar = window.JEEK_CARS.find((c) => c.id !== car.id && c.brand !== car.brand) || window.JEEK_CARS[3];
      this.rivalCfg = rivalCfg || {
        name: defaultRivalCar.name,
        car: defaultRivalCar,
        power: Math.max(200, car.basePower + 55),
        weight: defaultRivalCar.baseWeight,
        grip: defaultRivalCar.baseGrip,
        paintHex: defaultRivalCar.defaultColor,
        mods: {},
        difficulty: "intermediate"
      };
      this.rivalCar = this.rivalCfg.car || defaultRivalCar;
      this.diffProfile = DIFFICULTY_PROFILES[this.rivalCfg.difficulty] || DIFFICULTY_PROFILES.intermediate;

      this.resetState();
      this._ensureArena3D();
      this._syncRendererVisibility();

      if (this.isUsing3D()) {
        this.arena3D.configure(
          this.car,
          this.paintHex,
          this.mods,
          this.rivalCar,
          this.rivalCfg.paintHex || this.rivalCar.defaultColor,
          this.rivalCfg.mods || {}
        );
        this.arena3D.resize();
      }
      this.render();
    }

    _getPlayerCfg() {
      return {
        power: this.stats.power,
        weight: this.stats.weight,
        grip: this.stats.grip,
        redline: this.car.redline,
        maxRpm: this.car.maxRpm,
        gears: this.car.gears,
        hasTurbo: !!(this.car.turbo || (this.mods.induction || 0) >= 1),
        isAWD: /AWD|4WD|GR-FOUR/i.test(this.car.drivetrain || ""),
        wheelR: (this.car.dims3d?.wheelRadius) || 0.34,
        mods: this.mods,
        rainEnabled: this.rainEnabled,
        trackLength: this.trackLength
      };
    }

    _getAiCfg() {
      const rc = this.rivalCfg;
      const rCar = this.rivalCar || this.car;
      return {
        power: rc.power,
        weight: rc.weight,
        grip: rc.grip,
        redline: rCar.redline || 7200,
        maxRpm: rCar.maxRpm || 8500,
        gears: rCar.gears || 6,
        hasTurbo: !!(rCar.turbo || (rc.mods?.induction || 0) >= 1),
        isAWD: /AWD|4WD|GR-FOUR/i.test(rCar.drivetrain || ""),
        wheelR: (rCar.dims3d?.wheelRadius) || 0.34,
        mods: rc.mods || {},
        rainEnabled: this.rainEnabled,
        trackLength: this.trackLength
      };
    }

    _build3DPayload() {
      const hasTurbo = !!(this.car && (this.car.turbo || (this.mods.induction || 0) >= 1));
      const redline = this.car ? this.car.redline : 7200;
      return {
        state: this.state,
        treeStage: this.treeStage,
        falseStart: this.falseStart,
        preStageLit: this.stagePhase === "pre_stage" || this.stagePhase === "staged" || this.state !== "idle",
        stageLit: this.stagePhase === "staged" || this.state === "staging" || this.state === "racing" || this.state === "finishing",
        burnout: this.burnoutActive,
        distance: this.distance,
        aiDistance: this.aiDistance,
        speed: this.speed,
        aiSpeed: this.aiSpeed,
        wheelSpin: this.wheelSpin,
        braking: this.braking,
        aiBraking: this.aiBraking,
        aiJustShifted: this.aiJustShifted,
        exhaustStage: this.mods?.exhaust || 0,
        rpmRatio: this.rpm / redline,
        hasTurbo
      };
    }

    _updateBurnoutBox(dt) {
      if (!this.car) return;
      const pCfg = this._getPlayerCfg();
      const redline = pCfg.redline;
      if (this.burnoutActive) {
        this.player.tireTemp = Math.min(1.0, this.player.tireTemp + dt * 0.40);
        const targetRpm = redline * 0.80 + Math.sin(this.animClock * 26) * 260;
        this.rpm += (targetRpm - this.rpm) * dt * 10;
        this.boostBar = pCfg.hasTurbo ? (0.45 + (this.mods.induction || 0) * 0.16) : null;
        this.braking = true; // Line-lock holds front brakes!
        this.spawnTireSmoke(2);
        window.JeekAudio.updateEngine(this.rpm, pCfg.maxRpm, 0.85, this.mods.exhaust || 0, pCfg.hasTurbo);
      } else {
        this.braking = this.manualBrake;
        this.rpm += (1150 - this.rpm) * dt * 6;
        this.boostBar = pCfg.hasTurbo ? 0 : null;
      }
      this.player.rpm = this.rpm;
      this.player.boostBar = this.boostBar;
      const wetFactor = this.rainEnabled ? 0.90 : 1.0;
      const awdFactor = pCfg.isAWD ? 1.06 : 1.0;
      const tempFactor = 0.78 + 0.22 * this.player.tireTemp;
      this.player.tractionPct = Math.round(Math.min(100, pCfg.grip * tempFactor * wetFactor * awdFactor));
    }

    _ensureLoop() {
      if (this.rafId) return;
      this.lastTime = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.update(dt);
        this.render();
        if (this.state === "rolling_stage" || this.state === "staging" || this.state === "racing" || this.state === "finishing") {
          this.rafId = requestAnimationFrame(loop);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(loop);
    }

    resetState(keepTireWarmth = false) {
      const savedTemp = keepTireWarmth ? this.player.tireTemp : 0.22;
      this.timeouts.forEach(clearTimeout);
      this.timeouts = [];
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;

      this.state = "idle";
      this.stagePhase = "burnout_box";
      this.elapsed = 0;
      this.countdownTimer = 0;
      this.startAfterRoll = false;
      this.treeStage = 0;

      this.player = createSimCarState(savedTemp);
      this.ai = createSimCarState((this.diffProfile && this.diffProfile.tireTempOpt) || 0.55);

      const startZ = -1.55;
      this.distance = startZ;
      this.aiDistance = startZ;
      this.player.distance = startZ;
      this.ai.distance = startZ;
      this.speed = 0;
      this.aiSpeed = 0;
      this.gear = 1;
      this.rpm = 1150;
      this.wheelAngle = 0;
      this.aiWheelAngle = 0;

      this.falseStart = false;
      this.penaltyTime = 0;
      this.reactionTime = null;
      this.goWindowOpen = false;
      this.launchQuality = "";
      this.wheelSpin = false;
      const hasTurbo = !!(this.car && (this.car.turbo || (this.mods?.induction || 0) >= 1));
      this.boostBar = hasTurbo ? 0 : null;
      this.player.boostBar = this.boostBar;
      this.turboBoostTimer = 0;
      this.slowMoTimer = 0;
      this.shakeTimer = 0;
      this.shakeStrength = 0;
      this.burnoutActive = false;
      this.braking = false;
      this.manualBrake = false;
      this.aiBraking = false;
      this.aiJustShifted = false;

      this.split60ft = null;
      this.split201m = null;
      this.speed201Kmh = 0;
      this.perfectShifts = 0;
      this.goodShifts = 0;
      this.overRevs = 0;
      this.aiFinishTime = null;
      this.aiTrapSpeedKmh = 0;
      this.playerFinishTime = null;
      this.trapSpeedKmh = 0;

      this.shiftFeedback = "";
      this.shiftFeedbackKind = "info";
      this.shiftFeedbackTimer = 0;
      this.particles = [];

      if (this.car) {
        this._updateBurnoutBox(0);
      }
      if (this.arena3D) {
        this.arena3D.snapToStart();
        this.arena3D.update(this._build3DPayload(), 0.016, 0.016);
      }
      this._emitHud();
    }

    startRace() {
      if (!this.car) return;
      this.burnoutActive = false;
      const curTemp = this.state === "finished" ? 0.22 : this.player.tireTemp;
      if (this.state === "finished" || this.state === "racing" || this.state === "finishing") {
        this.resetState(false);
      } else {
        // Preserve player's burnout tire temperature seamlessly into staging/race!
        this.player.tireTemp = curTemp;
      }

      if (this.stagePhase === "staged" && this.distance >= -0.02) {
        this.distance = 0;
        this.aiDistance = 0;
        this.player.distance = 0;
        this.ai.distance = 0;
        this._beginTreeCountdown();
      } else {
        this.rollToStage(true);
      }
    }

    _beginTreeCountdown() {
      this.state = "staging";
      this.stagePhase = "staged";
      this.distance = 0;
      this.aiDistance = 0;
      this.player.distance = 0;
      this.ai.distance = 0;
      this.speed = 0;
      this.aiSpeed = 0;
      this.countdownTimer = 0;
      this.treeStage = 0;
      this.shiftFeedback = "🟢 STAGED! SIAP START...";
      this.shiftFeedbackKind = "countdown";
      this.shiftFeedbackTimer = 0.7;

      const hasTurbo = this.car.turbo || (this.mods.induction || 0) >= 1;
      window.JeekAudio.startEngine(this.car.soundProfile, hasTurbo);
      this._ensureLoop();
    }

    stopRace() {
      this.timeouts.forEach(clearTimeout);
      this.timeouts = [];
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      window.JeekAudio.stopEngine();
      this.resetState(false);
      this.render();
    }

    _executePlayerLaunch(isManualTap) {
      if (this.player.launched) return;
      this.player.launched = true;
      this.goWindowOpen = false;
      const pCfg = this._getPlayerCfg();

      if (this.falseStart) {
        this.player.reactionTime = -0.500;
        this.reactionTime = null;
        this.player.speed = 1.6;
        this.speed = 1.6;
        this.shiftFeedback = "🚨 FALSE START LAUNCH! (+0.500s)";
        this.shiftFeedbackKind = "bad";
        this.shiftFeedbackTimer = 1.6;
        if (this.arena3D) this.arena3D.triggerLaunch(false);
        this.spawnTireSmoke(12);
        return;
      }

      const rt = Math.max(0.015, this.elapsed);
      this.player.reactionTime = rt;
      this.reactionTime = rt;

      if (isManualTap && rt <= 0.30) {
        this.launchQuality = "PERFECT LAUNCH";
        this.player.speed = 4.2;
        this.player.turboBoostTimer = 0.90;
        this.shakeTimer = 0.55;
        this.shakeStrength = 9.0;
        this.shiftFeedback = `⚡ PERFECT LAUNCH! (RT ${rt.toFixed(3)}s)`;
        this.shiftFeedbackKind = "perfect";
        this.shiftFeedbackTimer = 1.3;
        if (this.arena3D) this.arena3D.triggerLaunch(true);
        if (pCfg.hasTurbo) window.JeekAudio.playTurboFlutter();
        this.spawnTireSmoke(24);
      } else if (isManualTap && rt <= 0.55) {
        this.launchQuality = "GOOD LAUNCH";
        this.player.speed = 2.9;
        this.shakeTimer = 0.42;
        this.shakeStrength = 6.2;
        this.shiftFeedback = `🟢 GOOD LAUNCH! (RT ${rt.toFixed(3)}s)`;
        this.shiftFeedbackKind = "go";
        this.shiftFeedbackTimer = 1.1;
        if (this.arena3D) this.arena3D.triggerLaunch(false);
        this.spawnTireSmoke(18);
      } else {
        this.launchQuality = this.autoShift ? "AUTO LAUNCH" : "SLOW LAUNCH";
        this.player.speed = this.autoShift ? 3.2 : 2.3;
        this.shakeTimer = 0.38;
        this.shakeStrength = 5.5;
        this.shiftFeedback = this.autoShift
          ? `🤖 AUTO LAUNCH (RT ${rt.toFixed(3)}s)`
          : `🐢 TELAT LAUNCH! (RT ${rt.toFixed(3)}s)`;
        this.shiftFeedbackKind = this.autoShift ? "go" : "warn";
        this.shiftFeedbackTimer = 1.1;
        if (this.arena3D) this.arena3D.triggerLaunch(false);
        this.spawnTireSmoke(16);
      }
      this.speed = this.player.speed;
      this.turboBoostTimer = this.player.turboBoostTimer;
    }

    // Handle SPACE / ArrowUp / Paddle press across Burnout Box (Roll Stage), Staging (False Start), Launch & Gears
    shiftUp() {
      if (this.state === "idle") {
        if (this.stagePhase !== "staged") {
          this.rollToStage(false);
        } else {
          this.startRace();
        }
        return;
      }

      if (this.state === "staging") {
        if (!this.falseStart && this.treeStage >= 1) {
          this.falseStart = true;
          this.penaltyTime = 0.500;
          this.launchQuality = "FALSE START";
          this.shiftFeedback = "🚨 FALSE START! (+0.500s PENALTI)";
          this.shiftFeedbackKind = "bad";
          this.shiftFeedbackTimer = 2.0;
          window.JeekAudio.playFalseStart();
        }
        return;
      }

      if (this.state !== "racing") return;

      // If waiting for player Launch on Manual transmission
      if (!this.player.launched) {
        this._executePlayerLaunch(true);
        return;
      }

      if (this.player.gear >= this.car.gears || this.player.shiftPauseTimer > 0) return;

      const ratio = this.player.rpm / this.car.redline;
      let boost = 0;
      let quality = "early";

      if (ratio >= 0.84 && ratio <= 1.03) {
        quality = "perfect";
        this.shiftFeedback = "✨ PERFECT SHIFT! +TURBO BOOST";
        this.shiftFeedbackKind = "perfect";
        this.perfectShifts += 1;
        boost = 1.65;
        this.player.turboBoostTimer = 0.85;
        window.JeekAudio.playBackfire();
        if (this.car.turbo || (this.mods.induction || 0) >= 1) window.JeekAudio.playTurboFlutter();
        this.spawnExhaustFlame(18);
      } else if (ratio >= 0.70 && ratio < 0.84) {
        quality = "good";
        this.shiftFeedback = "👍 GOOD SHIFT";
        this.shiftFeedbackKind = "good";
        this.goodShifts += 1;
        boost = 0.65;
        this.spawnExhaustFlame((this.mods.exhaust || 0) >= 1 ? 12 : 6);
      } else if (ratio > 1.03) {
        quality = "overrev";
        this.shiftFeedback = "🔥 OVER-REV! TELAT OPER";
        this.shiftFeedbackKind = "bad";
        this.overRevs += 1;
        boost = -1.0;
        window.JeekAudio.playBackfire();
        this.spawnExhaustFlame(10);
      } else {
        quality = "early";
        this.shiftFeedback = "🐢 EARLY SHIFT! RPM KURANG";
        this.shiftFeedbackKind = "warn";
        boost = -1.2;
      }

      this.player.gear += 1;
      this.player.shiftPauseTimer = 0.055;
      this.player.speed = Math.max(2, this.player.speed + boost);
      this.player.rpm = Math.max(2200, this.player.rpm * 0.62);
      this.gear = this.player.gear;
      this.speed = this.player.speed;
      this.rpm = this.player.rpm;
      this.turboBoostTimer = this.player.turboBoostTimer;
      this.shiftFeedbackTimer = 1.2;

      if (this.arena3D) this.arena3D.triggerShift(quality, this.mods);
    }

    _solveAiTo402(simStartElapsed, aiSnapshot, aiCfg) {
      if (aiSnapshot.finishTime !== null) return aiSnapshot;
      const clone = { ...aiSnapshot };
      let t = simStartElapsed;
      const stepDt = 0.01;
      for (let guard = 0; guard < 4000 && clone.finishTime === null; guard++) {
        t += stepDt;
        if (!clone.launched && t >= this.diffProfile.reactionTime) {
          clone.launched = true;
          clone.reactionTime = this.diffProfile.reactionTime;
          clone.speed = 2.0 + 1.8 * this.diffProfile.launchSkill;
        }
        stepVehiclePhysics(clone, aiCfg, t, stepDt, {
          autoShift: true,
          launchSkill: this.diffProfile.launchSkill,
          shiftRpmRatio: this.diffProfile.shiftRpmRatio,
          shiftPauseSec: this.diffProfile.shiftPauseSec
        });
      }
      return clone;
    }

    update(dt) {
      if (!this.car) return;
      const pCfg = this._getPlayerCfg();
      const aiCfg = this._getAiCfg();
      const redline = pCfg.redline;
      const maxRpm = pCfg.maxRpm;
      const hasTurbo = pCfg.hasTurbo;
      this.aiJustShifted = false;

      if (this.state === "rolling_stage") {
        this.braking = false;
        this.aiBraking = false;
        const rollSpeed = 2.5;
        this.distance = Math.min(0, this.distance + rollSpeed * dt);
        this.aiDistance = Math.min(0, this.aiDistance + rollSpeed * dt);
        this.player.distance = this.distance;
        this.ai.distance = this.aiDistance;
        this.speed = this.distance < 0 ? rollSpeed : 0;
        this.aiSpeed = this.aiDistance < 0 ? rollSpeed : 0;
        this.wheelAngle += (rollSpeed / pCfg.wheelR) * dt;
        this.aiWheelAngle += (rollSpeed / aiCfg.wheelR) * dt;
        this.rpm += (1450 - this.rpm) * dt * 8;
        this.stagePhase = this.distance >= -0.02 ? "staged" : (this.distance >= -0.85 ? "pre_stage" : "burnout_box");

        if (this.distance >= -0.005) {
          this.distance = 0;
          this.aiDistance = 0;
          this.speed = 0;
          this.aiSpeed = 0;
          this.stagePhase = "staged";
          if (this.startAfterRoll) {
            this.startAfterRoll = false;
            this._beginTreeCountdown();
          } else {
            this.state = "idle";
            this.shiftFeedback = "🟢 STAGED ON LINE! SIAP START";
            this.shiftFeedbackKind = "go";
            this.shiftFeedbackTimer = 1.2;
          }
        }
      } else if (this.state === "staging") {
        this.stagePhase = "staged";
        this.braking = this.manualBrake;
        this.aiBraking = true;
        this.countdownTimer += dt;
        const nextStage = this.countdownTimer >= 2.55 ? 4
          : this.countdownTimer >= 1.85 ? 3
          : this.countdownTimer >= 1.15 ? 2
          : this.countdownTimer >= 0.45 ? 1 : 0;

        if (nextStage > this.treeStage) {
          this.treeStage = nextStage;
          window.JeekAudio.playBeep(nextStage === 4 ? 980 : 520, nextStage === 4 ? 0.25 : 0.14);
          if (nextStage === 1) { this.shiftFeedback = "3... JAGA STAGING!"; this.shiftFeedbackKind = "countdown"; this.shiftFeedbackTimer = 0.65; }
          else if (nextStage === 2) { this.shiftFeedback = "2... SIAPKAN RPM!"; this.shiftFeedbackKind = "countdown"; this.shiftFeedbackTimer = 0.65; }
          else if (nextStage === 3) { this.shiftFeedback = "1... TUNGGU HIJAU!"; this.shiftFeedbackKind = "countdown"; this.shiftFeedbackTimer = 0.65; }
        }

        const target = redline * 0.64 + Math.sin(this.animClock * 18) * 320;
        this.rpm += (target - this.rpm) * dt * 8;
        this.player.rpm = this.rpm;
        this.boostBar = hasTurbo ? (0.35 + (this.mods.induction || 0) * 0.12) : null;
        this.player.boostBar = this.boostBar;
        if (Math.random() < 0.28) this.spawnTireSmoke(1);
        window.JeekAudio.updateEngine(this.rpm, maxRpm, 0.48, this.mods.exhaust || 0, hasTurbo);

        if (this.treeStage >= 4) {
          const greenDelta = Math.max(0.001, this.countdownTimer - 2.55);
          this.state = "racing";
          this.elapsed = greenDelta;
          this.goWindowOpen = !this.falseStart;

          if (this.falseStart) {
            this._executePlayerLaunch(false);
          } else if (this.autoShift) {
            this.shiftFeedback = "🟢 HIJAU! AUTO LAUNCH...";
            this.shiftFeedbackKind = "go";
            this.shiftFeedbackTimer = 0.6;
          } else {
            this.shiftFeedback = "🟢 GO!! TEKAN SPASI / LAUNCH!";
            this.shiftFeedbackKind = "go";
            this.shiftFeedbackTimer = 0.9;
          }
        }
      } else if (this.state === "racing") {
        this.braking = false;
        this.elapsed += dt;
        if (this.elapsed > 0.36) this.goWindowOpen = false;

        // Player launch resolution: Manual waits for player input (failsafe at 0.75s), Automatic launches at deterministic 0.180s
        if (!this.player.launched) {
          if (this.falseStart) {
            this._executePlayerLaunch(false);
          } else if (this.autoShift && this.elapsed >= 0.180) {
            this._executePlayerLaunch(false);
          } else if (!this.autoShift && this.elapsed >= 0.750) {
            this._executePlayerLaunch(false);
          }
        }

        // AI Rival deterministic reaction launch calibrated by Difficulty tier
        if (!this.ai.launched && this.elapsed >= this.diffProfile.reactionTime) {
          this.ai.launched = true;
          this.ai.reactionTime = this.diffProfile.reactionTime;
          this.ai.speed = 2.0 + 1.8 * this.diffProfile.launchSkill;
        }

        stepVehiclePhysics(this.player, pCfg, this.elapsed, dt, {
          autoShift: this.autoShift,
          launchSkill: 1.0,
          shiftRpmRatio: 0.91,
          shiftPauseSec: 0.065
        });

        stepVehiclePhysics(this.ai, aiCfg, this.elapsed, dt, {
          autoShift: true,
          launchSkill: this.diffProfile.launchSkill,
          shiftRpmRatio: this.diffProfile.shiftRpmRatio,
          shiftPauseSec: this.diffProfile.shiftPauseSec
        });

        this.distance = this.player.distance;
        this.speed = this.player.speed;
        this.gear = this.player.gear;
        this.rpm = this.player.rpm;
        this.wheelAngle = this.player.wheelAngle;
        this.wheelSpin = this.player.wheelSpin;
        this.boostBar = this.player.boostBar;
        this.split60ft = this.player.split60ft;
        this.split201m = this.player.split201m;
        this.speed201Kmh = this.player.speed201Kmh;

        this.aiDistance = this.ai.distance;
        this.aiSpeed = this.ai.speed;
        this.aiWheelAngle = this.ai.wheelAngle;
        this.aiJustShifted = this.ai.justShifted;
        this.aiBraking = this.ai.finishTime !== null;
        if (this.ai.finishTime !== null && this.aiFinishTime === null) {
          this.aiFinishTime = this.ai.finishTime;
          this.aiTrapSpeedKmh = this.ai.trapSpeedKmh;
        }

        if (this.player.justShifted && this.arena3D) {
          this.arena3D.triggerShift("good", this.mods);
          this.spawnExhaustFlame((this.mods.exhaust || 0) >= 1 ? 10 : 5);
        }
        if (this.distance >= 0 && this.distance < 42 && this.player.launched && Math.random() < 0.72) {
          this.spawnTireSmoke(this.wheelSpin ? 2 : 1);
        }
        if ((this.mods.exhaust || 0) >= 2 && this.rpm > redline * 0.88 && Math.random() < 0.24) {
          this.spawnExhaustFlame(2);
        }

        window.JeekAudio.updateEngine(this.rpm, maxRpm, 1.0, this.mods.exhaust || 0, hasTurbo);

        if (this.player.finishTime !== null) {
          const rawFinish = this.player.finishTime;
          this.distance = this.trackLength;
          this.playerFinishTime = rawFinish;
          const officialTime = rawFinish + this.penaltyTime;
          this.elapsed = officialTime;
          this.trapSpeedKmh = this.player.trapSpeedKmh;
          this.state = "finishing";
          this.slowMoTimer = 1.65;
          this.shiftFeedback = "🏁 SLOW-MO FINISH!";
          this.shiftFeedbackKind = "perfect";
          this.shiftFeedbackTimer = 1.6;
          window.JeekAudio.stopEngine();
          window.JeekAudio.playFinish();

          const solvedAi = this._solveAiTo402(rawFinish, this.ai, aiCfg);
          this.aiFinishTime = solvedAi.finishTime;
          this.aiTrapSpeedKmh = solvedAi.trapSpeedKmh;
          const won = officialTime <= solvedAi.finishTime;

          // Deterministic PTS modification reward from difficulty & driving quality
          const basePts = won ? this.diffProfile.rewardWinPts : this.diffProfile.rewardFinishPts;
          const skillPts = this.falseStart ? 0 : (this.perfectShifts * 15 + (this.reactionTime && this.reactionTime <= 0.30 ? 25 : 0));
          const rewardPts = this.falseStart ? Math.round(basePts * 0.35) : (basePts + skillPts);

          const recStatus = this._recordPersonalBest(this.car.id, {
            et: officialTime,
            split60ft: this.split60ft || officialTime * 0.16,
            split201m: this.split201m || officialTime * 0.64,
            trapSpeedKmh: this.trapSpeedKmh,
            reactionTime: this.reactionTime
          });

          if (this.cb.onFinish) {
            this.cb.onFinish({
              rawTime: rawFinish,
              time: officialTime,
              penaltyTime: this.penaltyTime,
              falseStart: this.falseStart,
              reactionTime: this.reactionTime,
              launchQuality: this.launchQuality || (this.falseStart ? "FALSE START" : "GOOD LAUNCH"),
              split60ft: this.split60ft,
              split201m: this.split201m,
              speed201Kmh: this.speed201Kmh,
              trapSpeedKmh: this.trapSpeedKmh,
              perfectShifts: this.perfectShifts,
              goodShifts: this.goodShifts,
              overRevs: this.overRevs,
              won,
              rivalName: this.rivalCfg.name,
              marginSec: Math.abs(officialTime - solvedAi.finishTime),
              aiTime: solvedAi.finishTime,
              aiReactionTime: solvedAi.reactionTime ?? this.diffProfile.reactionTime,
              aiTrapSpeedKmh: solvedAi.trapSpeedKmh,
              aiSplit60ft: solvedAi.split60ft,
              aiSplit201m: solvedAi.split201m,
              difficulty: this.diffProfile.label,
              difficultyKey: this.diffProfile.key,
              rewardPts,
              isNewCarBest: recStatus.isNewCarBest,
              isNewTrackRecord: recStatus.isNewTrackRecord,
              records: recStatus.records
            });
          }
        }
      } else if (this.state === "finishing") {
        // Post-402m Slow-Motion Braking Rollout (0.24x simulation speed, official 402m ET stays locked!)
        this.braking = true;
        this.aiBraking = true;
        const slowDt = dt * 0.24;
        const brakeDecel = this.manualBrake ? 24 : 11;
        this.speed = Math.max(4, this.speed - brakeDecel * slowDt);
        this.aiSpeed = Math.max(4, this.aiSpeed - 11 * slowDt);
        this.distance += this.speed * slowDt;
        this.aiDistance += this.aiSpeed * slowDt;
        this.wheelAngle += (this.speed / pCfg.wheelR) * slowDt;
        this.aiWheelAngle += (this.aiSpeed / aiCfg.wheelR) * slowDt;
        this.slowMoTimer -= dt;
        if (this.slowMoTimer <= 0) {
          this.state = "finished";
        }
      }

      this.animClock += dt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shiftFeedbackTimer > 0) this.shiftFeedbackTimer -= dt;
      const fxDt = this.state === "finishing" ? dt * 0.24 : dt;
      this.updateParticles(fxDt);

      if (this.isUsing3D()) {
        this.arena3D.update(this._build3DPayload(), fxDt, dt);
      }

      this._emitHud();
    }

    _recordPersonalBest(carId, run) {
      let data = { trackBest: null, byCar: {} };
      try {
        const raw = localStorage.getItem(TRACK_RECORDS_KEY);
        if (raw) data = JSON.parse(raw);
      } catch (e) {}

      const prevCar = data.byCar[carId];
      const isNewCarBest = !prevCar || run.et < prevCar.et;
      if (isNewCarBest) {
        data.byCar[carId] = {
          et: run.et,
          split60ft: run.split60ft,
          split201m: run.split201m,
          trapSpeedKmh: run.trapSpeedKmh,
          date: new Date().toISOString()
        };
      }

      const prevTrack = data.trackBest;
      const isNewTrackRecord = !prevTrack || run.et < prevTrack.et;
      if (isNewTrackRecord) {
        data.trackBest = { ...data.byCar[carId], carId };
      }

      try {
        localStorage.setItem(TRACK_RECORDS_KEY, JSON.stringify(data));
      } catch (e) {}

      return { isNewCarBest, isNewTrackRecord, records: data };
    }

    static getRecords() {
      try {
        const raw = localStorage.getItem(TRACK_RECORDS_KEY);
        return raw ? JSON.parse(raw) : { trackBest: null, byCar: {} };
      } catch (e) {
        return { trackBest: null, byCar: {} };
      }
    }

    _emitHud() {
      if (!this.cb.onHudUpdate) return;
      const hasTurbo = !!(this.car && (this.car.turbo || (this.mods?.induction || 0) >= 1));
      const tireTempC = Math.round(35 + (this.player?.tireTemp || 0.22) * 70);
      this.cb.onHudUpdate({
        state: this.state,
        stagePhase: this.stagePhase,
        transmissionMode: this.transmissionMode,
        time: this.elapsed,
        distance: Math.max(0, this.distance),
        rawDistance: this.distance,
        aiDistance: Math.min(this.trackLength, Math.max(0, this.aiDistance)),
        speedKmh: this.speed * 3.6,
        gear: this.gear,
        maxGears: this.car ? this.car.gears : 6,
        rpm: this.rpm,
        redline: this.car ? this.car.redline : 7500,
        hasTurbo,
        boostBar: this.boostBar,
        tractionPct: this.player ? this.player.tractionPct : 80,
        tireTempC,
        tireTempRatio: this.player ? this.player.tireTemp : 0.22,
        burnoutActive: this.burnoutActive,
        reactionTime: this.reactionTime,
        trapSpeedKmh: this.trapSpeedKmh,
        split60ft: this.split60ft,
        split201m: this.split201m,
        treeStage: this.treeStage,
        preStageLit: this.stagePhase === "pre_stage" || this.stagePhase === "staged" || this.state !== "idle",
        stageLit: this.stagePhase === "staged" || this.state === "staging" || this.state === "racing" || this.state === "finishing",
        falseStart: this.falseStart,
        goWindowOpen: this.state === "racing" && (!this.player.launched || (this.goWindowOpen && this.elapsed <= 0.36 && this.gear === 1)),
        wheelSpin: this.wheelSpin,
        braking: this.braking,
        nightMode: this.nightMode,
        shiftFeedback: this.shiftFeedbackTimer > 0 ? this.shiftFeedback : "",
        shiftFeedbackKind: this.shiftFeedbackKind
      });
    }

    spawnTireSmoke(count) {
      if (this.isUsing3D()) return;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          type: "smoke",
          x: 158 + Math.random() * 14,
          y: 356 + Math.random() * 10,
          vx: -70 - Math.random() * 90,
          vy: -14 - Math.random() * 24,
          r: 8 + Math.random() * 10,
          alpha: 0.65,
          life: 0.7 + Math.random() * 0.4
        });
      }
    }

    spawnExhaustFlame(count) {
      if (this.isUsing3D()) return;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          type: "flame",
          x: 118,
          y: 346 + (Math.random() - 0.5) * 6,
          vx: -140 - Math.random() * 120,
          vy: (Math.random() - 0.5) * 20,
          r: 5 + Math.random() * 6,
          alpha: 0.95,
          life: 0.16 + Math.random() * 0.12
        });
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.type === "smoke") { p.r += 24 * dt; p.alpha = Math.max(0, p.life * 0.7); }
        else { p.r = Math.max(1, p.r - 22 * dt); p.alpha = Math.max(0, p.life * 5); }
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    // Renders 2D HD Tokyo Night Fallback when WebGL unavailable/2D mode active, AND always updates Tachometer
    render() {
      if (!this.isUsing3D()) {
        this.render2DTokyoFallback();
      } else if (this.state === "idle" && this.arena3D) {
        this.arena3D.render();
      }
      this.renderTachometer();
    }

    render2DTokyoFallback() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = this.animClock || 0;
      const motion = this.distance * 19;
      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Start Zoom, Launch Shake & Finish Slow-Motion Camera Transform!
      let camZoom = 1.0;
      if (this.state === "staging") camZoom = 1.05 + Math.min(0.06, this.treeStage * 0.02);
      else if (this.state === "finishing") camZoom = 1.12;
      const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeStrength : 0;
      const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeStrength : 0;
      ctx.translate(w / 2 + sx, h / 2 + sy);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-w / 2, -h / 2);

      // LAYER 0: Tokyo Night Sky, Stars, Moon & Drifting Thin Clouds (0.02x Parallax)
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, "#020510");
      sky.addColorStop(0.45, "#0d1736");
      sky.addColorStop(1, "#3b1c48");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.65);

      const haze = ctx.createRadialGradient(w * 0.52, h * 0.46, 10, w * 0.52, h * 0.46, w * 0.62);
      haze.addColorStop(0, "rgba(244,114,182,.22)");
      haze.addColorStop(0.45, "rgba(56,189,248,.10)");
      haze.addColorStop(1, "rgba(2,6,23,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h * 0.65);

      // Moon (ultra-slow 0.01x parallax)
      const moonX = w * 0.80 - (motion * 0.008);
      ctx.save();
      ctx.fillStyle = "rgba(241,245,249,.88)";
      ctx.shadowColor = "#bae6fd";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(moonX, h * 0.14, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 40; i++) {
        const sxStar = ((i * 173 + 41 - motion * 0.012) % w + w) % w;
        const syStar = (i * 47 + 17) % Math.floor(h * 0.34);
        const tw = 0.18 + 0.14 * Math.sin(t * 2.5 + i);
        ctx.fillStyle = `rgba(226,232,240,${tw.toFixed(2)})`;
        ctx.fillRect(sxStar, syStar, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }

      // Drifting Thin Clouds (0.03x + wind drift)
      for (let c = 0; c < 5; c++) {
        const cx = ((c * 240 - t * 8 - motion * 0.03) % (w + 260) + (w + 260)) % (w + 260) - 130;
        const cy = h * (0.11 + (c % 3) * 0.07);
        const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
        cg.addColorStop(0, "rgba(148,163,184,.16)");
        cg.addColorStop(1, "rgba(15,23,42,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 110, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      this._drawTokyoSkyline2D(ctx, w, h, motion, t);

      // LAYER 3: Wet Reflective Asphalt & Neon Barrier
      const roadTop = h * 0.51;
      const roadGrad = ctx.createLinearGradient(0, roadTop, 0, h);
      roadGrad.addColorStop(0, this.rainEnabled ? "#1e2738" : "#252b3a");
      roadGrad.addColorStop(0.22, this.rainEnabled ? "#111827" : "#171d2a");
      roadGrad.addColorStop(1, "#080c15");
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, roadTop, w, h - roadTop);

      // Wet neon street reflections shimmering horizontally on road
      const refAlpha = this.rainEnabled ? 0.18 : 0.08;
      for (let rx = -((motion * 0.52) % 210); rx < w + 210; rx += 210) {
        const rGrad = ctx.createLinearGradient(rx, roadTop + 20, rx, h);
        rGrad.addColorStop(0, `rgba(56,189,248,${refAlpha})`);
        rGrad.addColorStop(0.5, `rgba(236,72,153,${refAlpha * 0.8})`);
        rGrad.addColorStop(1, "rgba(2,6,23,0)");
        ctx.fillStyle = rGrad;
        ctx.fillRect(rx + 25, roadTop + 22, 46, h - roadTop - 22);
      }

      ctx.fillStyle = "#77839a";
      ctx.fillRect(0, roadTop - 8, w, 7);
      ctx.fillStyle = "#252f42";
      ctx.fillRect(0, roadTop, w, 18);
      ctx.fillStyle = "rgba(56,189,248,.85)";
      ctx.fillRect(0, roadTop + 17, w, 2);
      ctx.fillStyle = "rgba(236,72,153,.52)";
      ctx.fillRect(0, roadTop + 20, w, 2);

      const lane1 = h * 0.675;
      const lane2 = h * 0.895;
      ctx.strokeStyle = "rgba(226,232,240,.75)";
      ctx.lineWidth = 3;
      ctx.setLineDash([38, 28]);
      ctx.beginPath();
      ctx.moveTo(-(motion * 1.25) % 66, h * 0.785);
      ctx.lineTo(w, h * 0.785);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "rgba(250,204,21,.92)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, roadTop + 28);
      ctx.lineTo(w, roadTop + 28);
      ctx.moveTo(0, h - 7);
      ctx.lineTo(w, h - 7);
      ctx.stroke();

      for (let x = -((motion * 2.4) % 110); x < w + 110; x += 110) {
        ctx.fillStyle = "rgba(125,211,252,.78)";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 9;
        ctx.fillRect(x, roadTop + 24, 5, 4);
        ctx.fillRect(x + 42, h - 14, 4, 3);
        ctx.shadowBlur = 0;
      }

      // Street lamps & Neon Gantries along track
      for (let lx = -((motion * 1.0) % 240); lx < w + 240; lx += 240) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(lx, roadTop - 58, 5, 58);
        ctx.fillRect(lx, roadTop - 58, 22, 4);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(lx + 12, roadTop - 54, 12, 4);
      }
      this._drawNeonGantry2D(ctx, w, h, motion);

      // Start line (0m) + 201m Split + 402m Checkered Finish Line
      const startX = 110 - this.distance * 8;
      if (startX > -30 && startX < w + 30) {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(startX + 185, roadTop + 24, 7, h - roadTop - 24);
      }

      [{ m: 201, lbl: "201m SPLIT", col: "#facc15" }, { m: 402, lbl: "FINISH 402m", col: "#22c55e" }].forEach((mk) => {
        const mx = 220 + (mk.m - this.distance) * 3.2;
        if (mx > -90 && mx < w + 90) {
          ctx.save();
          ctx.fillStyle = mk.col;
          ctx.shadowColor = mk.col;
          ctx.shadowBlur = 16;
          ctx.fillRect(mx, roadTop + 24, 8, h - roadTop - 24);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#020617";
          ctx.fillRect(mx - 42, roadTop + 25, 90, 20);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText(mk.lbl, mx + 3, roadTop + 39);
          ctx.restore();
        }
      });

      const treeX = 330 - this.distance * 18;
      if (treeX > -60 && treeX < w + 60) this.drawChristmasTree(ctx, treeX, h * 0.28);

      // Rival Car
      const rc = this.rivalCfg || {};
      const aiX = 110 + (this.aiDistance - this.distance) * 9.0;
      if (this.rivalCar && aiX > -300 && aiX < w + 300) {
        window.JeekCar2D.drawRealisticCar2D(ctx, this.rivalCar, rc.mods || {}, rc.paintHex || this.rivalCar.defaultColor, {
          x: aiX,
          y: lane1 - 76,
          scale: 0.54,
          wheelAngle: this.aiWheelAngle,
          nightMode: this.nightMode,
          braking: this.aiBraking,
          showHeadlightBeam: true,
          showFloorShadow: true
        });
      }

      // Motion blur speed streaks
      if ((this.state === "racing" || this.state === "finishing") && this.speed * 3.6 > 80) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        for (let i = 0; i < 8; i++) {
          const yy = lane2 - 26 + i * 8;
          const lg = ctx.createLinearGradient(20, yy, 240, yy);
          lg.addColorStop(0, "rgba(56,189,248,0)");
          lg.addColorStop(1, "rgba(186,230,253,.72)");
          ctx.strokeStyle = lg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(12, yy);
          ctx.lineTo(235 + i * 12, yy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2D Particles
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.type === "smoke" ? "#e2e8f0" : (Math.random() > 0.4 ? "#fb923c" : "#38bdf8");
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      if (this.car) {
        const vib = this.state === "racing" ? (Math.random() - 0.5) * 1.8 : 0;
        window.JeekCar2D.drawRealisticCar2D(ctx, this.car, this.mods || {}, this.paintHex, {
          x: 110,
          y: lane2 - 76 + vib,
          scale: 0.56,
          wheelAngle: this.wheelAngle,
          nightMode: this.nightMode,
          braking: this.braking,
          showHeadlightBeam: true,
          showFloorShadow: true
        });
      }

      // Optional Rain Streaks Overlay in 2D
      if (this.rainEnabled) {
        ctx.save();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.34)";
        ctx.lineWidth = 1.2;
        const windDx = -4 - Math.min(18, (this.speed || 0) * 0.35);
        for (let i = 0; i < 95; i++) {
          const rx = ((i * 97 + t * 240 + motion * 0.4) % (w + 60) + (w + 60)) % (w + 60) - 30;
          const ry = ((i * 53 + t * 560) % (h + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + windDx, ry + 18);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    _drawTokyoSkyline2D(ctx, w, h, motion, t) {
      const baseY = h * 0.51;

      // LAYER 1A: Far Skyscrapers (0.09x) with sleek fine office windows
      const farShift = (motion * 0.09) % 52;
      for (let i = -2; i < Math.ceil(w / 52) + 2; i++) {
        const x = i * 52 - farShift;
        const seed = Math.abs((i * 37 + 19) % 11);
        const bw = 46;
        const bh = 46 + seed * 9;
        const y = baseY - 22 - bh;
        ctx.fillStyle = "#0a1124";
        ctx.fillRect(x, y, bw, bh + 30);
        const shimmer = 0.52 + 0.28 * Math.sin(t * 1.4 + i);
        for (let wy = y + 8; wy < baseY - 12; wy += 9) {
          for (let wx = x + 6; wx < x + bw - 5; wx += 8) {
            if ((Math.floor(wx * 3 + wy * 5 + i * 7) % 7) < 3) continue;
            ctx.fillStyle = ((Math.floor(wx / 8) + Math.floor(wy / 9)) % 7 === 0)
              ? `rgba(251,191,36,${shimmer.toFixed(2)})` : `rgba(56,189,248,${(shimmer * 0.85).toFixed(2)})`;
            ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }

      // LAYER 1B: Tokyo Tower silhouette in panoramic skyline vista with blinking red beacon (0.06x)
      const tx = ((w * 0.72 - motion * 0.06) % (w + 220) + (w + 220)) % (w + 220) - 110;
      ctx.save();
      ctx.strokeStyle = "rgba(249,115,22,.92)";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(tx, baseY - 2); ctx.lineTo(tx + 34, h * 0.09); ctx.lineTo(tx + 68, baseY - 2);
      ctx.moveTo(tx + 11, baseY * 0.72); ctx.lineTo(tx + 57, baseY * 0.72);
      ctx.moveTo(tx + 20, baseY * 0.48); ctx.lineTo(tx + 48, baseY * 0.48);
      ctx.stroke();
      ctx.fillStyle = Math.sin(t * 4.2) > 0 ? "#ef4444" : "#7f1d1d";
      ctx.beginPath();
      ctx.arc(tx + 34, h * 0.085, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // LAYER 2A: Mid Office Towers (0.24x)
      const midShift = (motion * 0.24) % 74;
      for (let i = -2; i < Math.ceil(w / 74) + 2; i++) {
        const x = i * 74 - midShift;
        const seed = Math.abs((i * 29 + 11) % 9);
        const bw = 64;
        const bh = 32 + seed * 7;
        const y = baseY - bh;
        ctx.fillStyle = "#080e1d";
        ctx.fillRect(x, y, bw, bh + 10);
        const shimmer = 0.56 + 0.30 * Math.sin(t * 1.7 + i);
        for (let wy = y + 8; wy < baseY; wy += 9) {
          for (let wx = x + 7; wx < x + bw - 6; wx += 9) {
            if ((Math.floor(wx + wy * 3 + i * 5) % 5) < 2) continue;
            ctx.fillStyle = ((Math.floor(wx / 9) + Math.floor(wy / 9)) % 6 === 0)
              ? `rgba(253,224,71,${shimmer.toFixed(2)})` : `rgba(186,230,253,${(shimmer * 0.78).toFixed(2)})`;
            ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }

      // LAYER 2B: Multi-Tier Elevated Expressways / Jembatan Layang Bertingkat (0.34x) + Moving Traffic
      const viaY1 = baseY - 28;
      const viaY2 = baseY - 48;
      [
        { y: viaY2, spd: 0.28, edge: "rgba(56,189,248,0.55)", dir: 1 },
        { y: viaY1, spd: 0.38, edge: "rgba(236,72,153,0.58)", dir: -1 }
      ].forEach((v) => {
        ctx.fillStyle = "#162033";
        ctx.fillRect(0, v.y, w, 9);
        ctx.fillStyle = v.edge;
        ctx.fillRect(0, v.y, w, 2);
        for (let px = -((motion * v.spd) % 175); px < w + 175; px += 175) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(px, v.y + 9, 10, baseY - v.y - 9);
        }
        for (let c = 0; c < 6; c++) {
          const cx = ((c * 180 + v.dir * t * 95 - motion * v.spd) % (w + 100) + (w + 100)) % (w + 100) - 50;
          ctx.fillStyle = v.dir > 0 ? "#e0f2fe" : "#fb7185";
          ctx.fillRect(cx, v.y - 3, 9, 2.5);
        }
      });

      // LAYER 3: Animated Neon Billboards (日本, DRAG RACING, JDM, TOKYO) with cycling colors (0.50x)
      const signs = ["日本", "DRAG RACING", "JDM", "TOKYO"];
      const cols = ["#38bdf8", "#f472b6", "#facc15", "#22c55e"];
      signs.forEach((label, i) => {
        const bw = label.length > 5 ? 112 : 76;
        const x = ((i * 255 + 70 - motion * 0.48) % (w + 220) + (w + 220)) % (w + 220) - 110;
        const y = h * (0.17 + (i % 2) * 0.13);
        const colIdx = (i + Math.floor(t * 0.9)) % cols.length;
        ctx.save();
        ctx.fillStyle = "rgba(3,7,18,.88)";
        ctx.fillRect(x, y, bw, 30);
        ctx.strokeStyle = cols[colIdx];
        ctx.lineWidth = 2;
        ctx.shadowColor = cols[colIdx];
        ctx.shadowBlur = 12;
        ctx.strokeRect(x, y, bw, 30);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x + bw / 2, y + 15);
        ctx.restore();
      });
    }

    _drawNeonGantry2D(ctx, w, h, motion) {
      const y = h * 0.49;
      ctx.save();
      ctx.fillStyle = "#26344c";
      ctx.fillRect(0, y, w, 8);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(0, y + 8, w, 3);
      for (let x = -((motion * 0.55) % 260); x < w + 260; x += 260) {
        ctx.fillStyle = "rgba(2,6,23,.92)";
        ctx.fillRect(x + 22, y - 42, 190, 37);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 22, y - 42, 190, 37);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("湾岸線 • TOKYO", x + 117, y - 19);
      }
      ctx.restore();
    }

    drawChristmasTree(ctx, x, y) {
      const preLit = this.stagePhase === "pre_stage" || this.stagePhase === "staged" || this.state !== "idle";
      const stgLit = this.stagePhase === "staged" || this.state === "staging" || this.state === "racing" || this.state === "finishing";
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, 28, 118);
      ctx.strokeRect(x, y, 28, 118);
      [
        { dy: 12, active: preLit, color: "#f8fafc", r: 5 },
        { dy: 26, active: stgLit, color: "#e2e8f0", r: 5 },
        { dy: 44, active: this.treeStage >= 1, color: "#facc15", r: 6.5 },
        { dy: 62, active: this.treeStage >= 2, color: "#facc15", r: 6.5 },
        { dy: 80, active: this.treeStage >= 3, color: "#facc15", r: 6.5 },
        { dy: 100, active: this.treeStage >= 4 && !this.falseStart, color: "#22c55e", r: 7 },
        { dy: 100, active: this.falseStart, color: "#ef4444", r: 7 }
      ].forEach((l) => {
        if (!l.active && l.color === "#ef4444") return;
        ctx.beginPath();
        ctx.arc(x + 14, y + l.dy, l.r, 0, Math.PI * 2);
        ctx.fillStyle = l.active ? l.color : "#1e293b";
        ctx.fill();
      });
    }

    renderTachometer() {
      const ctx = this.tctx;
      const w = this.tachCanvas.width;
      const h = this.tachCanvas.height;
      const cx = w / 2, cy = h / 2 + 6, r = Math.min(w, h) * 0.42;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#090d16";
      ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 3; ctx.stroke();

      const maxRpm = this.car ? this.car.maxRpm : 9000;
      const redline = this.car ? this.car.redline : 7500;
      const startAngle = Math.PI * 0.75, endAngle = Math.PI * 2.25, sweep = endAngle - startAngle;

      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 6, startAngle + ((redline * 0.84) / maxRpm) * sweep, startAngle + (redline / maxRpm) * sweep);
      ctx.stroke();

      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 6, startAngle + (redline / maxRpm) * sweep, endAngle);
      ctx.stroke();

      const steps = Math.floor(maxRpm / 1000);
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i <= steps; i++) {
        const ang = startAngle + (i / steps) * sweep;
        ctx.strokeStyle = (i * 1000 >= redline) ? "#ef4444" : "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
        ctx.lineTo(cx + Math.cos(ang) * (r - 2), cy + Math.sin(ang) * (r - 2));
        ctx.stroke();
        ctx.fillStyle = (i * 1000 >= redline) ? "#f87171" : "#e2e8f0";
        ctx.fillText(String(i), cx + Math.cos(ang) * (r - 23), cy + Math.sin(ang) * (r - 23));
      }

      const inShift = this.rpm >= redline * 0.84;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.42, 7, 0, Math.PI * 2);
      ctx.fillStyle = inShift ? "#22c55e" : "#1e293b";
      ctx.fill();

      const needleAng = startAngle + Math.min(1, Math.max(0, this.rpm / maxRpm)) * sweep;
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(needleAng) * (r - 14), cy + Math.sin(needleAng) * (r - 14));
      ctx.stroke();

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`G${this.gear}`, cx, cy);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 11px monospace";
      ctx.fillText(`${Math.round(this.rpm)} RPM`, cx, cy + 34);
    }
  }

  window.DragRaceEngine = DragRaceEngine;
})();
