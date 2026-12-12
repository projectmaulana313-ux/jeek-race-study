// js/pbr_assets.js — Shared PBR Textures, Studio Reflections & Performance Material Cache
import * as THREE from 'three';

const _texCache = {};
const _sharedGeoCache = {};

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  return c;
}

export function getSharedTextures() {
  if (_texCache.ready) return _texCache;

  // Sport Tire Tread Bump
  const sportTread = new THREE.CanvasTexture(makeCanvas(256, 256, (ctx) => {
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 6;
    for (let y = -32; y < 288; y += 22) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(116, y + 26);
      ctx.moveTo(246, y);
      ctx.lineTo(140, y + 26);
      ctx.stroke();
    }
    ctx.fillStyle = '#202020';
    ctx.fillRect(122, 0, 12, 256);
  }));
  sportTread.wrapS = THREE.RepeatWrapping;
  sportTread.wrapT = THREE.RepeatWrapping;
  sportTread.repeat.set(6, 1);

  // SUV All-Terrain Chunky Tread Bump
  const suvTread = new THREE.CanvasTexture(makeCanvas(256, 256, (ctx) => {
    ctx.fillStyle = '#5e5e5e';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#141414';
    for (let y = 0; y < 256; y += 28) {
      ctx.fillRect(8, y, 52, 16);
      ctx.fillRect(72, y + 10, 48, 16);
      ctx.fillRect(136, y, 48, 16);
      ctx.fillRect(196, y + 10, 52, 16);
    }
  }));
  suvTread.wrapS = THREE.RepeatWrapping;
  suvTread.wrapT = THREE.RepeatWrapping;
  suvTread.repeat.set(7, 1);

  // Cross-Drilled Ventilated Brake Rotor
  const rotorTex = new THREE.CanvasTexture(makeCanvas(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 126);
    g.addColorStop(0, '#475569');
    g.addColorStop(0.45, '#cbd5e1');
    g.addColorStop(0.88, '#94a3b8');
    g.addColorStop(1, '#475569');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.lineWidth = 1.5;
    for (let r = 40; r < 118; r += 6) {
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 16; i++) {
      const ba = (i / 16) * Math.PI * 2;
      for (let k = 0; k < 3; k++) {
        const r = 64 + k * 19;
        const a = ba + k * 0.08;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }));
  rotorTex.colorSpace = THREE.SRGBColorSpace;

  // Carbon Fiber Weave
  const carbonTex = new THREE.CanvasTexture(makeCanvas(64, 64, (ctx) => {
    ctx.fillStyle = '#14171f';
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        ctx.fillStyle = ((x + y) / 8) % 2 === 0 ? '#242938' : '#0f1218';
        ctx.fillRect(x, y, 7, 7);
      }
    }
  }));
  carbonTex.wrapS = THREE.RepeatWrapping;
  carbonTex.wrapT = THREE.RepeatWrapping;
  carbonTex.repeat.set(14, 14);
  carbonTex.colorSpace = THREE.SRGBColorSpace;

  // Honeycomb Grille Mesh
  const grilleTex = new THREE.CanvasTexture(makeCanvas(128, 128, (ctx) => {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#273244';
    ctx.lineWidth = 2;
    for (let y = 0; y < 144; y += 16) {
      for (let x = 0; x < 144; x += 16) {
        const ox = (Math.floor(y / 16) % 2) * 8;
        ctx.strokeRect(x + ox - 4, y - 4, 10, 10);
      }
    }
  }));
  grilleTex.wrapS = THREE.RepeatWrapping;
  grilleTex.wrapT = THREE.RepeatWrapping;
  grilleTex.repeat.set(6, 2);

  // Dashboard Instrument Gauges
  const clusterTex = new THREE.CanvasTexture(makeCanvas(256, 96, (ctx) => {
    ctx.fillStyle = '#050912';
    ctx.fillRect(0, 0, 256, 96);
    [68, 128, 188].forEach((cx, idx) => {
      const r = idx === 1 ? 34 : 26;
      ctx.beginPath();
      ctx.arc(cx, 48, r, 0, Math.PI * 2);
      ctx.fillStyle = '#0c1524';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = idx === 1 ? '#38bdf8' : '#64748b';
      ctx.stroke();
      // Needle
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, 48);
      ctx.lineTo(cx - r * 0.65, 48 - r * 0.4);
      ctx.stroke();
    });
  }));
  clusterTex.colorSpace = THREE.SRGBColorSpace;

  _texCache.sportTread = sportTread;
  _texCache.suvTread = suvTread;
  _texCache.rotorTex = rotorTex;
  _texCache.carbonTex = carbonTex;
  _texCache.grilleTex = grilleTex;
  _texCache.clusterTex = clusterTex;
  _texCache.ready = true;
  return _texCache;
}

