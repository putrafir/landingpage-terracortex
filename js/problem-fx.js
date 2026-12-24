import * as THREE from 'three';
import { clamp, hash, mix } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* Helper: crisp holographic CanvasTexture sign for 3D floating stage labels */
function makeHoloSign(text, subtext, borderHex, bgRgba, textHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function redraw(t1, t2, bCol, bgCol, txtCol) {
    ctx.clearRect(0, 0, 512, 144);
    ctx.fillStyle = bgCol;
    ctx.fillRect(4, 4, 504, 136);
    ctx.strokeStyle = bCol;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 132);
    ctx.fillStyle = txtCol;
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t1, 256, 62);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.86)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(t2, 256, 108);
    ctx.textAlign = 'left';
    tex.needsUpdate = true;
  }

  redraw(text, subtext, borderHex, bgRgba, textHex);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  return { mat, redraw };
}

/**
 * Dedicated 3D Visual Storytelling FX for the 4 Thesis Defense Problem Scenarios.
 * Only the active problem's FX group is visible; Overview & Hardware modes stay 100% pure studio.
 */
export function buildProblemFx(mats, parts, anchors) {
  const root = new THREE.Group();
  root.name = 'ProblemScenarioFX';

  const _pA = V(0, 0, 0);
  const _pB = V(0, 0, 0);
  const _pm = V(0, 0, 0);
  const _q = new THREE.Quaternion();
  const _s = V(1, 1, 1);
  const _e = new THREE.Euler();
  const _m = new THREE.Matrix4();
  const _col = new THREE.Color();

  /* ==========================================================================
   * M1 — EDGE IOT (Rezha):
   *  - 3D Cavitation Shock Rings & Bubble Bursts right on the Axial-Piston Pump
   *  - Live 3D Oscilloscope Signal Ribbon arcing PS1-PS4 -> ESP32
   *    (Flat staircase orange line in Masalah vs sharp 100Hz cyan wave in Solusi!)
   *  - 3D MQTT Protection Return Command Beam (ESP32 -> Pump) throttling RPM!
   * ========================================================================== */
  const m1Group = new THREE.Group();
  m1Group.visible = false;
  root.add(m1Group);

  // 3 concentric 3D cavitation shock rings around pump core
  const m1CavRings = [];
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xff4757,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.39, 36).rotateX(-Math.PI / 2), rMat);
    m1Group.add(ring);
    m1CavRings.push({ mesh: ring, mat: rMat, phase: i / 3 });
  }

  // 3D Cavitation micro-bubbles erupting around pump & MCV
  const CAV_BUBBLES = 28;
  const cavBubbleMat = new THREE.MeshBasicMaterial({ color: 0xff4757, transparent: true, opacity: 0.85 });
  const cavBubbles = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.048, 0), cavBubbleMat, CAV_BUBBLES);
  cavBubbles.frustumCulled = false;
  m1Group.add(cavBubbles);

  // Live 3D Signal Ribbon (PS1-PS4 -> ESP32) + True Cavitation Ghost Wave Ribbon
  const RIBBON_PTS = 72;
  const sigPositions = new Float32Array(RIBBON_PTS * 3);
  const sigGeo = new THREE.BufferGeometry();
  sigGeo.setAttribute('position', new THREE.BufferAttribute(sigPositions, 3));
  const sigMat = new THREE.LineBasicMaterial({ color: 0xff6b2c, transparent: true, opacity: 0.98 });
  const sigLine = new THREE.Line(sigGeo, sigMat);
  sigLine.frustumCulled = false;
  m1Group.add(sigLine);

  // Ribbon glowing beads along the signal wave (makes the 3D wave thick & legible in WebGL!)
  const sigBeadMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
  const sigBeads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 8, 6), sigBeadMat, RIBBON_PTS);
  sigBeads.frustumCulled = false;
  m1Group.add(sigBeads);

  // Ghost true 142 Hz wave (shows what flat tiling is missing in Masalah!)
  const ghostPositions = new Float32Array(RIBBON_PTS * 3);
  const ghostGeo = new THREE.BufferGeometry();
  ghostGeo.setAttribute('position', new THREE.BufferAttribute(ghostPositions, 3));
  const ghostMat = new THREE.LineBasicMaterial({ color: 0xff4757, transparent: true, opacity: 0.45 });
  const ghostLine = new THREE.Line(ghostGeo, ghostMat);
  ghostLine.frustumCulled = false;
  m1Group.add(ghostLine);

  // MQTT Protection Return Command Pulses (ESP32 -> Pump in Solusi!)
  const CMD_COUNT = 10;
  const cmdMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.92 });
  const cmdPulses = new THREE.InstancedMesh(new THREE.ConeGeometry(0.065, 0.19, 8).rotateX(Math.PI / 2), cmdMat, CMD_COUNT);
  cmdPulses.frustumCulled = false;
  m1Group.add(cmdPulses);

  const m1Sign = makeHoloSign('0.4 HZ STATIC TILING', '142 HZ KAVITASI LOLOS', '#ff4757', 'rgba(30,8,12,0.86)', '#ff9aa3');
  const m1SignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.62), m1Sign.mat);
  m1SignMesh.position.set(0.1, 4.65, -0.35);
  m1Group.add(m1SignMesh);

  /* ==========================================================================
   * M2 — DATA PIPELINE (Nafis):
   *  - Floating 3D Pipeline Telemetry Collector (3 Glass 1-Second Windows W1-W3)
   *  - Glowing 3D SHA-256 + Event-Time Watermark Filter Shield (Solusi)
   *  - Large, high-visibility 3D Data Packet Cubes streaming from 4 real sensors
   *    at realistic heterogeneous rates (Oil ~12Hz sparse vs Pressure >100Hz dense)
   * ========================================================================== */
  const m2Group = new THREE.Group();
  m2Group.visible = false;
  root.add(m2Group);

  const m2Collector = new THREE.Group();
  m2Collector.position.set(-0.35, 4.35, 0.55);
  m2Group.add(m2Collector);

  // 3 Floating 3D 1-Second Window Buckets (W1, W2, W3)
  const m2Buckets = [];
  for (let i = 0; i < 3; i++) {
    const bGroup = new THREE.Group();
    bGroup.position.set(0, 0, -1.25 + i * 1.25);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.92, 0.96), fillMat);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.88, 0.94, 0.98)), edgeMat);
    bGroup.add(box, wire);
    m2Collector.add(bGroup);
    m2Buckets.push({ group: bGroup, fillMat, edgeMat });
  }

  // Glowing SHA-256 + Watermark Filter Gate hovering beneath the 3 windows (in Solusi!)
  const wmShieldMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wmShield = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.65).rotateX(Math.PI / 2), wmShieldMat);
  wmShield.position.set(0, -0.78, 0);
  const wmShieldEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.18, 0.04, 3.68)),
    new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.9 }),
  );
  wmShieldEdge.position.set(0, -0.78, 0);
  m2Collector.add(wmShield, wmShieldEdge);

  const m2Sign = makeHoloSign('PROCESSING TIME', '49.98% SALAH JENDELA', '#ff4757', 'rgba(30,8,12,0.86)', '#ff9aa3');
  const m2SignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 0.7), m2Sign.mat);
  m2SignMesh.position.set(0, 1.05, 0);
  m2Collector.add(m2SignMesh);

  // Large 3D glowing Data Packet Cubes (distinct & unmistakable even from wide 3/4 view!)
  const M2_CUBES = 96;
  const m2CubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94 });
  const m2Cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.115, 0.115, 0.115), m2CubeMat, M2_CUBES);
  m2Cubes.frustumCulled = false;
  m2Cubes.renderOrder = 9;
  {
    const c0 = new THREE.Color(0x22d3ee);
    for (let i = 0; i < M2_CUBES; i++) m2Cubes.setColorAt(i, c0);
    if (m2Cubes.instanceColor) m2Cubes.instanceColor.needsUpdate = true;
  }
  m2Group.add(m2Cubes);

  // Reject Sparks right at SHA-256 shield (when corrupt/duplicate cubes are filtered in Solusi!)
  const REJECT_SPARKS = 24;
  const rejMat = new THREE.MeshBasicMaterial({ color: 0xff6b2c, transparent: true, opacity: 0.9 });
  const rejSparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.055, 0), rejMat, REJECT_SPARKS);
  rejSparks.frustumCulled = false;
  m2Collector.add(rejSparks);

  /* ==========================================================================
   * M3 — KABIN OPERATOR (Arifah):
   *  - 3D Bucket Protractor Arc (10°-80°) mounted directly on the Stick/Bucket hinge!
   *  - 3D WHITE Live Angle Needle + Glowing 3D GREEN Target Ghost Needle
   *  - 3D Translucent EMERALD GHOST BUCKET Silhouette at optimal 50° target angle
   *    so you literally watch the real bucket glide right into its green ghost target!
   *  - 3D Skyward Cloud-Lag Beam + Spinning Lag Ring (Masalah) vs Local Soft Chime (Solusi)
   *  - 3D Loud Crimson Siren Rings blasting around Operator Cab (Masalah)
   * ========================================================================== */
  const m3Group = new THREE.Group();
  m3Group.visible = false;
  root.add(m3Group);

  // Mount Bucket Angle Protractor & Ghost Silhouette onto armPivot (aligned at bucket hinge (0, -2.08, 0))
  const m3BucketHud = new THREE.Group();
  m3BucketHud.position.set(0.68, -2.08, 0);
  m3BucketHud.visible = false;
  parts.armPivot.add(m3BucketHud);

  // Color-coded 3D Protractor Arc (1.28m radius, in YZ plane facing +X cab side!)
  const mkArcSeg = (a0, a1, col) => {
    const geo = new THREE.RingGeometry(1.16, 1.32, 24, 1, a0, a1 - a0);
    geo.rotateY(Math.PI / 2);
    return new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
    );
  };
  // Bucket rotates around X: -bucket radians; map safe/warn/danger zones along the lower-front sweep
  m3BucketHud.add(
    mkArcSeg(-Math.PI * 0.88, -Math.PI * 0.62, 0xf97316),
    mkArcSeg(-Math.PI * 0.62, -Math.PI * 0.28, 0x10b981),
    mkArcSeg(-Math.PI * 0.28, -Math.PI * 0.04, 0xff4757),
  );

  // 3D WHITE Live Actual Bucket Pointer
  const m3ActualPointer = new THREE.Group();
  m3ActualPointer.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 1.24, 0.045).translate(0, -0.62, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    ),
    new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.18, 8).rotateX(Math.PI).translate(0, -1.30, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    ),
  );
  m3BucketHud.add(m3ActualPointer);

  // 3D EMERALD GREEN Target Ghost Pointer + Translucent Ghost Bucket Wireframe!
  const m3GhostPivot = new THREE.Group();
  m3GhostPivot.position.set(0, -2.08, 0);
  m3GhostPivot.visible = false;
  parts.armPivot.add(m3GhostPivot);

  const m3GhostMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const m3GhostWireMat = new THREE.LineBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.9 });
  {
    const bs = new THREE.Shape();
    bs.moveTo(0, 0);
    bs.lineTo(0.56, -0.05);
    bs.quadraticCurveTo(1.06, -0.26, 1.04, -0.90);
    bs.quadraticCurveTo(0.94, -1.26, 0.42, -1.24);
    bs.lineTo(-0.32, -1.00);
    bs.closePath();
    const gGeo = new THREE.ExtrudeGeometry(bs, { depth: 1.08, bevelEnabled: false })
      .translate(0, 0, -0.54)
      .rotateY(-Math.PI / 2);
    m3GhostPivot.add(new THREE.Mesh(gGeo, m3GhostMat));
    m3GhostPivot.add(new THREE.LineSegments(new THREE.EdgesGeometry(gGeo, 24), m3GhostWireMat));
  }

  const m3TargetPointer = new THREE.Group();
  const m3TargetMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.95 });
  m3TargetPointer.add(
    new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 0.06).translate(0, -0.66, 0), m3TargetMat),
    new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 8).rotateX(Math.PI).translate(0, -1.40, 0), m3TargetMat),
  );
  m3BucketHud.add(m3TargetPointer);

  // Skyward Cloud-Lag Beam + Overhead Spinning Cloud Timeout Ring (Masalah)
  const m3CloudGroup = new THREE.Group();
  m3Group.add(m3CloudGroup);
  const cloudBeamMat = new THREE.MeshBasicMaterial({
    color: 0xff4757,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cloudBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 3.0, 12, 1, true).translate(0, 1.5, 0), cloudBeamMat);
  m3CloudGroup.add(cloudBeam);
  const cloudSpinner = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.46, 24, 1, 0, Math.PI * 1.35).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff6b2c, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
  );
  cloudSpinner.position.y = 3.05;
  m3CloudGroup.add(cloudSpinner);
  const m3CloudSign = makeHoloSign('CLOUD RTT 740 MS', 'TERLAMBAT · ALARM BISING', '#ff4757', 'rgba(32,7,11,0.88)', '#ff9aa3');
  const m3CloudSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.64), m3CloudSign.mat);
  m3CloudSignMesh.position.set(0, 3.62, 0);
  m3CloudGroup.add(m3CloudSignMesh);

  // Cab Siren Blast Rings (3 giant expanding red rings in Masalah vs gentle emerald ring in Solusi)
  const m3SirenRings = [];
  for (let i = 0; i < 3; i++) {
    const sMat = new THREE.MeshBasicMaterial({
      color: 0xff4757,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const r = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.84, 36).rotateX(-Math.PI / 2), sMat);
    m3Group.add(r);
    m3SirenRings.push({ mesh: r, mat: sMat, phase: i / 3 });
  }

  // Enlarged Holographic Floating Target Ghost Needle Preview right beside Cab Roof (easy to read in 3D!)
  const m3HoloSign = makeHoloSign('OFFLINE 12.14 MS', 'IKUTI JARUM HIJAU → 50°', '#10b981', 'rgba(5,22,18,0.88)', '#6ee7b7');
  const m3HoloSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.66), m3HoloSign.mat);
  m3Group.add(m3HoloSignMesh);

  /* ==========================================================================
   * M4 — PUSAT ARMADA (Ahmad):
   *  - 3D Studio Miniature Mobile Workshop Rig (Service Truck) on the Stage Floor
   *  - 3D Illuminated Dispatch Lane + CSP Verifier / SAP Inventory Gate Portal
   *  - 3D Confounder Separation Arcs (Bucket Hard-Rock vs Healthy Pump)
   *  - 3D Reflexion Feedback Loop Arc bouncing off the CSP Gate!
   * ========================================================================== */
  const m4Group = new THREE.Group();
  m4Group.visible = false;
  root.add(m4Group);

  // Dispatch Lane along right side of excavator (X = -3.75, Z = -3.6 -> +0.8)
  const laneMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const laneMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 5.2).rotateX(-Math.PI / 2), laneMat);
  laneMesh.position.set(-3.75, 0.02, -1.2);
  m4Group.add(laneMesh);

  const laneEdgeMat = new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.8 });
  const laneWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.48, 0.02, 5.22)),
    laneEdgeMat,
  );
  laneWire.position.set(-3.75, 0.025, -1.2);
  m4Group.add(laneWire);

  // 3D CSP Verifier / SAP Inventory Gate Portal standing mid-lane at (-3.75, 0, -1.35)
  const cspGate = new THREE.Group();
  cspGate.position.set(-3.75, 0, -1.35);
  m4Group.add(cspGate);
  const cspPillarMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    metalness: 0.5,
  });
  const cspBarrierMat = new THREE.MeshBasicMaterial({
    color: 0xff4757,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  {
    const pillarGeo = new THREE.BoxGeometry(0.12, 1.55, 0.12);
    cspGate.add(
      new THREE.Mesh(pillarGeo.clone().translate(-0.76, 0.78, 0), cspPillarMat),
      new THREE.Mesh(pillarGeo.clone().translate(0.76, 0.78, 0), cspPillarMat),
      new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 0.14).translate(0, 1.56, 0), cspPillarMat),
    );
  }
  const cspBarrier = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.38), cspBarrierMat);
  cspBarrier.position.set(0, 0.74, 0);
  cspGate.add(cspBarrier);

  const m4GateSign = makeHoloSign('CSP VERIFIER', 'AUDIT SAP + RUL', '#10b981', 'rgba(6,22,18,0.9)', '#6ee7b7');
  const m4GateSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.6), m4GateSign.mat);
  m4GateSignMesh.position.set(0, 2.02, 0);
  cspGate.add(m4GateSignMesh);

  // 3D Studio Miniature Mobile Workshop Rig (Service Truck with crane box & roof strobe!)
  const rigTruck = new THREE.Group();
  rigTruck.position.set(-3.75, 0, -3.25);
  m4Group.add(rigTruck);
  const truckAccentMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });
  {
    // Chassis + Rear Workshop Box + Front Cab + 4 Wheels + Roof Beacon
    rigTruck.add(
      new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 1.88).translate(0, 0.30, 0), mats.charcoal),
      new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.68, 1.12).translate(0, 0.72, -0.32), mats.gunmetal),
      new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 1.14).translate(0, 0.74, -0.32), truckAccentMat),
      new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.62).translate(0, 0.66, 0.56), mats.yellow),
      new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.04).translate(0, 0.74, 0.87), mats.cabGlass),
      // Strobe beacon on roof
      new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 12).translate(0, 1.00, 0.56), truckAccentMat),
    );
    const wheelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.16, 16).rotateZ(Math.PI / 2);
    [
      [-0.48, 0.21, 0.54],
      [0.48, 0.21, 0.54],
      [-0.48, 0.21, -0.56],
      [0.48, 0.21, -0.56],
    ].forEach(([wx, wy, wz]) => {
      rigTruck.add(new THREE.Mesh(wheelGeo.clone().translate(wx, wy, wz), mats.darkSteel));
    });
  }
  const m4TruckSign = makeHoloSign('MOBILE RIG-02', 'STANDBY · 0% SALAH KIRIM', '#10b981', 'rgba(6,22,18,0.9)', '#6ee7b7');
  const m4TruckSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.58), m4TruckSign.mat);
  m4TruckSignMesh.position.set(0, 1.56, 0);
  rigTruck.add(m4TruckSignMesh);

  // 3D Confounder / Reflexion Beam Arcs connecting Excavator Pump & Bucket to CSP Gate
  const ARC_PTS = 36;
  const makeArcLine = col => {
    const pos = new Float32Array(ARC_PTS * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    m4Group.add(line);
    return { line, geo, mat, pos };
  };
  const m4ArcPump = makeArcLine(0x10b981);
  const m4ArcBucket = makeArcLine(0xf4b41a);
  const m4ReflexArc = makeArcLine(0xff6b2c);

  const m4PulseMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.95 });
  const m4PulseOrb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), m4PulseMat);
  m4Group.add(m4PulseOrb);

  // Track last text state to avoid redrawing CanvasTextures every frame
  const signState = { m1: '', m2: '', m3c: '', m3h: '', m4g: '', m4t: '' };

  function writeArc(arcObj, a, b, liftY, jitter = 0, t = 0) {
    const arr = arcObj.pos;
    for (let i = 0; i < ARC_PTS; i++) {
      const u = i / (ARC_PTS - 1);
      const x = mix(a.x, b.x, u);
      const z = mix(a.z, b.z, u);
      const y = mix(a.y, b.y, u) + Math.sin(u * Math.PI) * liftY + jitter * Math.sin(u * 26 + t * 18);
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    arcObj.geo.attributes.position.needsUpdate = true;
  }

  function update(activeProblemId, isSolution, subCase, t, S, vizState, camera) {
    const isM1 = activeProblemId === 'edge-iot';
    const isM2 = activeProblemId === 'data-pipeline';
    const isM3 = activeProblemId === 'cabin-operator';
    const isM4 = activeProblemId === 'fleet-ops';

    m1Group.visible = isM1;
    m2Group.visible = isM2;
    m3Group.visible = isM3;
    m3BucketHud.visible = isM3;
    m3GhostPivot.visible = isM3 && isSolution;
    m4Group.visible = isM4;

    /* ---- M1 UPDATE: 3D Cavitation Shockwaves + 0.4Hz Flat Ribbon vs 100Hz Live Ribbon + MQTT Protection ---- */
    if (isM1) {
      anchors.pumpCore.getWorldPosition(_pA);
      anchors.espEdge.getWorldPosition(_pB);

      const activeSpike = vizState?.activeSpike ?? 0.5;
      const isProtected = !!vizState?.isProtected;

      // 1. Cavitation shock rings & micro-bubbles erupting at pump
      m1CavRings.forEach(rc => {
        const cyc = (t * (isSolution ? 1.8 : 2.9) + rc.phase) % 1;
        rc.mesh.position.set(_pA.x, _pA.y + 0.12 + cyc * 0.55, _pA.z);
        rc.mesh.scale.setScalar(0.65 + cyc * (isProtected ? 1.5 : 2.6));
        rc.mat.color.setHex(isProtected ? 0x22d3ee : 0xff4757);
        rc.mat.opacity = (1 - cyc) * (0.25 + activeSpike * 0.7);
      });

      for (let i = 0; i < CAV_BUBBLES; i++) {
        const life = (t * (isProtected ? 1.1 : 2.6) + hash(i * 7 + 1)) % 1;
        const ang = hash(i * 13 + 3) * Math.PI * 2;
        const rad = 0.18 + hash(i * 19 + 5) * 0.45 * life;
        _pm.set(_pA.x + Math.cos(ang) * rad, _pA.y + 0.05 + life * 0.85, _pA.z + Math.sin(ang) * rad);
        _e.set(life * 8, life * 6, i);
        _q.setFromEuler(_e);
        const sz = (isProtected ? 0.5 : 1.0) * (1 - life) * (0.35 + activeSpike * 0.9);
        _s.setScalar(Math.max(0.0001, sz));
        _m.compose(_pm, _q, _s);
        cavBubbles.setMatrixAt(i, _m);
      }
      cavBubbles.instanceMatrix.needsUpdate = true;
      cavBubbleMat.color.setHex(isProtected ? 0x22d3ee : 0xff4757);

      // 2. Live 3D Signal Ribbon from PS1-PS4 -> ESP32!
      anchors.psArray.getWorldPosition(_pA);
      const stepIdx = Math.floor(t / 2.2);
      const flatVal = 0.08 * Math.sin(stepIdx * 2.1);

      for (let i = 0; i < RIBBON_PTS; i++) {
        const u = i / (RIBBON_PTS - 1);
        const env = Math.sin(u * Math.PI);
        const waveT = t - (1 - u) * 2.6;
        const burst = Math.max(0, Math.sin(waveT * 2.2) - 0.25) / 0.75;
        const trueDisp = (burst * 0.48 + burst * 0.28 * Math.sin(waveT * 38.0)) * env;

        // Ghost true 142 Hz wave (red dashed/thin behind flatline in Masalah)
        const bx = mix(_pA.x, _pB.x, u);
        const by = mix(_pA.y, _pB.y, u) + env * 0.85;
        const bz = mix(_pA.z, _pB.z, u);
        ghostPositions[i * 3] = bx;
        ghostPositions[i * 3 + 1] = by + trueDisp;
        ghostPositions[i * 3 + 2] = bz;

        // Measured wave: FLAT STEP STAIRCASE in Masalah vs FULL 100 Hz CAPTURE in Solusi!
        const measDisp = isSolution
          ? trueDisp
          : (Math.sin(Math.floor(waveT / 1.4) * 1.9) * 0.09 + flatVal * 0.2) * env;
        const sy = by + measDisp;
        sigPositions[i * 3] = bx;
        sigPositions[i * 3 + 1] = sy;
        sigPositions[i * 3 + 2] = bz;

        _pm.set(bx, sy, bz);
        _s.setScalar(isSolution ? (i % 2 === 0 ? 1.0 : 0.6) : i % 3 === 0 ? 1.1 : 0.0001);
        _m.compose(_pm, _q.identity(), _s);
        sigBeads.setMatrixAt(i, _m);
      }
      sigGeo.attributes.position.needsUpdate = true;
      ghostGeo.attributes.position.needsUpdate = true;
      sigBeads.instanceMatrix.needsUpdate = true;
      ghostLine.visible = !isSolution;
      sigMat.color.setHex(isSolution ? 0x22d3ee : 0xff6b2c);
      sigBeadMat.color.setHex(isSolution ? 0x6ee7b7 : 0xff6b2c);

      // 3. MQTT Protection Return Command Pulses (ESP32 -> Pump in Solusi!)
      cmdPulses.visible = isSolution;
      if (isSolution) {
        for (let i = 0; i < CMD_COUNT; i++) {
          const u = (t * 0.95 + i / CMD_COUNT) % 1;
          _pm.lerpVectors(_pB, _pA, u);
          _pm.y += Math.sin(u * Math.PI) * 0.32 - 0.15;
          const sc = Math.sin(u * Math.PI) * (isProtected ? 1.25 : 0.72);
          _s.setScalar(Math.max(0.0001, sc));
          _q.setFromUnitVectors(V(0, 0, 1), V(_pA.x - _pB.x, _pA.y - _pB.y, _pA.z - _pB.z).normalize());
          _m.compose(_pm, _q, _s);
          cmdPulses.setMatrixAt(i, _m);
        }
        cmdPulses.instanceMatrix.needsUpdate = true;
      }

      // Signboard always faces camera cleanly
      m1SignMesh.lookAt(camera.position);
      const k1 = isSolution ? (isProtected ? 'sol_prot' : 'sol_ok') : 'prob';
      if (signState.m1 !== k1) {
        signState.m1 = k1;
        if (!isSolution) {
          m1Sign.redraw('0.4 HZ STATIC TILING', 'GELOMBANG DATAR · 142 HZ LOLOS', '#ff4757', 'rgba(30,8,12,0.88)', '#ff9aa3');
        } else if (isProtected) {
          m1Sign.redraw('MQTT PROTEKSI AKTIF', '100 HZ + INT8 · RPM DITURUNKAN', '#10b981', 'rgba(5,24,18,0.88)', '#6ee7b7');
        } else {
          m1Sign.redraw('100 HZ + HYBRID INT8', '230.7 KB · 1.34 MS · QATR 0% FP', '#22d3ee', 'rgba(6,20,28,0.88)', '#67e8f9');
        }
      }
    }

    /* ---- M2 UPDATE: Floating 3D Windows + Large Multi-Rate Cubes + SHA-256 Watermark Shield ---- */
    if (isM2) {
      m2SignMesh.lookAt(camera.position);
      wmShield.visible = isSolution;
      wmShieldEdge.visible = isSolution;
      rejSparks.visible = isSolution;

      // Color 3D window buckets (Red chaotic flash in Masalah vs Crisp Emerald aligned pulse in Solusi)
      m2Buckets.forEach((bk, idx) => {
        if (!isSolution) {
          const bad = Math.sin(t * 5.2 + idx * 1.9) > -0.15;
          bk.fillMat.color.setHex(bad ? 0xff4757 : 0xff6b2c);
          bk.fillMat.opacity = bad ? 0.24 : 0.12;
          bk.edgeMat.color.setHex(bad ? 0xff4757 : 0xf4b41a);
        } else {
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 - idx * 1.2);
          bk.fillMat.color.setHex(0x10b981);
          bk.fillMat.opacity = 0.14 + pulse * 0.14;
          bk.edgeMat.color.setHex(0x6ee7b7);
        }
      });

      const k2 = isSolution ? 'sol' : 'prob';
      if (signState.m2 !== k2) {
        signState.m2 = k2;
        if (!isSolution) {
          m2Sign.redraw('PROCESSING TIME', '49.98% SALAH JENDELA · SKEW 8.06 MS', '#ff4757', 'rgba(30,8,12,0.88)', '#ff9aa3');
        } else {
          m2Sign.redraw('EVENT-TIME WATERMARK 1S', 'SHA-256 DEDUP · 0% SALAH · 1.44 MS', '#10b981', 'rgba(5,24,18,0.88)', '#6ee7b7');
        }
      }

      // Large 3D Data Packet Cubes flying from all 4 real sensors -> 3 floating 3D windows!
      const srcAnchors = [anchors.psArray, anchors.oilTemp, anchors.imuNode, anchors.bktEncoder];
      const srcCols = [0x22d3ee, 0xf4b41a, 0x10b981, 0x60a5fa];
      const wTarget = [V(-0.35, 4.35, -0.70), V(-0.35, 4.35, 0.55), V(-0.35, 4.35, 1.80)];

      for (let i = 0; i < M2_CUBES; i++) {
        const sIdx = i % 4;
        // Realistic heterogeneous rate: NTC Oil (~12 Hz) emits ~5x sparser than Pressure (>100 Hz)!
        if (sIdx === 1 && i % 16 !== 1) {
          _m.makeScale(0, 0, 0);
          m2Cubes.setMatrixAt(i, _m);
          continue;
        }

        srcAnchors[sIdx].getWorldPosition(_pA);
        const winIdx = Math.floor(i / 4) % 3;
        _pB.copy(wTarget[winIdx]);
        _pB.x += ((i % 3) - 1) * 0.22;
        _pB.y += (sIdx - 1.5) * 0.16;

        let u;
        let sc = 1.0;
        _col.setHex(srcCols[sIdx]);

        if (!isSolution) {
          const glitch = i % 8;
          if (glitch === 0) {
            // Delayed 500ms: stalls mid-flight then lands in WRONG window!
            u = (t * 0.28 + hash(i * 5)) % 1;
            if (u > 0.38 && u < 0.68) u = 0.38 + (u - 0.38) * 0.1;
            _pB.copy(wTarget[(winIdx + 1) % 3]);
            _col.setHex(0xff6b2c);
            sc = 1.25;
          } else if (glitch === 1) {
            // Out-of-order: bounces backward!
            u = 1 - ((t * 0.65 + hash(i * 11)) % 1);
            _col.setHex(0xf4b41a);
            sc = 1.15;
          } else if (glitch === 2) {
            // Corrupt crimson cube slamming straight into bucket!
            u = (t * 0.85 + hash(i * 13)) % 1;
            _col.setHex(0xff4757);
            sc = 1.45;
          } else if (glitch === 3) {
            // Duplicate twin cube riding right next to neighbor
            u = (t * 0.58 + hash(Math.floor(i / 2) * 9)) % 1;
            _pB.z += 0.14;
            _col.setHex(0xfbbf24);
            sc = 1.15;
          } else {
            u = (t * (sIdx === 0 ? 0.92 : 0.56) + hash(i * 7)) % 1;
          }
        } else {
          // SOLUSI: Corrupt & duplicate packets stop and dissolve at the SHA-256 shield (u = 0.72),
          // while valid packets align cleanly in synchronized Event-Time cohorts!
          const cohort = Math.floor(i / 12) / 8;
          u = (t * 0.58 + cohort) % 1;
          if (i % 8 === 2 || i % 8 === 3) {
            // Rejected at SHA-256 shield before entering windows!
            if (u > 0.66) {
              sc = 0;
            } else {
              _col.setHex(i % 8 === 2 ? 0xff4757 : 0xfbbf24);
              sc = (1 - u / 0.66) * 1.1;
            }
          } else {
            _col.setHex(u > 0.72 ? 0x6ee7b7 : srcCols[sIdx]);
            sc = 0.95;
          }
        }

        if (sc <= 0.01) {
          _m.makeScale(0, 0, 0);
          m2Cubes.setMatrixAt(i, _m);
          continue;
        }
        _pm.lerpVectors(_pA, _pB, u);
        _pm.y += Math.sin(u * Math.PI) * 0.55;
        _e.set(t * 2.5 + i, t * 1.9 + i, 0);
        _q.setFromEuler(_e);
        _s.setScalar(sc * Math.sin(clamp(u, 0.02, 0.98) * Math.PI));
        _m.compose(_pm, _q, _s);
        m2Cubes.setMatrixAt(i, _m);
        m2Cubes.setColorAt(i, _col);
      }
      m2Cubes.instanceMatrix.needsUpdate = true;
      if (m2Cubes.instanceColor) m2Cubes.instanceColor.needsUpdate = true;

      // SHA-256 Shield dissolve sparks in Solusi
      if (isSolution) {
        for (let i = 0; i < REJECT_SPARKS; i++) {
          const life = (t * 1.9 + hash(i * 11)) % 1;
          const sx = (hash(i * 3) - 0.5) * 1.05;
          const sz = (hash(i * 7) - 0.5) * 3.1;
          _pm.set(sx + Math.sin(i + life * 6) * 0.25, -0.78 - life * 0.45, sz);
          _e.set(life * 7, i, life * 5);
          _q.setFromEuler(_e);
          _s.setScalar(Math.max(0.0001, (1 - life) * 1.1));
          _m.compose(_pm, _q, _s);
          rejSparks.setMatrixAt(i, _m);
        }
        rejSparks.instanceMatrix.needsUpdate = true;
      }
    }

    /* ---- M3 UPDATE: 3D Bucket Protractor + Green Ghost Bucket + Cloud Lag vs Soft Chime ---- */
    if (isM3) {
      // Actual pointer rotates cleanly with bucketPivot (-S.bucket)
      m3ActualPointer.rotation.x = -S.bucket;

      // Target Ghost Bucket & Pointer sit at exact safe counterfactual angle (-0.44 rad ≈ 50°!)
      m3TargetPointer.visible = isSolution;
      if (isSolution) {
        const targetRad = -0.44;
        m3TargetPointer.rotation.x = -targetRad;
        m3GhostPivot.rotation.x = -targetRad;
        const settled = !!vizState?.settled;
        m3GhostMat.opacity = settled ? 0.14 : 0.24 + 0.12 * Math.sin(t * 5.0);
        m3GhostWireMat.opacity = settled ? 0.55 : 0.95;
      }

      // Cab-top positions in world space
      anchors.cabHmi.getWorldPosition(_pA);
      const cabTop = V(_pA.x - 0.15, _pA.y + 0.72, _pA.z - 0.25);

      // Cloud-lag beam (ONLY in Masalah!)
      m3CloudGroup.visible = !isSolution;
      if (!isSolution) {
        m3CloudGroup.position.copy(cabTop);
        cloudSpinner.rotation.y = t * 5.5;
        cloudBeamMat.opacity = 0.22 + 0.22 * Math.sin(t * 7.0);
        m3CloudSignMesh.lookAt(camera.position);
      }

      // Floating Offline Ghost Sign (ONLY in Solusi!)
      m3HoloSignMesh.visible = isSolution;
      if (isSolution) {
        m3HoloSignMesh.position.set(cabTop.x, cabTop.y + 1.15, cabTop.z + 0.35);
        m3HoloSignMesh.lookAt(camera.position);
        const k3 = vizState?.settled ? 'settled' : 'guiding';
        if (signState.m3h !== k3) {
          signState.m3h = k3;
          if (vizState?.settled) {
            m3HoloSign.redraw('ZONA AMAN (<280 BAR)', 'SOFT CHIME · 12.14 MS OFFLINE', '#10b981', 'rgba(5,26,20,0.9)', '#6ee7b7');
          } else {
            m3HoloSign.redraw('TARGET GHOST NEEDLE', 'OFFLINE 12.14 MS → LANDAIKAN 50°', '#22d3ee', 'rgba(6,22,28,0.9)', '#67e8f9');
          }
        }
      }

      // Loud Crimson Siren Rings (Masalah) vs Gentle Soft Chime Ring (Solusi)
      m3SirenRings.forEach((sr, idx) => {
        if (!isSolution) {
          const cyc = (t * 2.2 + sr.phase) % 1;
          sr.mesh.visible = true;
          sr.mesh.position.set(cabTop.x, cabTop.y + 0.08 + cyc * 0.4, cabTop.z);
          sr.mesh.scale.setScalar(0.85 + cyc * 2.8);
          sr.mat.color.setHex(0xff4757);
          sr.mat.opacity = (1 - cyc) * 0.78;
        } else {
          // Single gentle emerald soft chime ring!
          sr.mesh.visible = idx === 0;
          if (idx === 0) {
            const cyc = (t * 0.65) % 1;
            sr.mesh.position.set(cabTop.x, cabTop.y + 0.12, cabTop.z);
            sr.mesh.scale.setScalar(0.8 + cyc * 1.65);
            sr.mat.color.setHex(0x10b981);
            sr.mat.opacity = (1 - cyc) * (vizState?.settled ? 0.55 : 0.25);
          }
        }
      });
    }

    /* ---- M4 UPDATE: 3D Mobile Workshop Rig + CSP Gate + Confounder Separation & Reflexion Loop ---- */
    if (isM4) {
      const isPumpFault = subCase === 'pump_fault';
      const loopPhase = vizState?.loopPhase ?? 0;
      const step = Math.floor(loopPhase * 3); // 0 = R1 reject, 1 = R2 OEM fix, 2 = PASS dispatch

      anchors.pumpCore.getWorldPosition(_pA);
      anchors.bktTeeth.getWorldPosition(_pB);
      const gatePos = V(-3.75, 1.45, -1.35);

      m4GateSignMesh.lookAt(camera.position);
      m4TruckSignMesh.lookAt(camera.position);

      if (!isPumpFault) {
        // KASUS A: BATU KERAS SEHAT (CONFOUNDER)
        writeArc(m4ArcPump, _pA, gatePos, 0.9, 0, t);
        writeArc(m4ArcBucket, _pB, gatePos, 1.4, 0, t);
        m4ArcPump.line.visible = true;
        m4ArcBucket.line.visible = true;
        m4ReflexArc.line.visible = false;

        m4ArcPump.mat.color.setHex(0x10b981); // Pump is visibly GREEN healthy!
        m4ArcBucket.mat.color.setHex(0xf4b41a); // Bucket is on HARD_ROCK

        if (!isSolution) {
          // MASALAH: LLM langsung panik -> 3D Mobile Workshop Rig drives out unnecessarily (FALSE DISPATCH!)
          const driveCycle = (t * 0.35) % 1;
          rigTruck.position.z = mix(-3.3, 0.55, Math.min(1, driveCycle * 1.4));
          cspBarrier.visible = false;
          cspPillarMat.color.setHex(0xff4757);
          cspPillarMat.emissive.setHex(0xff2e43);
          laneMat.color.setHex(0xff4757);
          laneEdgeMat.color.setHex(0xff4757);
          truckAccentMat.color.setHex(0xff4757);
          truckAccentMat.emissive.setHex(0xff2e43);
          m4PulseOrb.visible = true;
          const pu = (t * 1.2) % 1;
          _pm.lerpVectors(_pB, gatePos, pu);
          _pm.y += Math.sin(pu * Math.PI) * 1.4;
          m4PulseOrb.position.copy(_pm);
          m4PulseMat.color.setHex(0xff4757);

          if (signState.m4g !== 'a_prob') {
            signState.m4g = 'a_prob';
            m4GateSign.redraw('LLM LANGSUNG', 'PANIK BATU KERAS · SALAH VONIS!', '#ff4757', 'rgba(34,7,11,0.9)', '#ff9aa3');
          }
          if (signState.m4t !== 'a_prob') {
            signState.m4t = 'a_prob';
            m4TruckSign.redraw('FALSE DISPATCH!', '100% SALAH KIRIM MEKANIK', '#ff4757', 'rgba(34,7,11,0.9)', '#ff9aa3');
          }
        } else {
          // SOLUSI: Confounder separated! Truck stays calmly PARKED behind green standby barrier!
          rigTruck.position.z = mix(rigTruck.position.z, -3.25, 0.12);
          cspBarrier.visible = true;
          cspBarrierMat.color.setHex(0x10b981);
          cspBarrierMat.opacity = 0.22;
          cspPillarMat.color.setHex(0x10b981);
          cspPillarMat.emissive.setHex(0x10b981);
          laneMat.color.setHex(0x10b981);
          laneEdgeMat.color.setHex(0x10b981);
          truckAccentMat.color.setHex(0x10b981);
          truckAccentMat.emissive.setHex(0x10b981);
          m4PulseOrb.visible = true;
          const pu = (t * 0.9) % 1;
          _pm.lerpVectors(_pA, gatePos, pu);
          _pm.y += Math.sin(pu * Math.PI) * 0.9;
          m4PulseOrb.position.copy(_pm);
          m4PulseMat.color.setHex(0x10b981);

          if (signState.m4g !== 'a_sol') {
            signState.m4g = 'a_sol';
            m4GateSign.redraw('CONFOUNDER SHIELD', 'BATU KERAS ≠ RUSAK (α=0.28)', '#10b981', 'rgba(5,24,18,0.9)', '#6ee7b7');
          }
          if (signState.m4t !== 'a_sol') {
            signState.m4t = 'a_sol';
            m4TruckSign.redraw('MOBILE RIG STANDBY', '0% SALAH KIRIM MEKANIK', '#10b981', 'rgba(5,24,18,0.9)', '#6ee7b7');
          }
        }
      } else {
        // KASUS B: ANOMALI POMPA ASLI (CSP VERIFIER + REFLEXION LOOP + SAP OEM)
        writeArc(m4ArcPump, _pA, gatePos, 0.95, 0.04, t);
        m4ArcPump.line.visible = true;
        m4ArcBucket.line.visible = false;
        m4ArcPump.mat.color.setHex(0xff4757);

        if (!isSolution) {
          // MASALAH: One-way LLM sends truck straight into red SAP=0 / RUL violation wall!
          const bump = Math.sin(t * 4.0) * 0.08;
          rigTruck.position.z = -2.32 + bump;
          m4ReflexArc.line.visible = false;
          cspBarrier.visible = true;
          cspBarrierMat.color.setHex(0xff4757);
          cspBarrierMat.opacity = 0.48 + 0.2 * Math.sin(t * 8);
          cspPillarMat.color.setHex(0xff4757);
          cspPillarMat.emissive.setHex(0xff2e43);
          laneMat.color.setHex(0xff4757);
          laneEdgeMat.color.setHex(0xff4757);
          truckAccentMat.color.setHex(0xff6b2c);
          truckAccentMat.emissive.setHex(0xff4500);
          m4PulseOrb.visible = false;

          if (signState.m4g !== 'b_prob') {
            signState.m4g = 'b_prob';
            m4GateSign.redraw('PELANGGARAN 49.6%', 'STOK SAP=0 / LEWAT RUL!', '#ff4757', 'rgba(34,7,11,0.9)', '#ff9aa3');
          }
          if (signState.m4t !== 'b_prob') {
            signState.m4t = 'b_prob';
            m4TruckSign.redraw('WO TIDAK VALID', 'LLM 1-ARAH TANPA AUDIT', '#ff6b2c', 'rgba(34,14,8,0.9)', '#ffb18f');
          }
        } else {
          // SOLUSI: Animated 3-Step Reflexion Loop (R1 Reject -> R2 OEM Fix -> R3 CSP PASS & Dispatch!)
          m4ReflexArc.line.visible = step <= 1;
          if (step <= 1) {
            writeArc(m4ReflexArc, gatePos, _pA, 1.85, 0, t);
            m4ReflexArc.mat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            m4PulseOrb.visible = true;
            const pu = (loopPhase * 3) % 1;
            if (step === 0) _pm.lerpVectors(gatePos, _pA, pu);
            else _pm.lerpVectors(_pA, gatePos, pu);
            _pm.y += Math.sin(pu * Math.PI) * 1.85;
            m4PulseOrb.position.copy(_pm);
            m4PulseMat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
          } else {
            m4PulseOrb.visible = false;
          }

          if (step < 2) {
            rigTruck.position.z = mix(rigTruck.position.z, -3.15, 0.14);
            cspBarrier.visible = true;
            cspBarrierMat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            cspBarrierMat.opacity = 0.34;
            cspPillarMat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            cspPillarMat.emissive.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            laneMat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            laneEdgeMat.color.setHex(step === 0 ? 0xff6b2c : 0x22d3ee);
            truckAccentMat.color.setHex(0xf4b41a);
            truckAccentMat.emissive.setHex(0xf4b41a);
          } else {
            // STEP 2: CSP PASS -> Barrier opens, Mobile Workshop Rig rolls smoothly to excavator!
            const pDrive = clamp((loopPhase - 2 / 3) * 3.6, 0, 1);
            rigTruck.position.z = mix(-3.15, 0.45, pDrive);
            cspBarrier.visible = false;
            cspPillarMat.color.setHex(0x10b981);
            cspPillarMat.emissive.setHex(0x10b981);
            laneMat.color.setHex(0x10b981);
            laneEdgeMat.color.setHex(0x10b981);
            truckAccentMat.color.setHex(0x10b981);
            truckAccentMat.emissive.setHex(0x10b981);
          }

          const gKey = `b_sol_${step}`;
          if (signState.m4g !== gKey) {
            signState.m4g = gKey;
            if (step === 0) {
              m4GateSign.redraw('CSP TEGUR (R1)', 'STOK PART UTAMA = 0', '#ff6b2c', 'rgba(34,14,8,0.9)', '#ffb18f');
            } else if (step === 1) {
              m4GateSign.redraw('REFLEXION (R2)', 'PILIH OEM SAP + CEK RUL', '#22d3ee', 'rgba(6,22,30,0.9)', '#67e8f9');
            } else {
              m4GateSign.redraw('CSP PASS (0% ERR)', 'OEM OK · RUL TERVERIFIKASI', '#10b981', 'rgba(5,24,18,0.9)', '#6ee7b7');
            }
          }
          const tKey = `b_sol_t_${step}`;
          if (signState.m4t !== tKey) {
            signState.m4t = tKey;
            if (step < 2) {
              m4TruckSign.redraw('MENUNGGU CSP', 'REFLEXION LOOP AKTIF...', '#22d3ee', 'rgba(6,22,30,0.9)', '#67e8f9');
            } else {
              m4TruckSign.redraw('DISPATCH VALID ✓', 'BAWA OEM SEAL KIT · RUL OK', '#10b981', 'rgba(5,24,18,0.9)', '#6ee7b7');
            }
          }
        }
      }
    }
  }

  return { root, update };
}
