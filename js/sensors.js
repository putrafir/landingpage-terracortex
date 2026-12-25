import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { clamp, hash, mix } from './timeline.js';
import { merge, place, shadowed, tagPickable } from './excavator.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* High-res procedural PCB / hardware silkscreen textures */
function createHardwareTexture(kind) {
  const c = document.createElement('canvas');
  if (kind === 'mpu6050') {
    c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a4866';
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 244, 180);
    // Gold traces
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const y = 24 + i * 20;
      ctx.beginPath(); ctx.moveTo(22, y); ctx.lineTo(74, y); ctx.stroke();
      ctx.fillStyle = '#f3c65d';
      ctx.beginPath(); ctx.arc(20, y, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Center QFN-24 MEMS IC silkscreen
    ctx.fillStyle = '#11161d';
    ctx.fillRect(98, 60, 66, 66);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(98, 60, 66, 66);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('MPU6050', 102, 92);
    ctx.font = '11px monospace';
    ctx.fillText('GY-521 6-AX', 96, 152);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('X→  Y↑  I2C', 96, 38);
  } else if (kind === 'esp32') {
    c.width = 256; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#101820';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#2d4454';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 244, 372);
    // Gold PCB meander WiFi antenna at top
    ctx.strokeStyle = '#e8b949';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(52, 54); ctx.lineTo(52, 22); ctx.lineTo(84, 22); ctx.lineTo(84, 48);
    ctx.lineTo(116, 48); ctx.lineTo(116, 22); ctx.lineTo(148, 22); ctx.lineTo(148, 48);
    ctx.lineTo(180, 48); ctx.lineTo(180, 22); ctx.lineTo(206, 22);
    ctx.stroke();
    // ESP-WROOM-32 silkscreen outline
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(56, 66, 144, 134);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('ESP-WROOM-32', 70, 128);
    ctx.font = '12px monospace';
    ctx.fillText('WiFi + MQTT', 86, 154);
    ctx.fillText('DEVKIT C V4', 86, 176);
    // CP2102 UART & CAN-J1939 labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('CP2102', 98, 252);
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('SAE J1939 CAN', 76, 304);
    ctx.fillStyle = '#f4b41a';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('EN       BOOT', 78, 344);
  } else if (kind === 'psLabel') {
    c.width = 256; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#161c24';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#f4b41a';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = '#f4b41a';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('PS1  PS2  PS3  PS4', 18, 42);
    ctx.fillStyle = '#94adc0';
    ctx.font = '16px monospace';
    ctx.fillText('100HZ · 350 BAR MANIFOLD', 18, 74);
  } else {
    // Graduated rotary encoder dial (30° - 85°)
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#10151c';
    ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff6b2c';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 78 : 90;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      ctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ENC', 128, 124);
    ctx.fillStyle = '#22d3ee';
    ctx.font = '18px monospace';
    ctx.fillText('30-85°', 128, 152);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.25 });
}

