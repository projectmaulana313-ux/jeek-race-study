// js/jdm_sedan_builder.js — Modular Realistic 3D JDM Sport Sedan Builder (Three.js ES Module)
// Hirarki Group dinamai secara terstruktur agar siap diekspor ke GLB/FBX dan diedit di Blender.
import * as THREE from 'three';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ===== PROCEDURAL PBR TEXTURES =====
function createTireTreadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#606060';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 6;
  for (let y = -32; y < 288; y += 22) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(118, y + 26);
    ctx.moveTo(246, y);
    ctx.lineTo(138, y + 26);
    ctx.stroke();
  }
  ctx.fillStyle = '#202020';
  ctx.fillRect(122, 0, 12, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function createBrakeRotorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 128;

  const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 126);
  grad.addColorStop(0, '#475569');
  grad.addColorStop(0.45, '#cbd5e1');
  grad.addColorStop(0.88, '#94a3b8');
  grad.addColorStop(1, '#475569');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle concentric machining grooves
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
  ctx.lineWidth = 1.5;
  for (let r = 42; r < 118; r += 6) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cross-drilled rotor holes
  ctx.fillStyle = '#1e293b';
  for (let i = 0; i < 16; i++) {
    const baseA = (i / 16) * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const r = 64 + k * 19;
      const a = baseA + k * 0.08;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCarbonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#14171f';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      ctx.fillStyle = ((x + y) / 8) % 2 === 0 ? '#232836' : '#0f1218';
      ctx.fillRect(x, y, 7, 7);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoneycombTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#070a10';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#263040';
  ctx.lineWidth = 2;
  const step = 16;
  for (let y = 0; y < 128 + step; y += step) {
    for (let x = 0; x < 128 + step; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step / 2);
      ctx.strokeRect(x + ox - 4, y - 4, 10, 10);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

export function createStudioEnvMap(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#0c1528');
  bg.addColorStop(0.45, '#1e2c44');
  bg.addColorStop(0.52, '#0b1220');
  bg.addColorStop(1, '#04070d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft overhead studio lightbanks for crisp clearcoat car reflections
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(110, 46, 340, 32);
  ctx.fillRect(570, 46, 340, 32);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
  ctx.fillRect(80, 130, 860, 18);

  // Horizon studio accent rims
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(40, 224, 290, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(690, 226, 280, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(tex);
  tex.dispose();
  pmrem.dispose();
  return rt.texture;
}

export function createMaterials(customColors = {}) {
  const tireTex = createTireTreadTexture();
  const rotorTex = createBrakeRotorTexture();
  const carbonTex = createCarbonTexture();
  const meshTex = createHoneycombTexture();

  const blueHex = customColors.bodyHex ?? 0x075be0;
  const goldHex = customColors.rimHex ?? 0xd8a832;

  return {
    paintBlue: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Paint_Metallic_Blue',
      color: blueHex,
      metalness: 0.74,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.65
    }),
    paintBlueDark: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Paint_Blue_Accent',
      color: 0x053a91,
      metalness: 0.62,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08
    }),
    carbonFiber: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Carbon_Fiber',
      map: carbonTex,
      color: 0xffffff,
      metalness: 0.35,
      roughness: 0.26,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08
    }),
    trimBlack: new THREE.MeshStandardMaterial({
      name: 'Mat_Trim_Satin_Black',
      color: 0x0d1118,
      metalness: 0.22,
      roughness: 0.52
    }),
    grilleMesh: new THREE.MeshStandardMaterial({
      name: 'Mat_Grille_Honeycomb',
      map: meshTex,
      bumpMap: meshTex,
      bumpScale: 0.02,
      color: 0xffffff,
      metalness: 0.4,
      roughness: 0.55
    }),
    glass: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Tinted_Glass',
      color: 0x0b1c2e,
      metalness: 0.12,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.8,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    }),
    interiorDark: new THREE.MeshStandardMaterial({
      name: 'Mat_Interior_Alcantara',
      color: 0x151922,
      metalness: 0.05,
      roughness: 0.85
    }),
    interiorSeatAccent: new THREE.MeshStandardMaterial({
      name: 'Mat_Interior_Blue_Stitch',
      color: 0x17448f,
      metalness: 0.12,
      roughness: 0.72
    }),
    interiorDashScreen: new THREE.MeshBasicMaterial({
      name: 'Mat_Interior_Cluster',
      color: 0x38bdf8
    }),
    goldRim: new THREE.MeshStandardMaterial({
      name: 'Mat_Wheel_Gold_Racing',
      color: goldHex,
      metalness: 0.90,
      roughness: 0.19,
      envMapIntensity: 1.4
    }),
    chrome: new THREE.MeshStandardMaterial({
      name: 'Mat_Chrome',
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.12
    }),
    titaniumTip: new THREE.MeshStandardMaterial({
      name: 'Mat_Exhaust_Titanium',
      color: 0x7dd3fc,
      metalness: 0.92,
      roughness: 0.18
    }),
    rubber: new THREE.MeshStandardMaterial({
      name: 'Mat_Tire_Rubber',
      color: 0x12151c,
      bumpMap: tireTex,
      bumpScale: 0.018,
      metalness: 0.04,
      roughness: 0.86
    }),
    brakeRotor: new THREE.MeshStandardMaterial({
      name: 'Mat_Brake_Rotor',
      map: rotorTex,
      metalness: 0.84,
      roughness: 0.28
    }),
    caliperRed: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Brake_Caliper_Red',
      color: 0xff162e,
      emissive: 0x550610,
      metalness: 0.22,
      roughness: 0.24,
      clearcoat: 0.9
    }),
    headlightLens: new THREE.MeshBasicMaterial({ name: 'Mat_Headlight_LED', color: 0xf4f9ff }),
    drlStrip: new THREE.MeshBasicMaterial({ name: 'Mat_DRL_Strip', color: 0xbae6fd }),
    taillightRed: new THREE.MeshBasicMaterial({ name: 'Mat_Taillight_LED', color: 0xff2238 }),
    amberSignal: new THREE.MeshBasicMaterial({ name: 'Mat_Amber_Signal', color: 0xffa329 })
  };
}

