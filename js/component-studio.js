import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { merge, place, gearShape } from './excavator.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function makeTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createStudioMaterials() {
  return {
    alu: new THREE.MeshPhysicalMaterial({ color: 0xb4c2cf, roughness: 0.24, metalness: 0.90, clearcoat: 0.35 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xecf4fc, roughness: 0.08, metalness: 0.98 }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x161c24, roughness: 0.36, metalness: 0.65, clearcoat: 0.45 }),
    matteBlack: new THREE.MeshStandardMaterial({ color: 0x0e1217, roughness: 0.62, metalness: 0.25 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xdca43b, roughness: 0.26, metalness: 0.92 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd8753c, roughness: 0.28, metalness: 0.90 }),
    pcbDark: new THREE.MeshStandardMaterial({ color: 0x0f1922, roughness: 0.42, metalness: 0.22 }),
    pcbBlue: new THREE.MeshStandardMaterial({ color: 0x0b4c6e, roughness: 0.38, metalness: 0.22 }),
    amber: new THREE.MeshPhysicalMaterial({ color: 0xff6b2c, roughness: 0.25, clearcoat: 0.65, emissive: 0xff4d12, emissiveIntensity: 0.28 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xf4b41a, roughness: 0.26, metalness: 0.28, clearcoat: 0.7 }),
    cyan: new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, roughness: 0.20, emissive: 0x0ea5c6, emissiveIntensity: 0.55 }),
    emerald: new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.24, emissive: 0x059669, emissiveIntensity: 0.42 }),
    redLed: new THREE.MeshStandardMaterial({ color: 0xff4757, emissive: 0xff2e43, emissiveIntensity: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x9be7f5,
      roughness: 0.06,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}

/* 1. PS1-PS4 HYDRAULIC PRESSURE TRANSDUCER MANIFOLD */
function buildPsArrayModel(M) {
  const g = new THREE.Group();
  const labelTex = makeTex(512, 144, (ctx, w, h) => {
    ctx.fillStyle = '#141a22'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f4b41a'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#f4b41a'; ctx.font = 'bold 40px monospace';
    ctx.fillText('PS1   PS2   PS3   PS4', 28, 62);
    ctx.fillStyle = '#94adc0'; ctx.font = '24px monospace';
    ctx.fillText('100 HZ · 120–350 BAR MANIFOLD', 28, 112);
  });

  // CNC Billet Manifold Block + Chamfered Mounting Ears + 4 Socket Bolts
  const body = merge([
    new THREE.BoxGeometry(2.35, 0.56, 0.78),
    place(new THREE.BoxGeometry(0.18, 0.66, 0.88), V(-1.24, 0, 0)),
    place(new THREE.BoxGeometry(0.18, 0.66, 0.88), V(1.24, 0, 0)),
    place(new THREE.BoxGeometry(2.75, 0.10, 1.08), V(0, -0.32, 0)),
  ]);
  g.add(new THREE.Mesh(body, M.alu));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.42).translate(0, 0, 0.395), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.3 })));

  // 4 Industrial Stainless Pressure Transducers with Brass NPT Hex + M12 Connector + Pulsing Status Rings
  const ledMats = [];
  const xs = [-0.82, -0.27, 0.27, 0.82];
  xs.forEach((x, i) => {
    const tx = new THREE.Group();
    tx.position.set(x, 0.28, 0);
    // Brass NPT port fitting
    tx.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.16, 6).translate(0, 0.08, 0), M.brass));
    // Stainless wrench hex + cylindrical body
    tx.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.22, 6).translate(0, 0.26, 0), M.chrome));
    tx.add(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.46, 20).translate(0, 0.56, 0), M.dark));
    // Knurled M12 nut & amber strain-relief boot
    tx.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.14, 14).translate(0, 0.84, 0), M.chrome));
    tx.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 12).translate(0, 0.98, 0), M.amber));

    const lm = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.2 });
    tx.add(new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 10, 28).rotateX(Math.PI / 2).translate(0, 0.44, 0), lm));
    ledMats.push(lm);
    g.add(tx);

    // Curved shielded black M12 cable routing back to junction rail
    const curve = new THREE.CatmullRomCurve3([
      V(x, 1.32, 0),
      V(x, 1.56, -0.22),
      V(x * 0.72, 0.88, -0.58),
      V(0, 0.05, -0.54),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.032, 8, false), M.matteBlack));
  });

  // Rear weatherproof junction collector box
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.28).translate(0, 0.02, -0.54), M.dark));

  // Expanding pressure pulse wave ring
  const waveMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
  const wave = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.04, 48).rotateX(-Math.PI / 2), waveMat);
  wave.position.y = -0.34;
  g.add(wave);

  g.position.y = -0.46;
  return {
    group: g,
    update(t) {
      ledMats.forEach((m, i) => {
        const hi = i === 0 ? 0.5 + 0.5 * Math.sin(t * 3.5) : 0.5 + 0.5 * Math.sin(t * 2.4 + i);
        m.emissiveIntensity = 0.7 + hi * 1.1;
      });
      const p = (t * 0.65) % 1;
      wave.scale.setScalar(0.85 + p * 0.75);
      waveMat.opacity = (1 - p) * 0.45;
    },
  };
}

