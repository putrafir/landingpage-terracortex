import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mix } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const nonIdx = g => {
  const x = g.index ? g.toNonIndexed() : g;
  x.deleteAttribute('uv2');
  return x;
};

export const merge = list => mergeGeometries(list.map(nonIdx));

export const place = (g, p, q, s) =>
  g.clone().applyMatrix4(
    new THREE.Matrix4().compose(
      p,
      q || new THREE.Quaternion(),
      s || new THREE.Vector3(1, 1, 1),
    ),
  );

export const shadowed = m => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

export const gearShape = (r0, r1, hole, teeth) => {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 4 < 2 ? r1 : r0;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};

/* Crisp procedural CanvasTexture decals for XCMG XE4000 branding & cooling louvers */
function createDecalMaterial(kind) {
  const c = document.createElement('canvas');
  if (kind === 'boom') {
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 128);
    // XCMG triangle emblem box
    ctx.strokeStyle = '#181e24';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 22, 84, 84);
    ctx.beginPath();
    ctx.moveTo(40, 36);
    ctx.lineTo(92, 36);
    ctx.lineTo(66, 92);
    ctx.closePath();
    ctx.stroke();
    // XCMG bold wordmark
    ctx.fillStyle = '#181e24';
    ctx.font = '900 76px Inter, Arial Black, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('XCMG', 124, 68);
  } else {
    // Side house panel: dark trapezoid badge + XCMG XE4000
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    // Dark slanted mining livery panel
    ctx.fillStyle = '#202830';
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(486, 24);
    ctx.lineTo(486, 232);
    ctx.lineTo(14, 232);
    ctx.closePath();
    ctx.fill();
    // Yellow diagonal accent cut at bottom right
    ctx.fillStyle = '#f2b716';
    ctx.beginPath();
    ctx.moveTo(42, 232);
    ctx.lineTo(96, 178);
    ctx.lineTo(486, 178);
    ctx.lineTo(486, 198);
    ctx.lineTo(106, 198);
    ctx.lineTo(72, 232);
    ctx.closePath();
    ctx.fill();
    // Mini XCMG logo
    ctx.strokeStyle = '#f2f6fa';
    ctx.lineWidth = 5;
    ctx.strokeRect(126, 46, 36, 36);
    ctx.beginPath();
    ctx.moveTo(133, 52);
    ctx.lineTo(155, 52);
    ctx.lineTo(144, 76);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#f2f6fa';
    ctx.font = '900 34px Inter, Arial Black, sans-serif';
    ctx.fillText('XCMG', 172, 76);
    // Large XE4000 badge
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 72px Inter, Arial Black, sans-serif';
    ctx.fillText('XE4000', 110, 154);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    roughness: 0.38,
    metalness: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
}

/* Shared luxury industrial PBR material palette (Studio Reveal XCMG XE4000) */
export function createMaterials() {
  const yellow = new THREE.MeshPhysicalMaterial({
    color: 0xf4b41a,
    roughness: 0.24,
    metalness: 0.22,
    clearcoat: 0.82,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35,
  });

  const yellowDark = new THREE.MeshPhysicalMaterial({
    color: 0xc98a0c,
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
  });

  const charcoal = new THREE.MeshPhysicalMaterial({
    color: 0x161a20,
    roughness: 0.32,
    metalness: 0.72,
    clearcoat: 0.58,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.45,
  });

  const gunmetal = new THREE.MeshPhysicalMaterial({
    color: 0x262d36,
    roughness: 0.28,
    metalness: 0.84,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.5,
  });

  const darkSteel = new THREE.MeshPhysicalMaterial({
    color: 0x11151a,
    roughness: 0.36,
    metalness: 0.82,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.35,
  });

  const hoseBlack = new THREE.MeshStandardMaterial({
    color: 0x0d1014,
    roughness: 0.52,
    metalness: 0.32,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe6f0fa,
    roughness: 0.08,
    metalness: 0.98,
    envMapIntensity: 2.0,
  });

  const steel = new THREE.MeshStandardMaterial({
    color: 0xa4b4c4,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.65,
  });

  const amber = new THREE.MeshPhysicalMaterial({
    color: 0xff6b2c,
    roughness: 0.28,
    clearcoat: 0.6,
    emissive: 0xff5212,
    emissiveIntensity: 0.28,
  });

  const cyan = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    roughness: 0.22,
    clearcoat: 0.7,
    emissive: 0x0ea5c6,
    emissiveIntensity: 0.38,
  });

  const emerald = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    roughness: 0.25,
    emissive: 0x059669,
    emissiveIntensity: 0.32,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: 0xd67c3b,
    roughness: 0.3,
    metalness: 0.88,
  });

  const pcb = new THREE.MeshStandardMaterial({
    color: 0x0c3d35,
    roughness: 0.42,
    metalness: 0.25,
  });

  const cabGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7bdff0,
    roughness: 0.05,
    metalness: 0.06,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMapIntensity: 1.9,
  });
  cabGlass.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.1);diffuseColor.a=mix(.12,.68,fr);outgoingLight+=vec3(.14,.68,.84)*fr*.36;\n#include <opaque_fragment>',
    );
  };

  return {
    yellow,
    yellowDark,
    charcoal,
    gunmetal,
    darkSteel,
    hoseBlack,
    chrome,
    steel,
    amber,
    cyan,
    emerald,
    copper,
    pcb,
    cabGlass,
    decalBoom: createDecalMaterial('boom'),
    decalSide: createDecalMaterial('side'),
  };
}

export function tagPickable(obj, key, label) {
  obj.traverse(child => {
    if (child.isMesh) {
      child.userData.pickKey = key;
      child.userData.pickLabel = label;
    }
  });
}

/* Helper: industrial handrail run between points (posts + top rail + mid rail) */
function makeHandrailGeos(points, height = 0.56) {
  const geos = [];
  const r = 0.015;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    geos.push(place(new THREE.CylinderGeometry(r, r, height, 6), V(p.x, p.y + height * 0.5, p.z)));
    if (i < points.length - 1) {
      const q = points[i + 1];
      const diff = new THREE.Vector3().subVectors(q, p);
      const len = diff.length();
      if (len < 0.01) continue;
      const mid = new THREE.Vector3().addVectors(p, q).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), diff.clone().normalize());
      geos.push(
        place(new THREE.CylinderGeometry(r, r, len, 6), V(mid.x, mid.y + height, mid.z), quat),
        place(new THREE.CylinderGeometry(r * 0.85, r * 0.85, len, 6), V(mid.x, mid.y + height * 0.52, mid.z), quat),
      );
    }
  }
  return geos;
}

/* Helper: vertical steel boarding ladder */
function makeLadderGeos(x, y0, y1, z, width = 0.28, alongX = false) {
  const geos = [];
  const h = y1 - y0;
  const yc = (y0 + y1) * 0.5;
  const hw = width * 0.5;
  if (alongX) {
    geos.push(
      place(new THREE.CylinderGeometry(0.014, 0.014, h, 6), V(x - hw, yc, z)),
      place(new THREE.CylinderGeometry(0.014, 0.014, h, 6), V(x + hw, yc, z)),
    );
    const rungs = Math.max(3, Math.round(h / 0.16));
    for (let i = 1; i < rungs; i++) {
      geos.push(place(new THREE.CylinderGeometry(0.01, 0.01, width, 6).rotateZ(Math.PI / 2), V(x, mix(y0, y1, i / rungs), z)));
    }
  } else {
    geos.push(
      place(new THREE.CylinderGeometry(0.014, 0.014, h, 6), V(x, yc, z - hw)),
      place(new THREE.CylinderGeometry(0.014, 0.014, h, 6), V(x, yc, z + hw)),
    );
    const rungs = Math.max(3, Math.round(h / 0.16));
    for (let i = 1; i < rungs; i++) {
      geos.push(place(new THREE.CylinderGeometry(0.01, 0.01, width, 6).rotateX(Math.PI / 2), V(x, mix(y0, y1, i / rungs), z)));
    }
  }
  return geos;
}