// ===== LOFTED SCULPTED BODY SHELL =====
function buildLoftedSurface(stations, makeClosed = false) {
  const numStations = stations.length;
  const numPts = stations[0].length;
  const positions = [];
  const indices = [];

  for (let i = 0; i < numStations; i++) {
    for (let j = 0; j < numPts; j++) {
      const p = stations[i][j];
      positions.push(p[0], p[1], p[2]);
    }
  }

  for (let i = 0; i < numStations - 1; i++) {
    const colCount = makeClosed ? numPts : numPts - 1;
    for (let j = 0; j < colCount; j++) {
      const nextJ = (j + 1) % numPts;
      const a = i * numPts + j;
      const b = (i + 1) * numPts + j;
      const c = i * numPts + nextJ;
      const d = (i + 1) * numPts + nextJ;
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

function getSedanContourAtZ(z) {
  // z spans from -2.22 (rear bumper) to +2.26 (front bumper)
  const frontWB = 1.38;
  const rearWB = -1.38;
  const wheelR = 0.46;

  // Longitudinal width taper at front nose and rear bumper corners
  let widthFactor = 1.0;
  if (z > 1.75) widthFactor = 1.0 - 0.14 * Math.pow((z - 1.75) / 0.52, 1.8);
  else if (z < -1.75) widthFactor = 1.0 - 0.11 * Math.pow((-1.75 - z) / 0.48, 1.8);

  // Widebody muscular blister flares over front & rear fenders
  const frontFlare = Math.exp(-Math.pow((z - frontWB) / 0.42, 2)) * 0.085;
  const rearFlare = Math.exp(-Math.pow((z - rearWB) / 0.44, 2)) * 0.095;
  const waistTuck = -0.02 * Math.exp(-Math.pow(z / 0.65, 2));

  const halfWMax = (0.955 + frontFlare + rearFlare + waistTuck) * widthFactor;
  const halfWSill = (0.87 + (frontFlare + rearFlare) * 0.45) * widthFactor;
  const halfWShoulder = (0.855 + (frontFlare + rearFlare) * 0.55) * widthFactor;

  // Top silhouette curve: rear trunk -> cabin base -> sloped aerodynamic hood -> front nose
  let topY;
  if (z >= 0.88) {
    // Hood slopes cleanly from windshield base (1.08) to nose tip (0.76)
    const t = (z - 0.88) / (2.26 - 0.88);
    topY = 1.09 - 0.30 * Math.pow(t, 1.55);
  } else if (z >= -0.96) {
    // Beltline along doors rises gently rearward
    const t = (0.88 - z) / (0.88 + 0.96);
    topY = 1.09 + 0.05 * smoothstep(0, 1, t);
  } else {
    // Trunk decklid gently tapers toward rear lip
    const t = (-0.96 - z) / (2.22 - 0.96);
    topY = 1.14 - 0.10 * Math.pow(t, 1.35);
  }

  // Bottom edge with curved semicircular wheel-arch cutouts
  let sillY = 0.41;
  if (z > 1.88) sillY += 0.12 * Math.pow((z - 1.88) / 0.38, 1.6);
  if (z < -1.86) sillY += 0.11 * Math.pow((-1.86 - z) / 0.36, 1.6);

  const dzF = Math.abs(z - frontWB);
  const dzR = Math.abs(z - rearWB);
  let archLift = 0;
  if (dzF < wheelR) {
    archLift = Math.max(archLift, Math.sqrt(wheelR * wheelR - dzF * dzF));
  }
  if (dzR < wheelR) {
    archLift = Math.max(archLift, Math.sqrt(wheelR * wheelR - dzR * dzR));
  }
  const outerBotY = Math.min(topY - 0.11, Math.max(sillY, 0.42 + archLift));

  const midY = outerBotY + (topY - outerBotY) * 0.54;
  const shoulderY = topY - 0.04;
  const crown = (z > 0.92 && z < 2.02) ? 0.045 : 0.03;

  // Cross-section points ordered counter-clockwise when looking from +Z to -Z
  // (bottom-left -> side -> shoulder -> top center -> right shoulder -> side -> bottom-right -> underbody)
  return [
    [-halfWSill * 0.78, sillY, z],
    [-halfWSill, outerBotY, z],
    [-halfWMax, midY, z],
    [-halfWShoulder, shoulderY, z],
    [-halfWShoulder * 0.48, topY + crown * 0.72, z],
    [0, topY + crown, z],
    [halfWShoulder * 0.48, topY + crown * 0.72, z],
    [halfWShoulder, shoulderY, z],
    [halfWMax, midY, z],
    [halfWSill, outerBotY, z],
    [halfWSill * 0.78, sillY, z]
  ];
}

function buildBodyAndFenders(mats) {
  const group = new THREE.Group();
  group.name = 'Body_Shell_And_Fenders';

  // Build 48 longitudinal stations with denser sampling around wheel arches & nose
  const zVals = [];
  for (let i = 0; i <= 56; i++) {
    const z = -2.22 + (i / 56) * 4.48;
    zVals.push(z);
  }
  // Insert exact arch lip edges for crisp circular wheel wells
  [-1.84, -1.38, -0.92, 0.92, 1.38, 1.84].forEach((zv) => {
    if (!zVals.some((e) => Math.abs(e - zv) < 0.02)) zVals.push(zv);
  });
  zVals.sort((a, b) => a - b);

  const stations = zVals.map((z) => getSedanContourAtZ(z));

  // Seal rear (-2.22) and front (+2.26) body ends into a watertight closed shell
  const firstS = stations[0];
  const rearMid = firstS.map(([x, y]) => [x * 0.88, 0.56 + (y - 0.56) * 0.88, -2.25]);
  const rearCap = firstS.map(([, y]) => [0, clamp(0.78 + (y - 0.78) * 0.12, 0.58, 0.98), -2.265]);
  const lastS = stations[stations.length - 1];
  const frontMid = lastS.map(([x, y]) => [x * 0.86, 0.56 + (y - 0.56) * 0.86, 2.285]);
  const frontCap = lastS.map(([, y]) => [0, clamp(0.66 + (y - 0.66) * 0.12, 0.56, 0.76), 2.30]);

  const closedStations = [rearCap, rearMid, ...stations, frontMid, frontCap];
  const bodyGeo = buildLoftedSurface(closedStations, true);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.paintBlue);
  bodyMesh.name = 'Main_Sculpted_Body_Shell';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Underbody chassis pan so underside is sealed cleanly
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 4.18), mats.trimBlack);
  chassis.name = 'Underbody_Chassis_Pan';
  chassis.position.set(0, 0.42, 0);
  chassis.receiveShadow = true;
  group.add(chassis);

  // Sculpted fender arch flare lips & recessed dark wheel-well liners
  for (const side of [-1, 1]) {
    for (const wz of [-1.38, 1.38]) {
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(0.465, 0.036, 12, 28, Math.PI),
        mats.paintBlue
      );
      flare.name = `Fender_Flare_${side > 0 ? 'R' : 'L'}_${wz > 0 ? 'F' : 'R'}`;
      flare.rotation.y = Math.PI / 2;
      flare.position.set(side * 0.945, 0.42, wz);
      flare.castShadow = true;
      group.add(flare);

      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.455, 0.455, 0.30, 24, 1, false, 0, Math.PI),
        mats.trimBlack
      );
      liner.name = `Wheel_Well_${side > 0 ? 'R' : 'L'}_${wz > 0 ? 'F' : 'R'}`;
      liner.rotation.z = Math.PI / 2;
      liner.position.set(side * 0.82, 0.42, wz);
      group.add(liner);
    }
  }

  return group;
}