/* 2. NTC HYDRAULIC OIL TEMPERATURE PROBE (7-FIN COPPER HEATSINK) */
function buildNtcOilModel(M) {
  const g = new THREE.Group();
  // Immersion stainless thermal stem + brass sensing tip at bottom
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.15, 20).translate(0, -0.82, 0), M.chrome));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.10, 16, 12).translate(0, -1.40, 0), M.copper));
  // Threaded brass NPT mounting hex collar
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 6).translate(0, -0.14, 0), M.brass));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.20, 18).translate(0, -0.34, 0), M.brass));

  // 7-Layer CNC Copper Cooling Heatsink Fins
  const fins = [];
  for (let i = 0; i < 7; i++) {
    const r = 0.44 - Math.abs(i - 3) * 0.025;
    fins.push(place(new THREE.CylinderGeometry(r, r, 0.042, 28), V(0, 0.08 + i * 0.11, 0)));
  }
  fins.push(place(new THREE.CylinderGeometry(0.20, 0.20, 0.85, 20), V(0, 0.42, 0)));
  g.add(new THREE.Mesh(merge(fins), M.copper));

  // Upper anodized transmitter head + glowing thermal ring + OLED badge
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.42, 24).translate(0, 1.05, 0), M.dark));
  const haloMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.2 });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.04, 12, 32).rotateX(Math.PI / 2).translate(0, 1.02, 0), haloMat));

  // Spring strain-relief boot + braided wire sweeping neatly out
  const wire = new THREE.CatmullRomCurve3([
    V(0, 1.28, 0),
    V(0.12, 1.56, 0.08),
    V(0.65, 1.44, 0.18),
    V(0.95, 0.82, 0.10),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 22, 0.042, 8, false), M.matteBlack));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.16, 12).translate(0, 1.32, 0), M.chrome));

  const cCool = new THREE.Color(0x22d3ee);
  const cHot = new THREE.Color(0xff6b2c);
  g.position.y = -0.02;
  g.rotation.z = -0.16;
  g.scale.setScalar(0.84);
  return {
    group: g,
    update(t) {
      const heat = 0.5 + 0.5 * Math.sin(t * 1.2);
      haloMat.color.copy(cCool).lerp(cHot, heat);
      haloMat.emissive.copy(haloMat.color);
      haloMat.emissiveIntensity = 0.85 + 0.55 * heat;
    },
  };
}

