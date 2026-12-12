// js/engine_bay_builder.js — 3D Authentic Engine Bay Models per STD Engine Code
// Mendukung 6 mesin spesifik: 4A-GE, G16E-GTS, 2JZ-GTE, 4G63T (Evo IX), 4G63T (Eclipse), 4N15 (Diesel)
import * as THREE from 'three';

function addBox(parent, w, h, d, mat, pos, rot = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  if (name) m.name = name;
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCyl(parent, r1, r2, h, mat, pos, rot = [0, 0, 0], seg = 16, name = '') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  if (name) m.name = name;
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function buildTurboAssembly(parent, pos, scale, mats, name = 'Turbocharger') {
  const tg = new THREE.Group();
  tg.name = name;
  tg.position.set(...pos);
  tg.scale.setScalar(scale);

  // Compressor housing (aluminum snail)
  const comp = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.032, 10, 20), mats.chrome);
  tg.add(comp);
  addCyl(tg, 0.042, 0.042, 0.06, mats.chrome, [0, 0, 0.02], [Math.PI / 2, 0, 0], 16);

  // Exhaust turbine housing (cast iron bronze/dark)
  const turb = new THREE.Mesh(new THREE.TorusGeometry(0.060, 0.028, 10, 18), mats.exhaustPipe);
  turb.position.set(0, 0, -0.065);
  tg.add(turb);

  parent.add(tg);
  return tg;
}

function buildRadiatorAndSupport(bay, frontZ, bayY, bayW, mats) {
  // Core radiator + twin electric fans
  addBox(bay, bayW * 0.84, 0.24, 0.045, mats.engineDark, [0, bayY + 0.14, frontZ - 0.05], [0, 0, 0], 'Radiator_Core');
  addBox(bay, bayW * 0.86, 0.03, 0.06, mats.chrome, [0, bayY + 0.265, frontZ - 0.05], [0, 0, 0], 'Radiator_Top_Tank');
  for (const fx of [-0.18, 0.18]) {
    addCyl(bay, 0.095, 0.095, 0.025, mats.trimBlack, [fx, bayY + 0.14, frontZ - 0.08], [Math.PI / 2, 0, 0], 16, 'Radiator_Fan');
  }
  // 12V Battery & Fuse Box on left corner
  addBox(bay, 0.18, 0.15, 0.14, mats.trimBlack, [bayW * 0.36, bayY + 0.09, frontZ - 0.30], [0, 0, 0], 'Battery_12V');
  addBox(bay, 0.035, 0.02, 0.035, mats.caliper, [bayW * 0.39, bayY + 0.17, frontZ - 0.27], [0, 0, 0], 'Battery_Positive_Terminal');
}