/* Helper: two-part hydraulic cylinder that telescopes smoothly between lugs */
function createCylinderPair(radius, barrelLen, rodLen, matBarrel, matRod, matEnd) {
  const barrel = new THREE.Group();
  const rod = new THREE.Group();

  const bGeo = new THREE.CylinderGeometry(radius, radius, barrelLen, 20).rotateX(Math.PI / 2);
  bGeo.translate(0, 0, barrelLen * 0.5);
  barrel.add(shadowed(new THREE.Mesh(bGeo, matBarrel)));

  const capGeo = new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, 0.16, 20).rotateX(Math.PI / 2);
  capGeo.translate(0, 0, barrelLen);
  barrel.add(shadowed(new THREE.Mesh(capGeo, matEnd)));

  const collarGeo = new THREE.CylinderGeometry(radius * 1.14, radius * 1.14, 0.08, 18).rotateX(Math.PI / 2);
  collarGeo.translate(0, 0, barrelLen * 0.18);
  barrel.add(shadowed(new THREE.Mesh(collarGeo, matEnd)));

  const clevisA = new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, radius * 2.2, 16).rotateZ(Math.PI / 2);
  barrel.add(shadowed(new THREE.Mesh(clevisA, matEnd)));

  const rGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, rodLen, 16).rotateX(Math.PI / 2);
  rGeo.translate(0, 0, rodLen * 0.5);
  rod.add(shadowed(new THREE.Mesh(rGeo, matRod)));

  const clevisB = new THREE.CylinderGeometry(radius * 1.12, radius * 1.12, radius * 2.1, 16).rotateZ(Math.PI / 2);
  rod.add(shadowed(new THREE.Mesh(clevisB, matEnd)));

  return { barrel, rod };
}

