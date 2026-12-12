// js/tokyo_track_3d.js — Multi-Layer Parallax Tokyo Night Shuto Expressway (Zero Static Image Backgrounds)
import * as THREE from 'three';

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  return c;
}

function makeWetAsphaltTexture() {
  const c = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0e131e';
    ctx.fillRect(0, 0, w, h);

    // Fine mineral asphalt grain
    for (let i = 0; i < 8500; i++) {
      const gx = (i * 73 + 19) % w;
      const gy = (i * 137 + 41) % h;
      const v = 13 + (i % 22);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 12})`;
      ctx.fillRect(gx, gy, 2, 2);
    }

    // Subtle dark wet tire grooves per lane
    for (const cx of [w * 0.28, w * 0.72]) {
      const g = ctx.createLinearGradient(cx - 58, 0, cx + 58, 0);
      g.addColorStop(0, 'rgba(6,8,14,0)');
      g.addColorStop(0.5, 'rgba(4,6,10,0.62)');
      g.addColorStop(1, 'rgba(6,8,14,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 58, 0, 116, h);
    }

    // Yellow Shuto Expressway outer boundary lines
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 0, 10, h);
    ctx.fillRect(w - 28, 0, 10, h);

    // Crisp white dashed lane divider markings
    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    for (let y = 12; y < h; y += 64) {
      ctx.fillRect(w / 2 - 5, y, 10, 36);
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 82);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyGradientTexture() {
  const c = makeCanvas(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#020510');
    g.addColorStop(0.42, '#091229');
    g.addColorStop(0.75, '#191d42');
    g.addColorStop(0.92, '#3b1d4a');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Soft city atmospheric light pollution band
    const glow = ctx.createLinearGradient(0, h * 0.7, 0, h);
    glow.addColorStop(0, 'rgba(56,189,248,0)');
    glow.addColorStop(0.5, 'rgba(236,72,153,0.16)');
    glow.addColorStop(1, 'rgba(56,189,248,0.12)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWispyCloudTexture() {
  const c = makeCanvas(512, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const cx = (i * 41 + 35) % w;
      const cy = h * 0.45 + Math.sin(i * 1.4) * 18;
      const rx = 55 + (i % 4) * 28;
      const ry = 10 + (i % 3) * 6;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      g.addColorStop(0, 'rgba(148, 163, 184, 0.24)');
      g.addColorStop(0.55, 'rgba(99, 102, 241, 0.10)');
      g.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOfficeWindowTexture(seedOffset = 0, palette = 'mixed', repeatX = 1, repeatY = 1) {
  const c = makeCanvas(512, 1024, (ctx, w, h) => {
    // Sleek dark Tokyo skyscraper curtain-wall glass facade
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#030712');
    bg.addColorStop(0.5, '#070f20');
    bg.addColorStop(1, '#040814');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const hash2D = (ix, iy) => {
      const v = Math.sin(ix * 127.1 + iy * 311.7 + seedOffset * 74.7) * 43758.5453123;
      return v - Math.floor(v);
    };

    // Architectural glass bays: clean rectangular office suites & dark spandrel bands (zero noisy confetti!)
    const cols = 12;
    const rows = 26;
    const colW = w / cols;
    const rowH = h / rows;

    for (let r = 0; r < rows; r++) {
      // Dark mechanical / refuge floor band every 9 floors
      if (r % 9 === 0) continue;
      // Subtle floor spandrel tint even for unlit glass
      ctx.fillStyle = 'rgba(15, 28, 52, 0.42)';
      ctx.fillRect(4, Math.round(r * rowH + 6), w - 8, Math.round(rowH - 12));

      const floorActive = hash2D(5, r + 41) > 0.38;
      if (!floorActive) continue;

      for (let col = 0; col < cols; col++) {
        // Coherent 2-bay office suites with realistic occupancy (~32% lit)
        const suiteH = hash2D(Math.floor(col / 2), r);
        const paneH = hash2D(col, r);
        if (suiteH * 0.72 + paneH * 0.28 < 0.66) continue;

        if (palette === 'warm') {
          ctx.fillStyle = paneH > 0.65 ? '#fef08a' : paneH > 0.30 ? '#fcd34d' : '#f59e0b';
        } else if (palette === 'cyan') {
          ctx.fillStyle = paneH > 0.70 ? '#e0f2fe' : paneH > 0.32 ? '#7dd3fc' : '#38bdf8';
        } else {
          ctx.fillStyle = paneH > 0.70 ? '#fef3c7' : paneH > 0.36 ? '#bae6fd' : '#e2e8f0';
        }
        const px = Math.round(col * colW + 6);
        const py = Math.round(r * rowH + 8);
        ctx.fillRect(px, py, Math.max(8, Math.floor(colW - 12)), Math.max(8, Math.floor(rowH - 16)));
      }
    }

    // Crisp architectural vertical mullions & dark horizontal floor slabs
    ctx.fillStyle = '#020612';
    for (let r = 0; r <= rows; r++) ctx.fillRect(0, Math.round(r * rowH), w, 6);
    for (let col = 0; col <= cols; col++) ctx.fillRect(Math.round(col * colW), 0, 5, h);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNeonBillboardTexture(mainText, subText, neonColor = '#38bdf8', bgHex = '#040918') {
  const c = makeCanvas(512, 192, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = neonColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#f8fafc';
    ctx.shadowColor = neonColor;
    ctx.shadowBlur = 22;
    ctx.font = '900 68px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mainText, w / 2, h * 0.44);

    if (subText) {
      ctx.shadowBlur = 10;
      ctx.fillStyle = neonColor;
      ctx.font = 'bold 28px monospace';
      ctx.fillText(subText, w / 2, h * 0.78);
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWetReflectionStreakTexture(rgbaInner, rgbaOuter) {
  const c = makeCanvas(64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, rgbaOuter);
    g.addColorStop(0.5, rgbaInner);
    g.addColorStop(1, rgbaOuter);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckerTexture() {
  const c = makeCanvas(256, 64, (ctx, w, h) => {
    const sq = 16;
    for (let y = 0; y < h; y += sq) {
      for (let x = 0; x < w; x += sq) {
        ctx.fillStyle = ((x / sq + y / sq) % 2) === 0 ? '#0f172a' : '#f8fafc';
        ctx.fillRect(x, y, sq, sq);
      }
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildTokyoTowerOpenLattice() {
  const grp = new THREE.Group();
  grp.name = 'Landmark_Tokyo_Tower';

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff6b2b,
    emissive: 0xf97316,
    emissiveIntensity: 1.15,
    metalness: 0.25,
    roughness: 0.35,
    fog: false
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.85,
    metalness: 0.2,
    roughness: 0.4,
    fog: false
  });
  const glowDeckMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2238, fog: false });

  const segs = [
    { y0: 0,  y1: 24, w0: 9.8, w1: 5.8, mat: orangeMat },
    { y0: 24, y1: 48, w0: 5.8, w1: 3.4, mat: whiteMat },
    { y0: 48, y1: 72, w0: 3.4, w1: 2.0, mat: orangeMat },
    { y0: 72, y1: 94, w0: 2.0, w1: 1.2, mat: whiteMat },
    { y0: 94, y1: 116, w0: 1.2, w1: 0.6, mat: orangeMat }
  ];

  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const upVec = new THREE.Vector3(0, 1, 0);
  const addStrut = (p0, p1, r0, r1, mat) => {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, dir.length(), 6), mat);
    strut.position.copy(p0).addScaledVector(dir, 0.5);
    strut.quaternion.setFromUnitVectors(upVec, dir.normalize());
    grp.add(strut);
  };

  segs.forEach((s) => {
    const midY = (s.y0 + s.y1) / 2;
    const midW = (s.w0 + s.w1) * 0.5;
    corners.forEach(([cx, cz]) => {
      addStrut(new THREE.Vector3(cx * s.w0, s.y0, cz * s.w0), new THREE.Vector3(cx * s.w1, s.y1, cz * s.w1), 0.52, 0.40, s.mat);
    });

    // Diagonal X cross-bracing on all 4 truss faces (signature open steel lattice!)
    for (const faceSign of [-1, 1]) {
      // -X / +X faces (facing camera directly!)
      addStrut(new THREE.Vector3(faceSign * s.w0, s.y0, -s.w0), new THREE.Vector3(faceSign * s.w1, s.y1, s.w1), 0.24, 0.20, s.mat);
      addStrut(new THREE.Vector3(faceSign * s.w0, s.y0, s.w0), new THREE.Vector3(faceSign * s.w1, s.y1, -s.w1), 0.24, 0.20, s.mat);
      // -Z / +Z faces
      addStrut(new THREE.Vector3(-s.w0, s.y0, faceSign * s.w0), new THREE.Vector3(s.w1, s.y1, faceSign * s.w1), 0.24, 0.20, s.mat);
      addStrut(new THREE.Vector3(s.w0, s.y0, faceSign * s.w0), new THREE.Vector3(-s.w1, s.y1, faceSign * s.w1), 0.24, 0.20, s.mat);
    }

    for (const [ry, rw] of [[s.y1, s.w1], [midY, midW]]) {
      const ringW = rw * 2;
      for (const side of [-1, 1]) {
        const bz = new THREE.Mesh(new THREE.BoxGeometry(ringW, 0.44, 0.40), s.mat);
        bz.position.set(0, ry, side * rw);
        grp.add(bz);
        const bx = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.44, ringW), s.mat);
        bx.position.set(side * rw, ry, 0);
        grp.add(bx);
      }
    }
  });

  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 7.2), glowDeckMat);
  mainDeck.position.y = 49;
  grp.add(mainDeck);

  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.1, 3.4), glowDeckMat);
  topDeck.position.y = 89;
  grp.add(topDeck);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.46, 16, 8), whiteMat);
  spire.position.y = 123;
  grp.add(spire);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10), beaconMat);
  beacon.position.y = 131.5;
  grp.add(beacon);

  return { group: grp, beaconMat, orangeMat, glowDeckMat };
}

function buildChristmasTree3D() {
  const grp = new THREE.Group();
  grp.name = 'Drag_Christmas_Tree_3D';

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.1, 10), metalMat);
  pole.position.y = 1.55;
  grp.add(pole);

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.55, 0.38), metalMat);
  box.position.y = 2.15;
  grp.add(box);

  const offMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
  const specs = [
    { key: 'pre', y: 3.16, color: 0xf8fafc, r: 0.085 },
    { key: 'stg', y: 2.90, color: 0xe2e8f0, r: 0.085 },
    { key: 'a1',  y: 2.58, color: 0xfacc15, r: 0.105 },
    { key: 'a2',  y: 2.26, color: 0xfacc15, r: 0.105 },
    { key: 'a3',  y: 1.94, color: 0xfacc15, r: 0.105 },
    { key: 'go',  y: 1.58, color: 0x22c55e, r: 0.105 },
    { key: 'red', y: 1.22, color: 0xef4444, r: 0.105 }
  ];

  const bulbs = {};
  specs.forEach((s) => {
    const matOn = new THREE.MeshBasicMaterial({ color: s.color });
    // Bulbs placed on -Z (rear), +Z (front), and -X (facing Side View Cinematic!)
    const positions = [[0, s.y, -0.20], [0, s.y, 0.20], [-0.22, s.y, 0]];
    const meshes = positions.map((pos) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(s.r, 10, 10), offMat);
      m.position.set(...pos);
      grp.add(m);
      return m;
    });
    bulbs[s.key] = { meshes, matOn, matOff: offMat };
  });

  function setStage(stage, falseStart = false, preLit = true, stgLit = false) {
    bulbs.pre.meshes.forEach((m) => { m.material = (preLit || stage >= 1) ? bulbs.pre.matOn : bulbs.pre.matOff; });
    bulbs.stg.meshes.forEach((m) => { m.material = (stgLit || stage >= 1) ? bulbs.stg.matOn : bulbs.stg.matOff; });
    bulbs.a1.meshes.forEach((m) => { m.material = stage >= 1 ? bulbs.a1.matOn : bulbs.a1.matOff; });
    bulbs.a2.meshes.forEach((m) => { m.material = stage >= 2 ? bulbs.a2.matOn : bulbs.a2.matOff; });
    bulbs.a3.meshes.forEach((m) => { m.material = stage >= 3 ? bulbs.a3.matOn : bulbs.a3.matOff; });
    bulbs.go.meshes.forEach((m) => { m.material = (stage >= 4 && !falseStart) ? bulbs.go.matOn : bulbs.go.matOff; });
    bulbs.red.meshes.forEach((m) => { m.material = falseStart ? bulbs.red.matOn : bulbs.red.matOff; });
  }

  setStage(0, false, true, false);
  return { group: grp, setStage };
}

export function buildTokyoNightTrack(scene) {
  const root = new THREE.Group();
  root.name = 'Tokyo_Shuto_MultiLayer_World';
  const disposableTextures = [];
  const animatedBillboards = [];
  const cityLightClusters = [];

  // =========================================================================
  // LAYER 0: SKY / MOON / DRIFTING WISPY CLOUDS (skyGroup, followZ = 0.96)
  // =========================================================================
  const skyGroup = new THREE.Group();
  skyGroup.name = 'Layer_Sky_Clouds_Moon';

  const skyTex = makeSkyGradientTexture();
  disposableTextures.push(skyTex);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.CylinderGeometry(240, 240, 260, 28, 1, true), skyMat);
  skyDome.position.set(0, 75, 180);
  skyGroup.add(skyDome);

  // Full/Crescent Moon visible cleanly in +X/+Z sky
  const moonHaloTex = makeWetReflectionStreakTexture('rgba(224,242,254,0.45)', 'rgba(224,242,254,0)');
  disposableTextures.push(moonHaloTex);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(5.0, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, fog: false })
  );
  moon.position.set(148, 39, 96);
  skyGroup.add(moon);

  // Soft moon glow halo
  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(13.5, 24),
    new THREE.MeshBasicMaterial({ map: moonHaloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  moonHalo.position.set(146, 39, 96);
  moonHalo.rotation.y = -Math.PI / 2;
  skyGroup.add(moonHalo);

  // Thin drifting cloud strips in night sky
  const cloudTex = makeWispyCloudTexture();
  disposableTextures.push(cloudTex);
  const cloudMat = new THREE.MeshBasicMaterial({
    map: cloudTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    fog: false,
    side: THREE.DoubleSide
  });
  const cloudStrip = new THREE.Mesh(new THREE.PlaneGeometry(420, 32), cloudMat);
  cloudStrip.position.set(132, 34, 65);
  cloudStrip.rotation.y = -Math.PI / 2;
  skyGroup.add(cloudStrip);

  const cloudStripHigh = new THREE.Mesh(new THREE.PlaneGeometry(420, 26), cloudMat);
  cloudStripHigh.position.set(134, 46, 85);
  cloudStripHigh.rotation.y = -Math.PI / 2;
  skyGroup.add(cloudStripHigh);

  const cloudStripFwd = new THREE.Mesh(new THREE.PlaneGeometry(340, 34), cloudMat);
  cloudStripFwd.position.set(0, 44, 240);
  skyGroup.add(cloudStripFwd);

  root.add(skyGroup);

  // =========================================================================
  // LAYER 1: FAR TOKYO TOWER + VARIED-HEIGHT SKYSCRAPERS (farGroup, followZ = 0.85)
  // =========================================================================
  const farGroup = new THREE.Group();
  farGroup.name = 'Layer_Far_Skyline_TokyoTower';

  const winTexA = makeOfficeWindowTexture(1, 'cyan');
  const winTexB = makeOfficeWindowTexture(7, 'warm');
  disposableTextures.push(winTexA, winTexB);

  const farMatA = new THREE.MeshStandardMaterial({
    color: 0x091020, emissive: 0xffffff, emissiveMap: winTexA, emissiveIntensity: 0.78, roughness: 0.42, metalness: 0.52, fog: false
  });
  const farMatB = new THREE.MeshStandardMaterial({
    color: 0x0b1120, emissive: 0xffffff, emissiveMap: winTexB, emissiveIntensity: 0.72, roughness: 0.42, metalness: 0.52, fog: false
  });
  cityLightClusters.push(
    { mat: farMatA, base: 0.78, amp: 0.16, speed: 1.3, phase: 0 },
    { mat: farMatB, base: 0.72, amp: 0.18, speed: 0.9, phase: 1.7 }
  );

  const dummy = new THREE.Object3D();
  const farInstA = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), farMatA, 28);
  const farInstB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), farMatB, 28);
  let fAi = 0, fBi = 0;
  for (let i = 0; i < 56; i++) {
    const z = -85 + i * 8.4;
    const seed = Math.abs(Math.sin(i * 19.31));
    // Leave wide panoramic valley z = 8..76 so Tokyo Tower + Moon + clouds shine completely unobstructed!
    const inVistaGap = z > 8 && z < 76;
    const distX = inVistaGap ? 178 : (86 + (seed * 42));
    const bw = 10 + (seed * 9);
    const bd = 9 + ((seed * 5) % 8);
    // Low silhouettes inside vista valley; varied 18..40m Shinjuku skyline outside
    const bh = inVistaGap ? 7 : (18 + ((seed * 53) % 23));
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(bw, bh, bd);
    dummy.position.set(distX, bh / 2 - 4, z);
    dummy.updateMatrix();
    if (i % 2 === 0 && fAi < 28) farInstA.setMatrixAt(fAi++, dummy.matrix);
    else if (fBi < 28) farInstB.setMatrixAt(fBi++, dummy.matrix);
  }
  farGroup.add(farInstA, farInstB);

  // Far horizon skyscrapers ahead (+Z) for Chase & Arcade views
  const fwdFarInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), farMatA, 14);
  for (let i = 0; i < 14; i++) {
    const x = -110 + i * 16;
    const bh = 28 + ((i * 23) % 44);
    dummy.scale.set(12, bh, 12);
    dummy.position.set(x, bh / 2 - 4, 240 + (i % 3) * 14);
    dummy.updateMatrix();
    fwdFarInst.setMatrixAt(i, dummy.matrix);
  }
  farGroup.add(fwdFarInst);

  // Open-Lattice Tokyo Tower rising heroically above elevated highway into night sky!
  const tower = buildTokyoTowerOpenLattice();
  tower.group.scale.setScalar(0.28);
  tower.group.position.set(76, 3.2, 42);
  farGroup.add(tower.group);

  root.add(farGroup);

  // =========================================================================
  // LAYER 2: MID ELEVATED HIGHWAYS, OVERPASSES & TRAFFIC GLOWS (midGroup, followZ = 0.38)
  // =========================================================================
  const midGroup = new THREE.Group();
  midGroup.name = 'Layer_Mid_Viaducts_Offices';

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.2 });
  // Elevated Multi-Tier Expressways (Jembatan Layang & Jalan Tol Bertingkat) on +X background
  [
    { x: 28, y: 5.2, w: 5.8, neon: 0x38bdf8 },
    { x: 44, y: 8.5, w: 6.2, neon: 0xec4899 }
  ].forEach((tier) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(tier.w, 0.78, 460), concreteMat);
    deck.position.set(tier.x, tier.y, 160);
    midGroup.add(deck);

    const railEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.36, 460),
      new THREE.MeshBasicMaterial({ color: tier.neon })
    );
    railEdge.position.set(tier.x - tier.w / 2, tier.y + 0.52, 160);
    midGroup.add(railEdge);

    for (let pz = -40; pz <= 360; pz += 32) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.3, tier.y + 4, 1.5), concreteMat);
      pier.position.set(tier.x, (tier.y - 4) / 2, pz);
      midGroup.add(pier);
    }
  });

  // Animated traffic tail/headlight streaks cruising on upper flyover tiers
  const flyoverCars = [];
  const carLightGeo = new THREE.BoxGeometry(0.35, 0.22, 1.8);
  const redTrafficMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const whiteTrafficMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  for (let i = 0; i < 16; i++) {
    const isUpper = i % 2 === 1;
    const m = new THREE.Mesh(carLightGeo, isUpper ? whiteTrafficMat : redTrafficMat);
    const z0 = -20 + i * 24;
    m.position.set(isUpper ? 42.2 : 26.4, isUpper ? 9.3 : 6.0, z0);
    midGroup.add(m);
    flyoverCars.push({ mesh: m, dir: isUpper ? -1 : 1, speed: isUpper ? 26 : 20, z0 });
  }

  // Mid-distance Office Buildings kept low inside Tokyo Tower vista so full lattice shows!
  const winTexMixed = makeOfficeWindowTexture(11, 'mixed', 0.9, 0.72);
  disposableTextures.push(winTexMixed);
  const midOffMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220, emissive: 0xffffff, emissiveMap: winTexMixed, emissiveIntensity: 0.78, roughness: 0.42, metalness: 0.48
  });
  cityLightClusters.push({ mat: midOffMat, base: 0.78, amp: 0.18, speed: 1.6, phase: 0.8 });

  const midInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), midOffMat, 26);
  for (let i = 0; i < 26; i++) {
    const z = -40 + i * 16;
    const seed = Math.abs(Math.sin(i * 41.7));
    const bh = (z > 6 && z < 66) ? 5.0 : (11 + (seed * 12));
    const dx = 48 + (i % 3) * 8;
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(8 + (seed * 5), bh, 9 + (seed * 4));
    dummy.position.set(dx, bh / 2 - 2, z);
    dummy.updateMatrix();
    midInst.setMatrixAt(i, dummy.matrix);
  }
  midGroup.add(midInst);
  root.add(midGroup);

  // =========================================================================
  // LAYER 3: NEAR 1:1 TRACK 402M, GUARDRAILS, LAMPS, GANTRIES & NEON BILLBOARDS
  // =========================================================================
  // Reflective dark wet-look Shuto Expressway surface
  const asphaltTex = makeWetAsphaltTexture();
  disposableTextures.push(asphaltTex);
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    map: asphaltTex,
    metalness: 0.62,
    roughness: 0.18,
    envMapIntensity: 1.45
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 520), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, 230);
  root.add(road);

  // Elevated highway viaduct side curb & below dark city sea/ground
  const underDeck = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.5, 520), concreteMat);
  underDeck.position.set(0, -0.76, 230);
  root.add(underDeck);

  const cityGround = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 720),
    new THREE.MeshStandardMaterial({ color: 0x03060f, roughness: 0.92 })
  );
  cityGround.rotation.x = -Math.PI / 2;
  cityGround.position.set(0, -2.5, 230);
  root.add(cityGround);

  // Right (+X) Far Barrier Wall + Guardrail + Neon Accent Strip (never blocks camera!)
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x263144, roughness: 0.62, metalness: 0.25 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.28 });
  const cyanStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const pinkStripMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });

  const farWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.92, 520), barrierMat);
  farWall.position.set(6.35, 0.46, 230);
  root.add(farWall);

  const farRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 520), railMat);
  farRail.position.set(6.08, 0.62, 230);
  root.add(farRail);

  const farNeon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 520), cyanStripMat);
  farNeon.position.set(6.10, 0.92, 230);
  root.add(farNeon);

  // Left (-X) Near Low Curb + Slim Guardrail (keeps Side View Cinematic wheels 100% unobstructed!)
  const nearCurb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 520), barrierMat);
  nearCurb.position.set(-6.32, 0.09, 230);
  root.add(nearCurb);

  const nearNeon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 520), pinkStripMat);
  nearNeon.position.set(-6.12, 0.20, 230);
  root.add(nearNeon);

  // Road Cat-Eye Reflectors
  const studsInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.03, 0.22), cyanStripMat, 128);
  for (let i = 0; i < 64; i++) {
    const z = -16 + i * 7.5;
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(-5.65, 0.015, z);
    dummy.updateMatrix();
    studsInst.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(5.65, 0.015, z);
    dummy.updateMatrix();
    studsInst.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  root.add(studsInst);

  // Street Lighting along the Far Side (+X = +6.55) + Wet Road Light Pools + Neon Wet Road Reflections
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.34 });
  const lampHeadMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const lampCount = 24;
  const polesInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 7.6, 8), poleMat, lampCount);
  const armsInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.0, 0.1, 0.1), poleMat, lampCount);
  const headsInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.12, 0.32), lampHeadMat, lampCount);
  const warmPoolMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.18, depthWrite: false });
  const poolsInst = new THREE.InstancedMesh(new THREE.CircleGeometry(2.8, 16), warmPoolMat, lampCount);

  for (let i = 0; i < lampCount; i++) {
    const z = -4 + i * 22;
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(6.55, 3.8, z);
    dummy.updateMatrix();
    polesInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(5.6, 7.55, z);
    dummy.updateMatrix();
    armsInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(4.8, 7.45, z);
    dummy.updateMatrix();
    headsInst.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.position.set(4.4, 0.014, z);
    dummy.updateMatrix();
    poolsInst.setMatrixAt(i, dummy.matrix);
  }
  root.add(polesInst, armsInst, headsInst, poolsInst);

  // Near compact roadside office buildings (3-story scale UV & placed outside z = 10..62 vista)
  const nearWinTex = makeOfficeWindowTexture(19, 'mixed', 0.85, 0.35);
  disposableTextures.push(nearWinTex);
  const nearOffMat = new THREE.MeshStandardMaterial({
    color: 0x0b1222, emissive: 0xffffff, emissiveMap: nearWinTex, emissiveIntensity: 0.72, roughness: 0.38, metalness: 0.45
  });
  for (let i = 0; i < 12; i++) {
    const z = i === 0 ? -16 : (34 + i * 36);
    const bh = 5.5 + (i % 3) * 1.8;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(5.5, bh, 11), nearOffMat);
    bldg.position.set(17.5, bh / 2 - 1.5, z);
    root.add(bldg);
  }

  // Required Billboards: 日本, DRAG RACING, JDM, TOKYO (positioned strictly in sightline gaps so zero lamp/tree overlap!)
  const billboardSpecs = [
    { z: 13.5, x: 11.4, y: 4.8, top: '日本',         sub: 'SHUTO EXPRESSWAY', colors: ['#38bdf8', '#f472b6'] },
    { z: 27.5, x: 12.2, y: 7.4, top: 'DRAG RACING',  sub: '402 METER BATTLE', colors: ['#facc15', '#ef4444'] },
    { z: 37.5, x: 11.4, y: 4.6, top: 'JDM',          sub: 'TOKYO WANGAN CLUB', colors: ['#ec4899', '#38bdf8'] },
    { z: 56.5, x: 12.2, y: 7.0, top: 'TOKYO',        sub: 'SHINJUKU NIGHT',   colors: ['#22c55e', '#38bdf8'] },
    { z: 96,   x: 11.5, y: 5.5, top: '日本 • JDM',   sub: 'SHUTO EXPRESS',    colors: ['#38bdf8', '#facc15'] },
    { z: 158,  x: 11.5, y: 6.2, top: 'DRAG RACING',  sub: 'TURBO PMKR SPEC',  colors: ['#f97316', '#f472b6'] },
    { z: 228,  x: 11.5, y: 5.8, top: 'JDM',          sub: 'WANGAN NIGHT 402', colors: ['#22c55e', '#ec4899'] },
    { z: 306,  x: 11.5, y: 6.2, top: 'TOKYO',        sub: 'FINAL APPROACH',   colors: ['#38bdf8', '#facc15'] },
    { z: 372,  x: 11.5, y: 5.8, top: 'DRAG RACING',  sub: 'TOKYO 402M FINISH', colors: ['#22c55e', '#38bdf8'] }
  ];

  const cyanReflectTex = makeWetReflectionStreakTexture('rgba(56,189,248,0.22)', 'rgba(56,189,248,0)');
  const pinkReflectTex = makeWetReflectionStreakTexture('rgba(236,72,153,0.20)', 'rgba(236,72,153,0)');
  disposableTextures.push(cyanReflectTex, pinkReflectTex);

  billboardSpecs.forEach((bb, idx) => {
    const texA = makeNeonBillboardTexture(bb.top, bb.sub, bb.colors[0]);
    const texB = makeNeonBillboardTexture(bb.top, bb.sub, bb.colors[1]);
    disposableTextures.push(texA, texB);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 8.8), poleMat);
    frame.position.set(bb.x, bb.y, bb.z);
    root.add(frame);

    // Support column tucked cleanly behind the signboard so zero text is ever occluded!
    const legH = Math.max(2.0, bb.y - 0.1);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, legH, 0.55), poleMat);
    leg.position.set(bb.x + 0.40, legH / 2 - 1.5, bb.z);
    root.add(leg);

    const mat = new THREE.MeshBasicMaterial({ map: texA, side: THREE.DoubleSide });
    // Side-view facing face (-X normal facing Side Camera!)
    const faceSide = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.9), mat);
    faceSide.position.set(bb.x - 0.22, bb.y, bb.z);
    faceSide.rotation.y = -Math.PI / 2;
    root.add(faceSide);

    // Wet-road vertical neon reflection stripe shimmering under each billboard!
    const reflMat = new THREE.MeshBasicMaterial({
      map: idx % 2 === 0 ? cyanReflectTex : pinkReflectTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const roadRefl = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 7.6), reflMat);
    roadRefl.rotation.x = -Math.PI / 2;
    roadRefl.position.set(1.2, 0.016, bb.z);
    root.add(roadRefl);

    animatedBillboards.push({ mat, texA, texB, reflMat, phase: idx * 1.15 });
  });

  // Overhead Expressway Gantries (visible in Chase & Arcade + crosses over Side View track!)
  [
    { z: 58,  top: '首都高 • TOKYO',  sub: 'WANGAN 402M',      col: '#38bdf8' },
    { z: 201, top: '201M • 1/8 MILE', sub: 'SPLIT CHECKPOINT', col: '#facc15' },
    { z: 315, top: '日本 • JDM SPEC', sub: 'FULL THROTTLE',    col: '#ec4899' }
  ].forEach((g) => {
    const truss = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.42, 0.42), poleMat);
    truss.position.set(0, 6.2, g.z);
    root.add(truss);
    const farLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), poleMat);
    farLeg.position.set(6.5, 3.2, g.z);
    root.add(farLeg);
    // Thin near leg outside side-view camera rail
    const nearLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.4, 0.24), poleMat);
    nearLeg.position.set(-6.5, 3.2, g.z);
    root.add(nearLeg);

    const gTex = makeNeonBillboardTexture(g.top, g.sub, g.col, '#030816');
    disposableTextures.push(gTex);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.2), new THREE.MeshBasicMaterial({ map: gTex, side: THREE.DoubleSide }));
    board.position.set(0, 5.9, g.z - 0.25);
    board.rotation.y = Math.PI;
    root.add(board);
  });

  // Burnout Box Pad (z = -2.2..0.9), Pre-Stage Stripe (1.6m), Start Line (2.2m), Finish Line (402m)
  const waterBox = new THREE.Mesh(
    new THREE.PlaneGeometry(10.6, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x071226, roughness: 0.08, metalness: 0.78 })
  );
  waterBox.rotation.x = -Math.PI / 2;
  waterBox.position.set(0, 0.014, -0.8);
  root.add(waterBox);

  const preStageLine = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 0.16), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  preStageLine.rotation.x = -Math.PI / 2;
  preStageLine.position.set(0, 0.017, 1.45);
  root.add(preStageLine);

  const startLine = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 0.68), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  startLine.rotation.x = -Math.PI / 2;
  startLine.position.set(0, 0.018, 2.2);
  root.add(startLine);

  const checkerTex = makeCheckerTexture();
  disposableTextures.push(checkerTex);
  const finishLine = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 2.4), new THREE.MeshBasicMaterial({ map: checkerTex }));
  finishLine.rotation.x = -Math.PI / 2;
  finishLine.position.set(0, 0.019, 402);
  root.add(finishLine);

  const archTruss = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.55, 0.55), poleMat);
  archTruss.position.set(0, 6.5, 402);
  root.add(archTruss);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.7, 0.36), poleMat);
    leg.position.set(side * 6.5, 3.35, 402);
    root.add(leg);
  }
  const finTex = makeNeonBillboardTexture('FINISH • 402M', 'CHECKERED TOKYO BAY', '#22c55e', '#04120c');
  disposableTextures.push(finTex);
  const finBoard = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.4), new THREE.MeshBasicMaterial({ map: finTex, side: THREE.DoubleSide }));
  finBoard.position.set(0, 6.1, 401.6);
  finBoard.rotation.y = Math.PI;
  root.add(finBoard);

  // Side-facing Finish Flag Sign visible cleanly during Side View Slow-Mo Finish!
  const finSideBoard = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.1), new THREE.MeshBasicMaterial({ map: finTex, side: THREE.DoubleSide }));
  finSideBoard.position.set(6.4, 4.8, 402);
  finSideBoard.rotation.y = -Math.PI / 2;
  root.add(finSideBoard);

  // Interactive 3D Christmas Tree
  const christmasTree = buildChristmasTree3D();
  christmasTree.group.position.set(0, 0, 4.4);
  root.add(christmasTree.group);

  scene.add(root);

  let animClock = 0;
  return {
    root,
    setTreeStage: christmasTree.setStage,
    setWetSurface(isWet) {
      roadMat.roughness = isWet ? 0.14 : 0.30;
      roadMat.metalness = isWet ? 0.68 : 0.44;
      animatedBillboards.forEach((b) => { b.reflMat.opacity = isWet ? 0.85 : 0.35; });
    },
    updateEnvironment(playerZ, dt) {
      animClock += dt;

      // Multi-layer depth parallax relative to player distance (0..402m):
      // Sky/Moon/Clouds barely shift (0.96x follow = 4% relative drift)
      skyGroup.position.z = playerZ * 0.96;
      cloudStrip.position.x = 130;
      cloudStrip.material.map.offset.x = (animClock * 0.015) % 1;

      // Far skyscrapers + Tokyo Tower move slower than mid viaducts & foreground track (0.85x follow)
      farGroup.position.z = playerZ * 0.85;

      // Mid elevated viaducts & office buildings (0.38x follow)
      midGroup.position.z = playerZ * 0.38;

      // Animated flyover traffic lights gliding along elevated Shuto Expressway
      flyoverCars.forEach((fc) => {
        fc.mesh.position.z += fc.dir * fc.speed * dt;
        if (fc.mesh.position.z > 390) fc.mesh.position.z = -50;
        if (fc.mesh.position.z < -50) fc.mesh.position.z = 390;
      });

      // Animated neon billboards alternating lighting & glow pulses
      animatedBillboards.forEach((b) => {
        const swap = Math.floor((animClock * 0.8 + b.phase) % 2) === 0;
        const targetTex = swap ? b.texA : b.texB;
        if (b.mat.map !== targetTex) {
          b.mat.map = targetTex;
          b.mat.needsUpdate = true;
        }
        const pulse = 0.78 + 0.22 * Math.sin(animClock * 3.8 + b.phase);
        b.mat.color.setScalar(pulse);
      });

      // City window intensity shimmer + Tokyo Tower aviation beacon blink
      cityLightClusters.forEach((cl) => {
        cl.mat.emissiveIntensity = cl.base + Math.sin(animClock * cl.speed + cl.phase) * cl.amp;
      });
      tower.beaconMat.color.setHex(Math.sin(animClock * 4.2) > 0 ? 0xff2238 : 0x58111a);
      tower.orangeMat.emissiveIntensity = 0.88 + 0.14 * Math.sin(animClock * 1.5);
    },
    dispose() {
      disposableTextures.forEach((t) => t.dispose());
    }
  };
}