/* 3. AXIAL-PISTON MAIN HYDRAULIC PUMP + 6-SPOOL MCV + ACCUMULATOR */
function buildAxialPumpModel(M) {
  const g = new THREE.Group();

  // Cutaway housing base + cyan pressure coils
  const base = new THREE.LatheGeometry(
    [[0.02, -0.78], [0.68, -0.78], [0.76, -0.58], [0.76, -0.05], [0.88, 0.06], [0.88, 0.22], [0.66, 0.28], [0.66, -0.42], [0.02, -0.42]]
      .map(p => new THREE.Vector2(...p)),
    36,
  );
  g.add(new THREE.Mesh(base, M.dark));
  for (let i = 0; i < 4; i++) {
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.032, 10, 40).rotateX(Math.PI / 2).translate(0, -0.52 + i * 0.14, 0), M.cyan));
  }

  // Angled Bronze Swashplate visible inside pump crown
  const swash = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 32), M.brass);
  swash.position.y = 0.92;
  swash.rotation.z = 0.28;
  g.add(swash);

  // Spinning Rotor Barrel + 20-Tooth Drive Gear + 7 Reciprocating Chrome Pistons!
  const rotor = new THREE.Group();
  g.add(rotor);
  const gear = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gearShape(0.84, 1.00, 0.54, 20), { depth: 0.14, bevelEnabled: false })
      .rotateX(Math.PI / 2)
      .translate(0, 0.22, 0),
    M.amber,
  );
  rotor.add(gear);
  rotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.55, 20).translate(0, 0.25, 0), M.chrome));

  const pistons = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const pGroup = new THREE.Group();
    pGroup.position.set(Math.cos(a) * 0.52, 0.42, Math.sin(a) * 0.52);
    pGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 14), M.chrome));
    pGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.09, 16).translate(0, 0.32, 0), M.brass));
    rotor.add(pGroup);
    pistons.push({ obj: pGroup, angle: a });
  }

  // Mini Nitrogen Accumulator with Top Gauge + Braided Hose on right side
  const acc = new THREE.Group();
  acc.position.set(1.25, -0.05, 0.22);
  acc.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.68, 10, 20), M.emerald));
  acc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 6).translate(0, 0.62, 0), M.chrome));
  acc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20).rotateX(Math.PI / 2).translate(0, 0.74, 0.04), M.amber));
  g.add(acc);

  const hose = new THREE.CatmullRomCurve3([V(0.68, 0.05, 0.18), V(1.0, 0.22, 0.34), V(1.25, -0.38, 0.22)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 16, 0.045, 8, false), M.matteBlack));

  g.position.set(-0.22, -0.15, 0);
  g.scale.setScalar(0.86);
  return {
    group: g,
    update(t) {
      rotor.rotation.y = t * 1.45;
      pistons.forEach(p => {
        // Real swashplate sinusoidal stroke synchronized to rotor angle!
        p.obj.position.y = 0.44 + Math.cos(p.angle - rotor.rotation.y) * 0.145;
      });
    },
  };
}

