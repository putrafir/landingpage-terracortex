import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, ease, hash, mix } from './timeline.js';
import { createMaterials, buildProceduralExcavator, merge, place, shadowed } from './excavator.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Dedicated GPU-Gated 3D Stage for Slide 3 (Latar Belakang Masalah — Payung Industri):
 *  - Tab 1 ('paradox'): Gaya A — TWO full 3D XCMG XE4000 Excavators side-by-side
 *      Left:  Unit A (Tanah Lunak — smooth dig, low stress, CMSI ~28)
 *      Right: Unit B (Batu Keras  — hard rock slam, sparks, shudder, CMSI ~91)
 *      Both locked to identical clock hours (250 / 500 / 1000 / 2000 jam)!
 *  - Tab 2 ('fragmented'): Single centered 3D Excavator comparing
 *      Telematika Pasif (disconnected raw sensor streams) vs
 *      TerraCortex CMSI (converged 3D stress core radiating to 3 stakeholder roles).
 */
export function createSlide3Stage(canvasEl) {
  if (!canvasEl) {
    return {
      setTab() {},
      setHours() {},
      setUnified() {},
      setVisible() {},
      render() {},
    };
  }

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.78;

  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 140);

  // Clean studio lighting balanced for both Dual-Unit and Single-Unit views
  const key = new THREE.DirectionalLight(0xffffff, 2.75);
  key.position.set(4, 18, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -13,
    right: 13,
    top: 11,
    bottom: -11,
    near: 1,
    far: 48,
  });
  key.shadow.bias = -0.0005;
  scene.add(key, key.target);

  const rimL = new THREE.DirectionalLight(0x8ee8f5, 1.35);
  rimL.position.set(-14, 7, -8);
  scene.add(rimL);

  const rimR = new THREE.DirectionalLight(0xffb078, 1.15);
  rimR.position.set(14, 6, -7);
  scene.add(rimR);

  const softLight = new THREE.PointLight(0x10b981, 0.9, 12);
  softLight.position.set(-4.0, 1.8, 3.6);
  scene.add(softLight);

  const rockLight = new THREE.PointLight(0xff4757, 1.8, 13);
  rockLight.position.set(4.0, 1.8, 3.6);
  scene.add(rockLight);

  // Shared PBR materials + TWO full procedural XCMG XE4000 rigs!
  const mats = createMaterials();
  const unitA = buildProceduralExcavator(mats); // Left: Soft Soil
  const unitB = buildProceduralExcavator(mats); // Right: Hard Rock (also centered in Tab 2)
  scene.add(unitA.root, unitB.root);

  // Subtle dark obsidian studio ground shadow catcher + soft-soil & hard-rock beds
  const floorGroup = new THREE.Group();
  scene.add(floorGroup);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 24).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.52 }),
  );
  shadowPlane.receiveShadow = true;
  floorGroup.add(shadowPlane);

  const discMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    roughness: 0.42,
    metalness: 0.45,
    transparent: true,
    opacity: 0.85,
  });
  const baseDisc = new THREE.Mesh(new THREE.CircleGeometry(13.5, 64).rotateX(-Math.PI / 2), discMat);
  baseDisc.position.y = -0.015;
  baseDisc.receiveShadow = true;
  floorGroup.add(baseDisc);

  // Center subtle divider line between Unit A and Unit B (visible in Tab 1 Paradox)
  const divLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.04, 11.5).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false }),
  );
  divLine.position.set(0, 0.01, 1.2);
  floorGroup.add(divLine);

  // UNIT A: Soft Earth Mound + Calm Emerald Floor Ring (mounted in unitA local frame!)
  const softSoilGroup = new THREE.Group();
  {
    const softMat = new THREE.MeshStandardMaterial({
      color: 0x3b2f26,
      roughness: 0.94,
      metalness: 0.05,
      flatShading: true,
    });
    const moundGeos = [
      place(new THREE.DodecahedronGeometry(1.22, 1), V(-0.20, 0.10, 5.15), null, V(1.5, 0.28, 1.55)),
      place(new THREE.DodecahedronGeometry(0.86, 1), V(-0.92, 0.09, 5.60), null, V(1.1, 0.26, 1.2)),
      place(new THREE.DodecahedronGeometry(0.84, 1), V(0.58, 0.09, 5.45), null, V(1.05, 0.24, 1.15)),
    ];
    softSoilGroup.add(shadowed(new THREE.Mesh(merge(moundGeos), softMat)));
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.82, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.position.set(-0.2, 0.018, 5.2);
    softSoilGroup.add(ring);
  }
  unitA.root.add(softSoilGroup);

  // UNIT B: Glowing Hard-Rock Basalt Seam + Red/Amber Stress Floor Ring (mounted in unitB local frame!)
  const hardRockGroup = new THREE.Group();
  const hardVeinMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a,
    emissive: 0xff5518,
    emissiveIntensity: 0.55,
    roughness: 0.65,
    metalness: 0.38,
    flatShading: true,
  });
  const hardRingMat = new THREE.MeshBasicMaterial({
    color: 0xff4757,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  let hardRingMesh = null;
  {
    const baseRockMat = new THREE.MeshStandardMaterial({
      color: 0x1a1f27,
      roughness: 0.84,
      metalness: 0.24,
      flatShading: true,
    });
    const baseGeos = [
      place(new THREE.DodecahedronGeometry(1.28, 1), V(-0.20, 0.14, 5.20), null, V(1.55, 0.36, 1.6)),
      place(new THREE.DodecahedronGeometry(0.95, 0), V(-0.98, 0.14, 5.75), null, V(1.15, 0.40, 1.2)),
      place(new THREE.DodecahedronGeometry(0.92, 0), V(0.65, 0.13, 5.65), null, V(1.12, 0.38, 1.2)),
    ];
    hardRockGroup.add(shadowed(new THREE.Mesh(merge(baseGeos), baseRockMat)));

    const veinGeos = [
      place(new THREE.DodecahedronGeometry(0.56, 0), V(-0.18, 0.32, 5.35), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 0.6, 0.1)), V(1.38, 0.72, 1.15)),
      place(new THREE.DodecahedronGeometry(0.45, 0), V(-0.68, 0.25, 4.92), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 1.4, 0.2)), V(1.18, 0.65, 1.0)),
      place(new THREE.DodecahedronGeometry(0.44, 0), V(0.35, 0.26, 5.10), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 2.0, 0.1)), V(1.15, 0.62, 1.0)),
    ];
    hardRockGroup.add(shadowed(new THREE.Mesh(merge(veinGeos), hardVeinMat)));

    hardRingMesh = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.88, 48).rotateX(-Math.PI / 2), hardRingMat);
    hardRingMesh.position.set(-0.2, 0.02, 5.2);
    hardRockGroup.add(hardRingMesh);
  }
  unitB.root.add(hardRockGroup);

  // Sparks flying off Unit B's bucket teeth in Hard Rock!
  const SPARKS = 44;
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xff8c2b, transparent: true, opacity: 0.95 });
  const sparksMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.06, 0), sparkMat, SPARKS);
  sparksMesh.frustumCulled = false;
  scene.add(sparksMesh);

  // TAB 2 FX: Fragmented Raw Telemetry vs Unified CMSI Hub radiating to 3 Stakeholders
  const tab2Group = new THREE.Group();
  tab2Group.visible = false;
  scene.add(tab2Group);

  // Central Glowing 3D CMSI Hub hovering above the excavator
  const cmsiHub = new THREE.Group();
  cmsiHub.position.set(0, 4.55, 0.35);
  tab2Group.add(cmsiHub);
  const hubCoreMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x10b981,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.6,
    wireframe: false,
  });
  const hubCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), hubCoreMat);
  const hubRingA = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.028, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 }),
  );
  const hubRingB = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.02, 10, 40).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.72 }),
  );
  cmsiHub.add(hubCore, hubRingA, hubRingB);

  // 3 Stakeholder Output Beams (Operator, Fleet Manager, Maintenance)
  const stakeTargets = [V(-3.4, 3.9, 1.8), V(0, 5.9, -1.6), V(3.5, 3.9, 1.5)];
  const stakeColors = [0x22d3ee, 0xf4b41a, 0x10b981];
  const stakeBeams = stakeTargets.map((pt, idx) => {
    const curve = new THREE.CatmullRomCurve3([cmsiHub.position.clone(), cmsiHub.position.clone().lerp(pt, 0.5).add(V(0, 0.4, 0)), pt]);
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.032, 8, false),
      new THREE.MeshBasicMaterial({ color: stakeColors[idx], transparent: true, opacity: 0.85 }),
    );
    tab2Group.add(mesh);
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 12),
      new THREE.MeshBasicMaterial({ color: stakeColors[idx], transparent: true, opacity: 0.92 }),
    );
    node.position.copy(pt);
    tab2Group.add(node);
    return { mesh, node };
  });

  // 60 Instanced 3D Telemetry Cubes (drift scattered in Passive Telematics vs converge cleanly into CMSI Hub!)
  const T2_PKTS = 60;
  const t2PktMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const t2Pkts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), t2PktMat, T2_PKTS);
  t2Pkts.frustumCulled = false;
  {
    const c0 = new THREE.Color(0x22d3ee);
    for (let i = 0; i < T2_PKTS; i++) t2Pkts.setColorAt(i, c0);
    if (t2Pkts.instanceColor) t2Pkts.instanceColor.needsUpdate = true;
  }
  tab2Group.add(t2Pkts);

  // Interactive State
  let activeTab = 'paradox'; // 'paradox' | 'fragmented'
  let hours = 500;
  let unified = false; // for Tab 2: false = Passive Telematics, true = TerraCortex CMSI
  let visible = false;

  // User orbit drag support
  let orbitX = 0;
  let orbitY = 0;
  let orbitXs = 0;
  let orbitYs = 0;
  let drag = null;

  canvasEl.addEventListener('pointerdown', e => {
    drag = [e.clientX, e.clientY];
    canvasEl.setPointerCapture(e.pointerId);
  });
  canvasEl.addEventListener('pointermove', e => {
    if (!drag) return;
    orbitX -= (e.clientX - drag[0]) * 0.006;
    orbitY = clamp(orbitY + (e.clientY - drag[1]) * 0.004, -0.25, 0.65);
    drag = [e.clientX, e.clientY];
  });
  const endDrag = () => {
    drag = null;
  };
  canvasEl.addEventListener('pointerup', endDrag);
  canvasEl.addEventListener('pointercancel', endDrag);

  const camCur = { az: 0.0, el: 0.26, dist: 22.8, tx: 0, ty: 2.0, tz: 1.5, init: false };
  const _p0 = V(0, 0, 0);
  const _p1 = V(0, 0, 0);
  const _pm = V(0, 0, 0);
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _s = V(1, 1, 1);
  const _m = new THREE.Matrix4();
  const _col = new THREE.Color();

  function resize() {
    const w = canvasEl.clientWidth;
    const h = canvasEl.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio, 1.5);
    if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  function softSoilKinematics(t) {
    const cyc = (t * 0.17) % 1;
    let boom, arm, bucket, swing, digLoad, digAct;
    if (cyc < 0.22) {
      const f = ease(cyc / 0.22);
      boom = mix(0.26, -0.06, f);
      arm = mix(0.84, 0.78, f);
      bucket = mix(0.70, 0.42, f);
      swing = 0;
      digLoad = 0;
      digAct = f > 0.75 ? (f - 0.75) / 0.25 : 0;
    } else if (cyc < 0.56) {
      const f = ease((cyc - 0.22) / 0.34);
      boom = mix(-0.06, 0.20, f);
      arm = mix(0.78, -0.45, f);
      bucket = mix(0.42, -0.82, f);
      swing = 0;
      digLoad = clamp((f - 0.15) / 0.75, 0, 1);
      digAct = 1;
    } else if (cyc < 0.80) {
      const f = ease((cyc - 0.56) / 0.24);
      boom = mix(0.20, 0.46, f);
      arm = mix(-0.45, -0.76, f);
      bucket = mix(-0.82, -1.06, f);
      swing = mix(0, 0.26, f);
      digLoad = f < 0.76 ? 1 : mix(1, 0, (f - 0.76) / 0.24);
      digAct = 0;
    } else {
      const f = ease((cyc - 0.80) / 0.20);
      boom = mix(0.46, 0.26, f);
      arm = mix(-0.76, 0.84, f);
      bucket = mix(-1.06, 0.70, f);
      swing = mix(0.26, 0, f);
      digLoad = 0;
      digAct = 0;
    }
    return {
      swing,
      boom,
      arm,
      bucket,
      digLoad,
      digAct,
      trackV: 0,
      stress: 0.24 + digAct * 0.18,
      rock: 0,
      hood: 0,
      pump: 0,
      expl: 0,
      pumpCavJitter: 0,
      pumpRpmScale: 0.82,
      pumpHealth: 'healthy',
      beaconMode: 'nominal',
    };
  }

  function hardRockKinematics(t, showOpenHood = false) {
    const cyc = (t * 0.23) % 1;
    let boom, arm, bucket, digLoad, digAct, rockHit;
    if (cyc < 0.22) {
      const f = ease(cyc / 0.22);
      boom = mix(0.24, -0.05, f);
      arm = mix(0.72, 0.34, f);
      bucket = mix(0.32, -0.68, f);
      digLoad = 0.1;
      digAct = f > 0.65 ? 1 : 0;
      rockHit = f > 0.65 ? (f - 0.65) / 0.35 : 0;
    } else if (cyc < 0.74) {
      // Heavy grinding stall against Hard Rock with boom shudder!
      const gr = Math.sin((cyc - 0.22) * Math.PI * 5);
      boom = 0.02 + 0.04 * gr;
      arm = 0.24 + 0.06 * Math.cos((cyc - 0.22) * Math.PI * 4);
      bucket = -0.72 - 0.08 * Math.abs(gr);
      digLoad = 0.42;
      digAct = 1.0;
      rockHit = 1.0;
    } else {
      const f = ease((cyc - 0.74) / 0.26);
      boom = mix(0.04, 0.24, f);
      arm = mix(0.24, 0.72, f);
      bucket = mix(-0.72, 0.32, f);
      digLoad = mix(0.42, 0.1, f);
      digAct = 0;
      rockHit = 1 - f;
    }
    return {
      swing: 0,
      boom,
      arm,
      bucket,
      digLoad,
      digAct,
      trackV: 0,
      stress: 0.78 + rockHit * 0.20,
      rock: rockHit,
      hood: showOpenHood ? 1 : 0,
      pump: showOpenHood ? 0.75 : 0,
      expl: 0,
      pumpCavJitter: rockHit * 0.85,
      pumpRpmScale: 1.32,
      pumpHealth: showOpenHood ? (unified ? 'healthy' : 'warn') : 'fault',
      beaconMode: showOpenHood && unified ? 'chime' : 'panic',
    };
  }

  function render(wallT) {
    if (!visible) return;
    resize();

    const isParadox = activeTab === 'paradox';
    unitA.root.visible = isParadox;
    divLine.visible = isParadox;
    tab2Group.visible = !isParadox;
    hardRockGroup.visible = isParadox;

    if (isParadox) {
      // Dual Excavators side-by-side (Left: Soft Soil, Right: Hard Rock)
      unitA.root.position.set(-4.35, 0, -0.35);
      unitA.root.rotation.y = 0.32;
      unitB.root.position.set(4.35, 0, -0.35);
      unitB.root.rotation.y = -0.32;

      const sA = softSoilKinematics(wallT);
      const sB = hardRockKinematics(wallT, false);
      unitA.update(sA, wallT, 0);
      unitB.update(sB, wallT, 0);

      // Pulse hard-rock vein & sparks on Unit B
      hardVeinMat.emissiveIntensity = 0.25 + sB.rock * (0.65 + 0.35 * Math.sin(wallT * 10));
      hardRingMat.opacity = 0.28 + sB.rock * 0.52;
      if (hardRingMesh) hardRingMesh.scale.setScalar(1 + 0.08 * Math.sin(wallT * 4) + sB.rock * 0.14);

      softLight.intensity = 1.05;
      rockLight.position.set(4.35, 1.8, 3.8);
      rockLight.intensity = 1.2 + sB.rock * 2.4;
      rockLight.color.setHex(0xff4757);

      // Flying sparks off Unit B's teeth!
      sparksMesh.visible = true;
      unitB.parts.teethTip.getWorldPosition(_p0);
      for (let i = 0; i < SPARKS; i++) {
        if (sB.rock < 0.2) {
          _m.makeScale(0, 0, 0);
          sparksMesh.setMatrixAt(i, _m);
          continue;
        }
        const h1 = hash(i * 11 + 3);
        const h2 = hash(i * 17 + 7);
        const h3 = hash(i * 23 + 13);
        const life = (wallT * (1.2 + h1 * 0.9) + h2) % 1;
        _pm.set(
          _p0.x + (h1 - 0.5) * 1.1 + (h2 - 0.5) * 2.1 * life,
          Math.max(0.04, Math.max(0.1, _p0.y) + (1.6 + h3 * 2.1) * life - 4.2 * life * life),
          _p0.z + (h3 - 0.35) * 1.9 * life,
        );
        _e.set(life * 8 * h1, life * 9 * h2, life * 6 * h3);
        _q.setFromEuler(_e);
        _s.setScalar(Math.max(0.0001, sB.rock * (1 - life) * (0.65 + h1 * 0.85)));
        _m.compose(_pm, _q, _s);
        sparksMesh.setMatrixAt(i, _m);
      }
      sparksMesh.instanceMatrix.needsUpdate = true;
    } else {
      // TAB 2: Single centered Excavator — Fragmented Telematics vs Unified CMSI Hub -> 3 Stakeholders
      unitB.root.position.set(0, 0, -0.3);
      unitB.root.rotation.y = 0;
      const sB = hardRockKinematics(wallT * 0.75, true);
      unitB.update(sB, wallT, 0);
      sparksMesh.visible = false;

      softLight.intensity = 0;
      rockLight.position.set(0, 4.4, 0.5);
      rockLight.intensity = unified ? 2.1 : 1.4;
      rockLight.color.setHex(unified ? 0x10b981 : 0xff6b2c);

      cmsiHub.visible = unified;
      stakeBeams.forEach(sb => {
        sb.mesh.visible = unified;
        sb.node.visible = unified;
      });

      if (unified) {
        hubCore.rotation.y = wallT * 1.4;
        hubCore.rotation.x = Math.sin(wallT * 0.9) * 0.4;
        hubRingA.rotation.z = wallT * 1.1;
        hubRingB.rotation.z = -wallT * 0.85;
      }

      // 5 Sensor Origin Points on the centered Excavator (Pump, Oil Tank, Boom IMU, Cab RPM, Bucket)
      const origins = [
        V(-0.55, 2.75, -1.45),
        V(-0.95, 2.05, -0.1),
        V(0.25, 3.25, 2.15),
        V(0.85, 2.85, 0.2),
        V(-0.2, 1.35, 4.15),
      ];
      const cols = [0x22d3ee, 0xf4b41a, 0x10b981, 0xff6b2c, 0x60a5fa];
      const hubPos = cmsiHub.position;

      for (let i = 0; i < T2_PKTS; i++) {
        const oIdx = i % origins.length;
        const src = origins[oIdx];
        const u = (wallT * (0.46 + hash(i * 5) * 0.24) + hash(i * 11)) % 1;

        if (!unified) {
          // PASSIVE TELEMATICS: Raw disconnected cubes scatter aimlessly outward into empty space!
          const dirAng = (oIdx / origins.length) * Math.PI * 2 + (hash(i * 3) - 0.5) * 0.7;
          const drift = u * 3.1;
          _pm.set(
            src.x + Math.cos(dirAng) * drift,
            src.y + u * 2.1 + Math.sin(wallT * 3 + i) * 0.16,
            src.z + Math.sin(dirAng) * drift,
          );
          _col.setHex(i % 5 === 0 ? 0xff4757 : cols[oIdx]);
          _s.setScalar(Math.max(0.0001, Math.sin(u * Math.PI) * 1.1));
        } else {
          // TERRACORTEX CMSI: First 70% converge into glowing CMSI Hub, remaining 30% pulse out along 3 stakeholder beams!
          if (i < 42) {
            _pm.lerpVectors(src, hubPos, u);
            _pm.y += Math.sin(u * Math.PI) * 0.65;
            _col.setHex(u > 0.65 ? 0x6ee7b7 : cols[oIdx]);
            _s.setScalar(Math.max(0.0001, Math.sin(u * Math.PI) * 1.05));
          } else {
            const stIdx = i % 3;
            _pm.lerpVectors(hubPos, stakeTargets[stIdx], u);
            _pm.y += Math.sin(u * Math.PI) * 0.4;
            _col.setHex(stakeColors[stIdx]);
            _s.setScalar(Math.max(0.0001, Math.sin(u * Math.PI) * 1.25));
          }
        }
        _e.set(wallT * 2.2 + i, wallT * 1.7, 0);
        _q.setFromEuler(_e);
        _m.compose(_pm, _q, _s);
        t2Pkts.setMatrixAt(i, _m);
        t2Pkts.setColorAt(i, _col);
      }
      t2Pkts.instanceMatrix.needsUpdate = true;
      if (t2Pkts.instanceColor) t2Pkts.instanceColor.needsUpdate = true;
    }

    // Smooth camera transition between Dual-Unit Paradox & Single-Unit Fragmented Data
    const goal = isParadox
      ? { az: Math.sin(wallT * 0.12) * 0.06, el: 0.25, dist: 23.2, tx: 0, ty: 1.95, tz: 1.35 }
      : { az: 0.72 + Math.sin(wallT * 0.16) * 0.08, el: 0.26, dist: 16.4, tx: 0, ty: 2.55, tz: 0.55 };

    orbitXs += (orbitX - orbitXs) * 0.12;
    orbitYs += (orbitY - orbitYs) * 0.12;

    if (!camCur.init) {
      Object.assign(camCur, goal, { init: true });
    } else {
      const k = 0.1;
      camCur.az += (goal.az - camCur.az) * k;
      camCur.el += (goal.el - camCur.el) * k;
      camCur.dist += (goal.dist - camCur.dist) * k;
      camCur.tx += (goal.tx - camCur.tx) * k;
      camCur.ty += (goal.ty - camCur.ty) * k;
      camCur.tz += (goal.tz - camCur.tz) * k;
    }

    const az = camCur.az + orbitXs;
    const el = clamp(camCur.el + orbitYs, 0.08, 1.05);
    const aspectScale = clamp(1.55 / camera.aspect, 1, 1.95);
    const d = camCur.dist * aspectScale;
    const tg = _p1.set(camCur.tx, camCur.ty, camCur.tz);
    camera.position.set(
      tg.x + Math.sin(az) * Math.cos(el) * d,
      tg.y + Math.sin(el) * d,
      tg.z + Math.cos(az) * Math.cos(el) * d,
    );
    camera.lookAt(tg);
    renderer.render(scene, camera);
  }

  return {
    setTab(tab) {
      activeTab = tab === 'fragmented' ? 'fragmented' : 'paradox';
      orbitX *= 0.15;
      orbitY *= 0.15;
    },
    setHours(h) {
      hours = Number(h) || 500;
    },
    setUnified(isUni) {
      unified = !!isUni;
    },
    setVisible(v) {
      visible = !!v;
    },
    getState() {
      return { activeTab, hours, unified };
    },
    render,
  };
}