export function getSharedGeometry(key, factoryFn) {
  if (!_sharedGeoCache[key]) {
    _sharedGeoCache[key] = factoryFn();
    _sharedGeoCache[key].userData.sharedCached = true;
  }
  return _sharedGeoCache[key];
}

export function createStudioEnvMap(renderer) {
  const canvas = makeCanvas(1024, 512, (ctx) => {
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#0d162a');
    bg.addColorStop(0.45, '#22324d');
    bg.addColorStop(0.52, '#0c1322');
    bg.addColorStop(1, '#05080e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(100, 44, 350, 32);
    ctx.fillRect(574, 44, 350, 32);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.fillRect(80, 130, 864, 18);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(40, 224, 280, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(700, 226, 280, 12);
  });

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

export function createVehicleMaterials(colorHex, profile, mods = {}) {
  const tex = getSharedTextures();
  const isSuv = profile.id === 'pajero';
  const wheelStage = mods.wheels_tires || 0;
  const coolingStage = mods.engine_cooling || 0;
  const rimHex = wheelStage >= 3 ? 0xf59e0b : wheelStage >= 2 ? 0xe6b437 : wheelStage === 1 ? 0xdbe3ec : (profile.rimHex ?? 0xc8d0da);
  const caliperHex = wheelStage >= 1 ? 0xef162e : (profile.caliperHex ?? 0x334155);
  const valveHex = coolingStage >= 3 ? 0xdc2626 : (profile.valveCoverHex ?? 0xcbd5e1);

  return {
    paint: new THREE.MeshPhysicalMaterial({
      name: `Mat_Paint_${profile.id}`,
      color: colorHex,
      metalness: 0.72,
      roughness: 0.17,
      clearcoat: 1.0,
      clearcoatRoughness: 0.045,
      ior: 1.52,
      reflectivity: 0.92,
      envMapIntensity: 1.65
    }),
    paintTrim: new THREE.MeshPhysicalMaterial({
      name: `Mat_Accent_${profile.id}`,
      color: profile.accentHex ?? 0x111827,
      metalness: 0.35,
      roughness: 0.32,
      clearcoat: 0.65
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Carbon_Fiber',
      map: tex.carbonTex,
      color: 0xffffff,
      metalness: 0.32,
      roughness: 0.28,
      clearcoat: 0.90,
      clearcoatRoughness: 0.08
    }),
    trimBlack: new THREE.MeshStandardMaterial({
      name: 'Mat_Trim_Satin_Black',
      color: 0x10141c,
      metalness: 0.22,
      roughness: 0.56
    }),
    grille: new THREE.MeshStandardMaterial({
      name: 'Mat_Grille_Honeycomb',
      map: tex.grilleTex,
      bumpMap: tex.grilleTex,
      bumpScale: 0.02,
      color: 0xffffff,
      metalness: 0.4,
      roughness: 0.55
    }),
    glass: new THREE.MeshPhysicalMaterial({
      name: 'Mat_Tinted_Glass',
      color: 0x0b1c2e,
      metalness: 0.08,
      roughness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.52,
      reflectivity: 0.95,
      envMapIntensity: 2.0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    }),
    interiorDark: new THREE.MeshStandardMaterial({
      name: 'Mat_Interior_Dark',
      color: 0x161a23,
      metalness: 0.06,
      roughness: 0.84
    }),
    interiorAccent: new THREE.MeshStandardMaterial({
      name: 'Mat_Interior_Accent',
      color: (mods.aero_wing || 0) >= 2 ? 0xdc2626 : (profile.seatAccentHex ?? 0x334155),
      metalness: 0.1,
      roughness: 0.72
    }),
    clusterMat: new THREE.MeshBasicMaterial({
      name: 'Mat_Dashboard_Cluster',
      map: tex.clusterTex
    }),
    rim: new THREE.MeshStandardMaterial({
      name: `Mat_Rim_${profile.id}`,
      color: rimHex,
      metalness: 0.92,
      roughness: 0.14,
      envMapIntensity: 1.55
    }),
    goldAnodized: new THREE.MeshStandardMaterial({
      name: 'Mat_Gold_Anodized',
      color: 0xe6b437,
      metalness: 0.92,
      roughness: 0.16
    }),
    chrome: new THREE.MeshStandardMaterial({
      name: 'Mat_Chrome',
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.12
    }),
    titaniumTip: new THREE.MeshStandardMaterial({
      name: 'Mat_Titanium_Burnt',
      color: 0x38bdf8,
      metalness: 0.92,
      roughness: 0.15,
      envMapIntensity: 1.3
    }),
    rubber: new THREE.MeshStandardMaterial({
      name: 'Mat_Tire_Rubber',
      color: 0x12151c,
      bumpMap: isSuv ? tex.suvTread : tex.sportTread,
      bumpScale: isSuv ? 0.026 : 0.018,
      metalness: 0.04,
      roughness: 0.85
    }),
    rotor: new THREE.MeshStandardMaterial({
      name: 'Mat_Brake_Rotor',
      map: tex.rotorTex,
      metalness: 0.84,
      roughness: 0.28
    }),
    caliper: new THREE.MeshPhysicalMaterial({
      name: `Mat_Caliper_${profile.id}`,
      color: caliperHex,
      emissive: (caliperHex === 0xef162e) ? 0x45040c : 0x000000,
      metalness: 0.28,
      roughness: 0.26,
      clearcoat: 0.85
    }),
    suspensionSpring: new THREE.MeshStandardMaterial({
      name: 'Mat_Coilover_Spring',
      color: profile.springHex ?? 0xeab308,
      metalness: 0.55,
      roughness: 0.28
    }),
    engineBlock: new THREE.MeshStandardMaterial({
      name: 'Mat_Engine_Aluminum',
      color: 0x94a3b8,
      metalness: 0.82,
      roughness: 0.36
    }),
    engineDark: new THREE.MeshStandardMaterial({
      name: 'Mat_Engine_Cast_Iron',
      color: 0x222834,
      metalness: 0.65,
      roughness: 0.58
    }),
    valveCover: new THREE.MeshPhysicalMaterial({
      name: `Mat_Valve_Cover_${profile.id}`,
      color: valveHex,
      metalness: 0.55,
      roughness: 0.32,
      clearcoat: 0.4
    }),
    exhaustPipe: new THREE.MeshStandardMaterial({
      name: 'Mat_Exhaust_Stainless',
      color: 0xb68d68,
      metalness: 0.88,
      roughness: 0.25
    }),
    hoseBlue: new THREE.MeshStandardMaterial({
      name: 'Mat_Silicone_Hose',
      color: 0x1d4ed8,
      metalness: 0.1,
      roughness: 0.45
    }),
    ecuGlow: new THREE.MeshBasicMaterial({ name: 'Mat_ECU_Telemetry', color: 0x22d3ee }),
    plateLight: new THREE.MeshStandardMaterial({
      name: 'Mat_License_Plate',
      color: 0xf1f5f9,
      metalness: 0.1,
      roughness: 0.45
    }),
    headlight: new THREE.MeshStandardMaterial({
      name: 'Mat_Headlight_LED_Emissive',
      color: 0x1e293b,
      emissive: 0xf8fafc,
      emissiveIntensity: 2.6,
      metalness: 0.35,
      roughness: 0.06,
      envMapIntensity: 1.6
    }),
    drl: new THREE.MeshStandardMaterial({
      name: 'Mat_DRL_Emissive',
      color: 0x1e293b,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
      metalness: 0.25,
      roughness: 0.12
    }),
    taillight: new THREE.MeshStandardMaterial({
      name: 'Mat_Taillight_Emissive',
      color: 0x38050a,
      emissive: 0xff1e38,
      emissiveIntensity: 1.35,
      metalness: 0.2,
      roughness: 0.12
    }),
    brakeLight: new THREE.MeshStandardMaterial({
      name: 'Mat_Brake_CHMSL_Emissive',
      color: 0x2a0308,
      emissive: 0xff1126,
      emissiveIntensity: 0.0,
      metalness: 0.2,
      roughness: 0.16
    }),
    amber: new THREE.MeshStandardMaterial({
      name: 'Mat_Amber_Signal',
      color: 0xd97706,
      emissive: 0xffa329,
      emissiveIntensity: 0.85,
      roughness: 0.22
    })
  };
}
