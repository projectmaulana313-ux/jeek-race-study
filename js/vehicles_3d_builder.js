// js/vehicles_3d_builder.js — Realistic 6 STD Vehicles 3D Builder (Body, Interior, Engine, Suspension, Wheels, Lights)
import * as THREE from 'three';
import { createVehicleMaterials, getSharedGeometry } from './pbr_assets.js';
import { buildEngineBay } from './engine_bay_builder.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

export const ID_ALIASES = {
  'ae86-trueno': 'ae86',
  'gr-yaris': 'gryaris',
  'supra-mk4': 'supra',
  'evo-ix': 'evo9',
  'eclipse-gsx': 'eclipse',
  'pajero-dakar': 'pajero'
};

export function resolveProfileId(carIdOrSpec) {
  const raw = typeof carIdOrSpec === 'string'
    ? carIdOrSpec
    : (carIdOrSpec?.model3dId || carIdOrSpec?.id || 'evo9');
  return ID_ALIASES[raw] || raw;
}

export const VEHICLE_PROFILES = {
  ae86: {
    id: 'ae86',
    engineCode: '4A-GE',
    body: 'hatchback',
    rearZ: -2.08,
    noseZ: 2.12,
    rearWB: -1.21,
    frontWB: 1.21,
    halfW: 0.83,
    sillY: 0.19,
    beltFrontY: 0.88,
    beltRearY: 0.92,
    noseY: 0.62,
    trunkY: 0.86,
    cowlZ: 0.72,
    bayStart: 0.76,
    bayEnd: 1.94,
    bayFloorY: 0.34,
    fenderInnerX: 0.58,
    cabinRearZ: -1.66,
    cabinFrontZ: 0.80,
    roofStartZ: -1.04,
    roofEndZ: 0.20,
    roofY: 1.33,
    wheelR: 0.32,
    tireW: 0.20,
    archR: 0.37,
    frontFlare: 0.045,
    rearFlare: 0.055,
    twoToneBlack: true,
    accentHex: 0x11151d,
    rimHex: 0xcbd5e1,
    caliperHex: 0x475569,
    valveCoverHex: 0xe2e8f0,
    seatAccentHex: 0x334155,
    springHex: 0xef4444,
    spokeStyle: 'watanabe8',
    wingType: 'ducktail',
    headlightType: 'popup',
    seatType: 'gt_classic'
  },
  gryaris: {
    id: 'gryaris',
    engineCode: 'G16E-GTS',
    body: 'hatchback',
    rearZ: -1.98,
    noseZ: 2.01,
    rearWB: -1.28,
    frontWB: 1.28,
    halfW: 0.91,
    sillY: 0.20,
    beltFrontY: 0.95,
    beltRearY: 1.02,
    noseY: 0.68,
    trunkY: 0.96,
    cowlZ: 0.80,
    bayStart: 0.84,
    bayEnd: 1.84,
    bayFloorY: 0.36,
    fenderInnerX: 0.63,
    cabinRearZ: -1.62,
    cabinFrontZ: 0.86,
    roofStartZ: -1.12,
    roofEndZ: 0.24,
    roofY: 1.44,
    wheelR: 0.34,
    tireW: 0.23,
    archR: 0.39,
    frontFlare: 0.075,
    rearFlare: 0.115,
    carbonRoof: true,
    accentHex: 0x11151d,
    rimHex: 0x262c36,
    caliperHex: 0xef162e,
    valveCoverHex: 0x181c24,
    seatAccentHex: 0xdc2626,
    springHex: 0xef4444,
    spokeStyle: 'split5',
    wingType: 'hatch_spoiler',
    headlightType: 'modern_led',
    seatType: 'sport_bucket'
  },
  supra: {
    id: 'supra',
    engineCode: '2JZ-GTE',
    body: 'coupe',
    rearZ: -2.24,
    noseZ: 2.28,
    rearWB: -1.28,
    frontWB: 1.28,
    halfW: 0.92,
    sillY: 0.175,
    beltFrontY: 0.86,
    beltRearY: 0.92,
    noseY: 0.62,
    trunkY: 0.88,
    cowlZ: 0.60,
    bayStart: 0.64,
    bayEnd: 2.08,
    bayFloorY: 0.33,
    fenderInnerX: 0.64,
    cabinRearZ: -1.46,
    cabinFrontZ: 0.70,
    roofStartZ: -0.78,
    roofEndZ: 0.12,
    roofY: 1.29,
    wheelR: 0.34,
    tireW: 0.25,
    archR: 0.39,
    frontFlare: 0.065,
    rearFlare: 0.095,
    accentHex: 0x181d26,
    rimHex: 0xd4dce6,
    caliperHex: 0xef162e,
    valveCoverHex: 0xdbe3ec,
    seatAccentHex: 0x1e293b,
    springHex: 0xf59e0b,
    spokeStyle: 'blade5',
    wingType: 'supra_hoop',
    headlightType: 'quad_pod',
    seatType: 'sport_bucket'
  },
  evo9: {
    id: 'evo9',
    engineCode: '4G63T',
    body: 'sedan',
    rearZ: -2.23,
    noseZ: 2.26,
    rearWB: -1.32,
    frontWB: 1.32,
    halfW: 0.90,
    sillY: 0.20,
    beltFrontY: 0.94,
    beltRearY: 0.99,
    noseY: 0.68,
    trunkY: 0.93,
    cowlZ: 0.86,
    bayStart: 0.90,
    bayEnd: 2.08,
    bayFloorY: 0.36,
    fenderInnerX: 0.62,
    cabinRearZ: -1.24,
    cabinFrontZ: 0.94,
    roofStartZ: -0.62,
    roofEndZ: 0.34,
    roofY: 1.44,
    wheelR: 0.34,
    tireW: 0.24,
    archR: 0.395,
    frontFlare: 0.080,
    rearFlare: 0.088,
    hoodVent: true,
    stdFmic: true,
    accentHex: 0x0b2e73,
    rimHex: 0xc99c36,
    caliperHex: 0xef162e,
    valveCoverHex: 0xdc2626,
    seatAccentHex: 0x1d4ed8,
    springHex: 0xeab308,
    spokeStyle: 'split5',
    wingType: 'evo_box',
    headlightType: 'modern_led',
    seatType: 'sport_bucket'
  },
  eclipse: {
    id: 'eclipse',
    engineCode: '4G63T',
    body: 'coupe',
    rearZ: -2.18,
    noseZ: 2.20,
    rearWB: -1.27,
    frontWB: 1.27,
    halfW: 0.88,
    sillY: 0.175,
    beltFrontY: 0.85,
    beltRearY: 0.91,
    noseY: 0.60,
    trunkY: 0.87,
    cowlZ: 0.70,
    bayStart: 0.74,
    bayEnd: 2.02,
    bayFloorY: 0.33,
    fenderInnerX: 0.61,
    cabinRearZ: -1.42,
    cabinFrontZ: 0.78,
    roofStartZ: -0.76,
    roofEndZ: 0.14,
    roofY: 1.28,
    wheelR: 0.335,
    tireW: 0.23,
    archR: 0.385,
    frontFlare: 0.06,
    rearFlare: 0.085,
    powerBulge: true,
    accentHex: 0x161922,
    rimHex: 0xdce4ee,
    caliperHex: 0x64748b,
    valveCoverHex: 0xcbd5e1,
    seatAccentHex: 0x991b1b,
    springHex: 0x38bdf8,
    spokeStyle: 'star5',
    wingType: 'eclipse_hoop',
    headlightType: 'modern_led',
    seatType: 'sport_bucket'
  },
  pajero: {
    id: 'pajero',
    engineCode: '4N15',
    body: 'suv',
    rearZ: -2.38,
    noseZ: 2.40,
    rearWB: -1.40,
    frontWB: 1.40,
    halfW: 0.94,
    sillY: 0.30,
    beltFrontY: 1.15,
    beltRearY: 1.20,
    noseY: 0.96,
    trunkY: 1.16,
    cowlZ: 0.96,
    bayStart: 1.00,
    bayEnd: 2.22,
    bayFloorY: 0.48,
    fenderInnerX: 0.65,
    cabinRearZ: -2.14,
    cabinFrontZ: 1.02,
    roofStartZ: -1.90,
    roofEndZ: 0.42,
    roofY: 1.80,
    wheelR: 0.415,
    tireW: 0.265,
    archR: 0.48,
    frontFlare: 0.065,
    rearFlare: 0.070,
    roofRails: true,
    runningBoards: true,
    dynamicShield: true,
    accentHex: 0x22262e,
    rimHex: 0xbac4d0,
    caliperHex: 0x475569,
    valveCoverHex: 0x1f242d,
    seatAccentHex: 0x374151,
    springHex: 0x0ea5e9,
    spokeStyle: 'suv6',
    wingType: 'suv_spoiler',
    headlightType: 'dynamic_shield',
    seatType: 'suv_leather'
  }
};

