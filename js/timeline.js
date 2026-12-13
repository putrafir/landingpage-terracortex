export const DUR = 25;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const hash = n => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* Keyframed playhead tracks (all values derived deterministically from t in 0..25s) */
export const TR = {
  // Mathematically verified ground-contact excavation kinematics (teeth kiss Y=0.06 & slice Z=5.35->3.25)
  // 0.0-0.55: Reach out | 0.55-1.15: Bite & slice floor | 1.15-1.85: Drag & curl scoop | 1.85-2.65: Lift loaded + swing | 2.65-3.35: Drop onto Hard Rock | 3.35-5.2: Grind & Rock Stall | 5.2+: Inspect pose
  swing:   [[0, 0.02], [1.85, 0.02], [2.45, 0.28], [2.85, 0.24], [3.35, 0.02], [5.4, 0.02], [22.8, 0.02], [25, 0.02]],
  boom:    [[0, 0.25], [0.55, 0.11], [1.05, 0.14], [1.65, 0.19], [2.10, 0.28], [2.65, 0.48], [3.20, 0.17], [4.15, 0.20], [5.15, 0.18], [5.8, 0.28], [11.8, 0.28], [12.35, 0.14], [13.5, 0.19], [14.3, 0.26], [15.0, 0.28], [22.8, 0.26], [25, 0.25]],
  arm:     [[0, 0.18], [0.55, 0.28], [1.05, 0.12], [1.65, -0.26], [2.10, -0.58], [2.65, -0.78], [3.20, 0.06], [4.15, -0.18], [5.15, -0.22], [5.8, -0.66], [11.8, -0.66], [12.35, 0.12], [13.5, -0.24], [14.3, -0.56], [15.0, -0.66], [22.8, -0.24], [25, 0.18]],
  bucket:  [[0, 0.24], [0.55, 0.22], [1.05, 0.04], [1.65, -0.36], [2.10, -0.96], [2.65, -1.12], [3.20, -0.08], [4.15, -0.28], [5.15, -0.34], [5.8, -0.55], [11.8, -0.55], [12.35, 0.06], [13.5, -0.38], [14.3, -0.96], [15.0, -0.55], [22.8, -0.12], [25, 0.24]],
  digLoad: [[0, 0], [0.95, 0], [1.85, 1.0], [2.65, 1.0], [3.05, 0.0], [5.5, 0.0], [12.8, 0.0], [14.2, 0.85], [15.1, 0.0], [25, 0]],
  digAct:  [[0, 0], [0.50, 0], [0.65, 1.0], [1.75, 1.0], [1.95, 0], [3.15, 0], [3.35, 1.0], [5.15, 1.0], [5.45, 0], [12.3, 0], [12.5, 0.9], [14.1, 0.9], [14.4, 0], [25, 0]],
  trackV:  [[0, 0], [25, 0]],

  // Operational stress / anomaly profile (spikes accurately during ground bite & hard rock stall!)
  stress:  [[0, 0.20], [0.7, 0.36], [1.6, 0.56], [2.5, 0.44], [3.2, 0.94], [5.15, 0.96], [5.8, 0.44], [8.8, 0.38], [11.8, 0.42], [12.5, 0.84], [14.1, 0.80], [14.8, 0.30], [17.3, 0.48], [21.2, 0.30], [23.0, 0.22], [25, 0.20]],
  rock:    [[0, 0], [3.1, 0], [3.35, 1], [5.2, 1], [5.7, 0], [12.2, 0], [12.6, 0.85], [14.1, 0.85], [14.6, 0], [25, 0]],

  // Mechanical assembly isolations
  hood:    [[5.6, 0], [6.5, 1], [8.3, 1], [8.9, 0], [17.3, 0], [18.3, 1], [20.7, 1], [21.9, 0]],
  pump:    [[5.9, 0], [6.9, 1], [8.3, 1], [8.9, 0], [17.3, 0], [18.4, 1], [20.7, 1], [21.9, 0]],
  imuIso:  [[8.8, 0], [9.6, 1], [11.2, 1], [11.8, 0], [17.3, 0], [18.4, 0.85], [20.7, 0.85], [21.9, 0]],
  bktIso:  [[11.8, 0], [12.5, 1], [14.0, 1], [14.6, 0], [17.3, 0], [18.4, 0.75], [20.7, 0.75], [21.9, 0]],
  edgeIso: [[14.5, 0], [15.3, 1], [16.8, 1], [17.3, 0.6], [18.4, 1], [20.7, 1], [21.9, 0]],
  expl:    [[17.3, 0], [18.6, 1], [20.6, 1], [22.1, 0]],

  // Camera spherical orbit + target (framed so ground digging mound, bucket bite, and mirror floor shine!)
  dist:    [[0, 15.6], [2.6, 14.6], [3.3, 12.2], [5.3, 12.6], [6.2, 9.4], [8.5, 9.4], [9.4, 8.2], [11.5, 8.2], [12.4, 8.0], [14.2, 8.0], [15.1, 7.6], [17.0, 7.6], [18.0, 18.2], [21.2, 18.0], [22.6, 15.6], [25, 15.6]],
  az:      [[0, 0.84], [2.6, 0.68], [3.4, 0.50], [5.3, 0.58], [6.3, -2.14], [8.5, -1.78], [9.4, 0.94], [11.5, 0.68], [12.4, 0.56], [14.2, 0.84], [15.1, 1.32], [17.0, 1.06], [18.0, 0.68], [22.6, 0.84], [25, 0.84]],
  turn:    [[17.3, 0], [21.5, 5.76], [22.7, 6.2832], [25, 6.2832]],
  el:      [[0, 0.20], [2.8, 0.18], [5.3, 0.18], [6.3, 0.42], [8.5, 0.38], [9.4, 0.22], [11.5, 0.19], [12.4, 0.16], [14.2, 0.18], [15.1, 0.18], [17.0, 0.16], [18.0, 0.28], [21.2, 0.26], [22.6, 0.20], [25, 0.20]],
  tx:      [[0, -0.75], [2.8, -0.55], [5.5, -0.40], [6.3, -0.35], [8.5, -0.35], [9.4, 0.15], [11.5, 0.15], [12.4, -0.05], [14.2, -0.05], [15.1, 1.15], [17.0, 1.15], [18.0, -0.25], [22.6, -0.75], [25, -0.75]],
  ty:      [[0, 1.88], [2.8, 1.82], [5.5, 1.92], [6.3, 2.84], [8.5, 2.84], [9.4, 3.00], [11.5, 3.00], [12.4, 1.18], [14.2, 1.18], [15.1, 2.80], [17.0, 2.80], [18.0, 2.15], [22.6, 1.88], [25, 1.88]],
  tz:      [[0, 1.18], [2.8, 1.12], [5.5, 0.78], [6.3, -1.40], [8.5, -1.40], [9.4, 2.05], [11.5, 2.05], [12.4, 3.85], [14.2, 3.85], [15.1, 0.35], [17.0, 0.35], [18.0, 0.45], [22.6, 1.18], [25, 1.18]],
};