/* 4. MPU6050 6-AXIS IMU VIBRATION NODE (GY-521 PCB + IP67 HOUSING + X/Y/Z VECTORS) */
function buildMpu6050Model(M) {
  const g = new THREE.Group();
  const pcbTex = makeTex(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#094b6e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
    // 8 Gold header pads + silkscreen pin names
    const pins = ['VCC', 'GND', 'SCL', 'SDA', 'XDA', 'XCL', 'AD0', 'INT'];
    pins.forEach((lbl, i) => {
      const y = 42 + i * 42;
      ctx.fillStyle = '#f3c65d';
      ctx.beginPath(); ctx.arc(38, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#094b6e';
      ctx.beginPath(); ctx.arc(38, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2f1f8'; ctx.font = 'bold 18px monospace';
      ctx.fillText(lbl, 62, y + 6);
      ctx.strokeStyle = '#c89b3c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(114, y); ctx.lineTo(185, y); ctx.stroke();
    });
    // Center QFN-24 MEMS IC silkscreen
    ctx.fillStyle = '#10151c'; ctx.fillRect(198, 124, 134, 134);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.strokeRect(198, 124, 134, 134);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px monospace'; ctx.fillText('MPU6050', 210, 188);
    ctx.fillStyle = '#38bdf8'; ctx.font = '18px monospace'; ctx.fillText('6-AXIS MEMS', 206, 220);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px monospace'; ctx.fillText('GY-521 · I2C 100HZ', 196, 72);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 20px monospace'; ctx.fillText('X→   Y↑   Z⊙', 202, 326);
  });

  // CNC IP67 Aluminum Housing with recessed polycarbonate lid + 4 stainless M4 socket bolts
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.58, 0.54).translate(0, 0, -0.22), M.dark));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.78, 0.12).translate(0, 0, -0.48), M.alu));
  // 4 corner M4 bolts
  [[-0.92, 0.64], [0.92, 0.64], [-0.92, -0.64], [0.92, -0.64]].forEach(([bx, by]) => {
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 6).rotateX(Math.PI / 2).translate(bx, by, 0.08), M.chrome));
  });

  // Detailed Blue GY-521 PCB + 3D QFN-24 Chip + Crystal + 8 Gold Header Pins
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.30, 0.08).translate(0, 0, 0.06), M.pcbBlue));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.28).translate(0, 0, 0.105), new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.35 })));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06).translate(0.04, 0, 0.13), M.matteBlack));
  // Silver crystal oscillator + 8 gold pins
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.05).translate(0.54, 0.25, 0.12), M.chrome));
  const pins = [];
  for (let i = 0; i < 8; i++) {
    pins.push(place(new THREE.BoxGeometry(0.036, 0.036, 0.22), V(-0.75, 0.49 - i * 0.14, 0.16)));
  }
  g.add(new THREE.Mesh(merge(pins), M.brass));

  // Glowing power LED + bottom M12 armored gland
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10).translate(0.62, -0.38, 0.13), ledMat));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 8).translate(0, -0.92, -0.18), M.chrome));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.42, 10).translate(0, -1.24, -0.18), M.matteBlack));

  // Clear protective inspection lid
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.44).translate(0, 0, 0.24), M.glass));

  // Live 3D Triaxial G-Force Acceleration Vectors (X amber, Y cyan, Z emerald)
  const vecs = new THREE.Group();
  vecs.position.set(0.04, 0, 0.28);
  const mkAxis = (dir, col) => {
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 });
    const o = new THREE.Group();
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 10).translate(0, 0.34, 0), m));
    o.add(new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 10).translate(0, 0.74, 0), m));
    if (dir === 'x') o.rotation.z = -Math.PI / 2;
    if (dir === 'z') o.rotation.x = Math.PI / 2;
    return o;
  };
  vecs.add(mkAxis('x', 0xff6b2c), mkAxis('y', 0x22d3ee), mkAxis('z', 0x10b981));
  g.add(vecs);

  g.position.y = 0.16;
  g.scale.setScalar(0.85);
  return {
    group: g,
    update(t) {
      vecs.scale.set(
        0.78 + 0.35 * Math.abs(Math.sin(t * 7.2)),
        0.78 + 0.35 * Math.abs(Math.cos(t * 6.4)),
        0.78 + 0.35 * Math.abs(Math.sin(t * 5.8)),
      );
      ledMat.emissiveIntensity = 0.6 + 1.2 * (0.5 + 0.5 * Math.sin(t * 5.0));
    },
  };
}

/* 5. BUCKET ANGLE MAGNETIC ROTARY ENCODER (GRADUATED DIAL + SWEEPING NEEDLE) */
function buildBucketEncoderModel(M) {
  const g = new THREE.Group();
  const dialTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0e131a'; ctx.beginPath(); ctx.arc(256, 256, 248, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff6b2c'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      ctx.strokeStyle = major ? '#22d3ee' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = major ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * (major ? 168 : 186), 256 + Math.sin(a) * (major ? 168 : 186));
      ctx.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px monospace'; ctx.textAlign = 'center';
    ctx.fillText('ROTARY', 256, 224);
    ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 42px monospace';
    ctx.fillText('30°–85°', 256, 282);
    ctx.fillStyle = '#f4b41a'; ctx.font = '24px monospace';
    ctx.fillText('MAGNETIC ENCODER', 256, 336);
  });

  // Heavy machined encoder drum + 4 mounting ears + rear stainless drive shaft
  const drum = merge([
    new THREE.CylinderGeometry(0.96, 1.02, 0.56, 36).rotateX(Math.PI / 2),
    place(new THREE.BoxGeometry(2.38, 0.34, 0.14), V(0, 0, -0.24)),
    place(new THREE.BoxGeometry(0.34, 2.38, 0.14), V(0, 0, -0.24)),
  ]);
  g.add(new THREE.Mesh(drum, M.dark));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.065, 12, 40).translate(0, 0, 0.28), M.amber));
  // Rear stainless shaft & keyway
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 24).rotateX(Math.PI / 2).translate(0, 0, -0.62), M.chrome));
  // Dial face
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.92, 40).translate(0, 0, 0.30), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.3 })));

  // Live sweeping cyan needle + glowing arc sweep
  const needle = new THREE.Group();
  needle.position.z = 0.34;
  needle.add(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 0.03).translate(0, 0.32, 0), M.cyan));
  needle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16).rotateX(Math.PI / 2), M.chrome));
  g.add(needle);

  const sweepRing = new THREE.Mesh(
    new THREE.RingGeometry(1.12, 1.24, 32, 1, 0, Math.PI * 0.72).translate(0, 0, 0.28),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
  );
  g.add(sweepRing);

  // Side M12 cable exit
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 8).rotateZ(Math.PI / 2).translate(1.12, -0.42, 0), M.chrome));

  g.scale.setScalar(0.86);
  return {
    group: g,
    update(t) {
      const ang = -0.5 + Math.sin(t * 1.4) * 0.75;
      needle.rotation.z = ang;
      sweepRing.rotation.z = ang * 0.5;
    },
  };
}