// ===== LOFTING HELPERS =====
function buildLoftedSurface(stations, closed = false) {
  const numS = stations.length;
  const numP = stations[0].length;
  const positions = [];
  const indices = [];

  for (let i = 0; i < numS; i++) {
    for (let j = 0; j < numP; j++) {
      const p = stations[i][j];
      positions.push(p[0], p[1], p[2]);
    }
  }

  const colCount = closed ? numP : numP - 1;
  for (let i = 0; i < numS - 1; i++) {
    for (let j = 0; j < colCount; j++) {
      const nj = (j + 1) % numP;
      const a = i * numP + j;
      const b = (i + 1) * numP + j;
      const c = i * numP + nj;
      const d = (i + 1) * numP + nj;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getTopYAtZ(z, prof) {
  if (z >= prof.cowlZ) {
    const t = clamp((z - prof.cowlZ) / (prof.noseZ - prof.cowlZ), 0, 1);
    return mix(prof.beltFrontY, prof.noseY, Math.pow(t, 1.45));
  }
  if (z >= -0.92) {
    const t = clamp((prof.cowlZ - z) / (prof.cowlZ + 0.92), 0, 1);
    return mix(prof.beltFrontY, prof.beltRearY, smoothstep(0, 1, t));
  }
  const t = clamp((-0.92 - z) / (-0.92 - prof.rearZ), 0, 1);
  return mix(prof.beltRearY, prof.trunkY, Math.pow(t, 1.3));
}

function getBodyContourAtZ(z, prof) {
  let widthFactor = 1.0;
  if (z > prof.noseZ - 0.50) {
    widthFactor = 1.0 - 0.14 * Math.pow((z - (prof.noseZ - 0.50)) / 0.50, 1.8);
  } else if (z < prof.rearZ + 0.48) {
    widthFactor = 1.0 - 0.11 * Math.pow(((prof.rearZ + 0.48) - z) / 0.48, 1.8);
  }

  const fFlare = Math.exp(-Math.pow((z - prof.frontWB) / 0.42, 2)) * prof.frontFlare;
  const rFlare = Math.exp(-Math.pow((z - prof.rearWB) / 0.44, 2)) * prof.rearFlare;
  const waistTuck = -0.02 * Math.exp(-Math.pow(z / 0.65, 2));

  const halfWMax = (prof.halfW + fFlare + rFlare + waistTuck) * widthFactor;
  const halfWSill = (prof.halfW * 0.91 + (fFlare + rFlare) * 0.42) * widthFactor;
  const halfWShoulder = (prof.halfW * 0.89 + (fFlare + rFlare) * 0.52) * widthFactor;

  const topY = getTopYAtZ(z, prof);

  let sillY = prof.sillY;
  if (z > prof.noseZ - 0.36) sillY += 0.11 * Math.pow((z - (prof.noseZ - 0.36)) / 0.36, 1.5);
  if (z < prof.rearZ + 0.36) sillY += 0.10 * Math.pow(((prof.rearZ + 0.36) - z) / 0.36, 1.5);

  const dzF = Math.abs(z - prof.frontWB);
  const dzR = Math.abs(z - prof.rearWB);
  let archLift = 0;
  if (dzF < prof.archR) archLift = Math.max(archLift, Math.sqrt(prof.archR * prof.archR - dzF * dzF));
  if (dzR < prof.archR) archLift = Math.max(archLift, Math.sqrt(prof.archR * prof.archR - dzR * dzR));

  const minArchDz = Math.min(dzF, dzR);
  const archActive = 1.0 - smoothstep(prof.archR - 0.015, prof.archR + 0.055, minArchDz);
  const archCutY = mix(sillY, prof.wheelR + archLift, archActive);
  const outerBotY = Math.min(topY - 0.11, Math.max(sillY, archCutY));
  const midY = outerBotY + (topY - outerBotY) * 0.54;
  const shoulderY = topY - 0.04;
  const crown = (z > prof.cowlZ) ? 0.04 : 0.028;

  // Recessed Engine Bay Drop between bayStart and bayEnd
  let bayDrop = 0;
  if (z >= prof.bayStart && z <= prof.bayEnd) {
    const inStart = smoothstep(prof.bayStart, prof.bayStart + 0.04, z);
    const outEnd = 1.0 - smoothstep(prof.bayEnd - 0.04, prof.bayEnd, z);
    bayDrop = Math.min(inStart, outEnd);
  }

  const fenderEdgeX = Math.min(halfWShoulder - 0.04, prof.fenderInnerX * widthFactor);
  const bayInnerX = Math.max(0.18, fenderEdgeX - 0.04);

  return [
    [-halfWSill * 0.78, sillY, z],
    [-halfWSill, outerBotY, z],
    [-halfWMax, midY, z],
    [-halfWShoulder, shoulderY, z],
    [-fenderEdgeX, topY + crown * 0.42, z],
    [-bayInnerX, mix(topY + crown * 0.78, prof.bayFloorY, bayDrop), z],
    [0, mix(topY + crown, prof.bayFloorY, bayDrop), z],
    [bayInnerX, mix(topY + crown * 0.78, prof.bayFloorY, bayDrop), z],
    [fenderEdgeX, topY + crown * 0.42, z],
    [halfWShoulder, shoulderY, z],
    [halfWMax, midY, z],
    [halfWSill, outerBotY, z],
    [halfWSill * 0.78, sillY, z]
  ];
}

function buildBodyAndFenders(prof, mats) {
  const group = new THREE.Group();
  group.name = 'Body_Shell_And_Fenders';

  const zSet = new Set();
  const span = prof.noseZ - prof.rearZ;
  for (let i = 0; i <= 54; i++) {
    zSet.add(Number((prof.rearZ + (i / 54) * span).toFixed(4)));
  }
  // Exact arch lip & engine bay wall slices
  [
    prof.rearWB - prof.archR, prof.rearWB, prof.rearWB + prof.archR,
    prof.frontWB - prof.archR, prof.frontWB, prof.frontWB + prof.archR,
    prof.bayStart, prof.bayStart + 0.04, prof.bayEnd - 0.04, prof.bayEnd
  ].forEach((zv) => zSet.add(Number(zv.toFixed(4))));

  const zVals = Array.from(zSet).sort((a, b) => a - b);
  const stations = zVals.map((z) => getBodyContourAtZ(z, prof));

  // Seal rear & front ends watertight
  const firstS = stations[0];
  const rearMid = firstS.map(([x, y]) => [x * 0.88, prof.sillY + 0.12 + (y - (prof.sillY + 0.12)) * 0.88, prof.rearZ - 0.03]);
  const rearCap = firstS.map(([, y]) => [0, clamp(mix(prof.sillY + 0.15, prof.trunkY - 0.04, (y - prof.sillY) / 0.7), prof.sillY + 0.14, prof.trunkY - 0.02), prof.rearZ - 0.045]);

  const lastS = stations[stations.length - 1];
  const frontMid = lastS.map(([x, y]) => [x * 0.86, prof.sillY + 0.12 + (y - (prof.sillY + 0.12)) * 0.86, prof.noseZ + 0.025]);
  const frontCap = lastS.map(([, y]) => [0, clamp(mix(prof.sillY + 0.14, prof.noseY - 0.03, (y - prof.sillY) / 0.45), prof.sillY + 0.13, prof.noseY - 0.02), prof.noseZ + 0.04]);

  const bodyGeo = buildLoftedSurface([rearCap, rearMid, ...stations, frontMid, frontCap], true);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.paint);
  bodyMesh.name = 'Main_Sculpted_Body_Shell';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Dark matte underbody pan & inner engine bay floor liner
  const bayLen = prof.bayEnd - prof.bayStart;
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(prof.fenderInnerX * 1.84, 0.03, bayLen), mats.trimBlack);
  bayFloor.name = 'Engine_Bay_Floor_Liner';
  bayFloor.position.set(0, prof.bayFloorY + 0.01, (prof.bayStart + prof.bayEnd) / 2);
  group.add(bayFloor);

  const chassisPan = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.48, 0.07, span * 0.88), mats.trimBlack);
  chassisPan.name = 'Underbody_Chassis';
  chassisPan.position.set(0, prof.sillY + 0.02, (prof.noseZ + prof.rearZ) / 2);
  chassisPan.receiveShadow = true;
  group.add(chassisPan);

  // AE86 Panda two-tone black lower molding
  if (prof.twoToneBlack) {
    const panda = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.88, 0.16, span * 0.94), mats.paintTrim);
    panda.name = 'AE86_Panda_TwoTone_Trim';
    panda.position.set(0, prof.sillY + 0.10, 0);
    group.add(panda);
  }

  // Sculpted Wheel Arch Flare Lips & Wheel Well Liners
  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';
    for (const [wz, flareBonus] of [[prof.frontWB, prof.frontFlare], [prof.rearWB, prof.rearFlare]]) {
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(prof.archR + 0.005, 0.034 + flareBonus * 0.25, 10, 26, Math.PI),
        prof.twoToneBlack ? mats.paintTrim : mats.paint
      );
      flare.name = `Fender_Flare_${tag}_${wz > 0 ? 'F' : 'R'}`;
      flare.rotation.y = Math.PI / 2;
      flare.position.set(side * (prof.halfW + flareBonus * 0.85), prof.wheelR, wz);
      flare.castShadow = true;
      group.add(flare);

      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(prof.archR - 0.005, prof.archR - 0.005, prof.tireW + 0.08, 20, 1, false, 0, Math.PI),
        mats.trimBlack
      );
      liner.name = `Wheel_Well_${tag}_${wz > 0 ? 'F' : 'R'}`;
      liner.rotation.z = Math.PI / 2;
      liner.position.set(side * (prof.halfW - 0.14), prof.wheelR, wz);
      group.add(liner);
    }
  }

  return group;
}

