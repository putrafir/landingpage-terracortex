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
  // Dramatic full-arc hydraulic excavation kinematics (stick sweeps +0.96 -> -0.86 rad = 104° wide reach!)
  // 0.0-0.55: Wide high reach out (Z=7.2) -> drop teeth to floor (Z=6.8, Y=0.05)
  // 0.55-1.80: Full 4-meter sweeping scoop across ground (Z=6.8 -> 4.6 -> 2.9) while curling bucket (+0.85 -> -1.14)
  // 1.80-2.75: Power boom lift high (Y=2.8) + swing loaded bucket -> release
  // 2.75-5.30: Second wide reach out -> slam into HARD_ROCK seam (Z=6.5 -> 5.0) & stall/grind!
  swing:   [[0, 0.0], [1.85, 0.0], [2.45, 0.34], [2.85, 0.28], [3.30, 0.0], [5.4, 0.0], [22.8, 0.0], [25, 0.0]],
  boom:    [[0, 0.24], [0.55, -0.12], [1.00, 0.01], [1.45, 0.13], [1.85, 0.22], [2.20, 0.34], [2.68, 0.52], [3.25, -0.06], [3.95, 0.11], [5.15, 0.11], [5.8, 0.28], [11.8, 0.28], [12.35, -0.08], [13.2, 0.12], [14.1, 0.24], [15.0, 0.28], [22.8, 0.24], [25, 0.24]],
  arm:     [[0, 0.96], [0.55, 0.90], [1.00, 0.62], [1.45, 0.14], [1.85, -0.34], [2.20, -0.74], [2.68, -0.86], [3.25, 0.78], [3.95, 0.26], [5.15, 0.20], [5.8, -0.66], [11.8, -0.66], [12.35, 0.82], [13.2, 0.16], [14.1, -0.68], [15.0, -0.66], [22.8, 0.35], [25, 0.96]],
  bucket:  [[0, 0.85], [0.55, 0.56], [1.00, 0.28], [1.45, -0.08], [1.85, -0.52], [2.20, -1.14], [2.68, -1.18], [3.25, 0.48], [3.95, 0.02], [5.15, -0.06], [5.8, -0.55], [11.8, -0.55], [12.35, 0.52], [13.2, -0.08], [14.1, -1.10], [15.0, -0.55], [22.8, 0.45], [25, 0.85]],
  digLoad: [[0, 0], [0.95, 0], [1.90, 1.0], [2.72, 1.0], [3.10, 0.0], [5.5, 0.0], [12.8, 0.0], [14.2, 0.9], [15.0, 0.0], [25, 0]],
  digAct:  [[0, 0], [0.48, 0], [0.62, 1.0], [1.82, 1.0], [2.05, 0], [3.18, 0], [3.35, 1.0], [5.18, 1.0], [5.45, 0], [12.3, 0], [12.5, 0.95], [14.0, 0.95], [14.3, 0], [25, 0]],
  trackV:  [[0, 0], [25, 0]],

  // Operational stress / anomaly profile (spikes accurately during ground bite & hard rock stall!)
  stress:  [[0, 0.20], [0.7, 0.42], [1.6, 0.58], [2.5, 0.44], [3.3, 0.94], [5.15, 0.96], [5.8, 0.44], [8.8, 0.38], [11.8, 0.42], [12.5, 0.84], [14.1, 0.80], [14.8, 0.30], [17.3, 0.48], [21.2, 0.30], [23.0, 0.22], [25, 0.20]],
  rock:    [[0, 0], [3.2, 0], [3.45, 1], [5.2, 1], [5.7, 0], [12.2, 0], [12.6, 0.85], [14.1, 0.85], [14.6, 0], [25, 0]],

  // Mechanical assembly isolations
  hood:    [[5.6, 0], [6.5, 1], [8.3, 1], [8.9, 0], [17.3, 0], [18.3, 1], [20.7, 1], [21.9, 0]],
  pump:    [[5.9, 0], [6.9, 1], [8.3, 1], [8.9, 0], [17.3, 0], [18.4, 1], [20.7, 1], [21.9, 0]],
  imuIso:  [[8.8, 0], [9.6, 1], [11.2, 1], [11.8, 0], [17.3, 0], [18.4, 0.85], [20.7, 0.85], [21.9, 0]],
  bktIso:  [[11.8, 0], [12.5, 1], [14.0, 1], [14.6, 0], [17.3, 0], [18.4, 0.75], [20.7, 0.75], [21.9, 0]],
  edgeIso: [[14.5, 0], [15.3, 1], [16.8, 1], [17.3, 0.6], [18.4, 1], [20.7, 1], [21.9, 0]],
  expl:    [[17.3, 0], [18.6, 1], [20.6, 1], [22.1, 0]],

  // Camera spherical orbit + target (framed wide enough to capture the full 4-meter outstretched arm scoop!)
  dist:    [[0, 17.2], [2.6, 15.6], [3.3, 13.8], [5.3, 13.8], [6.2, 9.4], [8.5, 9.4], [9.4, 8.2], [11.5, 8.2], [12.4, 9.2], [14.2, 8.8], [15.1, 7.6], [17.0, 7.6], [18.0, 18.4], [21.2, 18.2], [22.6, 17.2], [25, 17.2]],
  az:      [[0, 0.96], [2.6, 0.78], [3.4, 0.62], [5.3, 0.68], [6.3, -2.14], [8.5, -1.78], [9.4, 0.94], [11.5, 0.68], [12.4, 0.76], [14.2, 0.92], [15.1, 1.32], [17.0, 1.06], [18.0, 0.68], [22.6, 0.96], [25, 0.96]],
  turn:    [[17.3, 0], [21.5, 5.76], [22.7, 6.2832], [25, 6.2832]],
  el:      [[0, 0.20], [2.8, 0.18], [5.3, 0.18], [6.3, 0.42], [8.5, 0.38], [9.4, 0.22], [11.5, 0.19], [12.4, 0.18], [14.2, 0.18], [15.1, 0.18], [17.0, 0.16], [18.0, 0.28], [21.2, 0.26], [22.6, 0.20], [25, 0.20]],
  tx:      [[0, -0.55], [2.8, -0.45], [5.5, -0.35], [6.3, -0.35], [8.5, -0.35], [9.4, 0.15], [11.5, 0.15], [12.4, -0.05], [14.2, -0.05], [15.1, 1.15], [17.0, 1.15], [18.0, -0.25], [22.6, -0.55], [25, -0.55]],
  ty:      [[0, 1.92], [2.8, 1.85], [5.5, 1.92], [6.3, 2.84], [8.5, 2.84], [9.4, 3.00], [11.5, 3.00], [12.4, 1.25], [14.2, 1.25], [15.1, 2.80], [17.0, 2.80], [18.0, 2.15], [22.6, 1.92], [25, 1.92]],
  tz:      [[0, 1.95], [2.8, 1.65], [5.5, 1.15], [6.3, -1.40], [8.5, -1.40], [9.4, 2.05], [11.5, 2.05], [12.4, 4.65], [14.2, 4.15], [15.1, 0.35], [17.0, 0.35], [18.0, 0.45], [22.6, 1.95], [25, 1.95]],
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
    s: 'HARD ROCK · CAVITATION 142 HZ · CMSI 94',
    b: 'ROCK ALERT',
    st: 'ANOMALY ALERT',
    log: 'CORTEX · REDUCE PENETRATION DEPTH & LOAD',
    iso: 'ALERT',
    tag: 'OVERLOAD',
    lab: 'alert',
    hot: 1,
    ins: {
      kicker: 'DETEKSI ANOMALI · DUAL-STREAM AI',
      title: 'Hydraulic Cavitation & Rock Impact',
      func: 'Menggabungkan lonjakan tekanan PS1–PS4 (>285 bar), frekuensi kavitasi (142 Hz), dan guncangan IMU MPU6050 saat bucket menghantam lapisan batuan keras.',
      pipeline: 'ESP32 (100 Hz) → Butterworth 35 Hz → ONNX 1D-Conv Autoencoder & 1D-CNN+BiLSTM (0.78 ms) → LangGraph Diagnostic Agent.',
      purpose: 'Mencegah kerusakan pompa hidrolik & keausan dini: langsung memberi peringatan In-Cab HMI ("kurangi kedalaman gali") serta membuat Work Order & cek stok SAP MM.',
      m1: 'PRESSURE', m2: 'CAVITATION', m3: 'CMSI',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 5.6,
    m: 'HYDRAULIC CORE',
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
      kicker: 'SENSOR 01 · HIDROLIK & SUHU OLI',
      title: 'PS1–PS4 Pressure Array & NTC Oil Temp',
      func: '4 transduser tekanan mengukur tekanan oli 120–350 bar di jalur pompa, boom, arm, dan accumulator; sensor NTC memantau suhu oli hidrolik di manifold.',
      pipeline: 'Sampling 100 Hz di ESP32 → Z-Score & Butterworth 35 Hz → ONNX 1D-Conv Autoencoder (0.16 ms, ROC-AUC 0.8514) dilatih dari siklus sehat UCI/ZeMA.',
      purpose: 'Mendeteksi dini kebocoran pompa, kavitasi, degradasi katup, & overheat cooler agar tim maintenance bisa menjadwalkan perbaikan sebelum breakdown.',
      m1: 'MANIFOLD', m2: 'OIL TEMP', m3: 'AE AUC',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 8.8,
    m: 'BOOM & IMU',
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
      kicker: 'SENSOR 02 · GETARAN STRUKTUR',
      title: 'MPU6050 6-Axis IMU Vibration Node',
      func: 'Sensor MEMS akselerometer & giroskop 6-axis di lengan boom untuk menangkap getaran G-force, pola stick-slip lempung keras, dan impuls benturan batu.',
      pipeline: 'Bus I2C → ESP32 (100 Hz) → Butterworth orde-4 35 Hz → masuk bersama data tekanan ke ONNX 1D-CNN + Bi-LSTM & StressIndexEngine.',
      purpose: 'Menghitung komponen beban kejut struktural pada Contextual Machine Stress Index (CMSI) supaya usia komponen tidak hanya dihitung dari jam kerja semata.',
      m1: 'VIBRATION', m2: 'BOOM PITCH', m3: 'FILTER',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 11.8,
    m: 'BUCKET & STRATA',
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
      kicker: 'SENSOR 03 · SUDUT BUCKET & STRATA',
      title: 'Bucket Rotary Encoder & Strata AI',
      func: 'Encoder magnetik di poros bucket membaca sudut penggalian 30°–85° secara kontinu untuk melacak beban kerja tiap siklus keruk.',
      pipeline: 'Digabung dengan sinyal tekanan & IMU → diproses ONNX WorkloadClassifier (1D-CNN + Bi-LSTM, akurasi 99.45%, 0.19 ms) menjadi bobot strata E[W_strata].',
      purpose: 'Mengenali material galian (Soft Soil, Medium, Hard Clay, Hard Rock) secara real-time untuk menentukan tingkat keparahan beban & prioritas perawatan armada.',
      m1: 'STRATA', m2: 'BUCKET ANG', m3: 'AKURASI',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 14.5,
    m: 'ESP32 & CAB HMI',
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
      kicker: 'SENSOR 04 · EDGE & KOKPIT OPERATOR',
      title: 'ESP32 DevKit C V4 + SAE J1939 & In-Cab HMI',
      func: 'Node ESP32 mengumpulkan seluruh data sensor & RPM mesin via CAN-Bus J1939, sekaligus menggerakkan Tablet HMI, OLED SSD1306, LED warning, dan buzzer kabin.',
      pipeline: 'Publish real-time lewat MQTT (terracortex/telemetry → AI ONNX Pipeline & LangGraph → terracortex/dashboard) dengan latensi total < 1 ms di edge.',
      purpose: 'Memberikan panduan langsung ke operator di dalam kabin (Adaptive Operator Guidance) dan mengirim data ke Fleet Portal tanpa mengambil alih kendali manusia.',
      m1: 'LATENCY', m2: 'ENGINE RPM', m3: 'LINK',
    },
    on: ['LABELS', 'DATA FLOW'],
  },
  {
    t: 17.3,
    m: 'FULL TEARDOWN',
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
      kicker: 'ARSITEKTUR LENGKAP · 6 MODUL IOT',
      title: 'TerraCortex Full Hardware Stack',
      func: 'Memperlihatkan penempatan seluruh 6 modul sensor TerraCortex yang terintegrasi pada excavator tambang kelas berat XCMG XE4000.',
      pipeline: '6 Sensor → ESP32 & CAN J1939 → Dual-Stream ONNX (0.78 ms) → CMSI Engine → LangGraph Multi-Agent (DTC, SAP MM, Dispatch).',
      purpose: 'Mengubah data mentah alat berat menjadi keputusan operasional: panduan bagi Operator, heatmap prioritas bagi Fleet Manager, dan Work Order bagi tim Maintenance.',
      m1: 'SENSORS', m2: 'AI MODELS', m3: 'MODE',
    },
    on: ['LABELS', 'EXPLODED', 'TURNTABLE'],
  },
  {
    t: 21.2,
    m: 'REASSEMBLY',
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