function buildHoodAndVents(mats) {
  const group = new THREE.Group();
  group.name = 'Hood_And_Scoop';

  // Sculpted raised hood panel with panel seam contour
  const zVals = [];
  for (let i = 0; i <= 14; i++) {
    zVals.push(0.95 + (i / 14) * 1.18);
  }
  const hoodStations = zVals.map((z) => {
    const t = (z - 0.88) / (2.26 - 0.88);
    const yBase = 1.095 - 0.30 * Math.pow(t, 1.55);
    const w = 0.72 - 0.14 * Math.pow(t, 1.6);
    const bulge = 0.035 * Math.sin(clamp((z - 1.05) / 0.9, 0, 1) * Math.PI);
    return [
      [-w, yBase - 0.01, z],
      [-w * 0.48, yBase + 0.035 + bulge * 0.5, z],
      [0, yBase + 0.048 + bulge, z],
      [w * 0.48, yBase + 0.035 + bulge * 0.5, z],
      [w, yBase - 0.01, z]
    ];
  });

  const hoodMesh = new THREE.Mesh(buildLoftedSurface(hoodStations, false), mats.paintBlue);
  hoodMesh.name = 'Sculpted_Hood_Panel';
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  group.add(hoodMesh);

  // JDM Intercooler Hood Scoop (WRX STI / Evo style)
  const scoopShape = new THREE.Shape();
  scoopShape.moveTo(-0.32, 0);
  scoopShape.lineTo(0.28, 0);
  scoopShape.quadraticCurveTo(0.32, 0.08, 0.24, 0.095);
  scoopShape.lineTo(-0.24, 0.03);
  scoopShape.closePath();

  const scoopGeo = new THREE.ExtrudeGeometry(scoopShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.025,
    bevelThickness: 0.025
  });
  scoopGeo.translate(0, 0, -0.31);
  scoopGeo.rotateY(-Math.PI / 2);

  const scoop = new THREE.Mesh(scoopGeo, mats.paintBlue);
  scoop.name = 'Hood_Turbo_Scoop';
  scoop.position.set(0, 1.03, 1.46);
  scoop.rotation.x = 0.22;
  scoop.castShadow = true;
  group.add(scoop);

  // Recessed dark intake grille inside hood scoop
  const scoopVent = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.055, 0.04), mats.grilleMesh);
  scoopVent.name = 'Hood_Scoop_Vent';
  scoopVent.position.set(0, 1.01, 1.74);
  scoopVent.rotation.x = 0.22;
  group.add(scoopVent);

  return group;
}