function buildOpeningHood(prof, mats, mods = {}) {
  // Hood hinges at cowlZ so opening smoothly reveals the engine bay!
  const pivot = new THREE.Group();
  pivot.name = 'Hood_Pivot';
  const hingeY = getTopYAtZ(prof.bayStart, prof) + 0.015;
  pivot.position.set(0, hingeY, prof.bayStart);

  const hoodLen = (prof.bayEnd - 0.02) - prof.bayStart;
  const stations = [];
  for (let i = 0; i <= 12; i++) {
    const zWorld = prof.bayStart + (i / 12) * hoodLen;
    const zLocal = zWorld - prof.bayStart;
    const yLocal = getTopYAtZ(zWorld, prof) - hingeY + 0.02;
    let widthFactor = 1.0;
    if (zWorld > prof.noseZ - 0.50) {
      widthFactor = 1.0 - 0.14 * Math.pow((zWorld - (prof.noseZ - 0.50)) / 0.50, 1.8);
    }
    const w = (prof.fenderInnerX - 0.01) * widthFactor;
    const bulge = prof.powerBulge ? 0.032 * Math.sin((i / 12) * Math.PI) : 0;

    stations.push([
      [-w, yLocal - 0.006, zLocal],
      [-w * 0.45, yLocal + 0.026 + bulge * 0.4, zLocal],
      [-w * 0.15, yLocal + 0.035 + bulge, zLocal], // offset power bulge for Eclipse GSX
      [w * 0.45, yLocal + 0.026, zLocal],
      [w, yLocal - 0.006, zLocal]
    ]);
  }

  const coolingLvl = mods.engine_cooling || 0;
  const hoodMat = coolingLvl >= 3 ? mats.carbon : mats.paint;
  const hoodMesh = new THREE.Mesh(buildLoftedSurface(stations, false), hoodMat);
  hoodMesh.name = 'Hood_Panel';
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  pivot.add(hoodMesh);

  // Dark underside heat-shield liner matching exact hood curvature (reversed winding for bottom face)
  const underStations = stations.map((row) =>
    row.slice().reverse().map(([x, y, z]) => [x * 0.94, y - 0.022, z])
  );
  const underHood = new THREE.Mesh(buildLoftedSurface(underStations, false), mats.trimBlack);
  underHood.name = 'Hood_Underside_Liner';
  pivot.add(underHood);

  // Evo IX Hood Heat-Extractor Vent sitting flush on hood slope
  if (prof.hoodVent) {
    const zVentWorld = prof.bayStart + hoodLen * 0.45;
    const ventY = getTopYAtZ(zVentWorld, prof) - hingeY + 0.042;
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.018, 0.28), mats.grille);
    vent.name = 'Evo9_Hood_Vent';
    vent.position.set(0, ventY, hoodLen * 0.45);
    vent.rotation.x = 0.23;
    pivot.add(vent);
  }

  // PMKR Carbon Ram-Air Hood Scoop (moves seamlessly with Hood_Pivot!)
  if (coolingLvl >= 2) {
    const zScoopWorld = prof.bayStart + hoodLen * 0.38;
    const scoopY = getTopYAtZ(zScoopWorld, prof) - hingeY + 0.045;
    const scoopGrp = new THREE.Group();
    scoopGrp.name = 'PMKR_Carbon_Hood_Scoop';
    scoopGrp.position.set(0, scoopY, hoodLen * 0.38);
    scoopGrp.rotation.x = 0.20;

    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 0.40), mats.carbon);
    shell.castShadow = true;
    scoopGrp.add(shell);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.042, 0.04), mats.grille);
    mouth.position.set(0, -0.004, 0.195);
    scoopGrp.add(mouth);
    pivot.add(scoopGrp);
  }

  return pivot;
}