/* 6. ESP32 DEVKIT C V4 + SAE J1939 CAN-BUS TRANSCEIVER */
function buildEsp32Model(M) {
  const g = new THREE.Group();
  const espTex = makeTex(384, 576, (ctx, w, h) => {
    ctx.fillStyle = '#0f171f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, h - 16);
    // Gold meander WiFi antenna at top
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(76, 82); ctx.lineTo(76, 30); ctx.lineTo(124, 30); ctx.lineTo(124, 74);
    ctx.lineTo(172, 74); ctx.lineTo(172, 30); ctx.lineTo(220, 30); ctx.lineTo(220, 74);
    ctx.lineTo(268, 74); ctx.lineTo(268, 30); ctx.lineTo(310, 30);
    ctx.stroke();
    // RF Shield silkscreen
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(84, 100, 216, 198);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 24px monospace'; ctx.fillText('ESP-WROOM-32', 102, 188);
    ctx.font = '18px monospace'; ctx.fillText('WiFi · BLE · MQTT', 98, 224);
    ctx.fillText('DEVKIT C V4', 124, 258);
    // Silkscreen chip labels
    ctx.fillStyle = '#94a3b8'; ctx.font = '18px monospace'; ctx.fillText('CP2102 UART', 126, 366);
    ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 20px monospace'; ctx.fillText('SN65HVD230 J1939', 94, 444);
    ctx.fillStyle = '#f4b41a'; ctx.font = 'bold 18px monospace'; ctx.fillText('EN            BOOT', 100, 514);
  });

  // DIN Rail Enclosure Backplate
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.92, 2.52, 0.34).translate(0, 0, -0.22), M.dark));
  // Matte-black ESP32 DevKit C V4 PCB
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.44, 2.16, 0.08).translate(-0.08, 0, 0.02), M.pcbDark));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.14).translate(-0.08, 0, 0.065), new THREE.MeshStandardMaterial({ map: espTex, roughness: 0.35 })));

  // Raised Brushed-Steel ESP-WROOM-32 RF Shield + USB-C Port + EN/BOOT Tactile Buttons
  const metalParts = merge([
    place(new THREE.BoxGeometry(0.76, 0.72, 0.14), V(-0.08, 0.34, 0.12)),
    place(new THREE.BoxGeometry(0.32, 0.18, 0.14), V(-0.08, -1.02, 0.10)),
    place(new THREE.BoxGeometry(0.14, 0.10, 0.09), V(-0.36, -0.82, 0.10)),
    place(new THREE.BoxGeometry(0.14, 0.10, 0.09), V(0.20, -0.82, 0.10)),
  ]);
  g.add(new THREE.Mesh(metalParts, M.chrome));
  // CP2102 & SN65HVD230 CAN ICs
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.06).translate(-0.08, -0.34, 0.09), M.matteBlack));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.06).translate(-0.08, -0.62, 0.09), M.matteBlack));

  // 2×16 Gold GPIO Header Pins + Knurled Brass SMA Base
  const goldPins = [place(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 12), V(0.68, 1.32, -0.10))];
  for (let i = 0; i < 16; i++) {
    const py = -0.88 + (i / 15) * 1.76;
    goldPins.push(
      place(new THREE.BoxGeometry(0.048, 0.048, 0.16), V(-0.68, py, 0.12)),
      place(new THREE.BoxGeometry(0.048, 0.048, 0.16), V(0.52, py, 0.12)),
    );
  }
  g.add(new THREE.Mesh(merge(goldPins), M.brass));

  // External 2.4 GHz Dipole Antenna on top-right
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 1.15, 14).translate(0.68, 1.98, -0.10), M.matteBlack));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10).translate(0.68, 2.58, -0.10), M.cyan));

  // Deutsch 6-Pin Amber J1939 Mining Plug at bottom-right
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.42, 16).rotateX(Math.PI / 2).translate(0.68, -0.85, 0.05), M.amber));

  // Blinking MQTT TX (green) & WiFi (cyan) LEDs
  const txMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 });
  const wfMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.2 });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8).translate(-0.46, -0.94, 0.10), txMat));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8).translate(0.30, -0.94, 0.10), wfMat));

  g.position.set(-0.06, -0.46, 0);
  g.scale.setScalar(0.64);
  return {
    group: g,
    update(t) {
      txMat.emissiveIntensity = 0.4 + 1.5 * (0.5 + 0.5 * Math.sin(t * 7.5));
      wfMat.emissiveIntensity = 0.5 + 1.1 * (0.5 + 0.5 * Math.cos(t * 4.0));
    },
  };
}

