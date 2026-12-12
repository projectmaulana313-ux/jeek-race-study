// js/car_renderer_3d.js — Unified Three.js ESM PBR Studio Viewer (Six STD Cars + JDM Pro + PMKR Mods + GLB Export)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createStudioEnvMap } from './pbr_assets.js';
import { buildVehicle3D, disposeVehicleGroup } from './vehicles_3d_builder.js';
import { buildTokyoNightTrack } from './tokyo_track_3d.js';

const CAMERA_PRESETS = {
  front34: { pos: [4.8, 2.05, 5.2], target: [0, 0.72, 0] },
  studio:  { pos: [4.8, 2.05, 5.2], target: [0, 0.72, 0] },
  front:   { pos: [0.0, 1.25, 5.6], target: [0, 0.72, 0.4] },
  side:    { pos: [5.8, 1.25, 0.0], target: [0, 0.74, 0] },
  rear:    { pos: [0.0, 1.45, -5.6], target: [0, 0.76, -0.4] },
  rear34:  { pos: [-4.6, 2.0, -5.0], target: [0, 0.72, 0] },
  cabin:   { pos: [1.85, 2.85, 2.15], target: [0, 0.90, 0.05] },
  engine:  { pos: [1.65, 2.05, 3.05], target: [0, 0.76, 1.35] },
  low:     { pos: [4.1, 0.95, 4.4], target: [0, 0.65, 0] }
};

const active3DViewers = new Set();
const activeDragArenas = new Set();
let currentGraphicsQuality = (function () {
  try {
    const saved = JSON.parse(localStorage.getItem('jeek_settings_v1') || '{}');
    if (['low', 'medium', 'high'].includes(saved.quality)) return saved.quality;
  } catch (e) {}
  return 'high';
})();

function setupStudioScene(renderer, scene, isThumb = false) {
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.Fog(0x070b14, 14, 34);

  const envMap = createStudioEnvMap(renderer);
  if (envMap) scene.environment = envMap;

  scene.add(new THREE.HemisphereLight(0xcbe0ff, 0x161f2e, 1.25));

  const key = new THREE.DirectionalLight(0xfff7ed, 2.65);
  key.position.set(5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(isThumb ? 512 : 2048, isThumb ? 512 : 2048);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.bias = -0.0004;
  scene.add(key);
  scene.userData.keyLight = key;

  const rim = new THREE.DirectionalLight(0x38bdf8, 1.75);
  rim.position.set(-6, 4.8, -5);
  scene.add(rim);

  const warm = new THREE.DirectionalLight(0xfbbf24, 0.95);
  warm.position.set(2.5, 3.5, -6);
  scene.add(warm);

  if (!isThumb) {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.28, metalness: 0.52 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(28, 36, 0x264463, 0x162233);
    grid.position.y = 0.003;
    scene.add(grid);
  }

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(3.02, 3.14, 0.08, 64),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.22, metalness: 0.76 })
  );
  plinth.position.y = 0.04;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.05, 0.028, 14, 80),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.082;
  scene.add(ring);
}

export class JeekCar3DViewer {
  constructor(containerEl, opts = {}) {
    this.container = containerEl;
    this.opts = opts;
    this.isThumbnailMode = !!opts.thumbnailMode;
    this.perfEl = opts.perfEl || null;
    this.onHoodChange = typeof opts.onHoodChange === 'function' ? opts.onHoodChange : null;

    this.scene = new THREE.Scene();
    const w = opts.width || (containerEl && containerEl.clientWidth) || 640;
    const h = opts.height || (containerEl && containerEl.clientHeight) || 340;
    this.camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
    this.camera.position.set(...CAMERA_PRESETS.front34.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: this.isThumbnailMode
    });
    this.renderer.setPixelRatio(this.isThumbnailMode ? 1.5 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, this.isThumbnailMode);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    setupStudioScene(this.renderer, this.scene, this.isThumbnailMode);

    if (!this.isThumbnailMode) {
      active3DViewers.add(this);
      this.setQuality(currentGraphicsQuality, false);
    }

    this.currentCarObj = null;
    this.currentCarSpec = null;
    this.currentModsKey = '';
    this.currentPaintHex = '';
    this.hoodOpen = false;
    this.autoRotate = !this.isThumbnailMode;
    this.nightMode = ['malam', 'sore'].includes(document.body?.dataset?.timeSlot || 'malam');
    this.camAnim = null;
    this.lastTime = performance.now();
    this.hudTimer = 0;