function buildDoorsAndTrim(prof, mats) {
  const group = new THREE.Group();
  group.name = 'Doors_Mirrors_And_Trim';

  const isFourDoor = prof.body === 'sedan' || prof.body === 'suv';
  const doorMidY = prof.sillY + 0.40;
  const handleY = prof.beltFrontY - 0.09;
  const sideX = prof.halfW - 0.01;

  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';

    // Panel shut-lines (fender seam + door seam)
    const seams = isFourDoor
      ? [prof.cowlZ - 0.04, -0.04, -0.82]
      : [prof.cowlZ - 0.06, -0.58];
    seams.forEach((sz, idx) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.44, 0.012), mats.trimBlack);
      seam.name = `Door_Seam_${tag}_${idx + 1}`;
      seam.position.set(side * (sideX + 0.005), doorMidY, sz);
      group.add(seam);
    });

    // Door handles (2 for coupe/hatch, 4 for sedan/SUV)
    const handlesZ = isFourDoor ? [0.14, -0.64] : [-0.28];
    handlesZ.forEach((hz, idx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.16), prof.id === 'pajero' ? mats.chrome : mats.paint);
      handle.name = `Door_Handle_${tag}_${idx + 1}`;
      handle.position.set(side * (sideX - 0.025), handleY, hz);
      handle.castShadow = true;
      group.add(handle);
    });

    // Side Mirrors
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 0.06), mats.trimBlack);
    stalk.position.set(side * (prof.halfW - 0.07), prof.beltFrontY + 0.06, prof.cowlZ - 0.24);
    group.add(stalk);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10), prof.id === 'pajero' ? mats.chrome : mats.paint);
    cap.name = `Side_Mirror_${tag}`;
    cap.scale.set(1.2, 0.68, 1.05);
    cap.position.set(side * (prof.halfW + 0.02), prof.beltFrontY + 0.09, prof.cowlZ - 0.28);
    cap.castShadow = true;
    group.add(cap);

    // Side Skirts / Pajero Running Boards
    if (prof.runningBoards) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 1.85), mats.chrome);
      step.name = `Running_Board_${tag}`;
      step.position.set(side * (prof.halfW + 0.01), prof.sillY - 0.02, 0);
      group.add(step);
    } else {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, prof.frontWB - prof.rearWB - prof.archR * 1.9), mats.paintTrim);
      skirt.name = `Side_Skirt_${tag}`;
      skirt.position.set(side * (prof.halfW - 0.04), prof.sillY, 0);
      group.add(skirt);
    }
  }

  return group;
}

function buildLightsGrilleAndBumpers(prof, mats, mods = {}) {
  const group = new THREE.Group();
  group.name = 'Grille_Lights_And_Bumpers';

  const fz = prof.noseZ + 0.01;
  const rz = prof.rearZ - 0.01;
  const hy = prof.noseY - 0.04;
  const ty = prof.trunkY - 0.09;

  // Front Upper & Lower Grille + Intercooler (STD or PMKR FMIC Upgrade)
  const upperGrille = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 0.96, 0.16, 0.055), mats.grille);
  upperGrille.name = 'Front_Upper_Grille';
  upperGrille.position.set(0, hy - 0.01, fz);
  upperGrille.rotation.x = 0.16;
  group.add(upperGrille);

  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.12, 0.17, 0.055), mats.grille);
  lowerIntake.name = 'Front_Lower_Intake';
  lowerIntake.position.set(0, prof.sillY + 0.13, fz + 0.01);
  group.add(lowerIntake);

  const indLvl = mods.induction || 0;
  if (prof.stdFmic || prof.id === 'supra' || prof.id === 'gryaris' || indLvl >= 2) {
    const fmicW = indLvl >= 2 ? prof.halfW * 1.08 : prof.halfW * 0.88;
    const fmic = new THREE.Mesh(new THREE.BoxGeometry(fmicW, 0.145, 0.055), mats.chrome);
    fmic.name = indLvl >= 2 ? 'PMKR_FMIC_Intercooler' : 'STD_Intercooler_Core';
    fmic.position.set(0, prof.sillY + 0.13, fz + (indLvl >= 2 ? 0.018 : -0.01));
    group.add(fmic);

    if (indLvl >= 2) {
      for (const side of [-1, 1]) {
        const tank = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.145, 0.068), mats.chrome);
        tank.position.set(side * (fmicW / 2 + 0.025), prof.sillY + 0.13, fz + 0.014);
        group.add(tank);
        const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 12), mats.hoseBlue);
        coupler.rotation.x = Math.PI / 2;
        coupler.position.set(side * (fmicW / 2 + 0.025), prof.sillY + 0.16, fz - 0.025);
        group.add(coupler);
      }
    }
  }

  if (prof.dynamicShield) {
    for (const side of [-1, 1]) {
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.06), mats.chrome);
      shield.name = `Dynamic_Shield_${side > 0 ? 'R' : 'L'}`;
      shield.position.set(side * (prof.halfW * 0.48), hy - 0.08, fz + 0.015);
      shield.rotation.z = side * -0.22;
      group.add(shield);
    }
  }

  // Front Bumper Lip & Rear Diffuser + STD or Titanium Burnt-Tip Exhausts
  const aeroLvl = mods.aero_wing || 0;
  const frontLip = new THREE.Mesh(
    new THREE.BoxGeometry(prof.halfW * (aeroLvl >= 1 ? 1.96 : 1.84), aeroLvl >= 1 ? 0.048 : 0.045, aeroLvl >= 1 ? 0.26 : 0.20),
    aeroLvl >= 1 ? mats.carbon : mats.trimBlack
  );
  frontLip.name = aeroLvl >= 1 ? 'PMKR_Carbon_Front_Splitter' : 'Front_STD_Chin_Spoiler';
  frontLip.position.set(0, prof.sillY + 0.022, prof.noseZ + (aeroLvl >= 1 ? 0.02 : -0.04));
  group.add(frontLip);

  if (aeroLvl >= 1) {
    // Front Bumper Corner Canards + Side Skirt Carbon Extensions
    for (const side of [-1, 1]) {
      const canard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.16), mats.carbon);
      canard.name = `PMKR_Front_Canard_${side > 0 ? 'R' : 'L'}`;
      canard.position.set(side * (prof.halfW * 0.90), prof.sillY + 0.18, fz - 0.10);
      canard.rotation.z = side * 0.18;
      group.add(canard);

      const ext = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.032, prof.frontWB - prof.rearWB - prof.archR * 1.85),
        mats.carbon
      );
      ext.name = `PMKR_Side_Skirt_Extension_${side > 0 ? 'R' : 'L'}`;
      ext.position.set(side * (prof.halfW + 0.015), prof.sillY - 0.008, 0);
      group.add(ext);
    }
  }

  const rearLower = new THREE.Mesh(
    new THREE.BoxGeometry(prof.halfW * (aeroLvl >= 1 ? 1.78 : 1.62), 0.11, 0.18),
    aeroLvl >= 1 ? mats.carbon : mats.trimBlack
  );
  rearLower.name = aeroLvl >= 1 ? 'PMKR_Rear_Carbon_Diffuser' : 'Rear_Bumper_Valance';
  rearLower.position.set(0, prof.sillY + 0.06, prof.rearZ + 0.03);
  group.add(rearLower);

  if (aeroLvl >= 1) {
    [-0.42, -0.14, 0.14, 0.42].forEach((fx, idx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.22), mats.trimBlack);
      fin.name = `PMKR_Diffuser_Fin_${idx + 1}`;
      fin.position.set(fx, prof.sillY + 0.05, prof.rearZ - 0.01);
      group.add(fin);
    });
  }

  const exhaustLvl = mods.exhaust || 0;
  let exhaustX = (prof.id === 'gryaris' || prof.id === 'supra') ? [-0.52, 0.52] : [-0.54];
  if (exhaustLvl >= 3) {
    exhaustX = [-prof.halfW * 0.62, -prof.halfW * 0.45, prof.halfW * 0.45, prof.halfW * 0.62];
  } else if (exhaustLvl >= 2) {
    exhaustX = [-prof.halfW * 0.56, prof.halfW * 0.56];
  }
  const exRadius = exhaustLvl >= 1 ? 0.056 : 0.048;
  const exMat = exhaustLvl >= 1 ? mats.titaniumTip : mats.chrome;
  exhaustX.forEach((ex, i) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(exRadius, exRadius, exhaustLvl >= 1 ? 0.24 : 0.20, 18), exMat);
    pipe.name = exhaustLvl >= 1 ? `PMKR_Titanium_Exhaust_${i + 1}` : `Exhaust_Tip_${i + 1}`;
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, prof.sillY + 0.06, prof.rearZ - 0.07);
    group.add(pipe);

    if (exhaustLvl >= 1) {
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(exRadius * 0.74, exRadius * 0.74, 0.03, 14), mats.trimBlack);
      bore.rotation.x = Math.PI / 2;
      bore.position.set(ex, prof.sillY + 0.06, prof.rearZ - 0.185);
      group.add(bore);
    }
  });

  // Rear Plate & Dual Exhaust / Brake CHMSL
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.02), mats.plateLight);
  plate.name = 'Rear_License_Plate';
  plate.position.set(0, ty - 0.12, rz - 0.03);
  group.add(plate);

  // Center High-Mount Stop Light (CHMSL) — illuminates brightly during Braking!
  const chmslY = (prof.body === 'hatchback' || prof.body === 'suv') ? prof.roofY - 0.05 : prof.trunkY + 0.035;
  const chmslZ = (prof.body === 'hatchback' || prof.body === 'suv') ? prof.roofStartZ - 0.08 : prof.rearZ + 0.28;
  const chmsl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.026, 0.028), mats.brakeLight);
  chmsl.name = 'Center_Brake_Light_CHMSL';
  chmsl.position.set(0, chmslY, chmslZ);
  group.add(chmsl);

  // Headlights & Taillights
  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';
    const hlGroup = new THREE.Group();
    hlGroup.name = `Headlight_${tag}`;
    hlGroup.position.set(side * (prof.halfW * 0.62), hy + 0.02, fz - 0.04);
    hlGroup.rotation.y = side * 0.28;

    if (prof.headlightType === 'popup') {
      // AE86 Trueno classic half-popped / housing + rectangular sealed beam
      const popPod = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.13, 0.22), mats.paint);
      popPod.position.set(0, 0.04, -0.02);
      popPod.rotation.x = -0.18;
      hlGroup.add(popPod);

      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.03), mats.headlight);
      lens.position.set(0, 0.03, 0.095);
      hlGroup.add(lens);

      const bumperTurn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.03), mats.amber);
      bumperTurn.position.set(0, -0.10, 0.06);
      hlGroup.add(bumperTurn);
    } else {
      const hlBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.08), mats.trimBlack);
      hlGroup.add(hlBox);

      for (const px of [-0.075, 0.075]) {
        const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 14), mats.headlight);
        proj.rotation.x = Math.PI / 2;
        proj.position.set(px, 0.01, 0.038);
        hlGroup.add(proj);
      }

      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.02, 0.025), mats.drl);
      drl.position.set(0, -0.038, 0.040);
      hlGroup.add(drl);
    }
    group.add(hlGroup);

    // Rear Taillights
    const tlGroup = new THREE.Group();
    tlGroup.name = `Taillight_${tag}`;
    tlGroup.position.set(side * (prof.halfW * 0.62), ty, rz + 0.02);
    tlGroup.rotation.y = -side * 0.16;

    const tlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, prof.id === 'pajero' ? 0.28 : 0.125, 0.07), mats.trimBlack);
    tlGroup.add(tlHousing);
    const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.32, prof.id === 'pajero' ? 0.22 : 0.055, 0.025), mats.taillight);
    tlRed.position.set(0, 0.015, -0.034);
    tlGroup.add(tlRed);
    const tlRev = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.025), mats.plateLight);
    tlRev.position.set(-side * 0.08, -0.038, -0.034);
    tlGroup.add(tlRev);

    group.add(tlGroup);
  }

  return group;
}