/* 7. IN-CAB HMI RUGGED TABLET + LIVE SSD1306 OLED + BUZZER + FAULT BUTTON */
function buildInCabHmiModel(M) {
  const g = new THREE.Group();
  const tabTex = makeTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#07111a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 22px monospace'; ctx.fillText('TERRACORTEX HMI // EX-01', 26, 46);
    // CMSI Radial Arc
    const cx = 410, cy = 154, r = 64;
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    ctx.strokeStyle = '#ff6b2c';
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.02); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('86', cx, cy + 14);
    ctx.font = '14px monospace'; ctx.fillStyle = '#94adc0'; ctx.fillText('CMSI', cx, cy + 38);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 62px sans-serif'; ctx.fillText('312 BAR', 26, 134);
    ctx.fillStyle = '#ff6b2c'; ctx.font = 'bold 24px monospace'; ctx.fillText('!! HIGH HYDRAULIC LOAD', 26, 188);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '20px monospace'; ctx.fillText('STRATA: HARD_ROCK · 99.4%', 26, 238);
    ctx.fillStyle = '#22d3ee'; ctx.fillText('ADVISE: REDUCE DIG DEPTH', 26, 276);
  });

  const oledTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#030b12'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 22px monospace'; ctx.fillText('EX-01 MQTT:OK', 12, 32);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px monospace'; ctx.fillText('312 BAR', 12, 78);
    ctx.fillStyle = '#ff6b2c'; ctx.font = 'bold 22px monospace'; ctx.fillText('CMSI:86 ALERT', 12, 114);
  });

  // Rugged Shock-Bumpered Tablet Body
  const tabBody = merge([
    new THREE.BoxGeometry(2.35, 1.56, 0.22),
    place(new THREE.BoxGeometry(0.32, 0.32, 0.28), V(-1.08, 0.68, 0)),
    place(new THREE.BoxGeometry(0.32, 0.32, 0.28), V(1.08, 0.68, 0)),
    place(new THREE.BoxGeometry(0.32, 0.32, 0.28), V(-1.08, -0.68, 0)),
    place(new THREE.BoxGeometry(0.32, 0.32, 0.28), V(1.08, -0.68, 0)),
  ]);
  g.add(new THREE.Mesh(tabBody, M.dark));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.30).translate(0, 0, 0.12), new THREE.MeshBasicMaterial({ map: tabTex })));

  // Lower Wokwi Alert Pod Bar: SSD1306 OLED + Piezo Buzzer + Red LED + Green FAULT Button
  const pod = new THREE.Group();
  pod.position.set(0, -1.16, 0.04);
  g.add(pod);
  pod.add(new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.62, 0.20), M.dark));
  // SSD1306 OLED PCB + Crisp Cyan Screen
  pod.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.50, 0.12).translate(-0.58, 0, 0.10), M.pcbBlue));
  pod.add(new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38).translate(-0.58, 0, 0.17), new THREE.MeshBasicMaterial({ map: oledTex })));
  // Piezo Buzzer Drum + Sound Wave Ring
  pod.add(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 22).rotateX(Math.PI / 2).translate(0.14, 0, 0.14), M.matteBlack));
  pod.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.20, 12).rotateX(Math.PI / 2).translate(0.14, 0, 0.15), M.chrome));
  const buzzMat = new THREE.MeshBasicMaterial({ color: 0xff6b2c, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const buzzRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.28, 28).translate(0.14, 0, 0.24), buzzMat);
  pod.add(buzzRing);
  // Chrome-bezeled Red Warning LED
  const warnMat = new THREE.MeshStandardMaterial({ color: 0xff4757, emissive: 0xff2e43, emissiveIntensity: 1.2 });
  pod.add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 22).translate(0.56, 0, 0.12), M.chrome));
  pod.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12).translate(0.56, 0, 0.14), warnMat));
  // Green Tactile FAULT Button
  pod.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.12).translate(0.92, 0, 0.10), M.alu));
  pod.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 16).rotateX(Math.PI / 2).translate(0.92, 0, 0.18), M.emerald));

  g.position.y = 0.26;
  g.scale.setScalar(0.84);
  return {
    group: g,
    update(t) {
      const p = (t * 1.4) % 1;
      buzzRing.scale.setScalar(0.85 + p * 1.5);
      buzzMat.opacity = (1 - p) * 0.75;
      warnMat.emissiveIntensity = 0.4 + 1.5 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2.2));
    },
  };
}