/* Build detailed Ultra-Class XCMG XE4000 Heavy Mining Excavator */
export function buildProceduralExcavator(mats) {
  const root = new THREE.Group();
  root.name = 'ProceduralExcavator';

  // ---- 1. HEAVY MINING UNDERCARRIAGE & CRAWLER TRACKS (XE4000 proportions) ----
  const undercarriage = new THREE.Group();
  undercarriage.name = 'Undercarriage';
  root.add(undercarriage);

  const carbody = new THREE.Group();
  undercarriage.add(carbody);
  {
    const parts = [
      place(new THREE.BoxGeometry(1.75, 0.44, 1.82), V(0, 0.54, 0)),
      place(new THREE.BoxGeometry(2.70, 0.34, 0.52), V(0, 0.52, 0.82)),
      place(new THREE.BoxGeometry(2.70, 0.34, 0.52), V(0, 0.52, -0.82)),
      place(new THREE.CylinderGeometry(0.84, 0.94, 0.34, 36), V(0, 0.86, 0)),
    ];
    carbody.add(shadowed(new THREE.Mesh(merge(parts), mats.charcoal)));

    // Heavy toothed slew ring gear
    const slewGear = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gearShape(0.76, 0.85, 0.58, 32), { depth: 0.11, bevelEnabled: false })
        .rotateX(Math.PI / 2)
        .translate(0, 1.06, 0),
      mats.steel,
    );
    carbody.add(shadowed(slewGear));

    const slewAccent = new THREE.Mesh(
      new THREE.TorusGeometry(0.86, 0.02, 8, 64).rotateX(Math.PI / 2).translate(0, 1.01, 0),
      mats.cyan,
    );
    carbody.add(slewAccent);
  }

  const trackLeft = new THREE.Group();
  const trackRight = new THREE.Group();
  undercarriage.add(trackLeft, trackRight);

  const buildTrackFrame = sideX => {
    const g = new THREE.Group();
    g.position.set(sideX, 0, 0);

    const frameParts = [
      // Heavy tall XE4000 armored crawler side box
      place(new THREE.BoxGeometry(0.62, 0.54, 3.35), V(0, 0.54, 0)),
      // Outer recessed armor shield
      place(new THREE.BoxGeometry(0.68, 0.38, 2.75), V(0, 0.52, 0)),
      // Front idler wheel
      place(new THREE.CylinderGeometry(0.41, 0.41, 0.56, 24).rotateZ(Math.PI / 2), V(0, 0.52, 1.72)),
      // Rear drive sprocket housing
      place(new THREE.CylinderGeometry(0.44, 0.44, 0.58, 20).rotateZ(Math.PI / 2), V(0, 0.52, -1.72)),
    ];
    // 9 heavy bottom track rollers + 3 upper carrier rollers
    for (let i = 0; i < 9; i++) {
      const z = mix(-1.32, 1.32, i / 8);
      frameParts.push(place(new THREE.CylinderGeometry(0.115, 0.115, 0.66, 14).rotateZ(Math.PI / 2), V(0, 0.19, z)));
    }
    for (let i = 0; i < 3; i++) {
      const z = mix(-1.05, 1.05, i / 2);
      frameParts.push(place(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 12).rotateZ(Math.PI / 2), V(0, 0.87, z)));
    }
    g.add(shadowed(new THREE.Mesh(merge(frameParts), mats.gunmetal)));

    // Distinctive XE4000 yellow service access plate on outer crawler side + bolt dots
    const outerSign = Math.sign(sideX);
    g.add(
      shadowed(
        new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.22, 0.18).translate(outerSign * 0.345, 0.44, 0.24),
          mats.yellow,
        ),
      ),
    );
    // Final drive motor armored hub cap + toothed sprocket ring + sideframe bolt studs
    g.add(
      shadowed(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.28, 0.72, 18).rotateZ(Math.PI / 2).translate(0, 0.52, -1.72),
          mats.charcoal,
        ),
      ),
    );
    const sprockGear = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gearShape(0.39, 0.45, 0.26, 18), { depth: 0.06, bevelEnabled: false })
        .rotateY(Math.PI / 2)
        .translate(outerSign * 0.28, 0.52, -1.72),
      mats.steel,
    );
    g.add(shadowed(sprockGear));

    const studs = [];
    for (let i = 0; i < 12; i++) {
      const z = mix(-1.25, 1.25, i / 11);
      studs.push(
        place(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6).rotateZ(Math.PI / 2), V(outerSign * 0.345, 0.68, z)),
        place(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6).rotateZ(Math.PI / 2), V(outerSign * 0.345, 0.34, z)),
      );
    }
    // Front track recoil tension spring cylinder visible behind idler
    studs.push(place(new THREE.CylinderGeometry(0.085, 0.085, 0.55, 12).rotateX(Math.PI / 2), V(0, 0.52, 1.15)));
    // Step bars along outer side frame
    studs.push(
      place(new THREE.BoxGeometry(0.08, 0.04, 0.68), V(outerSign * 0.36, 0.36, -0.35)),
      place(new THREE.BoxGeometry(0.08, 0.04, 0.68), V(outerSign * 0.36, 0.68, -0.35)),
    );
    g.add(new THREE.Mesh(merge(studs), mats.steel));

    return g;
  };

  trackLeft.add(buildTrackFrame(1.32));
  trackRight.add(buildTrackFrame(-1.32));

  // 80 Instanced Heavy Double-Grouser Mining Track Shoes (40 per side)
  const SHOES_PER_SIDE = 40;
  const shoeGeo = merge([
    new THREE.BoxGeometry(0.78, 0.055, 0.20),
    place(new THREE.BoxGeometry(0.78, 0.038, 0.032), V(0, 0.042, -0.056)),
    place(new THREE.BoxGeometry(0.78, 0.038, 0.032), V(0, 0.042, 0.056)),
  ]);
  const trackShoes = new THREE.InstancedMesh(shoeGeo, mats.darkSteel, SHOES_PER_SIDE * 2);
  trackShoes.castShadow = true;
  trackShoes.receiveShadow = true;
  trackShoes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  undercarriage.add(trackShoes);

  const trackR = 0.47;
  const trackHalfL = 1.72;
  const straightLen = trackHalfL * 2;
  const arcLen = Math.PI * trackR;
  const perimeter = straightLen * 2 + arcLen * 2;

  function sampleTrack(u) {
    let d = (((u % 1) + 1) % 1) * perimeter;
    if (d < straightLen) return { y: 0.52 + trackR, z: -trackHalfL + d, rx: 0 };
    d -= straightLen;
    if (d < arcLen) {
      const a = (d / arcLen) * Math.PI;
      return { y: 0.52 + Math.cos(a) * trackR, z: trackHalfL + Math.sin(a) * trackR, rx: a };
    }
    d -= arcLen;
    if (d < straightLen) return { y: 0.52 - trackR, z: trackHalfL - d, rx: Math.PI };
    d -= straightLen;
    const a = (d / arcLen) * Math.PI;
    return { y: 0.52 - Math.cos(a) * trackR, z: -trackHalfL - Math.sin(a) * trackR, rx: Math.PI + a };
  }

  // ---- 2. UPPER REVOLVING TURRET / XE4000 MACHINERY DECK ----
  const turret = new THREE.Group();
  turret.name = 'UpperTurret';
  turret.position.set(0, 1.08, 0);
  root.add(turret);

  const deckGroup = new THREE.Group();
  turret.add(deckGroup);
  {
    // Heavy main dark structural frame + front deck & boom towers
    const deckDark = [
      // Full-length XE4000 structural sub-frame
      place(new THREE.BoxGeometry(2.68, 0.30, 4.32), V(0, 0.15, -0.78)),
      // Lower skirt frame along left & right sides
      place(new THREE.BoxGeometry(2.74, 0.22, 4.18), V(0, 0.24, -0.78)),
      // Twin massive boom foot towers
      place(new THREE.BoxGeometry(0.18, 0.92, 1.08), V(-0.52, 0.68, 0.72)),
      place(new THREE.BoxGeometry(0.18, 0.92, 1.08), V(0.10, 0.68, 0.72)),
      // Heavy front boom cylinder cross-beam
      place(new THREE.BoxGeometry(0.92, 0.28, 0.34), V(-0.21, 0.42, 1.32)),
      // Boarding catwalk grating around cab & right deck
      place(new THREE.BoxGeometry(0.42, 0.07, 1.75), V(1.48, 0.96, 0.28)),
      place(new THREE.BoxGeometry(0.55, 0.07, 1.15), V(-1.38, 0.88, 0.85)),
    ];
    deckGroup.add(shadowed(new THREE.Mesh(merge(deckDark), mats.charcoal)));

    // Yellow lower side compartments & cab riser pedestal (signature XE4000 elevated cab base!)
    const deckYellow = [
      // Cab riser pedestal on +X front
      place(new THREE.BoxGeometry(1.14, 0.78, 1.56), V(0.78, 0.64, 0.42)),
      // Right front hydraulic/fuel locker
      place(new THREE.BoxGeometry(0.68, 0.66, 1.18), V(-0.98, 0.60, 0.74)),
    ];
    deckGroup.add(shadowed(new THREE.Mesh(merge(deckYellow), mats.yellow)));

    // Full Perimeter XE4000 Safety Handrails + Side Boarding Ladder
    const railGeos = [
      // Cab front & left balcony handrails
      ...makeHandrailGeos([V(0.28, 1.0, 1.24), V(1.64, 1.0, 1.24), V(1.64, 1.0, -0.58)], 0.56),
      // Upper machinery roof deck left perimeter railing
      ...makeHandrailGeos([V(1.26, 1.48, -0.52), V(1.26, 1.48, -2.76), V(-1.26, 1.48, -2.76), V(-1.26, 1.48, -0.52)], 0.52),
      // Right front service platform railing
      ...makeHandrailGeos([V(-1.62, 0.92, 1.36), V(-1.62, 0.92, 0.26), V(-1.28, 0.92, 0.26)], 0.54),
      // Side boarding ladder below cab
      ...makeLadderGeos(1.38, 0.05, 1.02, -0.14, 0.30, false),
      // Ladder up to roof machinery deck
      ...makeLadderGeos(1.32, 0.96, 1.54, -0.62, 0.26, false),
    ];
    deckGroup.add(shadowed(new THREE.Mesh(merge(railGeos), mats.darkSteel)));
  }

  // Massive Squared-Curved XE4000 Counterweight (rear -Z)
  const counterweight = new THREE.Group();
  counterweight.name = 'Counterweight';
  turret.add(counterweight);
  {
    const cwShape = new THREE.Shape();
    cwShape.moveTo(-1.32, 0);
    cwShape.lineTo(-1.32, 0.54);
    cwShape.quadraticCurveTo(-1.20, 0.88, -0.78, 0.92);
    cwShape.lineTo(0.78, 0.92);
    cwShape.quadraticCurveTo(1.20, 0.88, 1.32, 0.54);
    cwShape.lineTo(1.32, 0);
    cwShape.closePath();

    const cwGeo = new THREE.ExtrudeGeometry(cwShape, {
      depth: 1.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, 0.26, -2.08);
    counterweight.add(shadowed(new THREE.Mesh(cwGeo, mats.yellow)));

    // Dark heavy lower counterweight bumper & amber warning stripe
    counterweight.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.28, 0.96).translate(0, 0.16, -2.52), mats.charcoal)));
    counterweight.add(new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.055, 0.04).translate(0, 0.62, -3.02), mats.amber));

    // XE4000 Side Livery Decals on Left (+X) and Right (-X) rear flanks
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.60), mats.decalSide);
    decalL.rotation.y = Math.PI / 2;
    decalL.position.set(1.375, 0.82, -2.26);
    const decalR = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.60), mats.decalSide);
    decalR.rotation.y = -Math.PI / 2;
    decalR.position.set(-1.375, 0.82, -2.26);
    counterweight.add(decalL, decalR);
  }

  // ---- 3. HINGED ENGINE & HYDRAULIC MACHINERY HOOD PANELS ----
  const hoodTopPivot = new THREE.Group();
  hoodTopPivot.position.set(0, 1.46, -0.44);
  turret.add(hoodTopPivot);
  {
    const lid = new THREE.Group();
    lid.position.set(0, 0, -0.84);
    hoodTopPivot.add(lid);

    const topParts = [
      new THREE.BoxGeometry(2.44, 0.10, 1.70),
      // Raised engine bay acoustic shroud
      place(new THREE.BoxGeometry(1.42, 0.16, 1.42), V(0, 0.12, -0.04)),
    ];
    lid.add(shadowed(new THREE.Mesh(merge(topParts), mats.yellow)));

    // Heavy twin exhaust stacks + dual cylindrical mining air pre-cleaners on roof!
    const roofHardware = [
      place(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 18), V(0.32, 0.38, -0.18)),
      place(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 18), V(-0.18, 0.38, -0.18)),
      // Air intake cans
      place(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 18), V(0.56, 0.32, -0.58)),
      place(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 18), V(-0.56, 0.32, -0.58)),
      // Top exhaust pipes
      place(new THREE.CylinderGeometry(0.065, 0.075, 0.52, 14), V(0.32, 0.64, -0.18)),
      place(new THREE.CylinderGeometry(0.065, 0.075, 0.52, 14), V(-0.18, 0.64, -0.18)),
    ];
    lid.add(shadowed(new THREE.Mesh(merge(roofHardware), mats.charcoal)));
  }

  // Right hydraulic pump bay service door (hinged at top edge x = -1.30)
  const hoodRightPivot = new THREE.Group();
  hoodRightPivot.position.set(-1.30, 1.42, -1.24);
  turret.add(hoodRightPivot);
  {
    const door = new THREE.Group();
    door.position.set(0, -0.56, 0);
    hoodRightPivot.add(door);
    door.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 1.72), mats.yellow)));
    // Slotted cooling louvers
    const louvers = [];
    for (let i = 0; i < 6; i++) {
      louvers.push(place(new THREE.BoxGeometry(0.11, 0.04, 0.56), V(-0.01, -0.26 + i * 0.11, 0.32)));
      louvers.push(place(new THREE.BoxGeometry(0.11, 0.04, 0.56), V(-0.01, -0.26 + i * 0.11, -0.38)));
    }
    door.add(new THREE.Mesh(merge(louvers), mats.darkSteel));
  }

  // Left cooler / engine service door (hinged at top edge x = +1.30)
  const hoodLeftPivot = new THREE.Group();
  hoodLeftPivot.position.set(1.30, 1.42, -1.24);
  turret.add(hoodLeftPivot);
  {
    const door = new THREE.Group();
    door.position.set(0, -0.56, 0);
    hoodLeftPivot.add(door);
    door.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 1.72), mats.yellow)));
    const louvers = [];
    for (let i = 0; i < 6; i++) {
      louvers.push(place(new THREE.BoxGeometry(0.11, 0.04, 0.52), V(0.01, -0.24 + i * 0.11, 0.28)));
      louvers.push(place(new THREE.BoxGeometry(0.11, 0.04, 0.52), V(0.01, -0.24 + i * 0.11, -0.38)));
    }
    door.add(new THREE.Mesh(merge(louvers), mats.darkSteel));
  }

  // Hydraulic Oil Tank & Cooler Module (right side forward of pump bay)
  const oilTankGroup = new THREE.Group();
  oilTankGroup.position.set(-0.92, 0.86, 0.18);
  turret.add(oilTankGroup);
  {
    const tankParts = [
      new THREE.BoxGeometry(0.76, 0.88, 0.92),
      place(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 16), V(0.12, 0.50, -0.14)),
    ];
    oilTankGroup.add(shadowed(new THREE.Mesh(merge(tankParts), mats.gunmetal)));
    oilTankGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.08).translate(-0.38, 0, 0.18), mats.amber));
  }

  // ---- 4. HYDRAULIC PUMP & DUAL-STREAM ENGINE CORE ----
  const hydraulicCore = new THREE.Group();
  hydraulicCore.name = 'HydraulicCore';
  hydraulicCore.position.set(-0.16, 0.78, -1.16);
  turret.add(hydraulicCore);

  const pumpSpin = new THREE.Group();
  pumpSpin.position.set(-0.42, 0.08, 0);
  hydraulicCore.add(pumpSpin);

  const pumpPistons = [];
  const fanSpin = new THREE.Group();
  fanSpin.position.set(0.46, 0.14, -0.72);
  hydraulicCore.add(fanSpin);
  {
    // V12 Mining Diesel Powerplant on +X side with twin turbochargers, intercooler & shrouded cooling fan
    const engParts = [
      place(new THREE.BoxGeometry(0.78, 0.64, 1.18), V(0.46, 0.06, 0)),
      place(new THREE.BoxGeometry(0.52, 0.20, 1.06), V(0.46, 0.46, 0)),
      // Crankcase oil pan ribs
      place(new THREE.BoxGeometry(0.84, 0.12, 1.10), V(0.46, -0.24, 0)),
      // 12 Valve head covers (V12 twin banks)
      ...Array.from({ length: 6 }, (_, i) =>
        place(new THREE.CylinderGeometry(0.058, 0.058, 0.09, 12), V(0.32, 0.59, -0.40 + i * 0.16)),
      ),
      ...Array.from({ length: 6 }, (_, i) =>
        place(new THREE.CylinderGeometry(0.058, 0.058, 0.09, 12), V(0.60, 0.59, -0.40 + i * 0.16)),
      ),
      // Radiator shroud frame at rear of engine
      place(new THREE.BoxGeometry(0.76, 0.72, 0.14), V(0.46, 0.14, -0.68)),
    ];
    hydraulicCore.add(shadowed(new THREE.Mesh(merge(engParts), mats.charcoal)));

    // Twin Turbochargers + Intercooler stainless charge pipes + copper heat-exchanger core
    const turboParts = [
      place(new THREE.TorusGeometry(0.09, 0.042, 10, 18), V(0.26, 0.66, -0.18)),
      place(new THREE.TorusGeometry(0.09, 0.042, 10, 18), V(0.66, 0.66, -0.18)),
      place(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 12).rotateZ(Math.PI / 2), V(0.46, 0.66, -0.18)),
      // Charge air piping
      place(new THREE.CylinderGeometry(0.036, 0.036, 0.62, 10).rotateX(Math.PI / 2), V(0.26, 0.68, -0.42)),
      place(new THREE.CylinderGeometry(0.036, 0.036, 0.62, 10).rotateX(Math.PI / 2), V(0.66, 0.68, -0.42)),
    ];
    hydraulicCore.add(shadowed(new THREE.Mesh(merge(turboParts), mats.chrome)));
    // Copper-finned radiator core + orange silicone turbo couplers
    hydraulicCore.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.06).translate(0.46, 0.14, -0.76), mats.copper));
    hydraulicCore.add(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.08, 12).rotateX(Math.PI / 2).translate(0.26, 0.68, -0.58), mats.amber));
    hydraulicCore.add(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.08, 12).rotateX(Math.PI / 2).translate(0.66, 0.68, -0.58), mats.amber));

    // Spinning 8-blade steel radiator cooling fan
    const fanBlades = [new THREE.CylinderGeometry(0.08, 0.08, 0.07, 14).rotateX(Math.PI / 2)];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a)).multiply(
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.42, 0)),
      );
      fanBlades.push(place(new THREE.BoxGeometry(0.07, 0.24, 0.015), V(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0), q));
    }
    fanSpin.add(new THREE.Mesh(merge(fanBlades), mats.steel));

    // Axial-Piston Main Hydraulic Pump housing on -X side
    const pumpLathe = new THREE.LatheGeometry(
      [
        [0.01, -0.38],
        [0.27, -0.38],
        [0.32, -0.26],
        [0.32, 0.14],
        [0.38, 0.20],
        [0.38, 0.30],
        [0.25, 0.40],
        [0.01, 0.40],
      ].map(p => new THREE.Vector2(...p)),
      32,
    );
    hydraulicCore.add(shadowed(new THREE.Mesh(pumpLathe.translate(-0.42, 0.06, 0), mats.gunmetal)));

    const coils = [];
    for (let i = 0; i < 4; i++) {
      coils.push(
        new THREE.TorusGeometry(0.335, 0.017, 8, 36)
          .rotateX(Math.PI / 2)
          .translate(-0.42, -0.15 + i * 0.085, 0),
      );
    }
    const pumpCoilMat = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      roughness: 0.22,
      clearcoat: 0.7,
      emissive: 0x0ea5c6,
      emissiveIntensity: 0.45,
    });
    hydraulicCore.add(new THREE.Mesh(merge(coils), pumpCoilMat));
    hydraulicCore.userData.pumpCoilMat = pumpCoilMat;

    const gear = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gearShape(0.36, 0.44, 0.24, 20), { depth: 0.06, bevelEnabled: false })
        .rotateX(Math.PI / 2)
        .translate(0, 0.07, 0),
      mats.amber,
    );
    pumpSpin.add(shadowed(gear));

    const pGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.26, 10);
    const pHead = new THREE.CylinderGeometry(0.045, 0.045, 0.045, 12);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const po = new THREE.Group();
      po.position.set(Math.cos(a) * 0.29, 0.24, Math.sin(a) * 0.29);
      po.add(shadowed(new THREE.Mesh(pGeo, mats.chrome)));
      const h = new THREE.Mesh(pHead, mats.steel);
      h.position.y = 0.14;
      po.add(h);
      pumpSpin.add(po);
      pumpPistons.push(po);
    }

    // Nitrogen-Charged Hydraulic Accumulator + Top Pressure Gauge + 6-Spool Main Control Valve (MCV)
    hydraulicCore.add(
      shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.38, 8, 16).translate(-0.68, 0.16, 0.42), mats.emerald)),
    );
    // Accumulator top hex neck & gauge dial
    hydraulicCore.add(
      shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 6).translate(-0.68, 0.48, 0.42), mats.chrome)),
    );
    hydraulicCore.add(
      new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16).rotateX(Math.PI / 2).translate(-0.68, 0.54, 0.44), mats.amber),
    );

    // 6-Spool MCV block with brass relief valve caps & braided high-pressure jumper hoses
    const mcvParts = [place(new THREE.BoxGeometry(0.42, 0.26, 0.50), V(-0.14, 0.08, 0.50))];
    for (let i = 0; i < 6; i++) {
      const mz = mix(0.32, 0.68, i / 5);
      mcvParts.push(place(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 8), V(-0.24, 0.25, mz)));
      mcvParts.push(place(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 8), V(-0.04, 0.25, mz)));
    }
    hydraulicCore.add(shadowed(new THREE.Mesh(merge(mcvParts), mats.steel)));

    // High-pressure braided hose jumpers connecting Pump -> MCV -> Accumulator
    const jumperA = new THREE.CatmullRomCurve3([V(-0.42, 0.32, 0.20), V(-0.34, 0.46, 0.38), V(-0.18, 0.24, 0.48)]);
    const jumperB = new THREE.CatmullRomCurve3([V(-0.48, 0.22, 0.24), V(-0.62, 0.34, 0.34), V(-0.68, 0.36, 0.42)]);
    hydraulicCore.add(
      shadowed(new THREE.Mesh(new THREE.TubeGeometry(jumperA, 14, 0.022, 8, false), mats.hoseBlack)),
      shadowed(new THREE.Mesh(new THREE.TubeGeometry(jumperB, 14, 0.022, 8, false), mats.hoseBlack)),
    );
  }
  tagPickable(hydraulicCore, 'HYDRAULIC', 'Hydraulic Pump & PS1–PS4 Core');

  // ---- 5. HIGH-RISE XE4000 OPERATOR CAB (mounted atop elevated yellow riser) ----
  const cab = new THREE.Group();
  cab.name = 'OperatorCab';
  cab.position.set(0.80, 1.02, 0.46);
  turret.add(cab);

  let beaconMat = null;
  {
    const cw = 1.08, ch = 1.48, cd = 1.54;
    const frameParts = [
      place(new THREE.BoxGeometry(cw, 0.10, cd), V(0, 0.05, 0)),
      place(new THREE.BoxGeometry(cw + 0.06, 0.11, cd + 0.08), V(0, ch, 0.02)),
      // Heavy ROPS steel roof visor overhanging front glass
      place(new THREE.BoxGeometry(cw + 0.08, 0.07, 0.24), V(0, ch + 0.02, cd * 0.5 + 0.12)),
      // Solid rear bulkhead
      place(new THREE.BoxGeometry(cw, ch, 0.12), V(0, ch * 0.5, -cd * 0.5 + 0.06)),
      // 4 heavy ROPS corner pillars + side mid mullions
      place(new THREE.BoxGeometry(0.085, ch, 0.085), V(-cw * 0.5 + 0.04, ch * 0.5, cd * 0.5 - 0.04)),
      place(new THREE.BoxGeometry(0.085, ch, 0.085), V(cw * 0.5 - 0.04, ch * 0.5, cd * 0.5 - 0.04)),
      place(new THREE.BoxGeometry(0.085, ch, 0.085), V(-cw * 0.5 + 0.04, ch * 0.5, -cd * 0.5 + 0.04)),
      place(new THREE.BoxGeometry(0.085, ch, 0.085), V(cw * 0.5 - 0.04, ch * 0.5, -cd * 0.5 + 0.04)),
      place(new THREE.BoxGeometry(0.055, ch, 0.055), V(cw * 0.5 - 0.03, ch * 0.5, -0.05)),
      // Lower cab door sill
      place(new THREE.BoxGeometry(0.08, 0.36, cd), V(cw * 0.5 - 0.03, 0.22, 0)),
      place(new THREE.BoxGeometry(0.08, 0.36, cd), V(-cw * 0.5 + 0.03, 0.22, 0)),
      // Operator seat + headrest + console armrests + dual joysticks + foot travel levers
      place(new THREE.BoxGeometry(0.48, 0.12, 0.50), V(0, 0.42, -0.18)),
      place(new THREE.BoxGeometry(0.46, 0.62, 0.11), V(0, 0.74, -0.40)),
      place(new THREE.BoxGeometry(0.24, 0.14, 0.09), V(0, 1.12, -0.40)),
      place(new THREE.BoxGeometry(0.12, 0.12, 0.46), V(0.30, 0.54, -0.02)),
      place(new THREE.BoxGeometry(0.12, 0.12, 0.46), V(-0.30, 0.54, -0.02)),
      place(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 8), V(0.30, 0.70, 0.14)),
      place(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 8), V(-0.30, 0.70, 0.14)),
      // Foot travel pedals & levers at front floor
      place(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 8), V(-0.12, 0.36, 0.42)),
      place(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 8), V(0.12, 0.36, 0.42)),
      // Roof HVAC air-conditioning unit
      place(new THREE.BoxGeometry(0.56, 0.16, 0.44), V(0, ch + 0.12, -0.22)),
      // Front windshield wiper arm + exterior side-view safety mirror bracket
      place(new THREE.BoxGeometry(0.02, 0.48, 0.02), V(-0.12, 0.92, cd * 0.5 + 0.02), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.42))),
      place(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6).rotateZ(Math.PI / 2), V(cw * 0.5 + 0.14, 1.18, cd * 0.5 - 0.06)),
      place(new THREE.BoxGeometry(0.05, 0.22, 0.12), V(cw * 0.5 + 0.28, 1.14, cd * 0.5 - 0.06)),
    ];
    cab.add(shadowed(new THREE.Mesh(merge(frameParts), mats.charcoal)));

    // 3 Roof Work LED Floodlights (just like XE4000 cab roof!)
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xeef9ff, emissive: 0xb0ecff, emissiveIntensity: 1.5 });
    [-0.30, 0, 0.30].forEach(lx => {
      cab.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.06).translate(lx, ch + 0.08, cd * 0.5 + 0.10), lampMat));
    });

    // Warning Beacon on roof rear
    beaconMat = new THREE.MeshPhysicalMaterial({
      color: 0xff6b2c,
      emissive: 0xff4500,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      transparent: true,
      opacity: 0.92,
    });
    cab.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.06, 16).translate(0, ch + 0.10, -0.46), mats.darkSteel));
    cab.add(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.13, 16).translate(0, ch + 0.19, -0.46), beaconMat));

    // Fresnel Tinted Cab Windows
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.14, ch - 0.18), mats.cabGlass);
    frontGlass.position.set(0, ch * 0.5 + 0.02, cd * 0.5 - 0.01);
    frontGlass.renderOrder = 5;

    const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.16, ch - 0.48), mats.cabGlass);
    leftGlass.rotation.y = Math.PI / 2;
    leftGlass.position.set(cw * 0.5 - 0.01, ch * 0.5 + 0.15, 0);
    leftGlass.renderOrder = 5;

    const rightGlass = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.16, ch - 0.48), mats.cabGlass);
    rightGlass.rotation.y = -Math.PI / 2;
    rightGlass.position.set(-cw * 0.5 + 0.01, ch * 0.5 + 0.15, 0);
    rightGlass.renderOrder = 5;

    cab.add(frontGlass, leftGlass, rightGlass);
  }
  tagPickable(cab, 'ESP32 EDGE', 'XE4000 High-Rise Cab, ESP32 & In-Cab HMI');

  // ---- 6. HEAVY MINING BOOM, ARMORED HOSES, STICK & RIBBED ROCK BUCKET ----
  const boomPivot = new THREE.Group();
  boomPivot.name = 'BoomPivot';
  boomPivot.position.set(-0.21, 0.88, 0.82);
  turret.add(boomPivot);

  const boomMeshGroup = new THREE.Group();
  boomPivot.add(boomMeshGroup);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.22, -0.22);
    s.lineTo(1.78, 1.54);
    s.lineTo(3.68, 0.94);
    s.lineTo(3.68, 0.54);
    s.lineTo(1.80, 0.98);
    s.lineTo(0.22, -0.26);
    s.closePath();

    const boomGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.50,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
      .translate(0, 0, -0.25)
      .rotateY(-Math.PI / 2);

    boomMeshGroup.add(shadowed(new THREE.Mesh(boomGeo, mats.yellow)));

    // Crisp XCMG boom branding decals on BOTH left (+X) & right (-X) boom walls!
    const boomDecalL = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.30), mats.decalBoom);
    boomDecalL.position.set(0.285, 1.05, 2.52);
    boomDecalL.rotation.set(0, Math.PI / 2, 0.29);
    const boomDecalR = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.30), mats.decalBoom);
    boomDecalR.position.set(-0.285, 1.05, 2.52);
    boomDecalR.rotation.set(0, -Math.PI / 2, -0.29);
    boomMeshGroup.add(boomDecalL, boomDecalR);

    // Massive pin bosses, steel reinforcement rings & cylinder lugs
    const bosses = [
      place(new THREE.CylinderGeometry(0.15, 0.15, 0.64, 20).rotateZ(Math.PI / 2), V(0, 0, 0)),
      place(new THREE.CylinderGeometry(0.14, 0.14, 0.64, 20).rotateZ(Math.PI / 2), V(0, 0.74, 3.62)),
      // Twin boom cylinder upper clevis
      place(new THREE.BoxGeometry(0.70, 0.24, 0.28), V(0, 1.18, 1.72)),
      // Arm cylinder rear lug atop boom arch
      place(new THREE.BoxGeometry(0.30, 0.28, 0.32), V(0, 1.62, 1.82)),
    ];
    boomMeshGroup.add(shadowed(new THREE.Mesh(merge(bosses), mats.charcoal)));

    // Silver chrome pin end caps
    const caps = [
      place(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 14).rotateZ(Math.PI / 2), V(0, 0, 0)),
      place(new THREE.CylinderGeometry(0.075, 0.075, 0.68, 14).rotateZ(Math.PI / 2), V(0, 0.74, 3.62)),
      place(new THREE.CylinderGeometry(0.07, 0.07, 0.74, 14).rotateZ(Math.PI / 2), V(0, 1.18, 1.72)),
    ];
    boomMeshGroup.add(new THREE.Mesh(merge(caps), mats.steel));

    // Armored Black Hydraulic Hose Bundles + Silver Clamps along boom top & nose (XE4000 detail!)
    const hoseRuns = [0.16, 0.08, -0.08, -0.16];
    hoseRuns.forEach(hx => {
      const curve = new THREE.CatmullRomCurve3([
        V(hx, 0.32, 0.42),
        V(hx, 1.56, 1.82),
        V(hx, 1.24, 3.12),
        V(hx, 0.98, 3.55),
      ]);
      boomMeshGroup.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.024, 8, false), mats.hoseBlack)));
    });
    // Silver hose clamp blocks
    const clamps = [
      place(new THREE.BoxGeometry(0.46, 0.06, 0.09), V(0, 1.54, 1.80)),
      place(new THREE.BoxGeometry(0.46, 0.06, 0.09), V(0, 1.36, 2.58)),
      place(new THREE.BoxGeometry(0.46, 0.06, 0.09), V(0, 1.16, 3.22)),
    ];
    boomMeshGroup.add(new THREE.Mesh(merge(clamps), mats.steel));
  }
  tagPickable(boomMeshGroup, 'BOOM IMU', 'XCMG XE4000 Boom & MPU6050 IMU');

  // Stick / Arm Pivot at boom tip (0, 0.74, 3.62)
  const armPivot = new THREE.Group();
  armPivot.name = 'ArmPivot';
  armPivot.position.set(0, 0.74, 3.62);
  boomPivot.add(armPivot);

  const armMeshGroup = new THREE.Group();
  armPivot.add(armMeshGroup);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.36, 0.64);
    s.lineTo(0.28, 0.64);
    s.lineTo(0.18, -2.18);
    s.lineTo(-0.18, -2.18);
    s.closePath();

    const armGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
      .translate(0, 0, -0.19)
      .rotateY(-Math.PI / 2);

    armMeshGroup.add(shadowed(new THREE.Mesh(armGeo, mats.yellow)));

    const pins = [
      place(new THREE.CylinderGeometry(0.12, 0.12, 0.52, 18).rotateZ(Math.PI / 2), V(0, 0, 0)),
      place(new THREE.CylinderGeometry(0.11, 0.11, 0.50, 18).rotateZ(Math.PI / 2), V(0, -2.08, 0)),
      // Bucket cylinder rear lug
      place(new THREE.BoxGeometry(0.28, 0.26, 0.28), V(0, 0.42, 0.32)),
      // Side H-link rocker pivot boss near stick base
      place(new THREE.CylinderGeometry(0.08, 0.08, 0.50, 14).rotateZ(Math.PI / 2), V(0, -1.62, 0.16)),
    ];
    armMeshGroup.add(shadowed(new THREE.Mesh(merge(pins), mats.charcoal)));

    // Armored flexible hydraulic hoses running down stick flanks with silver clamps
    [-0.22, 0.22].forEach(hx => {
      const hCurve = new THREE.CatmullRomCurve3([
        V(hx, 0.42, 0.06),
        V(hx, -0.18, 0.22),
        V(hx, -1.15, 0.18),
        V(hx, -1.75, 0.14),
      ]);
      armMeshGroup.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 18, 0.022, 8, false), mats.hoseBlack)));
    });
  }
  tagPickable(armMeshGroup, 'BOOM IMU', 'Stick Arm & Armored Hydraulic Hoses');

  // Massive Ribbed Mining Rock Bucket Pivot at stick tip (0, -2.08, 0)
  const bucketPivot = new THREE.Group();
  bucketPivot.name = 'BucketPivot';
  bucketPivot.position.set(0, -2.08, 0);
  armPivot.add(bucketPivot);

  const bucketMeshGroup = new THREE.Group();
  bucketPivot.add(bucketMeshGroup);
  {
    // Heavy XE4000 curved mining bucket body
    const bs = new THREE.Shape();
    bs.moveTo(0, 0);
    bs.lineTo(0.56, -0.05);
    bs.quadraticCurveTo(1.06, -0.26, 1.04, -0.90);
    bs.quadraticCurveTo(0.94, -1.26, 0.42, -1.24);
    bs.lineTo(-0.32, -1.00);
    bs.lineTo(-0.24, -0.88);
    bs.lineTo(0.38, -1.06);
    bs.quadraticCurveTo(0.80, -1.08, 0.86, -0.82);
    bs.quadraticCurveTo(0.86, -0.38, 0.46, -0.22);
    bs.lineTo(-0.10, -0.14);
    bs.closePath();

    const shellGeo = new THREE.ExtrudeGeometry(bs, { depth: 1.06, bevelEnabled: false })
      .translate(0, 0, -0.53)
      .rotateY(-Math.PI / 2);
    bucketMeshGroup.add(shadowed(new THREE.Mesh(shellGeo, mats.charcoal)));

    // Heavy armored side cheek shrouds
    const cheekS = new THREE.Shape();
    cheekS.moveTo(0, 0);
    cheekS.lineTo(0.56, -0.05);
    cheekS.quadraticCurveTo(1.06, -0.26, 1.04, -0.90);
    cheekS.lineTo(-0.32, -1.00);
    cheekS.closePath();
    const cheekL = new THREE.ExtrudeGeometry(cheekS, { depth: 0.065, bevelEnabled: false }).translate(0, 0, 0.49).rotateY(-Math.PI / 2);
    const cheekR = new THREE.ExtrudeGeometry(cheekS, { depth: 0.065, bevelEnabled: false }).translate(0, 0, -0.555).rotateY(-Math.PI / 2);
    bucketMeshGroup.add(shadowed(new THREE.Mesh(merge([cheekL, cheekR]), mats.gunmetal)));

    // 6 External Heavy Steel Wear-Ribs across curved outer bucket shell (signature XE4000 look!)
    const ribs = [];
    const ribCoords = [
      [0.86, -0.28, -0.45],
      [1.02, -0.52, -0.95],
      [1.04, -0.78, -1.35],
      [0.92, -1.02, -1.85],
      [0.68, -1.18, -2.35],
      [0.36, -1.21, -2.80],
    ];
    ribCoords.forEach(([zPos, yPos, tilt]) => {
      ribs.push(
        place(
          new THREE.BoxGeometry(1.10, 0.055, 0.08),
          V(0, yPos, zPos),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)),
        ),
      );
    });
    bucketMeshGroup.add(shadowed(new THREE.Mesh(merge(ribs), mats.gunmetal)));

    // H-Link ear brackets on bucket top
    const ears = [
      place(new THREE.BoxGeometry(0.08, 0.34, 0.54), V(0.24, 0.08, 0.24)),
      place(new THREE.BoxGeometry(0.08, 0.34, 0.54), V(-0.24, 0.08, 0.24)),
      place(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 16).rotateZ(Math.PI / 2), V(0, 0.10, 0.46)),
    ];
    bucketMeshGroup.add(shadowed(new THREE.Mesh(merge(ears), mats.gunmetal)));

    // 5 Heavy Forged Rock Digging Teeth + Tooth Adapters
    const teeth = [];
    for (let i = 0; i < 5; i++) {
      const x = mix(-0.44, 0.44, i / 4);
      // Adapter block
      teeth.push(
        place(
          new THREE.BoxGeometry(0.11, 0.12, 0.16),
          V(x, -0.98, -0.32),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0.32, 0, 0)),
        ),
      );
      // Forged pointed rock tooth
      teeth.push(
        new THREE.ConeGeometry(0.068, 0.28, 4)
          .rotateY(Math.PI / 4)
          .rotateX(-Math.PI * 0.60)
          .translate(x, -1.04, -0.45),
      );
    }
    bucketMeshGroup.add(shadowed(new THREE.Mesh(merge(teeth), mats.steel)));

    // Cutting lip bar
    bucketMeshGroup.add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 0.16).translate(0, -0.94, -0.26), mats.charcoal)));

    // Real Scooped Dark Basalt Ore Pile inside the bucket (dynamically fills during digging & lifts!)
    const oreMat = new THREE.MeshStandardMaterial({
      color: 0x262c34,
      roughness: 0.88,
      metalness: 0.18,
      flatShading: true,
    });
    const oreRocks = [
      place(new THREE.DodecahedronGeometry(0.36, 0), V(0.0, -0.62, 0.24), null, V(1.25, 0.78, 0.95)),
      place(new THREE.DodecahedronGeometry(0.28, 0), V(-0.26, -0.56, 0.16), null, V(0.95, 0.85, 0.9)),
      place(new THREE.DodecahedronGeometry(0.29, 0), V(0.27, -0.58, 0.18), null, V(1.0, 0.8, 0.85)),
      place(new THREE.DodecahedronGeometry(0.22, 0), V(0.05, -0.42, 0.05), null, V(1.1, 0.65, 0.8)),
      place(new THREE.DodecahedronGeometry(0.18, 0), V(-0.18, -0.44, -0.04), null, V(0.9, 0.7, 0.75)),
    ];
    const bucketLoad = shadowed(new THREE.Mesh(merge(oreRocks), oreMat));
    bucketLoad.name = 'BucketOreLoad';
    bucketLoad.scale.setScalar(0.0001);
    bucketPivot.add(bucketLoad);

    // Live world anchor right at the center digging tooth tip (for debris & sparks!)
    const teethTip = new THREE.Object3D();
    teethTip.position.set(0, -1.08, -0.48);
    bucketPivot.add(teethTip);

    bucketPivot.userData.bucketLoad = bucketLoad;
    bucketPivot.userData.teethTip = teethTip;
  }
  tagPickable(bucketMeshGroup, 'BUCKET', 'XE4000 Ribbed Rock Bucket & Strata Encoder');

  // ---- TELESCOPING HYDRAULIC CYLINDERS + REAL 4-BAR BUCKET H-LINK ----
  const boomCylL = createCylinderPair(0.115, 1.48, 1.42, mats.charcoal, mats.chrome, mats.gunmetal);
  const boomCylR = createCylinderPair(0.115, 1.48, 1.42, mats.charcoal, mats.chrome, mats.gunmetal);
  const armCyl = createCylinderPair(0.118, 1.28, 1.24, mats.charcoal, mats.chrome, mats.gunmetal);
  const bktCyl = createCylinderPair(0.095, 1.62, 1.56, mats.charcoal, mats.chrome, mats.gunmetal);

  // Articulated Rocker Dogbone Link connecting Arm lower boss -> Bucket top ear (mechanical realism!)
  const rockerLink = new THREE.Group();
  {
    const barGeo = merge([
      place(new THREE.BoxGeometry(0.07, 0.14, 0.82), V(0.24, 0, 0.41)),
      place(new THREE.BoxGeometry(0.07, 0.14, 0.82), V(-0.24, 0, 0.41)),
      place(new THREE.CylinderGeometry(0.07, 0.07, 0.56, 14).rotateZ(Math.PI / 2), V(0, 0, 0)),
    ]);
    rockerLink.add(shadowed(new THREE.Mesh(barGeo, mats.gunmetal)));
  }
  turret.add(rockerLink);

  turret.add(boomCylL.barrel, boomCylL.rod, boomCylR.barrel, boomCylR.rod);
  turret.add(armCyl.barrel, armCyl.rod, bktCyl.barrel, bktCyl.rod);

  // Cylinder kinematic anchor lugs
  const lugBoomBaseL = new THREE.Object3D(); lugBoomBaseL.position.set(0.16, 0.44, 1.34); turret.add(lugBoomBaseL);
  const lugBoomBaseR = new THREE.Object3D(); lugBoomBaseR.position.set(-0.58, 0.44, 1.34); turret.add(lugBoomBaseR);
  const lugBoomTopL = new THREE.Object3D(); lugBoomTopL.position.set(0.36, 1.18, 1.72); boomPivot.add(lugBoomTopL);
  const lugBoomTopR = new THREE.Object3D(); lugBoomTopR.position.set(-0.36, 1.18, 1.72); boomPivot.add(lugBoomTopR);

  const lugArmBase = new THREE.Object3D(); lugArmBase.position.set(0, 1.62, 1.82); boomPivot.add(lugArmBase);
  const lugArmTop = new THREE.Object3D(); lugArmTop.position.set(0, 0.56, 0.0); armPivot.add(lugArmTop);

  const lugBktBase = new THREE.Object3D(); lugBktBase.position.set(0, 0.40, 0.32); armPivot.add(lugBktBase);
  const lugBktTop = new THREE.Object3D(); lugBktTop.position.set(0, 0.10, 0.46); bucketPivot.add(lugBktTop);
  const lugRockerArm = new THREE.Object3D(); lugRockerArm.position.set(0, -1.62, 0.16); armPivot.add(lugRockerArm);

  const _wA = V(0, 0, 0);
  const _wB = V(0, 0, 0);
  const _lA = V(0, 0, 0);
  const _lB = V(0, 0, 0);
  function alignCyl(pair, objA, objB) {
    objA.getWorldPosition(_wA);
    objB.getWorldPosition(_wB);
    _lA.copy(_wA); turret.worldToLocal(_lA);
    _lB.copy(_wB); turret.worldToLocal(_lB);
    pair.barrel.position.copy(_lA);
    pair.barrel.lookAt(_wB);
    pair.rod.position.copy(_lB);
    pair.rod.lookAt(_wA);
  }

  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _p = V(0, 0, 0);
  const _s = V(1, 1, 1);
  const _e = new THREE.Euler();

  function update(S, t, phaseOffset) {
    const ex = S.expl;

    // Turret swing, subtle realistic load dip under excavation bite, & exploded lift
    turret.rotation.y = S.swing;
    const biteDip = (S.digAct || 0) * 0.022 + S.rock * 0.015 * Math.sin(t * 28.0);
    turret.rotation.x = biteDip * (1 - ex);
    turret.position.y = 1.08 + ex * 0.62;

    // Track spread during full teardown
    trackLeft.position.x = ex * 0.72;
    trackRight.position.x = -ex * 0.72;
    carbody.position.y = -ex * 0.18;

    let idx = 0;
    for (let side = 0; side < 2; side++) {
      const sx = (side === 0 ? 1.32 : -1.32) + (side === 0 ? ex * 0.72 : -ex * 0.72);
      for (let i = 0; i < SHOES_PER_SIDE; i++) {
        const u = i / SHOES_PER_SIDE + phaseOffset;
        const pt = sampleTrack(u);
        _p.set(sx, pt.y - ex * 0.08, pt.z);
        _e.set(pt.rx, 0, 0);
        _q.setFromEuler(_e);
        _m.compose(_p, _q, _s);
        trackShoes.setMatrixAt(idx++, _m);
      }
    }
    trackShoes.instanceMatrix.needsUpdate = true;

    // Hinged engine & hydraulic bay hood panels
    hoodTopPivot.rotation.x = S.hood * 1.12;
    hoodRightPivot.rotation.z = -S.hood * 1.25;
    hoodLeftPivot.rotation.z = S.hood * 1.18;
    hoodTopPivot.position.y = 1.46 + ex * 0.68;
    hoodRightPivot.position.x = -1.30 - ex * 0.62;
    hoodLeftPivot.position.x = 1.30 + ex * 0.62;

    counterweight.position.z = -ex * 0.92;
    oilTankGroup.position.x = -0.92 - ex * 0.62;

    // Hydraulic pump core lifts out & spins + radiator fan spins + optional cavitation vibration, RPM throttling & health glow!
    const cavVib = (S.pumpCavJitter || 0) * 0.038 * Math.sin(t * 52.0);
    const rpmScale = S.pumpRpmScale !== undefined ? S.pumpRpmScale : 1.0;
    hydraulicCore.position.x = -0.16 + cavVib;
    hydraulicCore.position.y = 0.78 + S.pump * 1.18 + ex * 0.48 + cavVib * 0.7;
    hydraulicCore.position.z = -1.16 - ex * 0.16 + cavVib * 0.45;
    pumpSpin.rotation.y = t * (2.4 + S.stress * 6.5 + (S.pumpCavJitter || 0) * 4.5) * rpmScale + S.pump * 5.0;
    fanSpin.rotation.z = t * (5.5 + S.stress * 9.0) * rpmScale;
    pumpPistons.forEach((po, i) => {
      const stutter = (S.pumpCavJitter || 0) * 0.025 * Math.sin(t * 31.0 + i * 2.1);
      po.position.y = 0.24 + (0.042 * Math.sin(t * 9.5 * rpmScale + i * 0.9) * (0.4 + S.stress + S.pump) + stutter);
    });

    const pCoil = hydraulicCore.userData.pumpCoilMat;
    if (pCoil) {
      if (S.pumpHealth === 'healthy') {
        pCoil.color.setHex(0x10b981);
        pCoil.emissive.setHex(0x10b981);
        pCoil.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 3.0);
      } else if (S.pumpHealth === 'fault') {
        pCoil.color.setHex(0xff4757);
        pCoil.emissive.setHex(0xff2e43);
        pCoil.emissiveIntensity = 1.1 + 0.75 * Math.sin(t * 14.0);
      } else if (S.pumpHealth === 'warn') {
        pCoil.color.setHex(0xff6b2c);
        pCoil.emissive.setHex(0xff6b2c);
        pCoil.emissiveIntensity = 0.75 + 0.35 * Math.sin(t * 5.0);
      } else {
        pCoil.color.setHex(0x22d3ee);
        pCoil.emissive.setHex(0x0ea5c6);
        pCoil.emissiveIntensity = 0.42;
      }
    }

    // High-rise cab explodes gently outward on full teardown
    cab.position.x = 0.80 + ex * 0.72;
    cab.position.y = 1.02 + ex * 0.34;

    // Roof warning beacon (adapts to scenario mode: panic / chime / nominal / legacy)
    if (S.beaconMode === 'panic') {
      beaconMat.color.setHex(0xff4757);
      beaconMat.emissive.setHex(0xff2e43);
      beaconMat.emissiveIntensity = 0.5 + 1.9 * (0.5 + 0.5 * Math.sin(t * Math.PI * 3.0));
    } else if (S.beaconMode === 'chime') {
      beaconMat.color.setHex(0x10b981);
      beaconMat.emissive.setHex(0x10b981);
      beaconMat.emissiveIntensity = 0.45 + 0.85 * (0.5 + 0.5 * Math.sin(t * 2.4));
    } else if (S.beaconMode === 'nominal') {
      beaconMat.color.setHex(0x22d3ee);
      beaconMat.emissive.setHex(0x0ea5c6);
      beaconMat.emissiveIntensity = 0.35;
    } else {
      beaconMat.color.setHex(0xff6b2c);
      beaconMat.emissive.setHex(0xff4500);
      const alertIntensity = S.rock > 0.3 || S.stress > 0.72 ? 1.0 : 0.18;
      const beaconPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.4);
      beaconMat.emissiveIntensity = 0.2 + alertIntensity * beaconPulse * 1.8;
    }

    // Articulated digging kinematics + rock impact jitter
    const rockJitter = S.rock * 0.014 * Math.sin(t * 36.0);
    boomPivot.rotation.x = -S.boom + rockJitter;
    boomPivot.position.z = 0.82 + ex * 0.54;

    armPivot.rotation.x = -S.arm - rockJitter * 1.4;
    armPivot.position.z = 3.62 + ex * 0.44;

    bucketPivot.rotation.x = -S.bucket + rockJitter * 1.8;
    bucketPivot.position.y = -2.08 - ex * 0.36;

    // Dynamically scale scooped ore load inside bucket during dig -> lift cycle
    const loadAmt = (S.digLoad || 0) * (1 - ex);
    if (bucketPivot.userData.bucketLoad) {
      const sc = Math.max(0.0001, loadAmt);
      bucketPivot.userData.bucketLoad.scale.set(sc, sc, sc);
      bucketPivot.userData.bucketLoad.visible = loadAmt > 0.02;
    }

    root.updateMatrixWorld(true);
    alignCyl(boomCylL, lugBoomBaseL, lugBoomTopL);
    alignCyl(boomCylR, lugBoomBaseR, lugBoomTopR);
    alignCyl(armCyl, lugArmBase, lugArmTop);
    alignCyl(bktCyl, lugBktBase, lugBktTop);

    // Align 4-bar rocker link between Arm boss and Bucket top ear
    lugRockerArm.getWorldPosition(_wA);
    lugBktTop.getWorldPosition(_wB);
    _lA.copy(_wA); turret.worldToLocal(_lA);
    rockerLink.position.copy(_lA);
    rockerLink.lookAt(_wB);
    const rDist = _wA.distanceTo(_wB);
    rockerLink.scale.set(1, 1, Math.max(0.2, rDist / 0.82));
  }

  return {
    root,
    parts: {
      undercarriage,
      turret,
      hydraulicCore,
      oilTankGroup,
      cab,
      boomPivot,
      armPivot,
      bucketPivot,
      teethTip: bucketPivot.userData.teethTip,
    },
    update,
  };
}