function getCabinMetrics(z, prof) {
  let topY;
  if (z > prof.roofEndZ) {
    const t = clamp((z - prof.roofEndZ) / (prof.cabinFrontZ - prof.roofEndZ), 0, 1);
    topY = mix(prof.roofY, prof.beltFrontY - 0.01, Math.pow(t, 1.15));
  } else if (z >= prof.roofStartZ) {
    const mid = (prof.roofStartZ + prof.roofEndZ) / 2;
    const halfSpan = Math.max(0.2, (prof.roofEndZ - prof.roofStartZ) / 2);
    topY = prof.roofY - 0.02 * Math.pow((z - mid) / halfSpan, 2);
  } else {
    const t = clamp((prof.roofStartZ - z) / (prof.roofStartZ - prof.cabinRearZ), 0, 1);
    const rearEdgeY = prof.body === 'hatchback' || prof.body === 'suv' ? prof.beltRearY : prof.trunkY + 0.03;
    topY = mix(prof.roofY, rearEdgeY, Math.pow(t, 1.18));
  }

  const baseY = mix(prof.beltRearY, prof.beltFrontY, clamp((z - prof.cabinRearZ) / (prof.cabinFrontZ - prof.cabinRearZ), 0, 1)) - 0.03;
  const hSpan = Math.max(0.2, prof.roofY - prof.beltFrontY);
  const hRatio = clamp((topY - baseY) / hSpan, 0, 1);
  const botW = prof.halfW * 0.85 - 0.07 * Math.pow(Math.max(0, Math.abs(z) - 0.55) / 0.9, 1.5);
  const tumble = prof.body === 'suv' ? 0.11 : 0.17;
  const roofW = botW - tumble * hRatio;
  const crown = 0.03 * hRatio;

  return { topY, baseY, botW, roofW, crown };
}