const BUILDERS = {
  'ps-array': buildPsArrayModel,
  'ntc-oil': buildNtcOilModel,
  'axial-pump': buildAxialPumpModel,
  'mpu6050-imu': buildMpu6050Model,
  'bucket-encoder': buildBucketEncoderModel,
  'esp32-edge': buildEsp32Model,
  'incab-hmi': buildInCabHmiModel,
};

/**
 * Single Shared Offscreen WebGL Studio Renderer powering ALL 7 Card Previews + Interactive Detail 3D Stage!
 * Uses only 1 WebGL context total (never triggers Chrome/Safari WebGL context loss).
 */
export function createComponentStudio() {
  const offCanvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: offCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const mats = createStudioMaterials();

  // Build 1 isolated studio scene per component ID
  const scenes = {};
  for (const id in BUILDERS) {
    const sc = new THREE.Scene();
    sc.environment = envTex;
    sc.environmentIntensity = 0.85;
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 6, 5);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rim.position.set(-5, 3, -4);
    const warm = new THREE.PointLight(0xff6b2c, 0.9, 12);
    warm.position.set(2.5, -2, 3);
    sc.add(key, rim, warm);

    const built = BUILDERS[id](mats);
    const pivot = new THREE.Group();
    pivot.add(built.group);
    sc.add(pivot);
    scenes[id] = { scene: sc, pivot, update: built.update };
  }

  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 40);

  function renderToCanvas(targetCanvas, id, t, yaw, pitch, dist = 5.4) {
    const entry = scenes[id];
    if (!entry || !targetCanvas) return;
    const cw = targetCanvas.clientWidth;
    const ch = targetCanvas.clientHeight;
    if (!cw || !ch) return;

    const dpr = Math.min(devicePixelRatio, 1.75);
    const pw = Math.round(cw * dpr);
    const ph = Math.round(ch * dpr);
    if (targetCanvas.width !== pw || targetCanvas.height !== ph) {
      targetCanvas.width = pw;
      targetCanvas.height = ph;
    }
    if (offCanvas.width !== pw || offCanvas.height !== ph) {
      renderer.setSize(pw, ph, false);
    }

    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0.22, dist);
    camera.lookAt(0, 0, 0);

    entry.pivot.rotation.y = yaw;
    entry.pivot.rotation.x = pitch;
    entry.update(t);

    renderer.render(entry.scene, camera);

    const ctx2d = targetCanvas.getContext('2d');
    ctx2d.clearRect(0, 0, pw, ph);
    ctx2d.drawImage(offCanvas, 0, 0, pw, ph);
  }

  return { renderToCanvas };
}