    if (!this.isThumbnailMode && containerEl) {
      containerEl.innerHTML = '';
      containerEl.appendChild(this.renderer.domElement);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.065;
      this.controls.autoRotate = this.autoRotate;
      this.controls.autoRotateSpeed = 0.65;
      this.controls.maxPolarAngle = Math.PI * 0.485;
      this.controls.minDistance = 2.5;
      this.controls.maxDistance = 13.5;
      this.controls.target.set(...CAMERA_PRESETS.front34.target);

      window.addEventListener('resize', () => this.resize());
      window.addEventListener('jeek:time-change', (ev) => {
        const slot = ev?.detail?.slot;
        if (slot) this.setNightMode(slot === 'malam' || slot === 'sore');
      });
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.container);
      }

      this.animate(performance.now());
    }
  }

  setNightMode(flag) {
    this.nightMode = !!flag;
    if (this.currentCarObj?.setLightingState) {
      this.currentCarObj.setLightingState({ headlightsOn: this.nightMode, braking: false });
    }
    this.renderer.toneMappingExposure = this.nightMode ? 1.15 : 1.30;
    this.renderOnce();
  }

  setQuality(level = 'high', renderNow = true) {
    if (this.isThumbnailMode) return;
    const lvl = ['low', 'medium', 'high'].includes(level) ? level : 'high';
    this.quality = lvl;
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = lvl === 'low' ? 1 : lvl === 'medium' ? Math.min(rawDpr, 1.35) : Math.min(rawDpr, 2);
    const shadows = lvl !== 'low';
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = shadows;
    if (this.scene?.userData?.keyLight) {
      this.scene.userData.keyLight.castShadow = shadows;
    }
    if (this.container && this.container.clientWidth && this.container.clientHeight) {
      this.renderer.setSize(this.container.clientWidth, this.container.clientHeight, false);
    }
    if (renderNow) this.renderOnce();
  }

  resize() {
    if (this.isThumbnailMode || !this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderOnce();
  }

  setAutoRotate(flag) {
    this.autoRotate = !!flag;
    if (this.controls) this.controls.autoRotate = this.autoRotate;
  }

  setHoodOpen(flag) {
    this.hoodOpen = !!flag;
    if (this.onHoodChange) this.onHoodChange(this.hoodOpen);
  }

  toggleHood() {
    this.setHoodOpen(!this.hoodOpen);
    return this.hoodOpen;
  }

  setCameraPreset(preset = 'front34') {
    const p = CAMERA_PRESETS[preset] || CAMERA_PRESETS.front34;
    if (preset === 'engine' && !this.hoodOpen) {
      this.setHoodOpen(true);
    }
    if (!this.controls) {
      this.camera.position.set(...p.pos);
      this.camera.lookAt(...p.target);
      return;
    }
    this.camAnim = {
      t: 0,
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(...p.pos),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(...p.target)
    };
  }

  updateCar(car, mods = {}, paintHex = null) {
    const color = paintHex || car.defaultColor || '#e2e8f0';
    const modsKey = JSON.stringify({ id: car.id, mods });

    // Fast path: only paint color changed -> update material color in-place cleanly!
    if (this.currentCarObj && this.currentModsKey === modsKey) {
      if (this.currentCarObj.materials?.paint && this.currentPaintHex !== color) {
        this.currentCarObj.materials.paint.color.set(color);
        this.currentPaintHex = color;
        this.renderOnce();
      }
      return;
    }

    if (this.currentCarObj) {
      this.scene.remove(this.currentCarObj.carGroup);
      disposeVehicleGroup(this.currentCarObj.carGroup);
    }

    this.currentCarSpec = car;
    this.currentModsKey = modsKey;
    this.currentPaintHex = color;

    this.currentCarObj = buildVehicle3D(car, color, mods);
    if (this.currentCarObj.setLightingState) {
      this.currentCarObj.setLightingState({ headlightsOn: this.nightMode, braking: false });
    }
    this.currentCarObj.carGroup.position.y = 0.08;
    if (this.hoodOpen && this.currentCarObj.hoodPivot) {
      this.currentCarObj.hoodPivot.rotation.x = -0.74;
    }
    this.scene.add(this.currentCarObj.carGroup);
    this.renderOnce();
  }

  async exportGLB(filename = 'jeek_vehicle_3d.glb') {
    if (!this.currentCarObj) throw new Error('Model 3D belum dimuat.');
    const exporter = new GLTFExporter();
    return new Promise((resolve, reject) => {
      exporter.parse(
        this.currentCarObj.carGroup,
        (result) => {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
          resolve();
        },
        (err) => reject(err),
        { binary: true }
      );
    });
  }

  renderOnce() {
    this.renderer.render(this.scene, this.camera);
    if (this.perfEl) {
      this.perfEl.textContent = `Draw calls: ${this.renderer.info.render.calls} • Triangles: ${this.renderer.info.render.triangles.toLocaleString('id-ID')}`;
    }
  }

  animate(now) {
    requestAnimationFrame((t) => this.animate(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Power-saving optimization for Android & laptops: pause heavy WebGL render when container is hidden
    if (this.container && this.container.offsetParent === null) return;

    if (this.currentCarObj?.hoodPivot) {
      const targetAngle = this.hoodOpen ? -0.74 : 0;
      this.currentCarObj.hoodPivot.rotation.x += (targetAngle - this.currentCarObj.hoodPivot.rotation.x) * Math.min(1, dt * 8);
    }

    if (this.camAnim && this.controls) {
      this.camAnim.t = Math.min(1, this.camAnim.t + dt * 3.4);
      const k = 1 - Math.pow(1 - this.camAnim.t, 3);
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, k);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, k);
      if (this.camAnim.t >= 1) this.camAnim = null;
    }

    if (this.controls) this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.hudTimer += dt;
    if (this.perfEl && this.hudTimer >= 0.35) {
      this.hudTimer = 0;
      this.perfEl.textContent = `Draw calls: ${this.renderer.info.render.calls} • Triangles: ${this.renderer.info.render.triangles.toLocaleString('id-ID')}`;
    }
  }

  static renderShowroomSnapshots(cars) {
    try {
      const offViewer = new JeekCar3DViewer(null, { thumbnailMode: true, width: 460, height: 220 });
      offViewer.camera.position.set(4.65, 1.88, 4.95);
      offViewer.camera.lookAt(0, 0.72, 0);
      const map = {};
      cars.forEach((car) => {
        offViewer.updateCar(car, {}, car.defaultColor);
        map[car.id] = offViewer.renderer.domElement.toDataURL('image/png');
      });
      if (offViewer.currentCarObj) {
        offViewer.scene.remove(offViewer.currentCarObj.carGroup);
        disposeVehicleGroup(offViewer.currentCarObj.carGroup);
      }
      offViewer.renderer.dispose();
      return map;
    } catch (e) {
      console.warn('3D snapshot fallback:', e);
      return {};
    }
  }
}