function buildDoorsAndMirrors(mats) {
  const group = new THREE.Group();
  group.name = 'Doors_And_Handles';

  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';

    // Door shut-lines (vertical subtle dark seam lines for front fender / B-pillar / rear door)
    for (const [name, zPos, hLen] of [
      ['Fender_Seam', 0.84, 0.48],
      ['Center_Door_Seam', -0.02, 0.56],
      ['Rear_Door_Seam', -0.82, 0.48]
    ]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.014, hLen, 0.012), mats.trimBlack);
      seam.name = `${name}_${tag}`;
      seam.position.set(side * 0.922, 0.81, zPos);
      group.add(seam);
    }

    // Lower sculpted door character crease molding
    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 1.54), mats.paintBlueDark);
    doorTrim.name = `Door_Crease_Molding_${tag}`;
    doorTrim.position.set(side * 0.935, 0.69, 0.01);
    group.add(doorTrim);

    // Front & Rear ergonomic pull Door Handles hugging the upper door slope
    for (const [hName, hz] of [['Front_Handle', 0.14], ['Rear_Handle', -0.66]]) {
      const recess = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.048, 0.19), mats.trimBlack);
      recess.position.set(side * 0.882, 0.98, hz);
      group.add(recess);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.16), mats.paintBlue);
      handle.name = `${hName}_${tag}`;
      handle.position.set(side * 0.898, 0.98, hz);
      handle.castShadow = true;
      group.add(handle);
    }

    // Sculpted Aero Side Mirrors on door stalks
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.052, 0.065), mats.trimBlack);
    stalk.name = `Mirror_Stalk_${tag}`;
    stalk.position.set(side * 0.85, 1.15, 0.60);
    stalk.rotation.z = side * 0.28;
    group.add(stalk);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mats.paintBlue);
    cap.name = `Mirror_Cap_${tag}`;
    cap.scale.set(1.2, 0.68, 1.05);
    cap.position.set(side * 0.95, 1.18, 0.56);
    cap.castShadow = true;
    group.add(cap);
  }

  return group;
}

function buildBumpersAndBodyKit(mats) {
  const group = new THREE.Group();
  group.name = 'Bumpers_And_BodyKit';

  // Curved Front Bumper Mask & Lower Intake Dam
  const frontDam = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.24, 24, 1, false, -Math.PI * 0.45, Math.PI * 0.9), mats.paintBlueDark);
  frontDam.name = 'Front_Bumper_Fascia';
  frontDam.scale.set(1.02, 1, 0.34);
  frontDam.position.set(0, 0.56, 2.04);
  frontDam.castShadow = true;
  group.add(frontDam);

  // Aggressive Carbon Front Lip Splitter + Side Canards
  const splitterShape = new THREE.Shape();
  splitterShape.moveTo(-0.96, -0.18);
  splitterShape.lineTo(0.96, -0.18);
  splitterShape.quadraticCurveTo(0.98, 0.08, 0.72, 0.16);
  splitterShape.quadraticCurveTo(0, 0.24, -0.72, 0.16);
  splitterShape.quadraticCurveTo(-0.98, 0.08, -0.96, -0.18);

  const splitterGeo = new THREE.ExtrudeGeometry(splitterShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.015,
    bevelThickness: 0.012
  });
  splitterGeo.rotateX(Math.PI / 2);
  const splitter = new THREE.Mesh(splitterGeo, mats.carbonFiber);
  splitter.name = 'Front_Carbon_Splitter';
  splitter.position.set(0, 0.43, 2.18);
  splitter.castShadow = true;
  group.add(splitter);

  for (const side of [-1, 1]) {
    const canard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 0.22), mats.carbonFiber);
    canard.name = `Front_Splitter_Canard_${side > 0 ? 'R' : 'L'}`;
    canard.position.set(side * 0.95, 0.46, 2.08);
    group.add(canard);
  }

  // Side Skirts with Rear Flare Winglets
  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 1.84), mats.carbonFiber);
    skirt.name = `Side_Skirt_${side > 0 ? 'R' : 'L'}`;
    skirt.position.set(side * 0.91, 0.40, 0.0);
    skirt.castShadow = true;
    group.add(skirt);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.20), mats.carbonFiber);
    winglet.name = `Side_Skirt_Winglet_${side > 0 ? 'R' : 'L'}`;
    winglet.position.set(side * 0.96, 0.44, -0.82);
    group.add(winglet);
  }

  // Rear Diffuser with 4 Vertical Aero Fins
  const diffuserBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.22), mats.carbonFiber);
  diffuserBase.name = 'Rear_Diffuser_Body';
  diffuserBase.position.set(0, 0.45, -2.14);
  group.add(diffuserBase);

  [-0.45, -0.15, 0.15, 0.45].forEach((fx, idx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.16, 0.24), mats.trimBlack);
    fin.name = `Rear_Diffuser_Fin_${idx + 1}`;
    fin.position.set(fx, 0.44, -2.17);
    group.add(fin);
  });

  // Quad / Twin Titanium Burnt-Tip Exhausts
  for (const exX of [-0.62, -0.46, 0.46, 0.62]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 20), mats.titaniumTip);
    pipe.name = `Exhaust_Tip_${exX > 0 ? 'R' : 'L'}`;
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(exX, 0.44, -2.23);
    pipe.castShadow = true;
    group.add(pipe);

    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 16), mats.trimBlack);
    bore.rotation.x = Math.PI / 2;
    bore.position.set(exX, 0.44, -2.345);
    group.add(bore);
  }

  return group;
}