export function buildEngineBay(carId, profile, mats, mods = {}) {
  const bay = new THREE.Group();
  bay.name = `Engine_Bay_${profile.engineCode}`;

  const bayCenterZ = (profile.bayStart + profile.bayEnd) / 2;
  const bayY = profile.bayFloorY;
  const frontZ = profile.bayEnd - 0.04;
  const bayW = profile.fenderInnerX * 1.82;

  buildRadiatorAndSupport(bay, frontZ, bayY, bayW, mats);

  // Strut tower domes & brace
  for (const side of [-1, 1]) {
    addCyl(bay, 0.10, 0.12, 0.22, mats.paintTrim, [side * (bayW * 0.42), bayY + 0.12, bayCenterZ - 0.08], [0, 0, 0], 16);
  }

  const eng = new THREE.Group();
  eng.name = `Engine_${profile.engineCode}`;
  eng.position.set(0, bayY + 0.04, bayCenterZ - 0.02);
  bay.add(eng);

  if (carId === 'ae86') {
    // 4A-GE 1.6L DOHC 16V Inline-4 (Longitudinal FR)
    addBox(eng, 0.24, 0.22, 0.46, mats.engineDark, [0, 0.12, 0], [0, 0, 0], '4AGE_Block');
    addBox(eng, 0.28, 0.11, 0.46, mats.engineBlock, [0, 0.27, 0], [0, 0, 0], '4AGE_Cylinder_Head');
    // Signature Twin Cam Ribbed Valve Covers + Red DOHC lettering accent
    for (const sx of [-0.078, 0.078]) {
      addBox(eng, 0.10, 0.06, 0.44, mats.valveCover, [sx, 0.34, 0], [0, 0, 0], '4AGE_Cam_Cover');
    }
    addBox(eng, 0.05, 0.02, 0.36, mats.caliper, [0, 0.34, 0], [0, 0, 0], '4AGE_Spark_Plug_Valley');
    // Front cam gear cover
    addBox(eng, 0.24, 0.14, 0.05, mats.trimBlack, [0, 0.28, 0.24], [0, 0, 0], '4AGE_Timing_Cover');
    // 4-Runner Intake Manifold (+X side)
    addBox(eng, 0.11, 0.09, 0.36, mats.engineBlock, [0.22, 0.29, -0.02], [0, 0, 0], '4AGE_Intake_Plenum');
    for (let i = 0; i < 4; i++) {
      addCyl(eng, 0.022, 0.022, 0.12, mats.engineBlock, [0.16, 0.28, -0.14 + i * 0.093], [0, 0, Math.PI / 2], 12);
    }
    // 4-2-1 Exhaust Header (-X side)
    for (let i = 0; i < 4; i++) {
      addCyl(eng, 0.018, 0.018, 0.15, mats.exhaustPipe, [-0.18, 0.24, -0.14 + i * 0.093], [0, 0, Math.PI / 3], 10);
    }
    // Airbox & intake hose
    addBox(eng, 0.18, 0.14, 0.18, mats.trimBlack, [0.28, 0.18, 0.25], [0, 0, 0], '4AGE_Airbox');
  } else if (carId === 'gryaris') {
    // G16E-GTS 1.6L 3-Cylinder Turbo (Transverse 4WD)
    addBox(eng, 0.38, 0.20, 0.24, mats.engineDark, [0.02, 0.12, 0.02], [0, 0, 0], 'G16EGTS_Block');
    addBox(eng, 0.38, 0.10, 0.25, mats.engineBlock, [0.02, 0.26, 0.02], [0, 0, 0], 'G16EGTS_Head');
    addBox(eng, 0.36, 0.055, 0.22, mats.trimBlack, [0.02, 0.33, 0.02], [0, 0, 0], 'G16EGTS_Valve_Cover');
    // Signature 3 Ignition Coil Packs (3-cylinder identity!)
    for (let i = 0; i < 3; i++) {
      addBox(eng, 0.055, 0.032, 0.065, mats.caliper, [-0.09 + i * 0.11, 0.365, 0.02], [0, 0, 0], `G16EGTS_Coil_${i + 1}`);
    }
    // Black intake plenum & red GR airbox
    addBox(eng, 0.32, 0.10, 0.12, mats.trimBlack, [0.02, 0.27, 0.20], [0, 0, 0], 'G16EGTS_Intake_Manifold');
    addBox(eng, 0.22, 0.14, 0.20, mats.trimBlack, [-0.30, 0.22, 0.14], [0, 0, 0], 'G16EGTS_Airbox');
    // Rear turbocharger + charge pipe
    buildTurboAssembly(eng, [0.04, 0.24, -0.17], 0.95, mats, 'G16EGTS_BallBearing_Turbo');
    addCyl(eng, 0.025, 0.025, 0.30, mats.chrome, [0.22, 0.25, 0.10], [Math.PI / 2, 0, 0], 14, 'G16EGTS_Charge_Pipe');
  } else if (carId === 'supra') {
    // 2JZ-GTE 3.0L Inline-6 Twin-Turbo (Longitudinal FR)
    addBox(eng, 0.26, 0.22, 0.66, mats.engineDark, [0, 0.12, 0], [0, 0, 0], '2JZGTE_Cast_Iron_Block');
    addBox(eng, 0.30, 0.11, 0.66, mats.engineBlock, [0, 0.27, 0], [0, 0, 0], '2JZGTE_DOHC_Head');
    // Twin long aluminum cam covers + black center timing/coil valley
    for (const sx of [-0.09, 0.09]) {
      addBox(eng, 0.095, 0.065, 0.64, mats.valveCover, [sx, 0.345, 0], [0, 0, 0], '2JZGTE_Cam_Cover');
    }
    addBox(eng, 0.075, 0.04, 0.60, mats.trimBlack, [0, 0.35, 0], [0, 0, 0], '2JZGTE_Coil_Cover');
    // 6-runner sweeping intake manifold + iconic crossover pipe over cam covers
    addBox(eng, 0.12, 0.11, 0.56, mats.chrome, [0.23, 0.30, -0.02], [0, 0, 0], '2JZGTE_Intake_Plenum');
    addCyl(eng, 0.036, 0.036, 0.42, mats.chrome, [0.04, 0.40, 0.10], [0, 0, Math.PI / 2], 16, '2JZGTE_Crossover_Pipe');
    // Sequential Twin-Turbos on exhaust side (-X)
    buildTurboAssembly(eng, [-0.22, 0.24, 0.12], 0.92, mats, '2JZGTE_Primary_Turbo');
    buildTurboAssembly(eng, [-0.22, 0.24, -0.14], 0.92, mats, '2JZGTE_Secondary_Turbo');
    addBox(eng, 0.28, 0.16, 0.06, mats.trimBlack, [0, 0.28, 0.35], [0, 0, 0], '2JZGTE_Timing_Cover');
  } else if (carId === 'evo9') {
    // 4G63T 2.0L MIVEC Turbo Inline-4 (Transverse AWD)
    addBox(eng, 0.46, 0.21, 0.24, mats.engineDark, [0.02, 0.12, 0], [0, 0, 0], '4G63T_Evo9_Block');
    addBox(eng, 0.46, 0.10, 0.25, mats.engineBlock, [0.02, 0.26, 0], [0, 0, 0], '4G63T_Evo9_Head');
    // Iconic Red MIVEC DOHC Valve Cover
    addBox(eng, 0.42, 0.065, 0.22, mats.valveCover, [0.02, 0.335, 0], [0, 0, 0], '4G63T_Red_MIVEC_ValveCover');
    addBox(eng, 0.09, 0.12, 0.22, mats.trimBlack, [0.27, 0.28, 0], [0, 0, 0], '4G63T_CamGear_Cover');
    // Front-mounted Turbocharger + Exhaust Manifold Runners
    for (let i = 0; i < 4; i++) {
      addCyl(eng, 0.02, 0.02, 0.10, mats.exhaustPipe, [-0.14 + i * 0.10, 0.25, 0.16], [Math.PI / 3, 0, 0], 10);
    }
    buildTurboAssembly(eng, [0.02, 0.20, 0.23], 1.05, mats, '4G63T_TD05_Turbo');
    // Cast rear intake plenum + intercooler charge pipe + strut tower bar
    addBox(eng, 0.40, 0.10, 0.11, mats.engineBlock, [0.02, 0.28, -0.19], [0, 0, 0], '4G63T_Intake_Manifold');
    addCyl(eng, 0.028, 0.028, 0.34, mats.chrome, [-0.24, 0.24, 0.12], [Math.PI / 2, 0, 0], 14, '4G63T_IC_Pipe');
    addBox(bay, bayW * 0.84, 0.028, 0.032, mats.chrome, [0, bayY + 0.26, bayCenterZ - 0.12], [0, 0, 0], 'Evo9_Strut_Brace');
  } else if (carId === 'eclipse') {
    // 4G63T 2.0L DOHC Turbo Inline-4 (Eclipse GSX Transverse AWD)
    addBox(eng, 0.46, 0.20, 0.24, mats.engineDark, [0.02, 0.12, 0], [0, 0, 0], '4G63T_GSX_Block');
    addBox(eng, 0.46, 0.10, 0.25, mats.engineBlock, [0.02, 0.26, 0], [0, 0, 0], '4G63T_GSX_Head');
    addBox(eng, 0.42, 0.06, 0.22, mats.valveCover, [0.02, 0.33, 0], [0, 0, 0], '4G63T_GSX_ValveCover');
    addBox(eng, 0.08, 0.11, 0.22, mats.trimBlack, [0.26, 0.28, 0], [0, 0, 0], '4G63T_GSX_Timing_Cover');
    buildTurboAssembly(eng, [0.0, 0.20, 0.22], 0.95, mats, '4G63T_GSX_Turbo');
    addBox(eng, 0.38, 0.10, 0.11, mats.engineBlock, [0.02, 0.28, -0.18], [0, 0, 0], '4G63T_GSX_Intake');
    addCyl(eng, 0.026, 0.026, 0.30, mats.hoseBlue, [-0.22, 0.24, 0.14], [Math.PI / 2, 0, 0], 14, '4G63T_GSX_Boost_Hose');
  } else {
    // 4N15 2.4L MIVEC VGT Diesel Inline-4 (Longitudinal 4WD)
    addBox(eng, 0.30, 0.28, 0.54, mats.engineDark, [0, 0.15, 0], [0, 0, 0], '4N15_Diesel_Block');
    addBox(eng, 0.32, 0.12, 0.54, mats.engineBlock, [0, 0.34, 0], [0, 0, 0], '4N15_Cylinder_Head');
    // Acoustic Composite Diesel Engine Cover with Silver MIVEC Badge
    addBox(eng, 0.36, 0.08, 0.50, mats.trimBlack, [0, 0.42, 0], [0, 0, 0], '4N15_Acoustic_Cover');
    addBox(eng, 0.22, 0.015, 0.36, mats.chrome, [0, 0.465, 0], [0, 0, 0], '4N15_MIVEC_Badge');
    // Variable Geometry Turbocharger (VGT) + Diesel Intercooler Piping
    buildTurboAssembly(eng, [-0.23, 0.28, 0.04], 1.10, mats, '4N15_VGT_Turbo');
    addCyl(eng, 0.032, 0.032, 0.36, mats.chrome, [0.22, 0.30, 0.14], [Math.PI / 2, 0, 0], 14, '4N15_Boost_Pipe');
    addBox(eng, 0.20, 0.16, 0.22, mats.trimBlack, [0.30, 0.24, 0.16], [0, 0, 0], '4N15_Airbox');
  }

  // ===== VISUAL MODIFIKASI PMKR DI RUANG MESIN =====
  const indLvl = mods.induction || 0;
  const coolLvl = mods.engine_cooling || 0;
  const ecuLvl = mods.ecu_fuel || 0;

  if (indLvl >= 1) {
    // Open Cone Air Filter + Aluminium Intake Pipe
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.14, 16), mats.caliper);
    cone.name = 'PMKR_Open_Air_Filter';
    cone.position.set(bayW * 0.34, bayY + 0.25, frontZ - 0.26);
    cone.rotation.x = Math.PI / 2;
    bay.add(cone);
    addCyl(bay, 0.028, 0.028, 0.26, mats.chrome, [bayW * 0.24, bayY + 0.27, bayCenterZ + 0.08], [0.2, 0, -Math.PI / 3], 14, 'PMKR_Intake_Pipe');
  }

  if (indLvl >= 3) {
    // Big Racing Turbocharger & Gold Coupler + Blow-Off Valve
    buildTurboAssembly(eng, [0.02, 0.36, 0.18], 1.25, mats, 'PMKR_Big_Turbo_Upgrade');
    addCyl(eng, 0.036, 0.036, 0.06, mats.goldAnodized, [bayW * 0.24, bayY + 0.29, frontZ - 0.18], [Math.PI / 2, 0, 0], 14, 'PMKR_BlowOff_Valve');
  }

  if (coolLvl >= 1) {
    // Racing Billet Radiator Cap & Blue Silicone Coolant Hoses
    addCyl(bay, 0.028, 0.028, 0.022, mats.goldAnodized, [bayW * 0.18, bayY + 0.29, frontZ - 0.05], [0, 0, 0], 14, 'PMKR_Racing_Rad_Cap');
    addCyl(bay, 0.024, 0.024, 0.26, mats.hoseBlue, [-bayW * 0.16, bayY + 0.24, frontZ - 0.16], [Math.PI / 2, 0, 0.25], 12, 'PMKR_Silicone_Coolant_Hose');
  }

  if (coolLvl >= 2 && carId !== 'evo9') {
    // Carbon Strut Tower Brace (Evo IX already has chrome strut bar; others gain upgraded carbon bar)
    addBox(bay, bayW * 0.86, 0.030, 0.038, mats.carbon, [0, bayY + 0.26, bayCenterZ - 0.10], [0, 0, 0], 'PMKR_Carbon_Strut_Brace');
  }

  if (ecuLvl >= 1) {
    // Billet Fuel Pressure Regulator + Piggyback / Standalone ECU Box
    addBox(bay, 0.055, 0.04, 0.32, mats.caliper, [0, bayY + 0.36, bayCenterZ - 0.04], [0, 0, 0], 'PMKR_Billet_Fuel_Rail');
    const ecuBox = addBox(bay, 0.13, 0.045, 0.16, ecuLvl >= 3 ? mats.goldAnodized : mats.hoseBlue, [-bayW * 0.36, bayY + 0.21, bayCenterZ - 0.18], [0, 0, 0], 'PMKR_EMS_ECU_Module');
    addBox(ecuBox, 0.07, 0.01, 0.025, mats.ecuGlow, [0, 0.026, 0.04], [0, 0, 0], 'PMKR_ECU_Telemetry_LED');
  }

  return bay;
}