/* Build all 6 Ultra-Detailed TerraCortex Sensor Modules + Sculpted Ore Mound + Digging Sparks + Studio Floor */
export function buildTerraCortexSensors(mats, mountTargets) {
  const anchors = {};
  const addAnchor = (name, parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors[name] = o;
    return o;
  };

  const sensorNodes = {};
  const texMpu = createHardwareTexture('mpu6050');
  const texEsp = createHardwareTexture('esp32');
  const texPs = createHardwareTexture('psLabel');
  const texEnc = createHardwareTexture('encoder');

  // ---- 1. HYDRAULIC PRESSURE MANIFOLD (PS1–PS4) WITH M12 CABLES & CNC NAMEPLATE ----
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
    // CNC Machined Billet Manifold Block + Chamfered End Flanges + Etched Nameplate
    const maniParts = [
      new THREE.BoxGeometry(0.50, 0.11, 0.16),
      place(new THREE.BoxGeometry(0.03, 0.13, 0.18), V(-0.26, 0, 0)),
      place(new THREE.BoxGeometry(0.03, 0.13, 0.18), V(0.26, 0, 0)),
    ];
    psGroup.add(shadowed(new THREE.Mesh(merge(maniParts), mats.steel)));
    psGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.085).translate(0, 0, 0.082), texPs));

    // 4 High-Detail Industrial Pressure Transducers (Brass NPT base + Hex Steel body + M12 top connector + LED ring)
    for (let i = 0; i < 4; i++) {
      const x = mix(-0.18, 0.18, i / 3);
      const tx = new THREE.Group();
      tx.position.set(x, 0.08, 0);
      // Threaded brass NPT fitting
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.04, 12), mats.copper)));
      // Stainless hex wrench nut
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.055, 6).translate(0, 0.045, 0), mats.chrome)));
      // Upper sensor cylinder + M12 cable cap
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.027, 0.085, 14).translate(0, 0.11, 0), mats.darkSteel)));
      tx.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 10).translate(0, 0.165, 0), mats.amber)));

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      });
      tx.add(new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.008, 8, 20).rotateX(Math.PI / 2).translate(0, 0.082, 0), ringMat));
      psRings.push(ringMat);
      psGroup.add(tx);

      // Shielded black M12 transducer cable looping neatly back into rear junction bar
      const cable = new THREE.CatmullRomCurve3([
        V(x, 0.25, 0),
        V(x, 0.30, -0.05),
        V(x * 0.65, 0.18, -0.11),
        V(0, 0.06, -0.10),
      ]);
      psGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 10, 0.006, 6, false), mats.hoseBlack));
    }

    psWaveMesh = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.235, 32).rotateX(-Math.PI / 2), psWaveMat);
    psWaveMesh.position.y = 0.20;
    psGroup.add(psWaveMesh);
  }
  tagPickable(psGroup, 'HYDRAULIC', 'PS1–PS4 Hydraulic Pressure Transducer Manifold');
  addAnchor('psArray', psGroup, 0, 0.24, 0);
  addAnchor('pumpCore', mountTargets.hydraulicCore, -0.42, 0.38, -0.05);
  sensorNodes.hydraulic = psGroup;

  // ---- 2. NTC OIL TEMPERATURE PROBE (COPPER FINNED HEATSINK + THERMOWELL) ----
  const ntcGroup = new THREE.Group();
  ntcGroup.name = 'Sensor_NTC_OilTemp';
  ntcGroup.position.set(-0.28, 0.50, 0.06);
  mountTargets.oilTank.add(ntcGroup);
  const ntcGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  {
    // Hex mounting flange + 5 stacked copper cooling fins + braided lead
    const fins = [new THREE.CylinderGeometry(0.068, 0.074, 0.05, 6)];
    for (let i = 0; i < 5; i++) {
      fins.push(place(new THREE.CylinderGeometry(0.056, 0.056, 0.012, 18), V(0, 0.045 + i * 0.024, 0)));
    }
    ntcGroup.add(shadowed(new THREE.Mesh(merge(fins), mats.copper)));
    ntcGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.19, 14).translate(0, 0.12, 0), mats.darkSteel)));
    ntcGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.060, 0.011, 8, 24).rotateX(Math.PI / 2).translate(0, 0.165, 0), ntcGlowMat));
    // Braided armored thermistor wire
    const lead = new THREE.CatmullRomCurve3([V(0, 0.21, 0), V(0.06, 0.25, -0.04), V(0.16, 0.12, -0.10)]);
    ntcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lead, 10, 0.009, 6, false), mats.hoseBlack));
  }
  tagPickable(ntcGroup, 'HYDRAULIC', 'NTC Finned Hydraulic Oil Temp Probe');
  addAnchor('oilTemp', ntcGroup, 0, 0.22, 0);
  sensorNodes.oilTemp = ntcGroup;

  // ---- 3. MPU6050 6-AXIS IMU VIBRATION NODE (SILKSCREEN PCB + M4 BOLTS + M12 GLAND) ----
  const imuGroup = new THREE.Group();
  imuGroup.name = 'Sensor_MPU6050_IMU';
  imuGroup.position.set(0.30, 1.34, 1.88);
  mountTargets.boom.add(imuGroup);

  const imuVecGroup = new THREE.Group();
  imuGroup.add(imuVecGroup);
  const imuChipGlow = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.2,
  });
  {
    // Rugged IP67 CNC enclosure + flange
    imuGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.25, 0.32), mats.charcoal)));
    imuGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.29, 0.36).translate(-0.052, 0, 0), mats.steel));

    // 4 Stainless M4 socket-head corner bolts + bottom M12 cable gland + armored pigtail
    const bolts = [
      place(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 6).rotateZ(Math.PI / 2), V(0.062, 0.105, 0.135)),
      place(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 6).rotateZ(Math.PI / 2), V(0.062, -0.105, 0.135)),
      place(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 6).rotateZ(Math.PI / 2), V(0.062, 0.105, -0.135)),
      place(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 6).rotateZ(Math.PI / 2), V(0.062, -0.105, -0.135)),
      // M12 threaded gland at bottom
      place(new THREE.CylinderGeometry(0.024, 0.024, 0.07, 8), V(0, -0.16, -0.05)),
    ];
    imuGroup.add(shadowed(new THREE.Mesh(merge(bolts), mats.chrome)));
    const imuWire = new THREE.CatmullRomCurve3([V(0, -0.19, -0.05), V(-0.03, -0.32, -0.14), V(-0.08, -0.28, -0.36)]);
    imuGroup.add(new THREE.Mesh(new THREE.TubeGeometry(imuWire, 12, 0.011, 6, false), mats.hoseBlack));

    // High-res Silkscreened GY-521 MPU6050 PCB visible inside recessed bezel
    const pcbFace = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), texMpu);
    pcbFace.rotation.y = Math.PI / 2;
    pcbFace.position.set(0.062, 0, 0);
    imuGroup.add(pcbFace);
    // Raised 3D QFN-24 MEMS chip + glowing LED
    imuGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.055, 0.055).translate(0.068, 0, 0), mats.darkSteel));
    imuGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8).translate(0.072, 0.06, -0.07), imuChipGlow));

    // Calibrated 3D Triaxial Vibration Vectors (X, Y, Z)
    const mkAxis = (dir, col) => {
      const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88 });
      const g = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8).translate(0, 0.18, 0), m);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 8).translate(0, 0.38, 0), m);
      g.add(shaft, tip);
      if (dir === 'x') g.rotation.z = -Math.PI / 2;
      if (dir === 'z') g.rotation.x = Math.PI / 2;
      return g;
    };
    imuVecGroup.position.set(0.09, 0, 0);
    imuVecGroup.add(mkAxis('x', 0xff6b2c), mkAxis('y', 0x22d3ee), mkAxis('z', 0x10b981));
  }
  tagPickable(imuGroup, 'BOOM IMU', 'MPU6050 6-Axis IMU Vibration Node (GY-521)');
  addAnchor('imuNode', imuGroup, 0.12, 0.08, 0);
  addAnchor('boomCyl', mountTargets.boom, 0.24, 0.92, 1.55);
  sensorNodes.imu = imuGroup;

  // ---- 4. BUCKET ANGLE MAGNETIC ROTARY ENCODER (GRADUATED DIAL + INDEX NEEDLE) ----
  const bktSensor = new THREE.Group();
  bktSensor.name = 'Sensor_BucketEncoder';
  bktSensor.position.set(0.32, 0.0, 0.0);
  mountTargets.bucket.add(bktSensor);

  let bktArcMesh = null;
  let bktNeedle = null;
  const strataConeMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  let strataCone = null;
  {
    bktSensor.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.10, 24).rotateZ(Math.PI / 2), mats.charcoal)));
    bktSensor.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 8, 28).rotateY(Math.PI / 2).translate(0.048, 0, 0), mats.amber));
    // Graduated 30°-85° encoder dial face
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.118, 28), texEnc);
    dial.rotation.y = Math.PI / 2;
    dial.position.set(0.054, 0, 0);
    bktSensor.add(dial);

    // Live rotating cyan index needle + angle sweep ring
    bktNeedle = new THREE.Group();
    bktNeedle.position.set(0.062, 0, 0);
    bktNeedle.add(new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.014).translate(0, 0.045, 0), mats.cyan));
    bktSensor.add(bktNeedle);

    bktArcMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.20, 0.235, 28, 1, 0, Math.PI * 0.65).rotateY(Math.PI / 2).translate(0.06, 0, 0),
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
  tagPickable(bktSensor, 'BUCKET', 'Magnetic Bucket Angle Encoder (30°–85°)');
  addAnchor('bktEncoder', bktSensor, 0.08, 0.06, 0);
  addAnchor('bktTeeth', mountTargets.bucket, 0, -1.04, -0.45);
  sensorNodes.bucket = bktSensor;

  // ---- 5. ESP32 DEVKIT C V4 EDGE TELEMETRY & SAE J1939 CAN-BUS MODULE ----
  const espGroup = new THREE.Group();
  espGroup.name = 'Sensor_ESP32_Edge';
  espGroup.position.set(0.36, 0.86, -0.58);
  mountTargets.cab.add(espGroup);

  const espLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.5,
  });
  const espWifiMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.2,
  });
  {
    // DIN-Rail Industrial Enclosure + Corner Bolts
    espGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.14), mats.darkSteel)));
    // High-res Silkscreened ESP32 DevKit C V4 PCB
    espGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.35, 0.022).translate(0, 0, 0.072), mats.pcb));
    espGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.34).translate(0, 0, 0.085), texEsp));
    // Raised metallic ESP-WROOM-32 RF shield can + USB-C port + CP2102 chip + EN/BOOT buttons
    const smdParts = [
      place(new THREE.BoxGeometry(0.115, 0.125, 0.022), V(0, 0.055, 0.095)),
      // USB-C port shell at bottom
      place(new THREE.BoxGeometry(0.055, 0.032, 0.026), V(0, -0.165, 0.094)),
      // EN & BOOT micro-switch housings
      place(new THREE.BoxGeometry(0.024, 0.018, 0.016), V(-0.045, -0.125, 0.092)),
      place(new THREE.BoxGeometry(0.024, 0.018, 0.016), V(0.045, -0.125, 0.092)),
    ];
    espGroup.add(shadowed(new THREE.Mesh(merge(smdParts), mats.chrome)));
    // CP2102 UART & SN65HVD230 CAN-J1939 ICs
    espGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.012).translate(0, -0.055, 0.092), mats.charcoal));
    espGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 0.012).translate(-0.04, -0.095, 0.092), mats.charcoal));

    // 2×16 Gold GPIO Header Pins + Knurled Brass SMA Antenna Base
    const pinParts = [place(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 10), V(0.11, 0.23, 0))];
    for (let i = 0; i < 16; i++) {
      const py = mix(-0.145, 0.145, i / 15);
      pinParts.push(
        place(new THREE.BoxGeometry(0.010, 0.010, 0.028), V(-0.098, py, 0.094)),
        place(new THREE.BoxGeometry(0.010, 0.010, 0.028), V(0.098, py, 0.094)),
      );
    }
    espGroup.add(new THREE.Mesh(merge(pinParts), mats.copper));
    // External 2.4 GHz WiFi/MQTT SMA Antenna
    espGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, 0.34, 10).translate(0.11, 0.40, 0), mats.charcoal)));
    espGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8).translate(0.11, 0.58, 0), mats.cyan));
    // Live MQTT TX (green) & WiFi Link (cyan) SMD LEDs
    espGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8).translate(-0.055, -0.14, 0.096), espLedMat));
    espGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8).translate(0.055, -0.14, 0.096), espWifiMat));
    // Industrial Deutsch 6-Pin SAE J1939 CAN-Bus Connector at bottom-left
    espGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.10, 12).rotateX(Math.PI / 2).translate(-0.11, -0.22, 0), mats.amber)));
  }
  tagPickable(espGroup, 'ESP32 EDGE', 'ESP32 DevKit C V4 + SAE J1939 CAN-Bus');
  addAnchor('espEdge', espGroup, 0.16, 0.16, 0.08);
  sensorNodes.esp32 = espGroup;

  // ---- 6. IN-CAB HMI RUGGED TABLET + LIVE SSD1306 OLED + PIEZO BUZZER + FAULT BUTTON ----
  const hmiGroup = new THREE.Group();
  hmiGroup.name = 'Sensor_InCab_HMI';
  hmiGroup.position.set(0.34, 0.92, 0.44);
  hmiGroup.rotation.y = -0.35;
  mountTargets.cab.add(hmiGroup);

  // High-res 512×320 Live CanvasTexture for Rugged In-Cab Tablet
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 512;
  scrCanvas.height = 320;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;

  // Live 128×64 CanvasTexture for Physical SSD1306 OLED Module (from Wokwi diagram.json!)
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 128;
  oledCanvas.height = 64;
  const oledCtx = oledCanvas.getContext('2d');
  const oledTex = new THREE.CanvasTexture(oledCanvas);
  oledTex.colorSpace = THREE.SRGBColorSpace;

  const hmiWarnLedMat = new THREE.MeshStandardMaterial({
    color: 0xff4757,
    emissive: 0xff2e43,
    emissiveIntensity: 0.2,
  });
  const buzzerWaveMat = new THREE.MeshBasicMaterial({
    color: 0xff6b2c,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  let buzzerWave = null;

  {
    // Ruggedized Tablet Body with corner shock bumpers + swivel RAM mount bracket
    const tabParts = [
      new THREE.BoxGeometry(0.40, 0.27, 0.036),
      place(new THREE.BoxGeometry(0.055, 0.055, 0.044), V(-0.185, 0.12, 0)),
      place(new THREE.BoxGeometry(0.055, 0.055, 0.044), V(0.185, 0.12, 0)),
      place(new THREE.BoxGeometry(0.055, 0.055, 0.044), V(-0.185, -0.12, 0)),
      place(new THREE.BoxGeometry(0.055, 0.055, 0.044), V(0.185, -0.12, 0)),
      // Back RAM mount neck
      place(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10).rotateX(Math.PI / 2), V(0, 0, -0.07)),
    ];
    hmiGroup.add(shadowed(new THREE.Mesh(merge(tabParts), mats.darkSteel)));
    // Glowing Crisp Tablet Screen
    hmiGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22).translate(0, 0, 0.021), new THREE.MeshBasicMaterial({ map: scrTex })));

    // Lower Wokwi Alert Pod Base Bar: Live SSD1306 OLED + Piezo Buzzer + Red Warning LED + Green FAULT Pushbutton!
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.032).translate(0, -0.21, -0.005), mats.charcoal)));
    // SSD1306 OLED PCB + Live 128×64 Cyan Pixel Screen
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.088, 0.024).translate(-0.10, -0.21, 0.012), mats.pcb)));
    hmiGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.125, 0.064).translate(-0.10, -0.21, 0.026), new THREE.MeshBasicMaterial({ map: oledTex })));
    // Piezo Buzzer drum with acoustic aperture + animated alert wave ring
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.032, 18).rotateX(Math.PI / 2).translate(0.025, -0.21, 0.018), mats.darkSteel)));
    hmiGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.035, 10).rotateX(Math.PI / 2).translate(0.025, -0.21, 0.020), mats.chrome));
    buzzerWave = new THREE.Mesh(new THREE.RingGeometry(0.042, 0.052, 24).translate(0.025, -0.21, 0.040), buzzerWaveMat);
    hmiGroup.add(buzzerWave);
    // Chrome-bezeled Red Warning LED
    hmiGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 18).translate(0.095, -0.21, 0.018), mats.chrome));
    hmiGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.020, 12, 10).translate(0.095, -0.21, 0.020), hmiWarnLedMat));
    // Green Tactile FAULT Test Pushbutton (btn1 from Wokwi diagram.json!)
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.022).translate(0.155, -0.21, 0.015), mats.steel)));
    hmiGroup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 12).rotateX(Math.PI / 2).translate(0.155, -0.21, 0.028), mats.emerald)));
  }
  tagPickable(hmiGroup, 'ESP32 EDGE', 'In-Cab HMI Tablet + SSD1306 OLED + Buzzer + Fault Switch');
  addAnchor('cabHmi', hmiGroup, 0.18, 0.06, 0.04);
  sensorNodes.hmi = hmiGroup;

  function drawDisplays(cmsi, bar, strata, isAnom, simFx) {
    const hmiMode = simFx?.hmiMode || 'default';
    const c = scrCtx;

    if (hmiMode === 'ghost_needle') {
      // Arifah's Offline Counterfactual Recourse & Target Ghost Needle UI directly on 3D In-Cab Tablet!
      const actual = simFx.ghostActual ?? 62;
      const target = simFx.ghostTarget ?? 50;
      const settled = !!simFx.ghostSettled;
      c.fillStyle = '#061314';
      c.fillRect(0, 0, 512, 320);
      c.strokeStyle = settled ? '#10b981' : '#22d3ee';
      c.lineWidth = 6;
      c.strokeRect(8, 8, 496, 304);

      c.fillStyle = '#6ee7b7';
      c.font = 'bold 20px monospace';
      c.fillText('TARGET GHOST NEEDLE // OFFLINE 12.14 MS', 22, 40);

      // Semicircular bucket angle gauge on left
      const cx = 165, cy = 225, r = 108;
      const a2r = deg => Math.PI - clamp((deg - 10) / 70, 0, 1) * Math.PI;
      const seg = (d0, d1, col) => {
        c.beginPath();
        c.arc(cx, cy, r, a2r(d0), a2r(d1), false);
        c.strokeStyle = col;
        c.lineWidth = 18;
        c.stroke();
      };
      seg(10, 25, '#f97316');
      seg(25, 62, '#10b981');
      seg(62, 80, '#ff4757');

      // Green Target Ghost Needle
      const gr = a2r(target);
      c.save();
      c.strokeStyle = '#10b981';
      c.lineWidth = 7;
      c.setLineDash([10, 6]);
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(gr) * (r + 12), cy - Math.sin(gr) * (r + 12));
      c.stroke();
      c.restore();

      // White Actual Needle
      const wr = a2r(actual);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(wr) * (r - 4), cy - Math.sin(wr) * (r - 4));
      c.stroke();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, 10, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#ffffff';
      c.font = 'bold 46px sans-serif';
      c.fillText(`${actual}° → ${target}°`, 298, 128);
      c.fillStyle = '#6ee7b7';
      c.font = 'bold 22px monospace';
      c.fillText(settled ? '● ZONA AMAN (<280 BAR)' : '→ IKUTI JARUM HIJAU', 298, 174);
      c.fillStyle = '#cbd5e1';
      c.font = '20px monospace';
      c.fillText(`TEKANAN: ${Math.round(bar)} BAR`, 298, 222);
      c.fillStyle = '#22d3ee';
      c.fillText('SOFT CHIME · NO SIREN', 298, 266);
      scrTex.needsUpdate = true;
    } else if (hmiMode === 'panic_cloud') {
      c.fillStyle = '#22060a';
      c.fillRect(0, 0, 512, 320);
      c.strokeStyle = '#ff4757';
      c.lineWidth = 8;
      c.strokeRect(8, 8, 496, 304);
      c.fillStyle = '#ff4757';
      c.font = 'bold 26px monospace';
      c.fillText('!! OVERLOAD ALARM BISING !!', 26, 52);
      c.fillStyle = '#ffffff';
      c.font = 'bold 74px sans-serif';
      c.fillText(`${Math.round(bar)} BAR`, 26, 146);
      c.fillStyle = '#ffb18f';
      c.font = 'bold 24px monospace';
      c.fillText('WAITING CLOUD RTT: 740 MS...', 26, 206);
      c.fillStyle = '#ff9aa3';
      c.font = '22px monospace';
      c.fillText('NO STEERING GUIDE / FATIGUE', 26, 260);
      scrTex.needsUpdate = true;
    } else if (hmiMode === 'confounder_ok' || hmiMode === 'csp_dispatch') {
      const okCase = hmiMode === 'confounder_ok';
      c.fillStyle = okCase ? '#051513' : '#08111d';
      c.fillRect(0, 0, 512, 320);
      c.strokeStyle = '#10b981';
      c.lineWidth = 6;
      c.strokeRect(8, 8, 496, 304);
      c.fillStyle = '#6ee7b7';
      c.font = 'bold 22px monospace';
      c.fillText('NEURO-SYMBOLIC CORTEX + CSP', 26, 46);
      c.fillStyle = '#ffffff';
      c.font = 'bold 46px sans-serif';
      c.fillText(okCase ? 'HARD ROCK SEHAT' : 'CSP VERIFIED WO', 26, 128);
      c.fillStyle = '#22d3ee';
      c.font = 'bold 24px monospace';
      c.fillText(okCase ? 'POMPA OK (α=0.28) · NO DISPATCH' : 'OEM SAP OK · RUL AMAN', 26, 188);
      c.fillStyle = '#6ee7b7';
      c.font = '22px monospace';
      c.fillText(okCase ? '0% SALAH KIRIM MEKANIK' : 'REFLEXION PASS · 0% VIOLATION', 26, 248);
      scrTex.needsUpdate = true;
    } else {
      // 1. Default Rugged Tablet 512×320
      c.fillStyle = isAnom ? '#1b090e' : '#07111a';
      c.fillRect(0, 0, 512, 320);
      c.strokeStyle = isAnom ? '#ff4757' : '#22d3ee';
      c.lineWidth = 6;
      c.strokeRect(8, 8, 496, 304);

      c.fillStyle = isAnom ? '#ff6b2c' : '#22d3ee';
      c.font = 'bold 22px monospace';
      c.fillText('TERRACORTEX HMI // XCMG XE4000', 26, 44);

      const cx = 412, cy = 152, r = 64;
      c.lineWidth = 14;
      c.strokeStyle = 'rgba(255,255,255,0.14)';
      c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
      c.strokeStyle = isAnom ? '#ff4757' : cmsi > 65 ? '#f4b41a' : '#22d3ee';
      c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * (cmsi / 100))); c.stroke();
      c.fillStyle = '#ffffff';
      c.font = 'bold 38px sans-serif';
      c.textAlign = 'center';
      c.fillText(String(cmsi), cx, cy + 12);
      c.font = '14px monospace';
      c.fillStyle = '#94adc0';
      c.fillText('CMSI', cx, cy + 36);
      c.textAlign = 'left';

      c.fillStyle = '#eef5fa';
      c.font = 'bold 64px sans-serif';
      c.fillText(`${Math.round(bar)} BAR`, 26, 134);

      c.fillStyle = isAnom ? '#ff4757' : '#10b981';
      c.font = 'bold 24px monospace';
      c.fillText(isAnom ? '!! HYDRAULIC ANOMALY' : '● SYSTEM NOMINAL', 26, 186);

      c.fillStyle = '#cbd5e1';
      c.font = '20px monospace';
      c.fillText(`STRATA: ${strata}`, 26, 236);
      c.fillStyle = isAnom ? '#ffb18f' : '#22d3ee';
      c.fillText(isAnom ? 'ADVISE: REDUCE DIG DEPTH' : 'ONNX P95: 0.78 MS · MQTT OK', 26, 276);
      scrTex.needsUpdate = true;
    }

    // 2. Physical SSD1306 128×64 OLED Display
    const o = oledCtx;
    o.fillStyle = '#030c12';
    o.fillRect(0, 0, 128, 64);
    o.fillStyle = '#38bdf8';
    o.font = 'bold 12px monospace';
    o.fillText(
      hmiMode === 'int8_qatr' ? 'INT8 QATR:OK' : hmiMode === 'slow_blind' ? '0.4HZ TILING' : 'EX-01 MQTT:OK',
      6,
      15,
    );
    o.fillStyle = isAnom ? '#ff6b2c' : '#e0f2fe';
    o.font = 'bold 18px monospace';
    o.fillText(`${Math.round(bar)} BAR`, 6, 37);
    o.font = '12px monospace';
    o.fillText(
      hmiMode === 'ghost_needle' ? 'GHOST 12MS' : `CMSI:${cmsi} ${isAnom ? 'ALRT' : 'OK'}`,
      6,
      56,
    );
    oledTex.needsUpdate = true;
  }

  // ---- 7. LIVE TELEMETRY DATA FLOW PARTICLES (Sensors -> ESP32 -> HMI) ----
  const PACKETS = 84;
  const pktMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const packets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038, 8, 6), pktMat, PACKETS);
  packets.frustumCulled = false;
  packets.renderOrder = 7;
  const _initCol = new THREE.Color(0x22d3ee);
  for (let i = 0; i < PACKETS; i++) packets.setColorAt(i, _initCol);
  if (packets.instanceColor) packets.instanceColor.needsUpdate = true;

  // ---- 8. LUXURY STUDIO MIRROR FLOOR, SCULPTED BASALT ORE BED & DIGGING SPARKS ----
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

  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.56 }),
  );
  shadowFloor.position.y = 0.002;
  shadowFloor.receiveShadow = true;
  stage.add(shadowFloor);

  // Sculpted Dark Obsidian-Basalt Ore Pile / Mining Seam right under the bucket digging arc (Z = 3.1 .. 5.6)!
  const oreBedGroup = new THREE.Group();
  const oreVeinMat = new THREE.MeshStandardMaterial({
    color: 0x2b313a,
    emissive: 0xff5a20,
    emissiveIntensity: 0.05,
    roughness: 0.72,
    metalness: 0.35,
    flatShading: true,
  });
  {
    const darkRockMat = new THREE.MeshStandardMaterial({
      color: 0x1c2128,
      roughness: 0.86,
      metalness: 0.22,
      flatShading: true,
    });
    // Base low mound stretching cleanly across the full 4-meter wide scoop arc (Z = 3.2 .. 7.1)
    const moundGeos = [
      place(new THREE.DodecahedronGeometry(1.25, 1), V(-0.22, 0.14, 5.25), null, V(1.55, 0.34, 1.65)),
      place(new THREE.DodecahedronGeometry(0.95, 1), V(-1.02, 0.13, 5.85), null, V(1.15, 0.36, 1.25)),
      place(new THREE.DodecahedronGeometry(0.95, 1), V(0.68, 0.12, 5.75), null, V(1.10, 0.32, 1.25)),
      place(new THREE.DodecahedronGeometry(0.82, 0), V(-0.35, 0.17, 6.45), null, V(1.35, 0.38, 1.05)),
      place(new THREE.DodecahedronGeometry(0.66, 0), V(0.28, 0.11, 4.05), null, V(1.20, 0.26, 1.05)),
      place(new THREE.DodecahedronGeometry(0.54, 0), V(-0.95, 0.10, 4.15), null, V(1.05, 0.25, 1.00)),
    ];
    oreBedGroup.add(shadowed(new THREE.Mesh(merge(moundGeos), darkRockMat)));

    // Jagged Hard-Rock Basalt Seam boulders right where the wide strike stalls (Z = 4.9 .. 6.2)
    const hardVeinGeos = [
      place(new THREE.DodecahedronGeometry(0.52, 0), V(-0.18, 0.27, 5.45), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 0.7, 0.1)), V(1.35, 0.65, 1.10)),
      place(new THREE.DodecahedronGeometry(0.42, 0), V(-0.68, 0.21, 4.98), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 1.4, 0.2)), V(1.15, 0.58, 0.96)),
      place(new THREE.DodecahedronGeometry(0.40, 0), V(0.34, 0.22, 5.15), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 2.1, 0.1)), V(1.10, 0.56, 0.98)),
    ];
    oreBedGroup.add(shadowed(new THREE.Mesh(merge(hardVeinGeos), oreVeinMat)));
  }
  stage.add(oreBedGroup);

  // Real-Time Digging Debris & Friction Sparks (emitted straight from live bucket teeth!)
  const DEBRIS = 56;
  const debrisMat = new THREE.MeshStandardMaterial({
    color: 0xff9b3d,
    emissive: 0xff5a18,
    emissiveIntensity: 0.95,
    roughness: 0.4,
    flatShading: true,
  });
  const debrisMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.055, 0), debrisMat, DEBRIS);
  debrisMesh.frustumCulled = false;
  debrisMesh.renderOrder = 8;
  stage.add(debrisMesh);

  // Whisper-thin monochrome studio floor arcs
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

  // Volumetric Studio Smoke / Mist Billboards (Roadster edge atmosphere)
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

  // Geological strata impact ring directly framing the rock/ore mound
  const strataRingMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const strataRing = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.85, 48).rotateX(-Math.PI / 2), strataRingMat);
  strataRing.position.set(-0.21, 0.018, 5.35);
  stage.add(strataRing);

  const _p0 = V(0, 0, 0);
  const _p1 = V(0, 0, 0);
  const _pm = V(0, 0, 0);
  const _q0 = new THREE.Quaternion();
  const _s0 = V(1, 1, 1);
  const _m0 = new THREE.Matrix4();
  const _e0 = new THREE.Euler();
  const _cNormal = new THREE.Color(0x22d3ee);
  const _cEmerald = new THREE.Color(0x10b981);
  const _cGold = new THREE.Color(0xf4b41a);
  const _cWarn = new THREE.Color(0xff6b2c);
  const _cCrit = new THREE.Color(0xff4757);
  const _cDim = new THREE.Color(0x64748b);
  const _cRockChip = new THREE.Color(0x4b5563);
  const _cWork = new THREE.Color();

  let lastDrawTick = -1;

  function update(S, t, telemetry, dataFlowOn, simFx = null) {
    const ex = S.expl;
    const isAnom =
      telemetry.isAnom !== undefined ? telemetry.isAnom : telemetry.bar > 285 || telemetry.cmsi >= 82;
    const psMode = simFx?.psSampleMode || 'normal';
    const pktMode = simFx?.packetMode || 'normal';
    const hmiMode = simFx?.hmiMode || 'default';
    const pumpOk = !!simFx?.pumpHealthyOverride;

    // 1. PS1–PS4 Manifold pops up slightly during HYDRAULIC isolation
    psGroup.position.y = 0.60 + S.pump * 0.30 + ex * 0.34;
    if (pumpOk) {
      _cWork.copy(_cEmerald);
    } else if (psMode === 'slow_tiling') {
      _cWork.copy(_cDim);
    } else {
      _cWork.copy(isAnom ? _cCrit : telemetry.bar > 235 ? _cWarn : _cNormal);
    }
    psRings.forEach((rm, i) => {
      rm.color.copy(_cWork);
      rm.emissive.copy(_cWork);
      if (psMode === 'slow_tiling') {
        // Sluggish 1 sample / 2.5s blink!
        const blink = (t % 2.5) < 0.22 ? 1.0 : 0.14;
        rm.emissiveIntensity = blink;
      } else if (psMode === 'fast_100hz') {
        rm.emissiveIntensity = 0.9 + 0.65 * Math.sin(t * 18.0 + i * 1.1);
      } else {
        rm.emissiveIntensity = 0.7 + 0.55 * Math.sin(t * 4.0 + i * 0.9);
      }
    });
    const wRate = psMode === 'fast_100hz' ? 2.4 : 1.4;
    const wScale = 0.8 + ((t * wRate) % 1) * 1.45;
    psWaveMesh.scale.setScalar(wScale);
    psWaveMat.color.copy(psMode === 'slow_tiling' ? _cCrit : _cWork);
    psWaveMat.opacity =
      (1 - ((t * wRate) % 1)) * (0.28 + S.pump * 0.45 + (isAnom || psMode === 'slow_tiling' ? 0.32 : 0));

    // 2. NTC Oil Temp shifts cyan -> amber with temperature
    const tempRatio = clamp((telemetry.temp - 62) / 16, 0, 1);
    ntcGlowMat.color.copy(_cNormal).lerp(_cWarn, tempRatio);
    ntcGlowMat.emissive.copy(ntcGlowMat.color);
    ntcGroup.position.y = 0.50 + S.pump * 0.24 + ex * 0.40;

    // 3. MPU6050 IMU slides outward + pulses triaxial vibration vectors
    imuGroup.position.x = 0.30 + S.imuIso * 0.28 + ex * 0.44;
    const vibAmp = 0.65 + (telemetry.vib / 2.5) * 0.95;
    imuVecGroup.scale.set(
      vibAmp * (0.85 + 0.3 * Math.abs(Math.sin(t * 13.0))),
      vibAmp * (0.85 + 0.3 * Math.abs(Math.cos(t * 11.2))),
      vibAmp * (0.85 + 0.3 * Math.abs(Math.sin(t * 9.6))),
    );
    imuChipGlow.color.copy(telemetry.vib > 1.7 ? _cWarn : _cNormal);
    imuChipGlow.emissive.copy(imuChipGlow.color);

    // 4. Bucket Angle Encoder dial needle + Strata Scan Cone
    bktSensor.position.x = 0.32 + S.bktIso * 0.28 + ex * 0.42;
    bktArcMesh.rotation.x = -S.bucket * 0.6;
    if (bktNeedle) bktNeedle.rotation.x = -S.bucket * 1.2;
    strataConeMat.color.copy(S.rock > 0.45 ? _cWarn : _cNormal);
    strataConeMat.opacity = 0.08 + S.bktIso * 0.28 + S.rock * 0.16;
    strataRingMat.color.copy(S.rock > 0.45 ? _cWarn : _cNormal);
    strataRingMat.opacity = 0.20 + S.rock * 0.46 + (S.digAct || 0) * 0.18 + S.bktIso * 0.22;
    strataRing.scale.setScalar(1 + 0.08 * Math.sin(t * 3.0) + S.rock * 0.20);

    // Hard-rock seam fissure glow intensifies when teeth grind against HARD_ROCK!
    oreVeinMat.emissiveIntensity = 0.03 + S.rock * (0.45 + 0.35 * Math.sin(t * 9.0));
    oreBedGroup.visible = ex < 0.85;

    // 5. ESP32 Edge Box & In-Cab HMI + Buzzer Wave + Live OLED
    espGroup.position.x = 0.36 + S.edgeIso * 0.96 + ex * 0.66;
    espGroup.position.z = -0.58 - S.edgeIso * 0.12;
    espGroup.rotation.y = mix(0, 1.15, S.edgeIso);
    espLedMat.emissiveIntensity = 0.4 + 1.2 * (0.5 + 0.5 * Math.sin(t * 6.5));
    espWifiMat.emissiveIntensity = 0.4 + 1.0 * (0.5 + 0.5 * Math.cos(t * 4.2));

    hmiGroup.position.x = 0.34 + S.edgeIso * 0.94 + ex * 0.56;
    hmiGroup.position.z = 0.44 + S.edgeIso * 0.28;
    hmiGroup.rotation.y = mix(-0.35, 1.05, S.edgeIso);
    const showLoudBuzzer = hmiMode === 'panic_cloud' || (hmiMode === 'default' && isAnom) || hmiMode === 'int8_qatr';
    const showSoftChime = hmiMode === 'ghost_needle' && !!simFx?.ghostSettled;
    hmiWarnLedMat.color.copy(showSoftChime || hmiMode === 'confounder_ok' ? _cEmerald : _cCrit);
    hmiWarnLedMat.emissive.copy(hmiWarnLedMat.color);
    hmiWarnLedMat.emissiveIntensity = showLoudBuzzer
      ? 0.6 + 1.6 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2.8))
      : showSoftChime
        ? 0.9
        : 0.14;
    if (buzzerWave) {
      if (showLoudBuzzer) {
        const bp = (t * 2.5) % 1;
        buzzerWave.scale.setScalar(0.8 + bp * 2.4);
        buzzerWaveMat.color.setHex(hmiMode === 'int8_qatr' ? 0x22d3ee : 0xff4757);
        buzzerWaveMat.opacity = (1 - bp) * 0.88;
      } else if (showSoftChime) {
        const bp = (t * 0.9) % 1;
        buzzerWave.scale.setScalar(0.8 + bp * 1.3);
        buzzerWaveMat.color.setHex(0x10b981);
        buzzerWaveMat.opacity = (1 - bp) * 0.45;
      } else {
        buzzerWaveMat.opacity = 0;
      }
    }

    const tick = Math.floor(t * 12);
    if (tick !== lastDrawTick) {
      lastDrawTick = tick;
      drawDisplays(telemetry.cmsi, telemetry.bar, telemetry.strata, isAnom, simFx);
    }

    // 6. Real-Time Rock Chips & Friction Sparks sprayed from live Bucket Teeth during excavation!
    const digPower = (S.digAct || 0) * (1 - ex);
    debrisMat.color.copy(S.rock > 0.4 ? _cWarn : _cRockChip);
    debrisMat.emissive.copy(S.rock > 0.4 ? _cWarn : _cRockChip);
    debrisMat.emissiveIntensity = S.rock > 0.4 ? 1.8 : 0.15;

    if (mountTargets.teethTip) {
      mountTargets.teethTip.getWorldPosition(_p0);
    } else {
      _p0.set(-0.2, 0.2, 4.3);
    }

    for (let i = 0; i < DEBRIS; i++) {
      if (digPower < 0.08) {
        _m0.makeScale(0, 0, 0);
        debrisMesh.setMatrixAt(i, _m0);
        continue;
      }
      const h1 = hash(i * 11 + 3);
      const h2 = hash(i * 17 + 7);
      const h3 = hash(i * 23 + 13);
      const life = (t * (1.1 + h1 * 0.9) + h2) % 1;
      const spreadX = (h1 - 0.5) * 1.15;
      const vx = (h2 - 0.5) * 1.9;
      const vy = 1.45 + h3 * 1.85 + S.rock * 0.9;
      const vz = (h3 - 0.35) * 1.8;

      _pm.set(
        _p0.x + spreadX + vx * life,
        Math.max(0.03, Math.max(0.08, _p0.y) + vy * life - 3.9 * life * life),
        _p0.z + vz * life,
      );
      _e0.set(life * 7 * h1, life * 9 * h2, life * 6 * h3);
      _q0.setFromEuler(_e0);
      const sz = digPower * (1 - life) * (S.rock > 0.4 ? 0.55 + h1 * 0.65 : 0.85 + h1 * 1.15);
      _s0.setScalar(Math.max(0.0001, sz));
      _m0.compose(_pm, _q0, _s0);
      debrisMesh.setMatrixAt(i, _m0);
    }
    debrisMesh.instanceMatrix.needsUpdate = true;

    // 7. Animate stage rings & atmospheric studio mist gently
    ringObjs.forEach((o, i) => {
      o.rotation.y = t * 0.03 * (i % 2 ? 1 : -1) + ex * 0.4;
    });
    mistSprites.forEach((sp, i) => {
      const { bx, by, bz, spd } = sp.userData;
      sp.position.x = bx + Math.sin(t * spd + i * 1.4) * 0.55;
      sp.position.y = by + Math.cos(t * spd * 0.8 + i) * 0.12;
      sp.position.z = bz;
    });

    // 8. Live Telemetry Data Flow Particles (Supports Multi-Rate Chaos, Event-Time Alignment & 100Hz/Slow Tiling!)
    const routes = [
      [anchors.psArray, anchors.espEdge],
      [anchors.oilTemp, anchors.espEdge],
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

      const rIdx = i % routes.length;
      const route = routes[rIdx];
      route[0].getWorldPosition(_p0);
      route[1].getWorldPosition(_p1);

      let u = (t * (0.48 + hash(i * 3 + 1) * 0.24) + hash(i * 7 + 2)) % 1;
      let scale = Math.sin(u * Math.PI) * (0.65 + hash(i) * 0.55);
      _cWork.copy(isAnom && !pumpOk ? _cWarn : _cNormal);

      if (pktMode === 'slow_tiling') {
        if (i % 9 !== 0) {
          scale = 0;
        } else {
          u = (t / 2.5 + hash(i) * 0.1) % 1;
          scale = Math.sin(u * Math.PI) * 1.15;
          _cWork.copy(_cWarn);
        }
      } else if (pktMode === 'fast_100hz') {
        u = (t * 1.15 + i / PACKETS) % 1;
        scale = Math.sin(u * Math.PI) * 0.95;
        _cWork.copy(rIdx === 0 || rIdx === 4 ? _cEmerald : _cNormal);
      } else if (pktMode === 'chaos') {
        if (rIdx === 1 && i % 3 !== 0) {
          scale = 0;
        } else {
          const glitch = i % 7;
          if (glitch === 0) {
            u = (t * 0.22 + hash(i * 5)) % 1;
            if (u > 0.35 && u < 0.62) u = 0.35 + (u - 0.35) * 0.15;
            _cWork.copy(_cWarn);
            scale = 1.15;
          } else if (glitch === 1) {
            u = 1 - ((t * 0.72 + hash(i * 11)) % 1);
            _cWork.copy(_cGold);
            scale = 1.05;
          } else if (glitch === 2) {
            u = (t * 0.85 + hash(i * 13)) % 1;
            _cWork.copy(_cCrit);
            scale = 1.35 * Math.sin(u * Math.PI);
          } else if (glitch === 3) {
            u = (t * 0.62 + Math.floor(i / 2) * 0.13) % 1;
            _cWork.copy(_cGold);
            scale = 1.1 * Math.sin(u * Math.PI);
          } else {
            u = (t * (rIdx === 0 ? 1.05 : 0.65) + hash(i * 7)) % 1;
            _cWork.copy(rIdx === 1 ? _cGold : _cNormal);
          }
        }
      } else if (pktMode === 'aligned_watermark') {
        const cohort = Math.floor(i / routes.length) / Math.ceil(PACKETS / routes.length);
        u = (t * 0.72 + cohort) % 1;
        scale = Math.sin(u * Math.PI) * 1.0;
        _cWork.copy(rIdx === 4 ? _cEmerald : _cNormal);
      }

      if (scale <= 0.01) {
        _m0.makeScale(0, 0, 0);
        packets.setMatrixAt(i, _m0);
        continue;
      }

      _pm.lerpVectors(_p0, _p1, u);
      _pm.y += Math.sin(u * Math.PI) * (0.45 + (i % 4) * 0.12);
      _s0.setScalar(Math.max(0.0001, scale));
      _m0.compose(_pm, _q0, _s0);
      packets.setMatrixAt(i, _m0);
      packets.setColorAt(i, _cWork);
    }
    packets.instanceMatrix.needsUpdate = true;
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
  }

  return {
    anchors,
    sensorNodes,
    packets,
    stage,
    update,
  };
}