function buildGrilleAndLights(mats) {
  const group = new THREE.Group();
  group.name = 'Grille_And_Lights';

  // Upper Hexagonal Sport Grille + Chrome/Red Emblem Accent
  const upperGrille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.17, 0.06), mats.grilleMesh);
  upperGrille.name = 'Front_Upper_Grille';
  upperGrille.position.set(0, 0.71, 2.255);
  upperGrille.rotation.x = 0.20;
  group.add(upperGrille);

  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.028, 0.07), mats.paintBlueDark);
  grilleFrame.position.set(0, 0.79, 2.235);
  group.add(grilleFrame);

  const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.025), mats.caliperRed);
  emblem.name = 'Front_Sport_Emblem';
  emblem.position.set(0, 0.72, 2.29);
  group.add(emblem);

  // Lower Front Bumper Intercooler Intake + Chrome Intercooler Core
  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.16, 0.06), mats.grilleMesh);
  lowerIntake.name = 'Front_Lower_Intake';
  lowerIntake.position.set(0, 0.53, 2.26);
  group.add(lowerIntake);

  const fmic = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.13, 0.05), mats.chrome);
  fmic.name = 'Front_Intercooler_Core';
  fmic.position.set(0, 0.53, 2.24);
  group.add(fmic);

  // Rear license plate recess & JDM plate
  const plateRecess = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.03), mats.trimBlack);
  plateRecess.name = 'Rear_License_Recess';
  plateRecess.position.set(0, 0.80, -2.25);
  group.add(plateRecess);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.018), mats.headlightLens);
  plate.name = 'Rear_JDM_Plate';
  plate.position.set(0, 0.80, -2.265);
  group.add(plate);

  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';

    // Recessed Headlight Group (housing + dual LED projectors + DRL aligned on same curved plane)
    const hlGroup = new THREE.Group();
    hlGroup.name = `Headlight_Assembly_${tag}`;
    hlGroup.position.set(side * 0.56, 0.77, 2.225);
    hlGroup.rotation.y = side * 0.30;
    hlGroup.rotation.x = 0.10;

    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.125, 0.09), mats.trimBlack);
    hlHousing.name = `Headlight_Housing_${tag}`;
    hlGroup.add(hlHousing);

    for (const px of [-0.08, 0.08]) {
      const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.035, 16), mats.headlightLens);
      proj.name = `Headlight_Projector_${tag}`;
      proj.rotation.x = Math.PI / 2;
      proj.position.set(px, 0.014, 0.042);
      hlGroup.add(proj);
    }

    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.022, 0.03), mats.drlStrip);
    drl.name = `Headlight_DRL_${tag}`;
    drl.position.set(0, -0.042, 0.044);
    hlGroup.add(drl);
    group.add(hlGroup);

    // Side Bumper Fog/Brake Duct + Amber Signal
    const fogDuct = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.135, 0.07), mats.trimBlack);
    fogDuct.position.set(side * 0.68, 0.56, 2.18);
    fogDuct.rotation.y = side * 0.34;
    group.add(fogDuct);

    const amber = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.03), mats.amberSignal);
    amber.name = `Front_Signal_${tag}`;
    amber.position.set(side * 0.68, 0.60, 2.215);
    amber.rotation.y = side * 0.34;
    group.add(amber);

    // Sculpted Rear LED Taillights flush against closed rear trunk/bumper face
    const tlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.135, 0.08), mats.trimBlack);
    tlHousing.name = `Taillight_Housing_${tag}`;
    tlHousing.position.set(side * 0.56, 0.94, -2.20);
    tlHousing.rotation.y = -side * 0.18;
    group.add(tlHousing);

    const tlBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.03), mats.taillightRed);
    tlBar.name = `Taillight_LED_Bar_${tag}`;
    tlBar.position.set(side * 0.56, 0.955, -2.238);
    tlBar.rotation.y = -side * 0.18;
    group.add(tlBar);

    const tlRev = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.034, 0.03), mats.headlightLens);
    tlRev.name = `Taillight_Reverse_${tag}`;
    tlRev.position.set(side * 0.47, 0.90, -2.235);
    tlRev.rotation.y = -side * 0.18;
    group.add(tlRev);
  }

  return group;
}