function buildGreenhouseAndSpoiler(prof, mats, mods = {}) {
  const group = new THREE.Group();
  group.name = 'Greenhouse_Roof_And_Wing';

  const cabinZ = [];
  for (let i = 0; i <= 12; i++) {
    cabinZ.push(prof.cabinRearZ + (i / 12) * (prof.cabinFrontZ - prof.cabinRearZ));
  }
  [prof.roofStartZ, prof.roofEndZ].forEach((zv) => {
    if (!cabinZ.some((e) => Math.abs(e - zv) < 0.02)) cabinZ.push(zv);
  });
  cabinZ.sort((a, b) => a - b);

  const cabinStations = cabinZ.map((z) => {
    const m = getCabinMetrics(z, prof);
    const drop = (z >= prof.roofStartZ - 0.02 && z <= prof.roofEndZ + 0.02) ? 0.022 : 0.0;
    return [
      [-m.botW, m.baseY, z],
      [-m.roofW, m.topY - drop, z],
      [0, m.topY + m.crown - drop, z],
      [m.roofW, m.topY - drop, z],
      [m.botW, m.baseY, z]
    ];
  });

  const glassMesh = new THREE.Mesh(buildLoftedSurface(cabinStations, false), mats.glass);
  glassMesh.name = 'Greenhouse_Tinted_Glass';
  glassMesh.renderOrder = 2;
  group.add(glassMesh);

  // Roof Cap raised +0.012 above glass (zero z-fighting)
  const roofZ = [];
  for (let i = 0; i <= 6; i++) {
    roofZ.push(prof.roofStartZ + (i / 6) * (prof.roofEndZ - prof.roofStartZ));
  }
  const roofStations = roofZ.map((z) => {
    const m = getCabinMetrics(z, prof);
    const yOff = 0.012;
    return [
      [-m.roofW - 0.02, m.topY - 0.012, z],
      [-m.roofW, m.topY + yOff, z],
      [-m.roofW * 0.5, m.topY + m.crown * 0.75 + yOff, z],
      [0, m.topY + m.crown + yOff, z],
      [m.roofW * 0.5, m.topY + m.crown * 0.75 + yOff, z],
      [m.roofW, m.topY + yOff, z],
      [m.roofW + 0.02, m.topY - 0.012, z]
    ];
  });
  const roofMesh = new THREE.Mesh(buildLoftedSurface(roofStations, false), prof.carbonRoof ? mats.carbon : mats.paint);
  roofMesh.name = 'Sculpted_Roof_Panel';
  roofMesh.castShadow = true;
  group.add(roofMesh);

  // Curved A-Pillars & C-Pillars + B-Pillar
  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';
    const aCurve = new THREE.CatmullRomCurve3(
      [0, 0.35, 0.7, 0.96].map((t) => {
        const z = mix(prof.roofEndZ, prof.cabinFrontZ, t);
        const m = getCabinMetrics(z, prof);
        return new THREE.Vector3(side * (m.roofW + 0.008), m.topY + 0.008, z);
      })
    );
    const aP = new THREE.Mesh(new THREE.TubeGeometry(aCurve, 10, 0.026, 8, false), mats.paint);
    aP.name = `A_Pillar_${tag}`;
    group.add(aP);

    const cCurve = new THREE.CatmullRomCurve3(
      [0, 0.35, 0.7, 0.96].map((t) => {
        const z = mix(prof.roofStartZ, prof.cabinRearZ, t);
        const m = getCabinMetrics(z, prof);
        return new THREE.Vector3(side * (m.roofW + 0.008), m.topY + 0.008, z);
      })
    );
    const cP = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 10, 0.034, 8, false), mats.paint);
    cP.name = `C_Pillar_${tag}`;
    group.add(cP);

    const bP = new THREE.Mesh(new THREE.BoxGeometry(0.034, (prof.roofY - prof.beltFrontY) * 0.9, 0.10), mats.trimBlack);
    bP.name = `B_Pillar_${tag}`;
    bP.position.set(side * (prof.halfW * 0.77), (prof.roofY + prof.beltFrontY) / 2, (prof.roofStartZ + prof.roofEndZ) / 2);
    bP.rotation.z = side * 0.24;
    group.add(bP);

    if (prof.roofRails) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, (prof.roofEndZ - prof.roofStartZ) * 0.85), mats.chrome);
      rail.name = `Roof_Rail_${tag}`;
      rail.position.set(side * (prof.halfW * 0.62), prof.roofY + 0.04, (prof.roofStartZ + prof.roofEndZ) / 2);
      group.add(rail);
    }
  }

  // Windshield Wipers
  for (const wx of [-0.22, 0.22]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.02), mats.trimBlack);
    wiper.position.set(wx, prof.beltFrontY + 0.03, prof.cabinFrontZ - 0.06);
    wiper.rotation.y = 0.16;
    group.add(wiper);
  }

  // Model-Specific STD Rear Spoiler / Wing OR Upgraded Carbon GT Wing (PMKR Aero Stage 2+)
  const aeroLvl = mods.aero_wing || 0;
  if (aeroLvl >= 2) {
    const isHighBody = prof.body === 'hatchback' || prof.body === 'suv';
    const wingY = isHighBody ? prof.roofY + 0.20 : prof.trunkY + 0.36;
    const baseSurfaceY = isHighBody ? prof.roofY : prof.trunkY;
    const wingZ = isHighBody ? prof.roofStartZ - 0.12 : prof.rearZ + 0.20;
    const wingW = prof.halfW * 1.92;

    const gtGrp = new THREE.Group();
    gtGrp.name = 'PMKR_Carbon_GT_Wing';

    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.042, 0.26), mats.carbon);
    mainWing.position.set(0, wingY, wingZ);
    mainWing.rotation.x = 0.11;
    mainWing.castShadow = true;
    gtGrp.add(mainWing);

    const postH = Math.max(0.14, wingY - baseSurfaceY);
    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.036, postH, 0.14), mats.trimBlack);
      strut.position.set(side * (prof.halfW * 0.44), wingY - postH / 2, wingZ + 0.02);
      strut.rotation.x = -0.14;
      gtGrp.add(strut);

      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.19, 0.32), mats.carbon);
      endplate.position.set(side * (wingW / 2 + 0.015), wingY, wingZ);
      endplate.castShadow = true;
      gtGrp.add(endplate);
    }
    group.add(gtGrp);
  } else {
    const wt = prof.wingType;
    if (wt === 'evo_box') {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.66, 0.045, 0.22), mats.paint);
      blade.name = 'Evo9_Rear_Wing_Blade';
      blade.position.set(0, prof.trunkY + 0.28, prof.rearZ + 0.22);
      blade.castShadow = true;
      group.add(blade);
      for (const side of [-1, 1]) {
        const end = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.24), mats.paint);
        end.position.set(side * (prof.halfW * 0.80), prof.trunkY + 0.14, prof.rearZ + 0.22);
        group.add(end);
      }
    } else if (wt === 'supra_hoop' || wt === 'eclipse_hoop') {
      const wY = prof.trunkY + (wt === 'supra_hoop' ? 0.20 : 0.15);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.56, 0.045, 0.20), mats.paint);
      blade.name = `${prof.id}_Hoop_Wing`;
      blade.position.set(0, wY, prof.rearZ + 0.24);
      blade.castShadow = true;
      group.add(blade);
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, wY - prof.trunkY + 0.02, 0.18), mats.paint);
        post.position.set(side * (prof.halfW * 0.72), (wY + prof.trunkY) / 2, prof.rearZ + 0.24);
        group.add(post);
      }
    } else if (wt === 'hatch_spoiler' || wt === 'suv_spoiler') {
      const roofSp = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.24, 0.06, 0.22), mats.trimBlack);
      roofSp.name = `${prof.id}_Roof_Spoiler`;
      roofSp.position.set(0, prof.roofY - 0.02, prof.roofStartZ - 0.14);
      roofSp.rotation.x = -0.15;
      group.add(roofSp);
    } else if (wt === 'ducktail') {
      const duck = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.56, 0.05, 0.12), mats.paintTrim);
      duck.name = 'AE86_Ducktail_Spoiler';
      duck.position.set(0, prof.trunkY + 0.03, prof.rearZ + 0.12);
      duck.rotation.x = 0.25;
      group.add(duck);
    }
  }

  return group;
}