window.JeekCar3DViewer = JeekCar3DViewer;

// ===== TOKYO NIGHT 3D DRAG ARENA (SHARED GARAGE 3D VEHICLES + EFFECTS) =====
function makeSoftGlowTexture(innerRgba, midRgba, outerRgba) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.45, midRgba);
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLightBeamTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
  g.addColorStop(0.45, 'rgba(186, 230, 253, 0.25)');
  g.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(46, 256);
  ctx.lineTo(82, 256);
  ctx.lineTo(126, 0);
  ctx.lineTo(2, 0);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class DragArena3D {
  constructor(containerEl, opts = {}) {
    this.container = containerEl;
    this.onContextLost = typeof opts.onContextLost === 'function' ? opts.onContextLost : null;
    this.cameraMode = 'cinematic'; // 'cinematic' (Side View) | 'arcade' | 'chase'
    this.rainEnabled = false;
    this.nightMode = true;
    this.disposed = false;
    this.supported = false;

    const w = (containerEl && containerEl.clientWidth) || 960;
    const h = (containerEl && containerEl.clientHeight) || 390;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030712);
    this.scene.fog = new THREE.FogExp2(0x060b1c, 0.0018);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 560);
    this.camera.position.set(-12.5, 2.0, 1.0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = false; // Contact shadow planes give clean 60fps across 402m
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.supported = false;
      if (this.onContextLost) this.onContextLost();
    });

    if (containerEl) {
      containerEl.innerHTML = '';
      containerEl.appendChild(this.renderer.domElement);
    }

    this.scene.environment = createStudioEnvMap(this.renderer);
    this.scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.35));

    this.dirLight = new THREE.DirectionalLight(0xe0f2fe, 2.25);
    this.dirLight.position.set(16, 26, 20);
    this.scene.add(this.dirLight);

    const neonRim = new THREE.DirectionalLight(0xec4899, 0.72);
    neonRim.position.set(-18, 12, -14);
    this.scene.add(neonRim);

    // Dynamic backfire flash light mounted behind player car
    this.backfireLight = new THREE.PointLight(0xf97316, 0, 12);
    this.scene.add(this.backfireLight);

    this.track = buildTokyoNightTrack(this.scene);

    // Shared FX textures & particle pools (allocated once — zero loop allocation!)
    this.smokeTex = makeSoftGlowTexture('rgba(226,232,240,0.85)', 'rgba(148,163,184,0.38)', 'rgba(148,163,184,0)');
    this.flameTex = makeSoftGlowTexture('rgba(255,255,255,0.98)', 'rgba(56,189,248,0.85)', 'rgba(249,115,22,0)');
    this.shadowTex = makeSoftGlowTexture('rgba(0,0,0,0.86)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0)');
    this.beamTex = makeLightBeamTexture();

    this._initParticlePools();
    this._initRainSystem();

    this.playerObj = null;
    this.rivalObj = null;
    this.playerRig = null;
    this.rivalRig = null;

    this.camPos = new THREE.Vector3(-12.5, 2.0, 1.0);
    this.camLook = new THREE.Vector3(2.2, 2.45, 4.2);
    this._tmpPos = new THREE.Vector3();
    this._tmpLook = new THREE.Vector3();
    this.shakeAmp = 0;
    this.boostPunch = 0;
    this.squatAngle = 0;
    this.squatVel = 0;
    this.lastPlayerSpeed = 0;
    this.startZoomBlend = 0;

    if (typeof ResizeObserver !== 'undefined' && this.container) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    }

    activeDragArenas.add(this);
    this.setQuality(currentGraphicsQuality, false);
    this.supported = true;
  }

  _initParticlePools() {
    this.smokePool = [];
    this.flamePool = [];
    this.streakPool = [];

    const spriteGeo = new THREE.PlaneGeometry(1, 1);
    const smokeMatBase = new THREE.SpriteMaterial({
      map: this.smokeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    for (let i = 0; i < 42; i++) {
      const sp = new THREE.Sprite(smokeMatBase.clone());
      sp.visible = false;
      this.scene.add(sp);
      this.smokePool.push({ mesh: sp, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, scale0: 0.35 });
    }

    const flameMatBase = new THREE.SpriteMaterial({
      map: this.flameTex,
      color: 0xffffff,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0,
      depthWrite: false
    });
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(flameMatBase.clone());
      sp.visible = false;
      this.scene.add(sp);
      this.flamePool.push({ mesh: sp, life: 0, maxLife: 0.2, vx: 0, vy: 0, vz: 0 });
    }

    const streakGeo = new THREE.BoxGeometry(0.032, 0.032, 2.8);
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    for (let i = 0; i < 36; i++) {
      const st = new THREE.Mesh(streakGeo, streakMat);
      st.visible = false;
      this.scene.add(st);
      this.streakPool.push({
        mesh: st,
        ox: (i % 2 === 0 ? -1 : 1) * (1.8 + (i % 7) * 0.65),
        oy: 0.45 + (i % 5) * 0.42,
        oz: -2 + ((i * 3.7) % 18)
      });
    }
    this.streakGeo = streakGeo;
    this.streakMat = streakMat;
    spriteGeo.dispose();
  }

  _initRainSystem() {
    const count = 240;
    this.rainCount = count;
    this.rainRel = new Float32Array(count * 3);
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      this.rainRel[i * 3]     = -11 + Math.random() * 26;
      this.rainRel[i * 3 + 1] = Math.random() * 12;
      this.rainRel[i * 3 + 2] = -10 + Math.random() * 44;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    this.rainLines = new THREE.LineSegments(geo, mat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);
  }

  setRainEnabled(enabled) {
    this.rainEnabled = !!enabled;
    if (this.rainLines) this.rainLines.visible = this.rainEnabled;
    if (this.track && this.track.setWetSurface) {
      this.track.setWetSurface(this.rainEnabled);
    }
    this.render();
  }

  setNightMode(enabled) {
    this.nightMode = !!enabled;
    [this.playerRig, this.rivalRig].forEach((r) => {
      if (!r) return;
      if (r.beam) r.beam.visible = this.nightMode;
      if (r.headHalos) r.headHalos.forEach((h) => { h.visible = this.nightMode; });
      if (r.built?.setLightingState) {
        r.built.setLightingState({ headlightsOn: this.nightMode, braking: false });
      }
    });
    if (this.dirLight) this.dirLight.intensity = this.nightMode ? 2.25 : 2.95;
    this.render();
  }

  setQuality(level = 'high', renderNow = true) {
    const lvl = ['low', 'medium', 'high'].includes(level) ? level : 'high';
    this.quality = lvl;
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = lvl === 'low' ? 1 : lvl === 'medium' ? Math.min(rawDpr, 1.35) : Math.min(rawDpr, 1.75);
    this.renderer.setPixelRatio(dpr);
    this.rainCount = lvl === 'low' ? 80 : lvl === 'medium' ? 150 : 240;
    if (this.rainLines?.geometry) {
      this.rainLines.geometry.setDrawRange(0, this.rainCount * 2);
    }
    if (this.container && this.container.clientWidth && this.container.clientHeight) {
      this.renderer.setSize(this.container.clientWidth, this.container.clientHeight, false);
    }
    if (renderNow) this.render();
  }

  _wrapVehicleRig(built, laneX) {
    const rig = new THREE.Group();
    rig.position.set(laneX, 0, 0);
    rig.add(built.carGroup);

    // Soft dark ground contact shadow under car
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(built.profile.halfW * 2.55, (built.profile.noseZ - built.profile.rearZ) * 1.12),
      new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, 0.015, 0);
    rig.add(sh);

    // Asphalt-sweeping front headlight beam projection (Night Mode!)
    const beamMat = new THREE.MeshBasicMaterial({
      map: this.beamTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.72,
      depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(built.profile.halfW * 2.5, 16.5), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.022, built.profile.noseZ + 7.9);
    beam.visible = this.nightMode;
    rig.add(beam);

    // Dual headlight lens flare halos for vivid Night visibility from side & front angles
    const headHalos = (built.anchors.headlightPoints || []).map((pt) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.smokeTex,
        color: 0xe0f2fe,
        transparent: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
        depthWrite: false
      }));
      sp.scale.set(0.46, 0.28, 1);
      sp.position.set(pt[0], pt[1], pt[2] + 0.04);
      sp.visible = this.nightMode;
      rig.add(sp);
      return sp;
    });

    // Dynamic red taillight & high-intensity braking halo sprite
    const tailGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.smokeTex,
      color: 0xff1e38,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.48,
      depthWrite: false
    }));
    tailGlow.scale.set(built.profile.halfW * 2.1, 0.48, 1);
    tailGlow.position.set(0, built.anchors.taillightY, built.anchors.rearZ - 0.08);
    rig.add(tailGlow);

    this.scene.add(rig);
    return { rig, built, beam, headHalos, tailGlow };
  }

  configure(playerCar, playerPaint, playerMods, rivalCar, rivalPaint, rivalMods) {
    if (!this.supported) return;
    if (this.playerRig) {
      this.scene.remove(this.playerRig.rig);
      disposeVehicleGroup(this.playerRig.rig);
    }
    if (this.rivalRig) {
      this.scene.remove(this.rivalRig.rig);
      disposeVehicleGroup(this.rivalRig.rig);
    }

    // Build BOTH cars via exact shared Garage PBR builder (raceMode optimizes hidden bay draw calls)
    const pBuilt = buildVehicle3D(playerCar, playerPaint, playerMods || {}, { raceMode: true });
    this.playerRig = this._wrapVehicleRig(pBuilt, 2.25);

    const rBuilt = buildVehicle3D(rivalCar, rivalPaint, rivalMods || {}, { raceMode: true });
    this.rivalRig = this._wrapVehicleRig(rBuilt, -2.25);

    this.lastPlayerSpeed = 0;
    this.squatAngle = 0;
    this.squatVel = 0;
    this.shakeAmp = 0;
    this.boostPunch = 0;
    this.track.setTreeStage(0, false);
    this._clearParticles();
    this.setNightMode(this.nightMode);
    this.snapToStart();
    this.render();
  }

  snapToStart() {
    if (!this.supported) return;
    if (this.playerRig) this.playerRig.rig.position.z = 0;
    if (this.rivalRig) this.rivalRig.rig.position.z = 0;
    this.startZoomBlend = 0;
    if (this.cameraMode === 'chase') {
      this.camera.fov = 42;
      this.camPos.set(2.25, 1.55, -4.7);
      this.camLook.set(0.45, 0.85, 14.0);
    } else if (this.cameraMode === 'arcade') {
      this.camera.fov = 40;
      this.camPos.set(5.1, 1.92, -5.2);
      this.camLook.set(0.6, 0.85, 10.5);
    } else {
      // 'cinematic' (Side View Cinematic framing full cars on left-third & Tokyo Tower + sky above)
      this.camera.fov = 44;
      this.camPos.set(-12.5, 2.0, 1.0);
      this.camLook.set(2.2, 2.45, 4.2);
    }
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  _clearParticles() {
    this.smokePool.forEach((p) => { p.life = 0; p.mesh.visible = false; });
    this.flamePool.forEach((p) => { p.life = 0; p.mesh.visible = false; });
    this.streakPool.forEach((p) => { p.mesh.visible = false; });
  }

  setCameraMode(mode) {
    const normalized = mode === 'side' ? 'cinematic' : mode;
    if (['cinematic', 'arcade', 'chase'].includes(normalized)) {
      this.cameraMode = normalized;
    }
  }

  triggerLaunch(isPerfect = false) {
    this.shakeAmp = isPerfect ? 0.16 : 0.09;
    this.squatVel -= isPerfect ? 0.34 : 0.22;
    if (isPerfect) this.boostPunch = 1.0;
    this.spawnSmoke(isPerfect ? 16 : 10, this.playerRig, true);
    if (this.rivalRig) this.spawnSmoke(6, this.rivalRig, true);
    if (isPerfect) {
      this.spawnFlame(6, this.playerRig, 0);
      this.backfireLight.intensity = 4.0;
    }
  }

  triggerShift(quality, mods = {}) {
    if (quality === 'perfect') {
      this.shakeAmp = Math.max(this.shakeAmp, 0.12);
      this.boostPunch = 1.0;
      this.squatVel -= 0.24;
      this.spawnFlame(12, this.playerRig);
      this.backfireLight.intensity = 7.5;
    } else if (quality === 'good') {
      this.squatVel -= 0.14;
      this.spawnFlame((mods.exhaust || 0) >= 1 ? 8 : 4, this.playerRig);
      this.backfireLight.intensity = (mods.exhaust || 0) >= 1 ? 4.2 : 2.2;
    } else if (quality === 'overrev') {
      this.shakeAmp = Math.max(this.shakeAmp, 0.07);
      this.spawnFlame(6, this.playerRig);
      this.backfireLight.intensity = 3.2;
    }
  }

  spawnSmoke(count = 2, rig = this.playerRig, isLaunch = false) {
    if (!rig) return;
    const rearPts = rig.built.anchors.rearTirePoints;
    const pts = (isLaunch && rig.built.isAWD && rig.built.anchors.frontTirePoints)
      ? rearPts.concat(rig.built.anchors.frontTirePoints)
      : rearPts;
    const baseZ = rig.rig.position.z;
    const baseX = rig.rig.position.x;
    let spawned = 0;
    for (let i = 0; i < this.smokePool.length && spawned < count; i++) {
      const p = this.smokePool[i];
      if (p.life > 0) continue;
      const anchor = pts[spawned % pts.length];
      p.life = 0.68 + Math.random() * 0.45;
      p.maxLife = p.life;
      p.vx = (Math.random() - 0.5) * 0.72;
      p.vy = 0.48 + Math.random() * 0.55;
      p.vz = -1.6 - Math.random() * 1.5;
      p.scale0 = 0.36 + Math.random() * 0.26;
      p.mesh.position.set(baseX + anchor[0], anchor[1], baseZ + anchor[2]);
      p.mesh.scale.setScalar(p.scale0);
      p.mesh.visible = true;
      spawned++;
    }
  }

  spawnFlame(count = 4, rig = this.playerRig) {
    if (!rig) return;
    const pts = rig.built.anchors.exhaustPoints;
    const baseZ = rig.rig.position.z;
    const baseX = rig.rig.position.x;
    let spawned = 0;
    for (let i = 0; i < this.flamePool.length && spawned < count; i++) {
      const p = this.flamePool[i];
      if (p.life > 0) continue;
      const anchor = pts[spawned % pts.length];
      p.life = 0.16 + Math.random() * 0.12;
      p.maxLife = p.life;
      p.vx = (Math.random() - 0.5) * 0.32;
      p.vy = (Math.random() - 0.5) * 0.24;
      p.vz = -2.4 - Math.random() * 2.4;
      p.isRival = (rig === this.rivalRig);
      p.mesh.position.set(baseX + anchor[0], anchor[1], baseZ + anchor[2] - 0.08);
      p.mesh.scale.setScalar(0.34 + Math.random() * 0.24);
      p.mesh.visible = true;
      spawned++;
    }
  }

  resize() {
    if (!this.supported || !this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.render();
  }

  update(sim, dt, realDt = null) {
    if (!this.supported) return;
    const safeDt = Math.min(0.05, Math.max(0.0005, dt || 0.016));
    const camDt = Math.min(0.05, Math.max(0.001, realDt || safeDt));

    // Update 3D Christmas tree (Pre-Stage, Stage, Amber 3-2-1, Go/Red) & multi-layer parallax city
    this.track.setTreeStage(sim.treeStage || 0, !!sim.falseStart, sim.preStageLit !== false, !!sim.stageLit);

    const pz = sim.distance || 0;
    const az = sim.aiDistance || 0;
    const envPz = Math.max(0, pz);
    if (this.track.updateEnvironment) {
      this.track.updateEnvironment(envPz, camDt);
    }

    const isMoving = sim.state === 'racing' || sim.state === 'finishing' || Math.abs(sim.speed || 0) > 0.08;
    const isBraking = !!sim.braking;
    const isAiBraking = !!sim.aiBraking;
    const isBurnout = !!sim.burnout;

    if (this.playerRig) {
      this.playerRig.rig.position.z = pz;
      const rW = this.playerRig.built.profile.wheelR || 0.34;
      const spinMult = sim.wheelSpin ? 1.85 : 1.0;
      const pSpinDelta = ((sim.speed || 0) * spinMult / rW) * safeDt;
      if (isBurnout || (sim.state === 'staging' && sim.treeStage >= 1 && !sim.falseStart)) {
        // Burnout / pre-launch line-lock: front wheels hold brake while driven rear wheels spin furiously!
        const burnoutDelta = (isBurnout ? 28.0 : 15.5) * safeDt;
        const targets = this.playerRig.built.rearWheelSpinGroups?.length
          ? this.playerRig.built.rearWheelSpinGroups
          : this.playerRig.built.wheelSpinGroups;
        targets.forEach((sg) => { sg.rotation.x += burnoutDelta; });
      } else {
        this.playerRig.built.wheelSpinGroups.forEach((sg) => { sg.rotation.x += pSpinDelta; });
      }

      const accel = isMoving ? (sim.speed - this.lastPlayerSpeed) / Math.max(0.001, safeDt) : 0;
      this.lastPlayerSpeed = sim.speed || 0;
      const targetSquat = isBurnout
        ? 0.018
        : (isBraking
          ? -0.022
          : (sim.state === 'racing'
            ? Math.max(-0.008, Math.min(0.036, accel * 0.0017 + this.boostPunch * 0.018))
            : 0));
      this.squatVel += ((-targetSquat - this.squatAngle) * 140 - this.squatVel * 14) * safeDt;
      this.squatAngle += this.squatVel * safeDt;

      const sprung = this.playerRig.built.sprungChassis;
      if (sprung) {
        const vib = (isMoving || isBurnout) ? Math.sin(performance.now() * 0.065) * (isBurnout ? 0.004 : Math.min(0.005, sim.speed * 0.00008)) : 0;
        sprung.rotation.x = this.squatAngle + vib * 0.3;
        sprung.position.y = vib;
      }

      if (this.playerRig.built.setLightingState) {
        this.playerRig.built.setLightingState({ headlightsOn: this.nightMode, braking: isBraking });
      }
      if (this.playerRig.tailGlow) {
        this.playerRig.tailGlow.material.opacity = isBraking
          ? 0.96
          : (isMoving ? 0.65 + this.boostPunch * 0.30 : (this.nightMode ? 0.48 : 0.14));
        const gScale = isBraking ? 1.38 : 1.0;
        this.playerRig.tailGlow.scale.set(this.playerRig.built.profile.halfW * 2.1 * gScale, 0.48 * gScale, 1);
      }

      this.backfireLight.position.set(2.25, 0.45, pz + this.playerRig.built.anchors.rearZ - 0.45);
      this.backfireLight.intensity = Math.max(0, this.backfireLight.intensity - 28 * safeDt);
    }

    if (this.rivalRig) {
      this.rivalRig.rig.position.z = az;
      const arW = this.rivalRig.built.profile.wheelR || 0.34;
      const aSpinDelta = ((sim.aiSpeed || 0) / arW) * safeDt;
      if (sim.state === 'staging' && sim.treeStage >= 1) {
        (this.rivalRig.built.rearWheelSpinGroups || this.rivalRig.built.wheelSpinGroups).forEach((sg) => {
          sg.rotation.x += 12.5 * safeDt;
        });
      } else {
        this.rivalRig.built.wheelSpinGroups.forEach((sg) => { sg.rotation.x += aSpinDelta; });
      }
      if (this.rivalRig.built.sprungChassis) {
        this.rivalRig.built.sprungChassis.rotation.x = isAiBraking ? 0.018 : (sim.state === 'racing' ? -0.014 : 0);
      }
      if (this.rivalRig.built.setLightingState) {
        this.rivalRig.built.setLightingState({ headlightsOn: this.nightMode, braking: isAiBraking });
      }
      if (this.rivalRig.tailGlow) {
        this.rivalRig.tailGlow.material.opacity = isAiBraking ? 0.94 : (this.nightMode ? 0.48 : 0.14);
      }
    }

    // Continuous FX emission (pre-race burnout box, staging line-lock, wheelspin, exhaust backfire)
    if (isBurnout) {
      this.spawnSmoke(2, this.playerRig, false);
    }
    if (sim.state === 'staging' && sim.treeStage >= 1 && Math.random() < 0.34) {
      this.spawnSmoke(1, this.playerRig, false);
      if (this.rivalRig && Math.random() < 0.65) this.spawnSmoke(1, this.rivalRig, false);
    }
    if (sim.state === 'racing' && (pz < 38 || sim.wheelSpin || (this.rainEnabled && sim.speed > 18)) && Math.random() < 0.72) {
      this.spawnSmoke(sim.wheelSpin ? 2 : 1, this.playerRig, pz < 14);
      if (this.rivalRig && az < 26 && Math.random() < 0.45) this.spawnSmoke(1, this.rivalRig, true);
    }
    if (sim.state === 'racing' && ((sim.rpmRatio > 0.985 && Math.random() < 0.24) || (sim.exhaustStage >= 2 && sim.rpmRatio > 0.89 && Math.random() < 0.22))) {
      this.spawnFlame(2, this.playerRig);
      this.backfireLight.intensity = Math.max(this.backfireLight.intensity, 2.8);
    }
    if (sim.state === 'racing' && sim.aiJustShifted && this.rivalRig) {
      this.spawnFlame(6, this.rivalRig);
    }

    // Update pooled smoke & flame particles (respecting slow-mo dt!)
    this.smokePool.forEach((p) => {
      if (p.life <= 0) return;
      p.life -= safeDt;
      if (p.life <= 0) { p.mesh.visible = false; return; }
      const prog = 1 - p.life / p.maxLife;
      p.mesh.position.x += p.vx * safeDt;
      p.mesh.position.y += p.vy * safeDt;
      p.mesh.position.z += p.vz * safeDt;
      p.mesh.scale.setScalar(p.scale0 + prog * 1.45);
      p.mesh.material.opacity = (1 - prog) * (this.rainEnabled ? 0.38 : 0.55);
    });

    this.flamePool.forEach((p) => {
      if (p.life <= 0) return;
      p.life -= safeDt;
      if (p.life <= 0) { p.mesh.visible = false; return; }
      const prog = 1 - p.life / p.maxLife;
      const carSpd = p.isRival ? (sim.aiSpeed || 0) : (sim.speed || 0);
      p.mesh.position.x += p.vx * safeDt;
      p.mesh.position.y += p.vy * safeDt;
      p.mesh.position.z += (carSpd * 0.65 + p.vz) * safeDt;
      p.mesh.scale.setScalar(0.45 * (1 - prog * 0.4));
      p.mesh.material.opacity = (1 - prog) * 0.95;
    });

    // Rain particle drop update (optional rain)
    if (this.rainEnabled && this.rainLines) {
      this.rainLines.visible = true;
      const posAttr = this.rainLines.geometry.attributes.position;
      const arr = posAttr.array;
      const speedMps = sim.speed || 0;
      const streakSlopeZ = -0.14 - Math.min(1.1, speedMps * 0.015);
      const dropVy = -19.5 * (sim.state === 'finishing' ? 0.25 : 1.0);
      const dropVz = (-speedMps * 0.42 - 1.5) * (sim.state === 'finishing' ? 0.3 : 1.0);
      for (let i = 0; i < this.rainCount; i++) {
        const bi = i * 3;
        this.rainRel[bi + 1] += dropVy * camDt;
        this.rainRel[bi + 2] += dropVz * camDt;
        if (this.rainRel[bi + 1] < 0) {
          this.rainRel[bi + 1] += 12;
          this.rainRel[bi + 2] = -10 + Math.random() * 44;
        }
        if (this.rainRel[bi + 2] < -12) this.rainRel[bi + 2] += 44;

        const rx = this.rainRel[bi];
        const ry = this.rainRel[bi + 1];
        const rz = pz + this.rainRel[bi + 2];
        const ai = i * 6;
        arr[ai]     = rx; arr[ai + 1] = ry;         arr[ai + 2] = rz;
        arr[ai + 3] = rx; arr[ai + 4] = ry + 0.52;  arr[ai + 5] = rz - streakSlopeZ * 0.6;
      }
      posAttr.needsUpdate = true;
    }

    // High-speed Motion Blur / Wind Streaks
    const speedKmh = (sim.speed || 0) * 3.6;
    const showStreaks = isMoving && speedKmh > 85;
    const streakSpeed = Math.max(20, (sim.speed || 0) * 1.45);
    this.streakPool.forEach((s) => {
      s.mesh.visible = showStreaks;
      if (!showStreaks) return;
      s.oz -= streakSpeed * safeDt;
      if (s.oz < -6) s.oz += 24;
      s.mesh.position.set(s.ox, s.oy, pz + s.oz);
    });

    // Dynamic Cinematic Camera: Zero per-frame Vector3 allocations!
    this.boostPunch = Math.max(0, this.boostPunch - 2.2 * camDt);
    this.shakeAmp = Math.max(0, this.shakeAmp - 0.34 * camDt);

    let targetFov = 42 + Math.min(12, speedKmh * 0.042) + this.boostPunch * 4.5;
    const desPos = this._tmpPos;
    const desLook = this._tmpLook;
    const curAspect = this.camera.aspect || 1.6;
    const narrowExtraX = curAspect < 2.2 ? (2.2 - curAspect) * 4.8 : 0;

    if (sim.state === 'staging') {
      this.startZoomBlend = Math.min(1, this.startZoomBlend + camDt * 0.7);
      if (this.cameraMode === 'cinematic') {
        targetFov = 44 - this.startZoomBlend * 9.0;
        desPos.set(-9.4 - narrowExtraX, 1.48, 0.6);
        desLook.set(2.0, 1.55, 3.4);
      } else {
        targetFov = 40 - this.startZoomBlend * 6.5;
        desPos.set(3.6, 1.40, -3.3);
        desLook.set(0.4, 1.05, 4.4);
      }
    } else if (sim.state === 'finishing') {
      targetFov = 35;
      if (this.cameraMode === 'chase') {
        desPos.set(-1.4, 1.38, pz - 4.4);
        desLook.set(1.8, 0.85, pz + 1.5);
      } else {
        desPos.set(-9.8 - narrowExtraX, 1.48, pz + 3.4);
        desLook.set(1.6, 1.42, pz + 0.5);
      }
    } else if (this.cameraMode === 'chase') {
      desPos.set(2.25, 1.55, pz - 4.7 - this.boostPunch * 0.55);
      desLook.set(0.45, 0.85, pz + 14.0);
    } else if (this.cameraMode === 'arcade') {
      desPos.set(5.1, 1.92, pz - 5.2 - this.boostPunch * 0.4);
      desLook.set(0.6, 0.85, pz + 10.5);
    } else {
      const camZ = Math.max(-0.2, pz);
      const zoomOutX = (sim.state === 'racing' ? -13.2 - Math.min(2.2, speedKmh * 0.008) : -12.5) - narrowExtraX;
      desPos.set(zoomOutX, 2.0, camZ + 1.0);
      desLook.set(2.2, 2.45, camZ + 4.8);
    }

    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, camDt * 6.5);
      this.camera.updateProjectionMatrix();
    }

    const immediateSnap = sim.state === 'idle' && this.camPos.distanceTo(desPos) > 10;
    this.camPos.lerp(desPos, immediateSnap ? 1.0 : Math.min(1, camDt * 6.8));
    this.camLook.lerp(desLook, immediateSnap ? 1.0 : Math.min(1, camDt * 8.5));

    const sx = (Math.random() - 0.5) * this.shakeAmp;
    const sy = (Math.random() - 0.5) * this.shakeAmp;
    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camLook);

    this.render();
  }

  render() {
    if (!this.supported) return;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.playerRig) disposeVehicleGroup(this.playerRig.rig);
    if (this.rivalRig) disposeVehicleGroup(this.rivalRig.rig);
    if (this.track && this.track.dispose) this.track.dispose();
    this.smokePool.forEach((p) => p.mesh.material.dispose());
    this.flamePool.forEach((p) => p.mesh.material.dispose());
    if (this.streakGeo) this.streakGeo.dispose();
    if (this.streakMat) this.streakMat.dispose();
    if (this.rainLines) {
      this.rainLines.geometry.dispose();
      this.rainLines.material.dispose();
    }
    this.smokeTex.dispose();
    this.flameTex.dispose();
    this.shadowTex.dispose();
    this.beamTex.dispose();
    activeDragArenas.delete(this);
    this.renderer.dispose();
  }
}

window.JeekDragArena3D = DragArena3D;
window.JeekGraphicsQuality = {
  get: () => currentGraphicsQuality,
  set: (level) => {
    const lvl = ['low', 'medium', 'high'].includes(level) ? level : 'high';
    currentGraphicsQuality = lvl;
    active3DViewers.forEach((v) => {
      if (v && v.renderer && (!v.container || v.container.isConnected)) {
        v.setQuality(lvl);
      } else {
        active3DViewers.delete(v);
      }
    });
    activeDragArenas.forEach((a) => {
      if (a && a.renderer && (!a.container || a.container.isConnected)) {
        a.setQuality(lvl);
      } else {
        activeDragArenas.delete(a);
      }
    });
    return lvl;
  }
};
window.dispatchEvent(new CustomEvent('jeek:3d-ready'));