function getCabinMetrics(z) {
  let topY;
  if (z > 0.36) {
    const t = (z - 0.36) / (1.08 - 0.36);
    topY = 1.62 - 0.53 * Math.pow(t, 1.15);
  } else if (z > -0.58) {
    topY = 1.63 - 0.02 * Math.pow(z / 0.58, 2);
  } else {
    const t = (-0.58 - z) / (1.22 - 0.58);
    topY = 1.61 - 0.48 * Math.pow(t, 1.18);
  }
  const baseY = 1.07;
  const hRatio = clamp((topY - baseY) / 0.56, 0, 1);
  const botW = 0.80 - 0.08 * Math.pow(Math.max(0, Math.abs(z) - 0.55) / 0.7, 1.5);
  const roofW = botW - 0.16 * hRatio;
  const crown = 0.035 * hRatio;
  return { topY, baseY, botW, roofW, crown };
}

function buildGreenhouseAndGlass(mats) {
  const group = new THREE.Group();
  group.name = 'Greenhouse_And_Glass';

  // Lofted curved greenhouse cabin shell (glass recessed cleanly below roof panel)
  const cabinZ = [-1.22, -1.04, -0.78, -0.58, -0.35, 0.12, 0.36, 0.55, 0.88, 1.08];
  const cabinStations = cabinZ.map((z) => {
    const { topY, baseY, botW, roofW, crown } = getCabinMetrics(z);
    const glassDrop = (z >= -0.60 && z <= 0.38) ? 0.022 : 0.0;
    return [
      [-botW, baseY, z],
      [-roofW, topY - glassDrop, z],
      [0, topY + crown - glassDrop, z],
      [roofW, topY - glassDrop, z],
      [botW, baseY, z]
    ];
  });

  const glassMesh = new THREE.Mesh(buildLoftedSurface(cabinStations, false), mats.glass);
  glassMesh.name = 'Curved_Greenhouse_Glass';
  glassMesh.renderOrder = 2;
  group.add(glassMesh);

  // Painted Roof Skin Cap raised cleanly above glass (+0.012m) with zero z-fighting
  const roofZ = [-0.62, -0.40, -0.15, 0.10, 0.32, 0.40];
  const roofStations = roofZ.map((z) => {
    const { topY, roofW, crown } = getCabinMetrics(z);
    const yOff = 0.012;
    return [
      [-roofW - 0.02, topY - 0.012, z],
      [-roofW, topY + yOff, z],
      [-roofW * 0.5, topY + crown * 0.75 + yOff, z],
      [0, topY + crown + yOff, z],
      [roofW * 0.5, topY + crown * 0.75 + yOff, z],
      [roofW, topY + yOff, z],
      [roofW + 0.02, topY - 0.012, z]
    ];
  });
  const roofMesh = new THREE.Mesh(buildLoftedSurface(roofStations, false), mats.paintBlue);
  roofMesh.name = 'Sculpted_Roof_Panel';
  roofMesh.castShadow = true;
  group.add(roofMesh);

  // Curved A-Pillars & C-Pillars swept cleanly along the exact greenhouse contour
  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';

    const aCurve = new THREE.CatmullRomCurve3(
      [0.36, 0.55, 0.80, 1.05].map((z) => {
        const m = getCabinMetrics(z);
        return new THREE.Vector3(side * (m.roofW + 0.006), m.topY + 0.008, z);
      })
    );
    const aPillar = new THREE.Mesh(new THREE.TubeGeometry(aCurve, 12, 0.028, 8, false), mats.paintBlue);
    aPillar.name = `A_Pillar_${tag}`;
    aPillar.castShadow = true;
    group.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.52, 0.10), mats.trimBlack);
    bPillar.name = `B_Pillar_${tag}`;
    bPillar.position.set(side * 0.725, 1.35, -0.06);
    bPillar.rotation.z = side * 0.26;
    group.add(bPillar);

    const cCurve = new THREE.CatmullRomCurve3(
      [-0.58, -0.78, -1.00, -1.18].map((z) => {
        const m = getCabinMetrics(z);
        return new THREE.Vector3(side * (m.roofW + 0.008), m.topY + 0.008, z);
      })
    );
    const cPillar = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 12, 0.036, 8, false), mats.paintBlue);
    cPillar.name = `C_Pillar_${tag}`;
    cPillar.castShadow = true;
    group.add(cPillar);
  }

  // Shark-fin Roof Antenna + Dual Windshield Wipers
  const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 4), mats.paintBlue);
  sharkFin.name = 'Roof_Shark_Fin_Antenna';
  sharkFin.rotation.x = -0.75;
  sharkFin.position.set(0, 1.66, -0.45);
  group.add(sharkFin);

  for (const wx of [-0.24, 0.24]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.015, 0.02), mats.trimBlack);
    wiper.name = 'Windshield_Wiper';
    wiper.position.set(wx, 1.12, 1.03);
    wiper.rotation.y = 0.16;
    group.add(wiper);
  }

  return group;
}