function buildInteriorCabin(prof, mats, mods = {}) {
  const group = new THREE.Group();
  group.name = 'Interior_Cabin';

  const floorY = prof.sillY + 0.08;
  const cabLen = Math.min(1.85, prof.cabinFrontZ - prof.cabinRearZ - 0.2);
  const cabCenterZ = (prof.cabinFrontZ + prof.roofStartZ) / 2 - 0.12;

  const floor = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.44, 0.05, cabLen), mats.interiorDark);
  floor.name = 'Cabin_Floor';
  floor.position.set(0, floorY, cabCenterZ);
  group.add(floor);

  // Dashboard + Glowing Instrument Cluster
  const dashZ = prof.cowlZ - 0.24;
  const dashY = prof.beltFrontY - 0.12;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.42, 0.22, 0.36), mats.interiorDark);
  dash.name = 'Dashboard';
  dash.position.set(0, dashY, dashZ);
  group.add(dash);

  const driverX = -0.34; // JDM Right-Hand Drive
  const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.20), mats.interiorDark);
  binnacle.position.set(driverX, dashY + 0.13, dashZ - 0.02);
  group.add(binnacle);

  const cluster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.02), mats.clusterMat);
  cluster.name = 'Instrument_Cluster';
  cluster.position.set(driverX, dashY + 0.13, dashZ - 0.125);
  group.add(cluster);

  // Steering Wheel
  const steer = new THREE.Group();
  steer.name = 'Steering_Wheel';
  steer.position.set(driverX, dashY + 0.08, dashZ - 0.26);
  steer.rotation.x = -0.35;
  steer.add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.019, 8, 24), mats.interiorDark));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.035, 14), mats.chrome);
  hub.rotation.x = Math.PI / 2;
  steer.add(hub);
  for (const a of [0, Math.PI, -Math.PI / 2]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.016), mats.chrome);
    sp.position.set(Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0);
    sp.rotation.z = a;
    steer.add(sp);
  }
  group.add(steer);

  // Center Console + Shifter
  const cons = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 1.05), mats.interiorDark);
  cons.position.set(0, floorY + 0.11, dashZ - 0.56);
  group.add(cons);

  const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 10), mats.chrome);
  shifter.position.set(0, floorY + 0.26, dashZ - 0.36);
  group.add(shifter);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), prof.id === 'pajero' ? mats.chrome : mats.caliper);
  knob.position.set(0, floorY + 0.33, dashZ - 0.36);
  group.add(knob);

  // Front Seats (2x)
  const seatZ = dashZ - 0.66;
  for (const sx of [-0.34, 0.34]) {
    const seat = new THREE.Group();
    seat.name = sx < 0 ? 'Seat_Driver' : 'Seat_Passenger';
    seat.position.set(sx, floorY + 0.06, seatZ);

    seat.add(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.42), mats.interiorDark));
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.09), mats.interiorDark);
    back.position.set(0, 0.28, -0.18);
    back.rotation.x = -0.20;
    seat.add(back);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.40, 0.025), mats.interiorAccent);
    pad.position.set(0, 0.27, -0.135);
    pad.rotation.x = -0.20;
    seat.add(pad);

    if (prof.seatType === 'sport_bucket') {
      for (const bx of [-0.19, 0.19]) {
        const bol = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.13), mats.interiorDark);
        bol.position.set(bx, 0.25, -0.14);
        bol.rotation.x = -0.20;
        seat.add(bol);
      }
    }
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.09), mats.interiorDark);
    head.position.set(0, 0.60, -0.24);
    head.rotation.x = -0.12;
    seat.add(head);
    group.add(seat);
  }

  // Rear Bench Seat
  const bench = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.24, 0.12, 0.40), mats.interiorDark);
  bench.position.set(0, floorY + 0.08, seatZ - 0.62);
  group.add(bench);
  const rBack = new THREE.Mesh(new THREE.BoxGeometry(prof.halfW * 1.24, 0.44, 0.10), mats.interiorDark);
  rBack.position.set(0, floorY + 0.31, seatZ - 0.80);
  rBack.rotation.x = -0.20;
  group.add(rBack);

  // PMKR Interior Mods: EMS Boost/AFR Pillar Telemetry Pod + Rear Tubular Rollcage
  if ((mods.ecu_fuel || 0) >= 2) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.045), mats.trimBlack);
    pod.name = 'PMKR_ECU_Telemetry_Pod';
    pod.position.set(0, dashY + 0.135, dashZ - 0.08);
    group.add(pod);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.038, 0.012), mats.ecuGlow);
    scr.position.set(0, dashY + 0.135, dashZ - 0.105);
    group.add(scr);
  }

  if ((mods.aero_wing || 0) >= 3) {
    const cageGroup = new THREE.Group();
    cageGroup.name = 'PMKR_Rollcage';
    const hoopMat = mats.caliper;
    const cageZ = prof.roofStartZ + 0.08;
    const barH = Math.max(0.35, prof.roofY - floorY - 0.22);
    for (const side of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, barH, 10), hoopMat);
      bar.position.set(side * (prof.halfW * 0.54), floorY + barH / 2 + 0.08, cageZ);
      cageGroup.add(bar);
    }
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, prof.halfW * 1.10, 10), hoopMat);
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, floorY + barH + 0.04, cageZ);
    cageGroup.add(cross);
    const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, prof.halfW * 1.14, 10), hoopMat);
    diag.rotation.z = Math.PI / 2 + 0.34;
    diag.position.set(0, floorY + barH * 0.56, cageZ);
    cageGroup.add(diag);
    group.add(cageGroup);
  }

  return group;
}

function buildWheelAndSuspension(name, wx, wz, isRight, prof, mats, mods = {}) {
  const assembly = new THREE.Group();
  assembly.name = name;

  const wheelStage = mods.wheels_tires || 0;
  const faceSign = isRight ? 1 : -1;
  const r = prof.wheelR;
  const w = prof.tireW + (wheelStage >= 3 ? 0.065 : wheelStage >= 1 ? 0.025 : 0);
  const rimR = r * 0.70;

  // 1. Visible Suspension (Coilover Strut + Helical Spring + Lower Wishbone Control Arm)
  const susp = new THREE.Group();
  susp.name = `${name}_Suspension`;

  const strutX = wx - faceSign * 0.18;
  const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), mats.chrome);
  strut.position.set(strutX, r + 0.22, wz);
  strut.rotation.z = faceSign * 0.14;
  susp.add(strut);

  // Coilover spring rings
  for (let s = 0; s < 5; s++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 8, 16), mats.suspensionSpring);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(strutX - faceSign * 0.01, r + 0.14 + s * 0.036, wz);
    susp.add(coil);
  }

  // Lower Control Arm Wishbone connecting hub to subframe
  const lca = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.028, 0.065), mats.engineDark);
  lca.position.set(wx - faceSign * 0.20, r - 0.06, wz);
  susp.add(lca);

  assembly.add(susp);

  // 2. Wheel & Brake Group (spinGroup rotates around axle; caliper stays fixed!)
  const wg = new THREE.Group();
  wg.position.set(wx, r, wz);
  assembly.add(wg);

  const spinGrp = new THREE.Group();
  spinGrp.name = `${name}_Spin`;
  wg.add(spinGrp);

  const tireGeo = getSharedGeometry(`tire_${r}_${w}`, () => {
    const hw = w / 2;
    const pts = [
      new THREE.Vector2(rimR, -hw * 0.96),
      new THREE.Vector2(r * 0.86, -hw),
      new THREE.Vector2(r * 0.985, -hw * 0.86),
      new THREE.Vector2(r, 0),
      new THREE.Vector2(r * 0.985, hw * 0.86),
      new THREE.Vector2(r * 0.86, hw),
      new THREE.Vector2(rimR, hw * 0.96)
    ];
    const g = new THREE.LatheGeometry(pts, 36);
    g.rotateZ(Math.PI / 2);
    return g;
  });
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.name = `${name}_Tire`;
  tire.castShadow = true;
  tire.receiveShadow = true;
  spinGrp.add(tire);

  const barrelGeo = getSharedGeometry(`barrel_${rimR}_${w}`, () => {
    const hw = w / 2;
    const pts = [
      new THREE.Vector2(rimR - 0.012, -hw * 0.95),
      new THREE.Vector2(rimR, -hw * 0.95),
      new THREE.Vector2(rimR, hw * 0.95),
      new THREE.Vector2(rimR - 0.015, hw * 0.95),
      new THREE.Vector2(rimR - 0.022, hw * 0.72),
      new THREE.Vector2(rimR - 0.025, -hw * 0.72)
    ];
    const g = new THREE.LatheGeometry(pts, 32);
    g.rotateZ(Math.PI / 2);
    return g;
  });
  spinGrp.add(new THREE.Mesh(barrelGeo, mats.rim));

  const lipGeo = getSharedGeometry(`lip_${rimR}`, () => new THREE.TorusGeometry(rimR, 0.014, 10, 32));
  const lip = new THREE.Mesh(lipGeo, mats.rim);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = faceSign * (w * 0.47);
  spinGrp.add(lip);

  // Model-Specific or PMKR Gold Forged Rim Spokes
  const spokeLen = rimR * 0.78;
  const spokeX = faceSign * (w * 0.34);
  const effectiveSpoke = wheelStage >= 2 ? 'gold10' : prof.spokeStyle;
  if (effectiveSpoke === 'gold10') {
    const spGeo = getSharedGeometry(`sp_gold10_${spokeLen}`, () => new THREE.BoxGeometry(0.028, spokeLen, 0.026));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, mats.rim);
      sp.position.set(spokeX, Math.cos(a) * (rimR * 0.54), Math.sin(a) * (rimR * 0.54));
      sp.rotation.x = a;
      spinGrp.add(sp);
    }
  } else if (effectiveSpoke === 'split5') {
    const spGeo = getSharedGeometry(`sp_split5_${spokeLen}`, () => new THREE.BoxGeometry(0.026, spokeLen, 0.028));
    for (let i = 0; i < 5; i++) {
      const ba = (i / 5) * Math.PI * 2;
      for (const d of [-0.14, 0.14]) {
        const a = ba + d;
        const sp = new THREE.Mesh(spGeo, mats.rim);
        sp.position.set(spokeX, Math.cos(a) * (rimR * 0.54), Math.sin(a) * (rimR * 0.54));
        sp.rotation.x = a;
        spinGrp.add(sp);
      }
    }
  } else {
    const cnt = effectiveSpoke === 'watanabe8' ? 8 : effectiveSpoke === 'suv6' ? 6 : 5;
    const sw = effectiveSpoke === 'blade5' || effectiveSpoke === 'suv6' ? 0.044 : 0.030;
    const spGeo = getSharedGeometry(`sp_${effectiveSpoke}_${spokeLen}_${sw}`, () => new THREE.BoxGeometry(0.028, spokeLen, sw));
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, mats.rim);
      sp.position.set(spokeX, Math.cos(a) * (rimR * 0.54), Math.sin(a) * (rimR * 0.54));
      sp.rotation.x = a;
      spinGrp.add(sp);
    }
  }

  // Center Hub + Lug Nuts (shared geometry)
  const hubGeo = getSharedGeometry(`hub_${rimR}`, () => new THREE.CylinderGeometry(rimR * 0.28, rimR * 0.30, 0.05, 18));
  const hub = new THREE.Mesh(hubGeo, mats.rim);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = faceSign * (w * 0.30);
  spinGrp.add(hub);

  // Cross-Drilled Brake Rotor (spins) + Fixed Brembo Caliper (shared geometries)
  const rotorGeo = getSharedGeometry(`rotor_${rimR}`, () => new THREE.CylinderGeometry(rimR * 0.78, rimR * 0.78, 0.026, 28));
  const rotor = new THREE.Mesh(rotorGeo, mats.rotor);
  rotor.name = `${name}_Brake_Rotor`;
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = faceSign * (w * 0.14);
  spinGrp.add(rotor);

  const calGeo = getSharedGeometry(`caliper_${rimR}`, () => new THREE.BoxGeometry(0.068, rimR * 0.54, rimR * 0.32));
  const cal = new THREE.Mesh(calGeo, mats.caliper);
  cal.name = `${name}_Brake_Caliper`;
  cal.position.set(faceSign * (w * 0.22), -rimR * 0.18, rimR * 0.56);
  cal.rotation.x = 1.88;
  wg.add(cal);

  assembly.userData.spinGroup = spinGrp;
  return assembly;
}

