import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { clamp, hash, mix } from './timeline.js';
import { merge, place, shadowed, tagPickable } from './excavator.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* Build all 6 TerraCortex Hardware & Sensor Modules + Telemetry Data Flow + Strata Stage */
export function buildTerraCortexSensors(mats, mountTargets) {
  const anchors = {};
  const addAnchor = (name, parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors[name] = o;
    return o;
  };

  // Sensor mount root container (can smoothly re-parent or mirror Hybrid GLB transforms)
  const sensorNodes = {};

  // ---- 1. HYDRAULIC PRESSURE MANIFOLD (PS1–PS4) ----
  const psGroup = new THREE.Group();
  psGroup.name = 'Sensor_PS1_PS4';
  psGroup.position.set(-0.42, 0.60, 0.28);
  mountTargets.hydraulicCore.add(psGroup);

  const psRings = [];
  const psWaveMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });
  let psWaveMesh = null;
  {
    // CNC Manifold Bar
    psGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.14), mats.steel)));

    // 4 Pressure Transducers (PS1–PS4)
    for (let i = 0; i < 4; i++) {
      const x = mix(-0.165, 0.165, i / 3);
      const tx = new THREE.Group();
      tx.position.set(x, 0.09, 0);
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.09, 6), mats.chrome)));
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.08, 12).translate(0, 0.08, 0), mats.darkSteel)));
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20).rotateX(Math.PI / 2).translate(0, 0.055, 0), ringMat);
      tx.add(ring);
      psRings.push(ringMat);
      psGroup.add(tx);
    }

    psWaveMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.21, 32).rotateX(-Math.PI / 2), psWaveMat);
    psWaveMesh.position.y = 0.16;
    psGroup.add(psWaveMesh);
  }
  tagPickable(psGroup, 'HYDRAULIC', 'PS1–PS4 Hydraulic Pressure Array');
  addAnchor('psArray', psGroup, 0, 0.18, 0);
  addAnchor('pumpCore', mountTargets.hydraulicCore, -0.42, 0.38, -0.05);
  sensorNodes.hydraulic = psGroup;

  // ---- 2. NTC OIL TEMPERATURE & ENGINE RPM SENSOR ----
  const ntcGroup = new THREE.Group();
  ntcGroup.name = 'Sensor_NTC_OilTemp';
  ntcGroup.position.set(-0.28, 0.50, 0.06);
  mountTargets.oilTank.add(ntcGroup);
  const ntcGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  {
    ntcGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 8), mats.copper)));
    ntcGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 14).translate(0, 0.11, 0), mats.darkSteel)));
    ntcGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 24).rotateX(Math.PI / 2).translate(0, 0.07, 0), ntcGlowMat));
  }
  tagPickable(ntcGroup, 'HYDRAULIC', 'NTC Hydraulic Oil Temp Sensor');
  addAnchor('oilTemp', ntcGroup, 0, 0.18, 0);
  sensorNodes.oilTemp = ntcGroup;

  // ---- 3. MPU6050 6-AXIS IMU VIBRATION NODE (on Boom Arch, clear of XCMG decal) ----
  const imuGroup = new THREE.Group();
  imuGroup.name = 'Sensor_MPU6050_IMU';
  imuGroup.position.set(0.30, 1.34, 1.88);
  mountTargets.boom.add(imuGroup);

  const imuVecGroup = new THREE.Group();
  imuGroup.add(imuVecGroup);
  const imuChipGlow = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.1,
  });
  {
    // Rugged IP67 CNC enclosure
    imuGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.28), mats.charcoal)));
    // Exposed translucent sensor window showing blue MPU6050 PCB + MEMS IC
    imuGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.20).translate(0.055, 0, 0), mats.pcb));
    imuGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.06).translate(0.064, 0, 0), imuChipGlow));
    // Mounting flange & cyan corner ring
    imuGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.25, 0.31).translate(-0.045, 0, 0), mats.steel));

    // Triaxial Vibration Vectors (X, Y, Z)
    const mkAxis = (dir, col) => {
      const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 });
      const g = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8).translate(0, 0.17, 0), m);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 8).translate(0, 0.36, 0), m);
      g.add(shaft, tip);
      if (dir === 'x') g.rotation.z = -Math.PI / 2;
      if (dir === 'z') g.rotation.x = Math.PI / 2;
      return g;
    };
    imuVecGroup.position.set(0.08, 0, 0);
    imuVecGroup.add(mkAxis('x', 0xff6b2c), mkAxis('y', 0x22d3ee), mkAxis('z', 0x10b981));
  }
  tagPickable(imuGroup, 'BOOM IMU', 'MPU6050 6-Axis IMU Vibration Node');
  addAnchor('imuNode', imuGroup, 0.12, 0.08, 0);
  addAnchor('boomCyl', mountTargets.boom, 0.24, 0.92, 1.55);
  sensorNodes.imu = imuGroup;

  // ---- 4. BUCKET ANGLE ROTARY ENCODER & STRATA SCANNER ----
  const bktSensor = new THREE.Group();
  bktSensor.name = 'Sensor_BucketEncoder';
  bktSensor.position.set(0.32, 0.0, 0.0);
  mountTargets.bucket.add(bktSensor);

  let bktArcMesh = null;
  const strataConeMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  let strataCone = null;
  {
    bktSensor.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 20).rotateZ(Math.PI / 2), mats.charcoal)));
    bktSensor.add(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.015, 8, 28).rotateY(Math.PI / 2).translate(0.04, 0, 0), mats.amber));
    // Live Angle Arc Ring
    bktArcMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.19, 0.225, 24, 1, 0, Math.PI * 0.6).rotateY(Math.PI / 2).translate(0.06, 0, 0),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
    );
    bktSensor.add(bktArcMesh);

    // Subtle geological strata scan cone beneath bucket teeth
    strataCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.15, 24, 1, true).translate(-0.28, -1.25, -0.22),
      strataConeMat,
    );
    bktSensor.add(strataCone);
  }
  tagPickable(bktSensor, 'BUCKET', 'Bucket Angle Encoder & Soil Strata Sensor');
  addAnchor('bktEncoder', bktSensor, 0.08, 0.06, 0);
  addAnchor('bktTeeth', mountTargets.bucket, 0, -1.04, -0.45);
  sensorNodes.bucket = bktSensor;

  // ---- 5. ESP32 DEVKIT C V4 EDGE TELEMETRY & J1939 BOX ----
  const espGroup = new THREE.Group();
  espGroup.name = 'Sensor_ESP32_Edge';
  espGroup.position.set(0.36, 0.86, -0.58);
  mountTargets.cab.add(espGroup);

  const espLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.4,
  });
  {
    // Open-frame anodized Edge telemetry enclosure
    espGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.14), mats.darkSteel)));
    // ESP32 DevKit C V4 PCB inside
    espGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.025).translate(0, 0, 0.07), mats.pcb));
    // Silver ESP-WROOM-32 RF Shield
    espGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.025).translate(0, 0.06, 0.09), mats.chrome)));
    // Gold GPIO Header Pins (2 rows of 14 pins)
    const pinParts = [];
    for (let i = 0; i < 12; i++) {
      const py = mix(-0.12, 0.12, i / 11);
      pinParts.push(
        place(new THREE.BoxGeometry(0.012, 0.012, 0.028), V(-0.088, py, 0.09)),
        place(new THREE.BoxGeometry(0.012, 0.012, 0.028), V(0.088, py, 0.09)),
      );
    }
    espGroup.add(new THREE.Mesh(merge(pinParts), mats.copper));
    // WiFi / MQTT External SMA Antenna
    espGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.32, 10).translate(0.10, 0.32, 0), mats.charcoal)));
    espGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8).translate(0.10, 0.49, 0), mats.cyan));
    // Live MQTT TX Status LED
    espGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8).translate(-0.04, -0.09, 0.092), espLedMat));
    // CAN-Bus J1939 Deutsch Connector
    espGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 12).rotateX(Math.PI / 2).translate(-0.09, -0.18, 0), mats.amber)));
  }
  tagPickable(espGroup, 'ESP32 EDGE', 'ESP32 DevKit C V4 + J1939 Telemetry');
  addAnchor('espEdge', espGroup, 0.14, 0.14, 0.08);
  sensorNodes.esp32 = espGroup;

  // ---- 6. IN-CAB HMI TABLET + SSD1306 OLED + BUZZER & WARNING LED ----
  const hmiGroup = new THREE.Group();
  hmiGroup.name = 'Sensor_InCab_HMI';
  hmiGroup.position.set(0.34, 0.92, 0.44);
  hmiGroup.rotation.y = -0.35;
  mountTargets.cab.add(hmiGroup);

  // Live 2D CanvasTexture for the 3D In-Cab Tablet Screen!
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 256;
  scrCanvas.height = 160;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;

  const hmiWarnLedMat = new THREE.MeshStandardMaterial({
    color: 0xff4757,
    emissive: 0xff2e43,
    emissiveIntensity: 0.2,
  });

  {
    // Ruggedized Tablet Body
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.035), mats.darkSteel)));
    // Glowing Live Screen
    const scrMat = new THREE.MeshBasicMaterial({ map: scrTex });
    hmiGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.20).translate(0, 0, 0.02), scrMat));
    // Mini SSD1306 OLED Display + Piezo Buzzer + Red Warning LED bar beneath tablet
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.03).translate(-0.09, -0.18, 0), mats.pcb)));
    hmiGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.055).translate(-0.09, -0.18, 0.017), new THREE.MeshBasicMaterial({ color: 0x164e63 })));
    // Piezo Buzzer drum
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16).rotateX(Math.PI / 2).translate(0.04, -0.18, 0.01), mats.charcoal)));
    // Red Warning LED
    hmiGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10).translate(0.12, -0.18, 0.015), hmiWarnLedMat));
  }
  tagPickable(hmiGroup, 'ESP32 EDGE', 'In-Cab HMI Tablet + OLED SSD1306 + Buzzer');
  addAnchor('cabHmi', hmiGroup, 0.16, 0.06, 0.04);
  sensorNodes.hmi = hmiGroup;

  function drawTabletScreen(cmsi, bar, strata, isAnom) {
    const c = scrCtx;
    c.fillStyle = isAnom ? '#1f0b10' : '#08131d';
    c.fillRect(0, 0, 256, 160);
    c.strokeStyle = isAnom ? '#ff4757' : '#22d3ee';
    c.lineWidth = 3;
    c.strokeRect(4, 4, 248, 152);

    c.fillStyle = isAnom ? '#ff6b2c' : '#22d3ee';
    c.font = 'bold 14px monospace';
    c.fillText('TERRACORTEX HMI // EX-01', 14, 24);

    c.fillStyle = '#eef5fa';
    c.font = 'bold 42px sans-serif';
    c.fillText(`CMSI ${cmsi}`, 14, 74);

    c.fillStyle = isAnom ? '#ff4757' : '#10b981';
    c.font = 'bold 16px monospace';
    c.fillText(isAnom ? '!! HYDRAULIC ANOMALY' : 'STATUS: NOMINAL', 14, 102);

    c.fillStyle = '#94adc0';
    c.font = '13px monospace';
    c.fillText(`PRESS: ${Math.round(bar)} BAR   STRATA: ${strata}`, 14, 128);
    c.fillText(isAnom ? 'ACTION: REDUCE DEPTH' : 'ONNX P95: 0.78 MS', 14, 146);
    scrTex.needsUpdate = true;
  }

  // ---- 7. LIVE TELEMETRY DATA FLOW PARTICLES (Sensors -> ESP32 -> Cloud AI) ----
  const PACKETS = 84;
  const pktMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 });
  const packets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 8, 6), pktMat, PACKETS);
  packets.frustumCulled = false;
  packets.renderOrder = 7;

  // ---- 8. LUXURY STUDIO MIRROR FLOOR, VOLUMETRIC MIST & MINIMAL FLOOR RINGS ----
  const stage = new THREE.Group();
  stage.name = 'TechnicalStage';

  // Custom radial-fading wet-obsidian mirror reflector (Roadster 3D style glossy dark floor!)
  const luxuryFloorShader = {
    name: 'LuxuryStudioFloorShader',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
    },
    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix;
      varying vec4 vUv;
      varying vec2 vPlanePos;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vPlanePos = position.xy;
        vUv = textureMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform sampler2D tDiffuse;
      varying vec4 vUv;
      varying vec2 vPlanePos;
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        float dist = length(vPlanePos) / 11.5;
        float radialFade = smoothstep(1.0, 0.20, dist);
        // Subtle 5-tap softened reflection for satin-obsidian floor finish
        vec4 c0 = texture2DProj(tDiffuse, vUv);
        float spread = 0.0045 * vUv.w;
        vec4 c1 = texture2DProj(tDiffuse, vUv + vec4(spread, 0.0, 0.0, 0.0));
        vec4 c2 = texture2DProj(tDiffuse, vUv - vec4(spread, 0.0, 0.0, 0.0));
        vec4 c3 = texture2DProj(tDiffuse, vUv + vec4(0.0, spread, 0.0, 0.0));
        vec4 c4 = texture2DProj(tDiffuse, vUv - vec4(0.0, spread, 0.0, 0.0));
        vec4 base = (c0 * 0.4 + (c1 + c2 + c3 + c4) * 0.15);
        float reflLuma = clamp(length(base.rgb) * 1.15, 0.0, 1.0);
        vec3 col = base.rgb * color * 1.35 + vec3(0.02, 0.024, 0.03) * radialFade;
        float alpha = radialFade * (0.10 + 0.44 * reflLuma);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };

  const mirrorFloor = new Reflector(new THREE.CircleGeometry(11.5, 72), {
    color: 0x9aa6b4,
    textureWidth: 1024,
    textureHeight: 1024,
    clipBias: 0.004,
    shader: luxuryFloorShader,
  });
  mirrorFloor.rotation.x = -Math.PI / 2;
  mirrorFloor.position.y = -0.006;
  mirrorFloor.material.transparent = true;
  mirrorFloor.material.depthWrite = false;
  stage.add(mirrorFloor);

  // Crisp soft contact shadow directly on the wet studio floor
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.56 }),
  );
  shadowFloor.position.y = 0.002;
  shadowFloor.receiveShadow = true;
  stage.add(shadowFloor);

  // Whisper-thin monochrome studio floor arcs (replaces noisy grid)
  const ringMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.09 });
  const dashMat = new THREE.LineDashedMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
    dashSize: 0.35,
    gapSize: 0.25,
  });
  const ringSpecs = [
    [4.6, 0, 0, 0, 0.012],
    [6.5, 0, 0, 1, 0.012],
    [8.6, 0, 0, 0, 0.012],
  ];
  const ringObjs = ringSpecs.map(([r, rx, rz, dash, yOff]) => {
    const pts = [];
    for (let k = 0; k <= 160; k++) {
      const a = (k / 160) * Math.PI * 2;
      pts.push(V(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const l = new THREE.Line(g, dash ? dashMat : ringMat);
    if (dash) l.computeLineDistances();
    const o = new THREE.Group();
    o.position.y = yOff;
    o.rotation.set(rx, 0, rz);
    o.add(l);
    stage.add(o);
    return o;
  });

  // Procedural Volumetric Studio Smoke / Mist Billboards (Roadster 3D edge atmosphere!)
  const smokeCanvas = document.createElement('canvas');
  smokeCanvas.width = 256;
  smokeCanvas.height = 256;
  {
    const sc = smokeCanvas.getContext('2d');
    const blobs = [
      [128, 128, 118, 0.28],
      [92, 112, 74, 0.22],
      [164, 140, 78, 0.20],
      [130, 96, 62, 0.16],
    ];
    blobs.forEach(([x, y, rad, a]) => {
      const gr = sc.createRadialGradient(x, y, 4, x, y, rad);
      gr.addColorStop(0, `rgba(190, 205, 222, ${a})`);
      gr.addColorStop(0.55, `rgba(140, 156, 175, ${a * 0.35})`);
      gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sc.fillStyle = gr;
      sc.fillRect(0, 0, 256, 256);
    });
  }
  const smokeTex = new THREE.CanvasTexture(smokeCanvas);
  const mistGroup = new THREE.Group();
  const mistSpecs = [
    [-4.8, 1.4, -3.6, 8.5, 0.14, 0.12],
    [4.6, 1.3, -4.0, 9.2, 0.13, -0.10],
    [-2.4, 0.9, -5.2, 10.0, 0.11, 0.08],
    [5.4, 1.1, 2.2, 7.6, 0.10, -0.14],
  ];
  const mistSprites = mistSpecs.map(([x, y, z, sc, op, spd]) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: op,
        depthWrite: false,
      }),
    );
    sp.position.set(x, y, z);
    sp.scale.set(sc, sc * 0.58, 1);
    sp.userData = { bx: x, by: y, bz: z, spd };
    mistGroup.add(sp);
    return sp;
  });
  stage.add(mistGroup);

  // Subtle Soil/Rock strata impact ring right in front of tracks under bucket
  const strataRingMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
  });
  const strataRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.04, 48).rotateX(-Math.PI / 2), strataRingMat);
  strataRing.position.set(-0.21, 0.018, 3.95);
  stage.add(strataRing);

  // Reusable vectors for packet interpolation
  const _p0 = V(0, 0, 0);
  const _p1 = V(0, 0, 0);
  const _pm = V(0, 0, 0);
  const _q0 = new THREE.Quaternion();
  const _s0 = V(1, 1, 1);
  const _m0 = new THREE.Matrix4();
  const _cNormal = new THREE.Color(0x22d3ee);
  const _cWarn = new THREE.Color(0xff6b2c);
  const _cCrit = new THREE.Color(0xff4757);
  const _cWork = new THREE.Color();

  let lastDrawTick = -1;

  function update(S, t, telemetry, dataFlowOn) {
    const ex = S.expl;
    const isAnom = telemetry.bar > 285 || telemetry.cmsi >= 82;

    // 1. PS1–PS4 Manifold pops up slightly during HYDRAULIC isolation
    psGroup.position.y = 0.60 + S.pump * 0.30 + ex * 0.34;
    _cWork.copy(isAnom ? _cCrit : telemetry.bar > 235 ? _cWarn : _cNormal);
    psRings.forEach((rm, i) => {
      rm.color.copy(_cWork);
      rm.emissive.copy(_cWork);
      rm.emissiveIntensity = 0.65 + 0.55 * Math.sin(t * 4.0 + i * 0.9);
    });
    const wScale = 0.8 + ((t * 1.4) % 1) * 1.4;
    psWaveMesh.scale.setScalar(wScale);
    psWaveMat.color.copy(_cWork);
    psWaveMat.opacity = (1 - ((t * 1.4) % 1)) * (0.28 + S.pump * 0.45 + (isAnom ? 0.25 : 0));

    // 2. NTC Oil Temp shifts cyan -> amber with temperature
    const tempRatio = clamp((telemetry.temp - 62) / 16, 0, 1);
    ntcGlowMat.color.copy(_cNormal).lerp(_cWarn, tempRatio);
    ntcGlowMat.emissive.copy(ntcGlowMat.color);
    ntcGroup.position.y = 0.50 + S.pump * 0.24 + ex * 0.40;

    // 3. MPU6050 IMU slides outward slightly on BOOM IMU isolation + pulses vibration axes
    imuGroup.position.x = 0.30 + S.imuIso * 0.28 + ex * 0.44;
    const vibAmp = 0.65 + (telemetry.vib / 2.5) * 0.95;
    imuVecGroup.scale.set(
      vibAmp * (0.85 + 0.3 * Math.abs(Math.sin(t * 13.0))),
      vibAmp * (0.85 + 0.3 * Math.abs(Math.cos(t * 11.2))),
      vibAmp * (0.85 + 0.3 * Math.abs(Math.sin(t * 9.6))),
    );
    imuChipGlow.color.copy(telemetry.vib > 1.7 ? _cWarn : _cNormal);
    imuChipGlow.emissive.copy(imuChipGlow.color);

    // 4. Bucket Angle Encoder & Strata Scan Cone
    bktSensor.position.x = 0.32 + S.bktIso * 0.28 + ex * 0.42;
    bktArcMesh.rotation.x = -S.bucket * 0.6;
    strataConeMat.color.copy(S.rock > 0.45 ? _cWarn : _cNormal);
    strataConeMat.opacity = 0.10 + S.bktIso * 0.28 + S.rock * 0.16;
    strataRingMat.color.copy(S.rock > 0.45 ? _cWarn : _cNormal);
    strataRingMat.opacity = 0.24 + S.rock * 0.42 + S.bktIso * 0.24;
    strataRing.scale.setScalar(1 + 0.12 * Math.sin(t * 3.0) + S.rock * 0.25);

    // 5. ESP32 Edge Box & In-Cab HMI slide out & swivel toward camera for clear inspection
    espGroup.position.x = 0.36 + S.edgeIso * 0.96 + ex * 0.66;
    espGroup.position.z = -0.58 - S.edgeIso * 0.12;
    espGroup.rotation.y = mix(0, 1.15, S.edgeIso);
    espLedMat.emissiveIntensity = 0.4 + 1.1 * (0.5 + 0.5 * Math.sin(t * 6.0));

    hmiGroup.position.x = 0.34 + S.edgeIso * 0.94 + ex * 0.56;
    hmiGroup.position.z = 0.44 + S.edgeIso * 0.28;
    hmiGroup.rotation.y = mix(-0.35, 1.05, S.edgeIso);
    hmiWarnLedMat.emissiveIntensity = isAnom ? 0.5 + 1.4 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2.4)) : 0.12;

    // Redraw 3D tablet screen texture ~10 Hz (smooth and zero overhead)
    const tick = Math.floor(t * 10);
    if (tick !== lastDrawTick) {
      lastDrawTick = tick;
      drawTabletScreen(telemetry.cmsi, telemetry.bar, telemetry.strata, isAnom);
    }

    // 6. Animate stage rings & atmospheric studio mist gently
    ringObjs.forEach((o, i) => {
      o.rotation.y = t * 0.03 * (i % 2 ? 1 : -1) + ex * 0.4;
    });
    mistSprites.forEach((sp, i) => {
      const { bx, by, bz, spd } = sp.userData;
      sp.position.x = bx + Math.sin(t * spd + i * 1.4) * 0.55;
      sp.position.y = by + Math.cos(t * spd * 0.8 + i) * 0.12;
      sp.position.z = bz;
    });

    // 7. Live Telemetry Data Flow Particles (4 routes: PS -> ESP32, IMU -> ESP32, Bucket -> ESP32, ESP32 -> HMI/Cloud)
    pktMat.color.copy(isAnom ? _cWarn : _cNormal);
    const routes = [
      [anchors.psArray, anchors.espEdge],
      [anchors.imuNode, anchors.espEdge],
      [anchors.bktEncoder, anchors.espEdge],
      [anchors.espEdge, anchors.cabHmi],
    ];
    for (let i = 0; i < PACKETS; i++) {
      if (!dataFlowOn) {
        _m0.makeScale(0, 0, 0);
        packets.setMatrixAt(i, _m0);
        continue;
      }
      const route = routes[i % routes.length];
      route[0].getWorldPosition(_p0);
      route[1].getWorldPosition(_p1);
      const u = (t * (0.48 + hash(i * 3 + 1) * 0.24) + hash(i * 7 + 2)) % 1;
      // Gentle quadratic arc upward
      _pm.lerpVectors(_p0, _p1, u);
      _pm.y += Math.sin(u * Math.PI) * (0.45 + (i % 4) * 0.12);
      const scale = Math.sin(u * Math.PI) * (0.65 + hash(i) * 0.55);
      _s0.setScalar(Math.max(0.0001, scale));
      _m0.compose(_pm, _q0, _s0);
      packets.setMatrixAt(i, _m0);
    }
    packets.instanceMatrix.needsUpdate = true;
  }

  return {
    anchors,
    sensorNodes,
    packets,
    stage,
    update,
  };
}