export const sample = (k, t) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const a = k[i - 1];
      const b = k[i];
      return b[0] === a[0] ? b[1] : mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0])));
    }
  }
  return k[k.length - 1][1];
};

export const SECT = [
  {
    t: 0.0,
    m: 'EXCAVATING',
    line1: 'COMMAND',
    line2: 'THE MACHINE',
    eyebrow: 'XCMG XE4000 · OPERATIONS INTELLIGENCE',
    sub: 'AI operations intelligence for heavy mining fleets, redefined.',
    s: 'STRATA · SOFT SOIL · CMSI NOMINAL',
    b: 'HERO',
    st: 'EXCAVATING',
    log: 'EDGE · 100 HZ TELEMETRY STREAM ACTIVE',
    iso: 'HERO',
    tag: 'NOMINAL',
    on: ['DATA FLOW'],
  },
  {
    t: 2.8,
    m: 'ROCK IMPACT',
    line1: 'DETECT',
    line2: 'EVERY ANOMALY',
    eyebrow: 'DUAL-STREAM ONNX · 0.78 MS P95',
    sub: 'Unsupervised 1D-Conv Autoencoder catches cavitation spikes in real time.',
    s: 'HARD ROCK · CAVITATION 142 HZ · CMSI 94',
    b: 'ROCK ALERT',
    st: 'ANOMALY ALERT',
    log: 'CORTEX · REDUCE PENETRATION DEPTH & LOAD',
    iso: 'ALERT',
    tag: 'OVERLOAD',
    lab: 'alert',
    hot: 1,
    ins: {
      kicker: 'AI ANOMALY ALERT · CMSI CRITICAL',
      title: 'Hydraulic Cavitation Spike',
      desc: 'Hard rock impact pushed manifold pressure past 285 bar threshold. Autoencoder flagged anomaly ratio α > 1.8.',
      m1: 'PRESSURE', m2: 'CAVITATION', m3: 'CMSI',
      adv: 'Reduce bucket penetration depth immediately and switch to controlled digging cycle.',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 5.6,
    m: 'HYDRAULIC CORE',
    line1: 'HYDRAULIC',
    line2: 'NEURAL CORE',
    eyebrow: 'PS1–PS4 MANIFOLD · NTC OIL MONITOR',
    sub: 'Four 100 Hz pressure transducers & axial-piston pump telemetry.',
    s: 'PS1–PS4 MANIFOLD · 1D-CONV AE MONITOR',
    b: 'HYDRAULIC',
    st: 'HYDRAULIC OPEN',
    log: 'OPERATOR · ISOLATE HYDRAULIC PUMP & PS1–PS4',
    iso: 'HYDRAULIC',
    tag: 'INSPECT',
    subIdx: 0,
    lab: 'hydraulic',
    hot: 1,
    ins: {
      kicker: 'SENSOR MODULE · 01',
      title: 'PS1–PS4 Hydraulic Array',
      desc: 'Continuous 100 Hz pressure sensing across pump, boom, arm, and accumulator lines trained on UCI/ZeMA healthy cycles.',
      m1: 'MANIFOLD', m2: 'OIL TEMP', m3: 'AE ROC-AUC',
      adv: 'Pump leakage, cooler, valve, and accumulator health verified nominal (AUC 0.8514).',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 8.8,
    m: 'BOOM & IMU',
    line1: '6-AXIS',
    line2: 'VIBRATION SENSE',
    eyebrow: 'MPU6050 IMU · STICK-SLIP SIGNATURE',
    sub: 'Triaxial boom accelerometers capture harmonic rock shocks.',
    s: 'MPU6050 6-AXIS · STICK-SLIP VIBRATION',
    b: 'BOOM IMU',
    st: 'IMU ISOLATED',
    log: 'OPERATOR · ISOLATE BOOM LINKAGE & MPU6050',
    iso: 'BOOM IMU',
    tag: 'TRACKING',
    subIdx: 1,
    lab: 'imu',
    hot: 1,
    ins: {
      kicker: 'SENSOR MODULE · 02',
      title: 'MPU6050 6-Axis IMU Node',
      desc: 'Rugged boom-mounted MEMS IMU capturing high-frequency stick-slip clay vibration and hard-rock impulse shocks.',
      m1: 'VIBRATION', m2: 'BOOM PITCH', m3: 'FILTER',
      adv: 'Zero-phase 4th-order Butterworth (35 Hz) isolating structural stress harmonics.',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 11.8,
    m: 'BUCKET & STRATA',
    line1: 'STRATA',
    line2: 'INTELLIGENCE',
    eyebrow: '1D-CNN + BiLSTM · 99.45% ACCURACY',
    sub: 'Real-time geological workload classification beneath every scoop.',
    s: 'ROTARY ENCODER · 1D-CNN+BiLSTM 99.45%',
    b: 'BUCKET',
    st: 'STRATA SCAN',
    log: 'OPERATOR · ISOLATE BUCKET & STRATA SENSING',
    iso: 'BUCKET',
    tag: 'CLASSIFYING',
    subIdx: 2,
    lab: 'bucket',
    hot: 1,
    ins: {
      kicker: 'SENSOR MODULE · 03',
      title: 'Bucket Encoder & Strata AI',
      desc: 'Rotary linkage encoder (30°–85°) fused with hydraulic load to classify Soft Soil, Medium, Hard Clay, and Hard Rock.',
      m1: 'STRATA', m2: 'BUCKET ANG', m3: 'MACRO-F1',
      adv: 'Severity-weighted wear factor E[W_strata] dynamically updates fleet maintenance priority.',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 14.5,
    m: 'ESP32 & CAB HMI',
    line1: 'EDGE NODE',
    line2: '& CABIN HMI',
    eyebrow: 'ESP32 DEVKIT V4 · SAE J1939 + MQTT',
    sub: 'Sub-millisecond edge telemetry streaming straight to operator & fleet.',
    s: 'ESP32 DEVKIT V4 · MQTT + J1939 + OLED',
    b: 'ESP32 EDGE',
    st: 'EDGE MODULE',
    log: 'OPERATOR · ISOLATE ESP32 EDGE & IN-CAB HMI',
    iso: 'ESP32 / HMI',
    tag: 'STREAMING',
    subIdx: 3,
    lab: 'edge',
    hot: 1,
    ins: {
      kicker: 'SENSOR MODULE · 04',
      title: 'ESP32 Edge & In-Cab HMI',
      desc: 'ESP32 DevKit C V4 + CAN-Bus J1939 bridge powering the in-cab operator tablet, SSD1306 OLED, warning LED, and buzzer.',
      m1: 'LATENCY', m2: 'ENGINE RPM', m3: 'LINK',
      adv: 'Adaptive Operator Guidance active — human operator remains in full control.',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 17.3,
    m: 'FULL TEARDOWN',
    line1: 'MODULAR',
    line2: 'ARCHITECTURE',
    eyebrow: '330° STUDIO ORBIT · 6 SENSOR MODULES',
    sub: 'Every assembly, pump core, and IoT sensor exposed in full 3D.',
    s: '330° TURNTABLE · ALL ASSEMBLIES EXPLODED',
    b: null,
    st: 'TEARDOWN',
    log: 'OPERATOR · EXPLODED VIEW · 6 SENSOR NODES',
    iso: 'ALL',
    tag: 'DETACHED',
    lab: 'all',
    hot: 1,
    det: 1,
    ins: {
      kicker: 'FULL SYSTEM TEARDOWN',
      title: '6-Node TerraCortex Stack',
      desc: 'Exploded mechanical inspection across crawlers, V12/pump bay, PS1–PS4, MPU6050, NTC manifold, bucket encoder, and ESP32 HMI.',
      m1: 'SENSORS', m2: 'MODELS', m3: 'STATUS',
      adv: 'Click any floating hardware assembly or toggle HUD in top-right for deep diagnostics.',
    },
    on: ['LABELS', 'EXPLODED', 'TURNTABLE'],
  },
  {
    t: 21.2,
    m: 'REASSEMBLY',
    line1: 'LANGGRAPH',
    line2: 'OPS DISPATCH',
    eyebrow: 'MULTI-AGENT · DTC + SAP MM + WORK ORDER',
    sub: 'Autonomous diagnostics, spare-part check & workshop dispatch.',
    s: 'TURNTABLE · LOCKING MECHANISMS',
    b: null,
    st: 'REASSEMBLY',
    log: 'LANGGRAPH · WORK ORDER WO-408 DISPATCHED',
    iso: 'ALL',
    tag: 'LOCKING',
    hot: 1,
    on: ['TURNTABLE', 'DATA FLOW'],
  },
  {
    t: 23.0,
    m: 'FLEET STANDBY',
    line1: 'COMMAND',
    line2: 'THE MACHINE',
    eyebrow: 'XCMG XE4000 · OPERATIONS INTELLIGENCE',
    sub: 'AI operations intelligence for heavy mining fleets, redefined.',
    s: 'XCMG-EX-01 · SAP MM & RIG VERIFIED',
    b: 'HERO',
    st: 'STANDBY',
    log: 'CORTEX · FLEET OPERATIONS INTELLIGENCE READY',
    iso: 'HERO',
    tag: 'NOMINAL',
    on: ['DATA FLOW'],
  },
];

export const secAt = t => {
  let s = SECT[0];
  for (const x of SECT) {
    if (t >= x.t) s = x;
  }
  return s;
};

/* TerraCortex hydraulic telemetry math (120-350 bar, cavitation Hz, CMSI) */
export const hydraulicPulse = t => {
  const cyc = (t * 1.45) % 1;
  return cyc < 0.36 ? Math.sin((cyc / 0.36) * Math.PI) ** 2 : 0;
};

export const pressureBar = t => {
  const st = sample(TR.stress, t);
  const rk = sample(TR.rock, t);
  const base = 132 + st * 186;
  const ripple = 9 * Math.sin(t * 2.1) + 6 * Math.sin(t * 5.7);
  const spike = rk * (24 + 28 * hydraulicPulse(t) + 9 * Math.sin(t * 18.0));
  return clamp(base + ripple + spike, 118, 355);
};

export const cavitationHz = t => {
  const rk = sample(TR.rock, t);
  const st = sample(TR.stress, t);
  return Math.round(18 + st * 38 + rk * (86 + 14 * Math.sin(t * 7.2)));
};

export const vibrationG = t => {
  const st = sample(TR.stress, t);
  const rk = sample(TR.rock, t);
  return clamp(0.32 + st * 0.95 + rk * (1.28 + 0.35 * Math.abs(Math.sin(t * 14.5))), 0.25, 3.2);
};

export const oilTempC = t => {
  const st = sample(TR.stress, t);
  return 61.5 + st * 14.8 + 1.4 * Math.sin(t * 0.4);
};

export const engineRpm = t => {
  const st = sample(TR.stress, t);
  const rk = sample(TR.rock, t);
  return Math.round(1180 + st * 560 + rk * 145 + 22 * Math.sin(t * 3.1));
};

export const bucketAngleDeg = t => {
  const b = sample(TR.bucket, t);
  // Map radians [-1.2 .. -0.15] -> [85° .. 30°]
  return Math.round(clamp(mix(30, 85, (-b - 0.15) / 1.05), 28, 86));
};

export const cmsiScore = t => {
  const p = pressureBar(t);
  const vib = vibrationG(t);
  const rk = sample(TR.rock, t);
  const strataW = rk > 0.65 ? 4.0 : rk > 0.2 ? 2.5 : sample(TR.stress, t) > 0.45 ? 1.5 : 1.0;
  const anomM = p > 285 ? 1.65 : 1.0;
  // Research formula S_inst -> CMSI_100 = 100 * S_inst / (S_inst + 8.0)
  const sInst = ((p / 210) ** 2) * (1 + 0.5 * (vib / 1.2)) * strataW * anomM;
  return clamp(Math.round((100 * sInst) / (sInst + 8.0) * 1.45), 14, 98);
};

export const soilStrataLabel = t => {
  const rk = sample(TR.rock, t);
  const st = sample(TR.stress, t);
  if (rk > 0.65) return 'HARD_ROCK';
  if (rk > 0.22) return 'HARD_CLAY';
  if (st > 0.42) return 'MEDIUM';
  return 'SOFT_SOIL';
};