export function buildVehicle3D(carSpec, overrideColor = null, mods = {}, opts = {}) {
  const pid = resolveProfileId(carSpec);
  const prof = VEHICLE_PROFILES[pid] || VEHICLE_PROFILES.evo9;
  const colorHex = overrideColor || carSpec.defaultColor || carSpec.color || '#e2e8f0';
  const mats = createVehicleMaterials(colorHex, prof, mods);

  const root = new THREE.Group();
  const makeLabel = carSpec.brand || carSpec.make || 'JDM';
  root.name = `JEEK_${makeLabel}_${pid.toUpperCase()}`;

  const bodyShellGroup = new THREE.Group();
  bodyShellGroup.name = 'Sprung_Chassis_Group';
  if ((mods.aero_wing || 0) >= 3) {
    bodyShellGroup.position.y = -0.015; // Track-stance lowering without clipping tires
  }

  bodyShellGroup.add(buildBodyAndFenders(prof, mats));
  const hoodPivot = buildOpeningHood(prof, mats, mods);
  bodyShellGroup.add(hoodPivot);
  if (!opts.raceMode) {
    bodyShellGroup.add(buildEngineBay(pid, prof, mats, mods));
  }
  bodyShellGroup.add(buildDoorsAndTrim(prof, mats));
  bodyShellGroup.add(buildLightsGrilleAndBumpers(prof, mats, mods));
  bodyShellGroup.add(buildInteriorCabin(prof, mats, mods));
  bodyShellGroup.add(buildGreenhouseAndSpoiler(prof, mats, mods));
  root.add(bodyShellGroup);

  const wheelsGroup = new THREE.Group();
  wheelsGroup.name = 'Wheels_And_Suspension';
  const wheelSpinGroups = [];
  const rearWheelSpinGroups = [];
  const trackX = prof.halfW - 0.06 + ((mods.wheels_tires || 0) >= 3 ? 0.025 : 0);
  for (const [wName, wx, wz, isR] of [
    ['Wheel_FL', trackX, prof.frontWB, true],
    ['Wheel_FR', -trackX, prof.frontWB, false],
    ['Wheel_RL', trackX, prof.rearWB, true],
    ['Wheel_RR', -trackX, prof.rearWB, false]
  ]) {
    const wAsm = buildWheelAndSuspension(wName, wx, wz, isR, prof, mats, mods);
    wheelsGroup.add(wAsm);
    if (wAsm.userData.spinGroup) {
      wheelSpinGroups.push(wAsm.userData.spinGroup);
      if (wz < 0) rearWheelSpinGroups.push(wAsm.userData.spinGroup);
    }
  }
  root.add(wheelsGroup);

  // Exact world-local anchors for exhaust flames, tire smoke, and headlight beams
  const exhaustLvl = mods.exhaust || 0;
  let exhaustXs = (prof.id === 'gryaris' || prof.id === 'supra') ? [-0.52, 0.52] : [-0.54];
  if (exhaustLvl >= 3) {
    exhaustXs = [-prof.halfW * 0.62, -prof.halfW * 0.45, prof.halfW * 0.45, prof.halfW * 0.62];
  } else if (exhaustLvl >= 2) {
    exhaustXs = [-prof.halfW * 0.56, prof.halfW * 0.56];
  }

  const isAWD = /AWD|4WD|GR-FOUR/i.test(carSpec.drivetrain || '');

  function setLightingState({ headlightsOn = true, braking = false } = {}) {
    mats.headlight.emissiveIntensity = headlightsOn ? 2.85 : 0.0;
    mats.drl.emissiveIntensity = headlightsOn ? 1.65 : 0.45;
    mats.taillight.emissiveIntensity = braking ? 5.0 : (headlightsOn ? 1.45 : 0.0);
    mats.brakeLight.emissiveIntensity = braking ? 5.2 : 0.0;
  }

  return {
    carGroup: root,
    sprungChassis: bodyShellGroup,
    hoodPivot,
    wheelSpinGroups,
    rearWheelSpinGroups,
    materials: mats,
    profile: prof,
    isAWD,
    setLightingState,
    anchors: {
      exhaustPoints: exhaustXs.map((ex) => [ex, prof.sillY + 0.06, prof.rearZ - 0.18]),
      rearTirePoints: [[trackX, 0.12, prof.rearWB - prof.wheelR * 0.5], [-trackX, 0.12, prof.rearWB - prof.wheelR * 0.5]],
      frontTirePoints: [[trackX, 0.12, prof.frontWB - prof.wheelR * 0.5], [-trackX, 0.12, prof.frontWB - prof.wheelR * 0.5]],
      headlightPoints: [[prof.halfW * 0.62, prof.noseY - 0.02, prof.noseZ + 0.04], [-prof.halfW * 0.62, prof.noseY - 0.02, prof.noseZ + 0.04]],
      taillightY: prof.trunkY - 0.09,
      rearZ: prof.rearZ - 0.02
    }
  };
}

export function disposeVehicleGroup(group) {
  if (!group) return;
  const disposedMats = new Set();
  group.traverse((obj) => {
    if (obj.geometry && !obj.geometry.userData?.sharedCached) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
      arr.forEach((m) => {
        if (!disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      });
    }
  });
}