function buildInteriorCabin(mats) {
  const group = new THREE.Group();
  group.name = 'Interior_Cabin';

  // Cabin Floor Tub
  const floorTub = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.06, 1.75), mats.interiorDark);
  floorTub.name = 'Cabin_Floor';
  floorTub.position.set(0, 0.62, -0.10);
  group.add(floorTub);

  // Sculpted Dashboard + Gauge Hood
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.42), mats.interiorDark);
  dash.name = 'Dashboard_Body';
  dash.position.set(0, 0.96, 0.64);
  group.add(dash);

  // JDM Right-Hand Drive (X = -0.34 in +Z-forward right-hand coordinates? Note: facing +Z, +X is LEFT, -X is RIGHT!)
  const driverX = -0.34;
  const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.24), mats.interiorDark);
  binnacle.name = 'Instrument_Binnacle';
  binnacle.position.set(driverX, 1.10, 0.62);
  group.add(binnacle);

  const clusterScreen = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.02), mats.interiorDashScreen);
  clusterScreen.name = 'Digital_Tachometer_Cluster';
  clusterScreen.position.set(driverX, 1.09, 0.50);
  group.add(clusterScreen);

  // 3-Spoke Sport Steering Wheel
  const steerGroup = new THREE.Group();
  steerGroup.name = 'Sport_Steering_Wheel';
  steerGroup.position.set(driverX, 1.04, 0.36);
  steerGroup.rotation.x = -0.35;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 10, 28), mats.interiorDark);
  steerGroup.add(rim);
  const topMarker = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.045), mats.caliperRed);
  topMarker.position.set(0, 0.155, 0);
  steerGroup.add(topMarker);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), mats.chrome);
  hub.rotation.x = Math.PI / 2;
  steerGroup.add(hub);
  for (const ang of [0, Math.PI, -Math.PI / 2]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.018), mats.chrome);
    sp.position.set(Math.cos(ang) * 0.075, Math.sin(ang) * 0.075, 0);
    sp.rotation.z = ang;
    steerGroup.add(sp);
  }
  group.add(steerGroup);

  // Center Console & 6-Speed Gear Shifter
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.25), mats.interiorDark);
  consoleBox.name = 'Center_Console';
  consoleBox.position.set(0, 0.74, 0.05);
  group.add(consoleBox);

  const shiftShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.15, 12), mats.chrome);
  shiftShaft.position.set(0, 0.90, 0.25);
  group.add(shiftShaft);
  const shiftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), mats.caliperRed);
  shiftKnob.name = 'Gear_Shift_Knob';
  shiftKnob.position.set(0, 0.98, 0.25);
  group.add(shiftKnob);

  // Two Front Racing Bucket Seats (Bolsters + Headrest)
  for (const sx of [-0.34, 0.34]) {
    const seat = new THREE.Group();
    seat.name = sx < 0 ? 'Bucket_Seat_Driver' : 'Bucket_Seat_Passenger';
    seat.position.set(sx, 0.68, -0.02);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.44), mats.interiorDark);
    seat.add(cushion);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.56, 0.10), mats.interiorDark);
    back.position.set(0, 0.30, -0.20);
    back.rotation.x = -0.20;
    seat.add(back);

    const centerPad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.03), mats.interiorSeatAccent);
    centerPad.position.set(0, 0.28, -0.15);
    centerPad.rotation.x = -0.20;
    seat.add(centerPad);

    for (const bx of [-0.20, 0.20]) {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.14), mats.interiorDark);
      bolster.position.set(bx, 0.26, -0.16);
      bolster.rotation.x = -0.20;
      seat.add(bolster);
    }

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.10), mats.interiorDark);
    head.position.set(0, 0.64, -0.27);
    head.rotation.x = -0.14;
    seat.add(head);

    group.add(seat);
  }

  // Rear Sport Bench Seat
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 0.42), mats.interiorDark);
  rearBench.name = 'Rear_Bench_Cushion';
  rearBench.position.set(0, 0.70, -0.68);
  group.add(rearBench);

  const rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.48, 0.12), mats.interiorDark);
  rearBack.name = 'Rear_Bench_Backrest';
  rearBack.position.set(0, 0.94, -0.88);
  rearBack.rotation.x = -0.22;
  group.add(rearBack);

  return group;
}

function buildGtWing(mats) {
  const group = new THREE.Group();
  group.name = 'GT_Wing';

  // Curved aerodynamic airfoil wing blade via ExtrudeGeometry
  const foil = new THREE.Shape();
  foil.moveTo(-0.16, 0.01);
  foil.quadraticCurveTo(0, 0.045, 0.17, 0.005);
  foil.quadraticCurveTo(0, -0.01, -0.16, 0.01);

  const bladeGeo = new THREE.ExtrudeGeometry(foil, {
    depth: 1.88,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.01,
    bevelThickness: 0.01
  });
  bladeGeo.translate(0, 0, -0.94);
  bladeGeo.rotateY(-Math.PI / 2);

  const blade = new THREE.Mesh(bladeGeo, mats.carbonFiber);
  blade.name = 'GT_Wing_Airfoil_Blade';
  blade.position.set(0, 1.48, -1.86);
  blade.rotation.x = 0.08;
  blade.castShadow = true;
  group.add(blade);

  for (const side of [-1, 1]) {
    const tag = side > 0 ? 'R' : 'L';
    // Sculpted swept upright pylon
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.14), mats.paintBlueDark);
    pylon.name = `GT_Wing_Strut_${tag}`;
    pylon.position.set(side * 0.56, 1.28, -1.84);
    pylon.rotation.x = 0.18;
    pylon.castShadow = true;
    group.add(pylon);

    // Carbon Endplate
    const epShape = new THREE.Shape();
    epShape.moveTo(-0.20, -0.10);
    epShape.lineTo(0.20, -0.06);
    epShape.lineTo(0.18, 0.12);
    epShape.lineTo(-0.22, 0.10);
    epShape.closePath();

    const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.022, bevelEnabled: false });
    epGeo.rotateY(-Math.PI / 2);
    const endplate = new THREE.Mesh(epGeo, mats.carbonFiber);
    endplate.name = `GT_Wing_Endplate_${tag}`;
    endplate.position.set(side * 0.96, 1.48, -1.86);
    endplate.castShadow = true;
    group.add(endplate);
  }

  return group;
}

function buildRacingWheel(name, x, z, isRightSide, mats) {
  const wg = new THREE.Group();
  wg.name = name;
  wg.position.set(x, 0.42, z);

  // 1. Curved realistic tire profile using LatheGeometry (radius 0.415, width 0.28)
  const tirePts = [
    new THREE.Vector2(0.295, -0.138),
    new THREE.Vector2(0.365, -0.142),
    new THREE.Vector2(0.412, -0.120),
    new THREE.Vector2(0.420, 0),
    new THREE.Vector2(0.412, 0.120),
    new THREE.Vector2(0.365, 0.142),
    new THREE.Vector2(0.295, 0.138)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 48);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.name = `${name}_Tire`;
  tire.castShadow = true;
  tire.receiveShadow = true;
  wg.add(tire);

  // 2. Stepped deep-dish Gold Rim Barrel
  const faceSign = isRightSide ? 1 : -1;
  const barrelPts = [
    new THREE.Vector2(0.285, -0.135),
    new THREE.Vector2(0.296, -0.135),
    new THREE.Vector2(0.296, 0.135),
    new THREE.Vector2(0.280, 0.135),
    new THREE.Vector2(0.272, 0.105),
    new THREE.Vector2(0.268, -0.105)
  ];
  const barrelGeo = new THREE.LatheGeometry(barrelPts, 40);
  barrelGeo.rotateZ(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, mats.goldRim);
  barrel.name = `${name}_Rim_Barrel`;
  wg.add(barrel);

  // Outer Machined Gold Lip Ring
  const lipRing = new THREE.Mesh(new THREE.TorusGeometry(0.296, 0.016, 12, 40), mats.goldRim);
  lipRing.rotation.y = Math.PI / 2;
  lipRing.position.x = faceSign * 0.132;
  wg.add(lipRing);

  // 3. 10-Spoke Concave Racing Spokes (Split-5 Y-spoke pattern)
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    for (const delta of [-0.14, 0.14]) {
      const a = baseAngle + delta;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.032), mats.goldRim);
      spoke.position.set(
        faceSign * 0.095,
        Math.cos(a) * 0.165,
        Math.sin(a) * 0.165
      );
      spoke.rotation.x = a;
      spoke.rotation.z = faceSign * -0.18; // concave taper toward hub
      wg.add(spoke);
    }
  }

  // Center Hub + 5 Lug Nuts
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.055, 24), mats.goldRim);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = faceSign * 0.082;
  wg.add(hub);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.065, 20), mats.trimBlack);
  cap.rotation.z = Math.PI / 2;
  cap.position.x = faceSign * 0.088;
  wg.add(cap);

  for (let l = 0; l < 5; l++) {
    const la = (l / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.03, 8), mats.chrome);
    lug.rotation.z = Math.PI / 2;
    lug.position.set(faceSign * 0.105, Math.cos(la) * 0.058, Math.sin(la) * 0.058);
    wg.add(lug);
  }

  // 4. Cross-Drilled Ventilated Brake Rotor + Red Brembo Caliper
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.028, 36), mats.brakeRotor);
  rotor.name = `${name}_Brake_Rotor`;
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = faceSign * 0.04;
  wg.add(rotor);

  // Position Brembo caliper cleanly centered at 108 deg gap (3:30 o'clock) between twin-spokes
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.165, 0.095), mats.caliperRed);
  caliper.name = `${name}_Brembo_Caliper`;
  caliper.position.set(faceSign * 0.065, -0.052, 0.165);
  caliper.rotation.x = 1.88;
  wg.add(caliper);

  return wg;
}

export function buildJdmSportSedan(options = {}) {
  const mats = createMaterials(options);
  const car = new THREE.Group();
  car.name = 'JDM_Blue_Sport_Sedan';

  car.add(buildBodyAndFenders(mats));
  car.add(buildHoodAndVents(mats));
  car.add(buildDoorsAndMirrors(mats));
  car.add(buildBumpersAndBodyKit(mats));
  car.add(buildGrilleAndLights(mats));
  car.add(buildGreenhouseAndGlass(mats));
  car.add(buildInteriorCabin(mats));
  car.add(buildGtWing(mats));

  const wheelDefs = [
    ['Wheel_FL', 0.87, 1.38, true],
    ['Wheel_FR', -0.87, 1.38, false],
    ['Wheel_RL', 0.87, -1.38, true],
    ['Wheel_RR', -0.87, -1.38, false]
  ];
  const wheels = wheelDefs.map(([name, wx, wz, isRight]) => {
    const w = buildRacingWheel(name, wx, wz, isRight, mats);
    car.add(w);
    return w;
  });

  return { car, wheels, materials: mats };
}
