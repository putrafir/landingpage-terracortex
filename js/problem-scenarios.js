import { clamp, mix, ease } from './timeline.js';

/**
 * 4 Thesis Defense Problem Scenarios (Sidang TA Jalur Penghargaan — TerraCortex)
 * Each filter drives dedicated 3D excavator kinematics, camera framing, sensor visual FX,
 * contextual card narrative (Masalah vs Solusi), live metrics, and a custom 60fps canvas visualizer.
 */
export const PROBLEM_ORDER = ['edge-iot', 'data-pipeline', 'cabin-operator', 'fleet-ops'];

export const PROBLEM_SCENARIOS = {
  'edge-iot': {
    id: 'edge-iot',
    num: '01',
    tabLabel: '01 Edge IoT',
    shortName: 'Edge IoT',
    kicker: 'MASALAH 01 / 04 · EDGE IOT',
    owner: 'Rezha Ajwa Putri A.',
    repo: 'terracortex-iot',
    title: 'Sinyal Cepat Hilang & Alarm Palsu 8-Bit',
    problem: {
      badge: 'KONDISI MASALAH · SEBELUM',
      summary:
        'Pembacaan sensor yang terlalu lambat (1 angka tiap 2,5 detik lalu diulang 200×) membuat gelombang datar sehingga getaran cepat kavitasi pompa (142 Hz) hilang. Model 32-bit terlalu berat tanpa GPU, sementara pengecilan naif ke 8-bit memicu alarm palsu pada batu keras.',
      metrics: [
        { label: 'SAMPLING', value: '0.4 Hz (TILING)', tone: 'danger' },
        { label: 'KAVITASI 142 HZ', value: 'TIDAK TERDETEKSI', tone: 'danger' },
        { label: 'MODEL / FP', value: '768 KB · DRIFT', tone: 'warn' },
      ],
      log: 'MASALAH 01 · STATIC SNAPSHOT TILING MEMBUAT KAVITASI 142 HZ LOLOS',
      labels: [
        ['psArray', 'SAMPLING 0.4 HZ', 'GELOMBANG DATAR · 142 HZ HILANG', -22, -11],
        ['pumpCore', 'KAVITASI POMPA 142 HZ', 'TIDAK TERTANGKAP SENSOR LAMBAT', -24, 4],
        ['espEdge', 'ESP32 · MODEL 32-BIT', '768,6 KB BERAT / INT8 FALSE ALARM', -20, 14],
      ],
    },
    solution: {
      badge: 'SOLUSI TERRACORTEX · SESUDAH',
      summary:
        'Penyangga geser 100 Hz (200 sampel/2 dtk) menjaga gelombang asli sehingga kavitasi 142 Hz & katup 155 Hz tertangkap utuh. Kuantisasi Hybrid INT8 memangkas model hampir 70% jadi 230,7 KB (1,34 ms) disertai kalibrasi ulang QATR yang menekan alarm palsu batu keras ke 0%.',
      metrics: [
        { label: 'BUFFER / SPEED', value: '100 HZ · 1.34 MS', tone: 'ok' },
        { label: 'HYBRID INT8', value: '230.7 KB (-70%)', tone: 'cyan' },
        { label: 'QATR FALSE ALARM', value: '0% · 100% PARITY', tone: 'ok' },
      ],
      log: 'SOLUSI 01 · 100 HZ BUFFER + HYBRID INT8 (230,7 KB) + QATR 0% ALARM PALSU',
      labels: [
        ['psArray', '100 HZ SLIDING BUFFER', '200 SAMPEL · KAVITASI 142 HZ TERDETEKSI', -22, -11],
        ['pumpCore', 'HYBRID INT8 + QATR', '230,7 KB (-70%) · 1,34 MS CPU', -24, 4],
        ['espEdge', 'PROTEKSI MQTT AKTIF', 'LIMIT RPM · OLED & BUZZER SIAGA', -20, 14],
      ],
    },
  },

  'data-pipeline': {
    id: 'data-pipeline',
    num: '02',
    tabLabel: '02 Pipeline',
    shortName: 'Data Pipeline',
    kicker: 'MASALAH 02 / 04 · DATA PIPELINE',
    owner: 'M. Nafis Fakhrudin',
    repo: 'telemetry-pipeline-ta',
    title: 'Multi-Sensor Beda Laju & Urutan Kacau',
    problem: {
      badge: 'KONDISI MASALAH · SEBELUM',
      summary:
        'Setiap sensor merekam dengan kecepatan jauh berbeda (suhu oli ~12 Hz vs tekanan silinder >100 Hz). Saat melewati jaringan tidak stabil, data telat 500 ms, tertukar urutannya, dobel, atau rusak—sehingga penyusunan berbasis waktu tiba server salah menempatkan hingga 49,98% data.',
      metrics: [
        { label: 'SALAH JENDELA', value: '49.98% (DELAY)', tone: 'danger' },
        { label: 'GANGGUAN', value: 'TELAT · DOBEL · RUSAK', tone: 'danger' },
        { label: 'SKEW SENSOR', value: '8.06 MS', tone: 'warn' },
      ],
      log: 'MASALAH 02 · PROCESSING TIME SALAH MENEMPATKAN 49,98% DATA JARINGAN TELAT',
      labels: [
        ['psArray', 'TEKANAN >100 HZ', 'PAKET TELAT 500 MS & DUPLIKAT', -22, -12],
        ['oilTemp', 'SUHU OLI ~12 HZ', 'LAJU HETEROGEN · SKEW 8,06 MS', -24, 1],
        ['espEdge', 'PROCESSING TIME', '49,98% SALAH JENDELA · DATA KORUP', 10, -10],
        ['bktEncoder', 'OUT-OF-ORDER STREAM', 'URUTAN KEJADIAN LAPANGAN KACAU', 10, 11],
      ],
    },
    solution: {
      badge: 'SOLUSI TERRACORTEX · SESUDAH',
      summary:
        'Pipeline 6 modul Python (teruji 165/165 test pada 220.844 rekaman nyata Volvo EW160D RWTH) membuang duplikat via SHA-256, menyaring data korup, dan menyelaraskan waktu kejadian asli (Event-Time + Watermark 1000 ms) hingga 0% salah jendela dengan kelengkapan 93,84%.',
      metrics: [
        { label: 'SALAH JENDELA', value: '0% EVENT-TIME', tone: 'ok' },
        { label: 'KELENGKAPAN', value: '93.84% (WM 1S)', tone: 'cyan' },
        { label: 'SKEW / TEST', value: '1.44 MS · 165/165', tone: 'ok' },
      ],
      log: 'SOLUSI 02 · SHA-256 DEDUP + EVENT-TIME WATERMARK 1000 MS (0% SALAH JENDELA)',
      labels: [
        ['psArray', 'SHA-256 DEDUP', '11.042 DUPLIKAT DIBUANG BERSIH', -22, -12],
        ['oilTemp', 'EVENT-TIME ALIGN', 'SINKRON 12 HZ & >100 HZ (1,44 MS)', -24, 1],
        ['espEdge', 'WATERMARK 1000 MS', '0% SALAH JENDELA · 93,84% LENGKAP', 10, -10],
        ['bktEncoder', '3 REST API READY', 'DROP TURUN KE 0,16% · 165/165 PASS', 10, 11],
      ],
    },
  },

  'cabin-operator': {
    id: 'cabin-operator',
    num: '03',
    tabLabel: '03 Kabin',
    shortName: 'Kabin Operator',
    kicker: 'MASALAH 03 / 04 · KABIN OPERATOR',
    owner: 'Arifah Nur Basyiroh M.',
    repo: 'terracortex-operator',
    title: 'Lonjakan <100 ms & Alarm Bising Membingungkan',
    problem: {
      badge: 'KONDISI MASALAH · SEBELUM',
      summary:
        'Saat ujung bucket membentur batu keras, tekanan hidraulik melonjak melewati batas bahaya dalam <100 ms—terlalu cepat untuk menunggu respon cloud (463–1.108 ms). Alarm bunyi berisik terus-menerus membuat operator jenuh dan bingung harus menggerakkan tuas ke arah mana.',
      metrics: [
        { label: 'RESPON CLOUD', value: '463–1108 MS', tone: 'danger' },
        { label: 'ALARM KABIN', value: 'SIRINE BISING', tone: 'danger' },
        { label: 'ARAH TUAS', value: 'TIDAK ADA PANDUAN', tone: 'warn' },
      ],
      log: 'MASALAH 03 · LONJAKAN <100 MS TERLALU CEPAT UNTUK CLOUD · OPERATOR BINGUNG',
      labels: [
        ['bktTeeth', 'BENTURAN BATU (<100 MS)', 'SUDUT CURAM 78° · TEKANAN MELONJAK', -22, 10],
        ['cabHmi', 'CLOUD LAG 740 MS', 'ALARM MERAH BISING · TANPA ARAH TUAS', -22, -10],
      ],
    },
    solution: {
      badge: 'SOLUSI TERRACORTEX · SESUDAH',
      summary:
        'Sistem counterfactual 100% offline (polinomial orde-2 R²=0,998 + L-BFGS-B) menghitung koreksi sudut bucket (10°–80°) & RPM terkecil dalam 12,14 ms. Tablet menampilkan jarum hijau Target Ghost Needle (60 fps) + soft chime agar operator langsung menurunkan beban aman.',
      metrics: [
        { label: 'LATENSI OFFLINE', value: '12.14 MS (<50)', tone: 'ok' },
        { label: 'TURUN TEKANAN', value: '-8.90 BAR AVG', tone: 'cyan' },
        { label: 'PATUH BATAS', value: '100% (500 UJI)', tone: 'ok' },
      ],
      log: 'SOLUSI 03 · TARGET GHOST NEEDLE OFFLINE 12,14 MS → BUCKET MELANDAI AMAN',
      labels: [
        ['bktEncoder', 'KOREKSI SUDUT BUCKET', '78° → 50° MENGIKUTI JARUM HIJAU', -22, 10],
        ['cabHmi', 'TARGET GHOST NEEDLE', 'OFFLINE 12,14 MS · SOFT CHIME', -22, -10],
      ],
    },
  },

  'fleet-ops': {
    id: 'fleet-ops',
    num: '04',
    tabLabel: '04 Armada',
    shortName: 'Pusat Armada',
    kicker: 'MASALAH 04 / 04 · PUSAT PEMELIHARAAN',
    owner: 'Ahmad Putra Firdaus',
    repo: 'ai-engine & langgraph-agent',
    title: 'Salah Vonis Batu Keras & AI Langgar Aturan',
    hasSubCases: true,
    problem: {
      badge: 'KONDISI MASALAH · SEBELUM',
      summary:
        'Saat menggali batu keras, tekanan wajar melonjak >280 bar meski mesin sehat—sistem LLM langsung 100% salah memanggil mekanik. Bahkan pada kasus rusak asli, agen LLM satu arah masih melanggar aturan stok SAP atau jadwal RUL bengkel di 49,6% keputusan.',
      metrics: [
        { label: 'SALAH KIRIM BATU', value: '100% (LLM)', tone: 'danger' },
        { label: 'LANGGAR SAP/RUL', value: '49.6% (1-ARAH)', tone: 'danger' },
        { label: 'VALIDITAS', value: '4% SUKSES', tone: 'warn' },
      ],
      log: 'MASALAH 04 · BATU KERAS SEHAT SALAH DIVONIS RUSAK · AI LANGGAR STOK SAP & RUL',
      labels: [
        ['bktTeeth', 'CONFOUNDER BATU KERAS', 'TEKANAN >285 BAR TAPI MESIN SEHAT', 10, 10],
        ['pumpCore', 'POMPA SEHAT (α=0.28)', 'TIDAK RUSAK, TAPI AI PANIK DISPATCH!', -24, -10],
      ],
      faultLabels: [
        ['pumpCore', 'KERUSAKAN POMPA ASLI', 'α_t = 2,45 · BUTUH SEAL KIT & RIG', -24, -10],
        ['espEdge', 'LLM 1-ARAH LANGGAR', 'PILIH STOK SAP=0 / JADWAL LEWAT RUL', 10, -8],
      ],
    },
    solution: {
      badge: 'SOLUSI TERRACORTEX · SESUDAH',
      summary:
        'Pendekatan Neuro-Simbolik lokal memadukan Dual-Stream ONNX (0,783 ms, 96,75% pisahkan batu vs rusak) dan LangGraph + Qwen3-4B yang diaudit Non-Leaking CSP Verifier + Reflexion Loop (maks 3×) & Fail-Safe—hasilnya 0% salah kirim mekanik dan 0% pelanggaran aturan.',
      metrics: [
        { label: 'SALAH KIRIM', value: '0% (96.75% ACC)', tone: 'ok' },
        { label: 'PELANGGARAN', value: '0% (CSP+SAFE)', tone: 'ok' },
        { label: 'PERBAIKAN MANDIRI', value: '50.4% → 84.2%', tone: 'cyan' },
      ],
      log: 'SOLUSI 04 · NEURO-SIMBOLIK ONNX + CSP VERIFIER → 0% SALAH KIRIM & 0% PELANGGARAN',
      labels: [
        ['bktTeeth', 'STRATA: HARD_ROCK', '99,45% AKURASI · CONFOUNDER TERPISAH', 10, 10],
        ['pumpCore', 'POMPA SEHAT (α=0.28)', '0% SALAH KIRIM MEKANIK · TIDAK DISPATCH', -24, -10],
      ],
      faultLabels: [
        ['pumpCore', 'ANOMALI ASLI (α=2.45)', '1D-CONV AE · ROC-AUC 0,8514', -24, -10],
        ['espEdge', 'CSP VERIFIER + REFLEXION', 'OEM SUBSTITUTE SAP OK · RUL AMAN (0% ERR)', 10, -8],
      ],
    },
  },
};

/**
 * Clean Healthy Overview Cycle (when no problem filter is active in 4 Masalah TA mode).
 * Demonstrates realistic smooth mining excavation without false anomaly alarm.
 */
export function evaluateOverviewState(wallT) {
  const cyc = (wallT * 0.145) % 1;
  // Reach -> Scoop -> Lift -> Swing -> Return
  let boom, arm, bucket, swing, digLoad, digAct;
  if (cyc < 0.18) {
    const f = ease(cyc / 0.18);
    boom = mix(0.24, -0.09, f);
    arm = mix(0.88, 0.84, f);
    bucket = mix(0.76, 0.48, f);
    swing = 0;
    digLoad = 0;
    digAct = f > 0.7 ? (f - 0.7) / 0.3 : 0;
  } else if (cyc < 0.50) {
    const f = ease((cyc - 0.18) / 0.32);
    boom = mix(-0.09, 0.18, f);
    arm = mix(0.84, -0.42, f);
    bucket = mix(0.48, -0.78, f);
    swing = 0;
    digLoad = clamp((f - 0.18) / 0.72, 0, 1);
    digAct = 1;
  } else if (cyc < 0.76) {
    const f = ease((cyc - 0.50) / 0.26);
    boom = mix(0.18, 0.48, f);
    arm = mix(-0.42, -0.80, f);
    bucket = mix(-0.78, -1.12, f);
    swing = mix(0, 0.32, f);
    digLoad = f < 0.78 ? 1 : mix(1, 0, (f - 0.78) / 0.22);
    digAct = 0;
  } else {
    const f = ease((cyc - 0.76) / 0.24);
    boom = mix(0.48, 0.24, f);
    arm = mix(-0.80, 0.88, f);
    bucket = mix(-1.12, 0.76, f);
    swing = mix(0.32, 0, f);
    digLoad = 0;
    digAct = 0;
  }

  const loadWave = 0.22 + digAct * 0.34 + 0.08 * Math.sin(wallT * 2.2);
  const bar = clamp(148 + loadWave * 108 + 7 * Math.sin(wallT * 3.1), 130, 252);
  const vib = clamp(0.42 + digAct * 0.58 + 0.08 * Math.abs(Math.sin(wallT * 8.4)), 0.35, 1.15);
  const temp = 64.2 + loadWave * 4.8 + 0.5 * Math.sin(wallT * 0.5);
  const rpm = Math.round(1260 + digAct * 290 + 18 * Math.sin(wallT * 2.7));
  const bkt = Math.round(clamp(mix(32, 74, (-bucket + 0.76) / 1.88), 28, 78));
  const cmsi = clamp(Math.round(26 + digAct * 26 + 4 * Math.sin(wallT * 2.0)), 22, 58);

  return {
    S: {
      swing,
      boom,
      arm,
      bucket,
      digLoad,
      digAct,
      trackV: 0,
      stress: loadWave,
      rock: 0,
      hood: 0,
      pump: 0,
      imuIso: 0,
      bktIso: 0,
      edgeIso: 0,
      expl: 0,
      pumpCavJitter: 0,
      pumpHealth: 'healthy',
      beaconMode: 'nominal',
    },
    cam: {
      az: 0.92 + Math.sin(wallT * 0.16) * 0.06,
      el: 0.20,
      dist: 17.0,
      tx: -0.52,
      ty: 1.92,
      tz: 1.88,
    },
    telemetry: {
      bar,
      cav: Math.round(22 + digAct * 18),
      vib,
      temp,
      rpm,
      bkt,
      cmsi,
      strata: digAct > 0.5 ? 'MEDIUM' : 'SOFT_SOIL',
      alpha: 0.24,
      isAnom: false,
    },
    simFx: {
      psSampleMode: 'normal',
      packetMode: 'normal',
      hmiMode: 'default',
      pumpHealthyOverride: true,
    },
    vizState: null,
  };
}

/**
 * Evaluate full 3D kinematics, camera framing, live telemetry, and visual FX
 * for any of the 4 Thesis Defense Problem filters (Masalah vs Solusi).
 */
export function evaluateProblemScenario(problemId, isSolution, subCase, wallT) {
  if (!problemId || !(problemId in PROBLEM_SCENARIOS)) {
    return evaluateOverviewState(wallT);
  }

  /* ---- 01: EDGE IOT (Rezha — 100 Hz Buffer, Hybrid INT8, QATR, MQTT RPM Protection) ---- */
  if (problemId === 'edge-iot') {
    const cavBurst = 0.5 + 0.5 * Math.sin(wallT * 2.1);
    const activeSpike = cavBurst > 0.30 ? (cavBurst - 0.30) / 0.70 : 0;
    const realBar = clamp(
      195 + activeSpike * 145 + 18 * Math.sin(wallT * 28.0) * activeSpike + 6 * Math.sin(wallT * 3.1),
      165,
      348,
    );
    const slowSampleIdx = Math.floor(wallT / 2.5);
    const heldBar = 186 + Math.sin(slowSampleIdx * 1.9) * 14;
    const isProtected = isSolution && activeSpike > 0.45;

    // Active hydraulic strain motion (boom/arm visibly working hard in Masalah, easing safely under MQTT RPM Limit in Solusi!)
    const strain = Math.sin(wallT * (isProtected ? 1.0 : 2.6));
    const boom = isProtected ? 0.24 + 0.03 * strain : 0.14 + 0.12 * strain;
    const arm = isProtected ? -0.35 + 0.08 * Math.cos(wallT * 1.0) : -0.10 + 0.28 * Math.cos(wallT * 2.6);
    const bucket = isProtected ? -0.45 : -0.58 - 0.16 * strain;

    return {
      S: {
        swing: 0,
        boom,
        arm,
        bucket,
        digLoad: 0.42,
        digAct: isProtected ? 0.18 : 0.72,
        trackV: 0,
        stress: isSolution ? (isProtected ? 0.46 : 0.74) : 0.94,
        rock: isProtected ? 0.08 : 0.45 * activeSpike,
        hood: 1,
        pump: 0.96,
        imuIso: 0,
        bktIso: 0,
        edgeIso: 0.85, // Pop ESP32 & OLED cleanly into view alongside the open pump bay!
        expl: 0,
        pumpCavJitter: isSolution ? (isProtected ? 0.22 : 0.75) : 1.25,
        pumpRpmScale: isProtected ? 0.38 : 1.35, // Visibly throttles pump & fan speed down under MQTT protection!
        pumpHealth: isSolution ? (isProtected ? 'healthy' : 'fault') : 'fault',
        beaconMode: isSolution ? (isProtected ? 'chime' : 'nominal') : 'panic',
      },
      cam: {
        // Elevated rear-left 3/4 view: frames BOTH open Hydraulic Pump/PS1-PS4 AND ESP32/OLED + 3D Signal Ribbon!
        az: 2.34 + Math.sin(wallT * 0.22) * 0.10,
        el: 0.40,
        dist: 11.8,
        tx: 0.12,
        ty: 2.65,
        tz: -0.38,
      },
      telemetry: {
        bar: isSolution ? (isProtected ? Math.min(realBar, 242) : realBar) : heldBar,
        realBar,
        cav: Math.round(isProtected ? 42 : 142 * (0.45 + 0.55 * activeSpike)),
        vib: clamp(isProtected ? 0.72 : 0.95 + activeSpike * 1.15, 0.55, 2.35),
        temp: isProtected ? 69.2 : 73.5 + activeSpike * 5.2,
        rpm: isProtected ? 1180 : 1820,
        bkt: 54,
        cmsi: isSolution ? (isProtected ? 52 : Math.round(64 + activeSpike * 24)) : 34,
        strata: 'HARD_CLAY',
        alpha: isSolution ? Number((isProtected ? 0.58 : 0.45 + activeSpike * 1.85).toFixed(2)) : 0.18,
        isAnom: isSolution ? activeSpike > 0.45 : false,
      },
      simFx: {
        psSampleMode: isSolution ? 'fast_100hz' : 'slow_tiling',
        packetMode: isSolution ? 'fast_100hz' : 'slow_tiling',
        hmiMode: isSolution ? 'int8_qatr' : 'slow_blind',
        pumpHealthyOverride: isProtected,
      },
      vizState: { activeSpike, realBar, heldBar, isProtected },
    };
  }

  /* ---- 02: DATA PIPELINE (Nafis — Multi-Rate 12 Hz vs >100 Hz, Event-Time Watermark 3D Collector) ---- */
  if (problemId === 'data-pipeline') {
    const ov = evaluateOverviewState(wallT * 1.25);
    return {
      S: {
        ...ov.S,
        hood: 0.78,
        pump: 0.42,
        imuIso: 0.55,
        bktIso: 0.45,
        edgeIso: 0.65,
        pumpRpmScale: 1.0,
        pumpHealth: isSolution ? 'healthy' : 'warn',
        beaconMode: isSolution ? 'nominal' : 'panic',
      },
      cam: {
        // Wide elevated 3/4 framing both the full excavating machine AND the floating 3D W1-W3 Event-Time Windows above!
        az: 1.02 + Math.sin(wallT * 0.18) * 0.10,
        el: 0.25,
        dist: 17.6,
        tx: -0.25,
        ty: 2.58,
        tz: 1.25,
      },
      telemetry: {
        ...ov.telemetry,
        bar: clamp(ov.telemetry.bar + 28, 155, 280),
        cmsi: isSolution ? 46 : 68,
        isAnom: !isSolution,
      },
      simFx: {
        psSampleMode: 'normal',
        packetMode: isSolution ? 'aligned_watermark' : 'chaos',
        hmiMode: isSolution ? 'pipeline_ok' : 'pipeline_chaos',
        pumpHealthyOverride: isSolution,
      },
      vizState: {
        skewMs: isSolution ? 1.44 : 8.06,
        windowErrPct: isSolution ? 0.0 : 49.98,
        completenessPct: isSolution ? 93.84 : 78.4,
      },
    };
  }

  /* ---- 03: KABIN OPERATOR (Arifah — Blind Erratic Lever Guessing vs 3D Ghost Bucket Obedience) ---- */
  if (problemId === 'cabin-operator') {
    if (!isSolution) {
      // MASALAH: Dramatic rock slam (<100 ms spike) + operator blindly jerking levers back and forth in panic!
      const cyc = (wallT % 5.2) / 5.2;
      let boom, arm, bucket, rockHit, bar, bktDeg;
      if (cyc < 0.20) {
        // Fast steep slam down into hard rock!
        const f = ease(cyc / 0.20);
        boom = mix(0.28, -0.02, f);
        arm = mix(0.62, 0.34, f);
        bucket = mix(-0.35, -0.98, f);
        rockHit = f > 0.65 ? (f - 0.65) / 0.35 : 0;
        bar = mix(195, 348, rockHit);
        bktDeg = Math.round(mix(48, 78, f));
      } else {
        // Operator blindly jerks boom/bucket trying to escape alarm fatigue without guidance!
        const jerk = Math.sin((cyc - 0.20) * Math.PI * 6.0);
        const jerk2 = Math.cos((cyc - 0.20) * Math.PI * 4.0);
        boom = 0.04 + 0.09 * jerk;
        arm = 0.28 + 0.14 * jerk2;
        bucket = -0.96 - 0.12 * jerk; // oscillates dangerously steep 72°-84°!
        rockHit = 1.0;
        bar = clamp(332 + 20 * Math.abs(jerk) + 8 * Math.sin(wallT * 18), 318, 355);
        bktDeg = Math.round(77 + 5 * jerk);
      }

      return {
        S: {
          swing: 0.04 * Math.sin(wallT * 5.0),
          boom,
          arm,
          bucket,
          digLoad: 0.35,
          digAct: 1.0,
          trackV: 0,
          stress: 0.98,
          rock: rockHit,
          hood: 0,
          pump: 0,
          imuIso: 0,
          bktIso: 0.45,
          edgeIso: 0.96,
          expl: 0,
          pumpCavJitter: 0.7,
          pumpRpmScale: 1.3,
          pumpHealth: 'warn',
          beaconMode: 'panic',
        },
        cam: {
          // Front-left 3/4 view framing BOTH the Cab/Tablet/Cloud-Lag Beam AND the Bucket Protractor!
          az: 1.18 + Math.sin(wallT * 0.20) * 0.04,
          el: 0.20,
          dist: 13.6,
          tx: 0.22,
          ty: 2.38,
          tz: 2.35,
        },
        telemetry: {
          bar,
          cav: Math.round(124 + 22 * Math.abs(Math.sin(wallT * 4))),
          vib: clamp(2.45 + 0.45 * Math.abs(Math.sin(wallT * 11)), 2.2, 3.05),
          temp: 76.8,
          rpm: 1940,
          bkt: bktDeg,
          targetBkt: null,
          targetRpm: null,
          cmsi: 95,
          strata: 'HARD_ROCK',
          alpha: 1.48,
          isAnom: true,
        },
        simFx: {
          psSampleMode: 'normal',
          packetMode: 'normal',
          hmiMode: 'panic_cloud',
          pumpHealthyOverride: false,
        },
        vizState: {
          actualAngle: bktDeg,
          targetAngle: null,
          bar,
          rpm: 1940,
          latencyMs: Math.round(680 + 210 * Math.sin(wallT * 1.4)),
          settled: false,
        },
      };
    }

    // SOLUSI: Full 7.0s corrective showcase!
    // 0.00-0.18: Hits hard rock steeply (76°, 344 bar) -> 3D Green Ghost Bucket instantly appears at 50° (12.14ms)!
    // 0.18-0.56: Operator smoothly eases bucket & arm right into the 3D Green Ghost Bucket (76° -> 50°)!
    // 0.56-0.84: Butter-smooth safe curl & lift with pressure < 255 bar & Soft Chime!
    // 0.84-1.00: Smooth return for next demo cycle.
    const cyc = (wallT % 7.0) / 7.0;
    let progress = 0;
    let liftPhase = 0;
    if (cyc < 0.18) {
      progress = 0;
    } else if (cyc < 0.56) {
      progress = ease((cyc - 0.18) / 0.38);
    } else if (cyc < 0.84) {
      progress = 1;
      liftPhase = ease((cyc - 0.56) / 0.28);
    } else {
      const r = ease((cyc - 0.84) / 0.16);
      progress = 1 - r;
      liftPhase = 1 - r;
    }

    const targetAngle = 50;
    const actualAngle = Math.round(mix(76, targetAngle, progress));
    const rpm = Math.round(mix(1880, 1420, progress));
    const bar = clamp(mix(344, 244, progress) + 4 * Math.sin(wallT * 6.0) * (1 - progress * 0.75), 232, 350);
    const rockAmt = clamp(1.0 - progress * 0.94, 0.02, 1.0);
    const boom = mix(0.04, 0.20, progress) + liftPhase * 0.24;
    const arm = mix(0.32, -0.06, progress) - liftPhase * 0.25;
    const bucket = mix(-0.96, -0.44, progress);
    const settled = progress > 0.82;

    return {
      S: {
        swing: liftPhase * 0.18,
        boom,
        arm,
        bucket,
        digLoad: mix(0.35, 0.92, clamp(progress * 0.6 + liftPhase * 0.5, 0, 1)),
        digAct: mix(1.0, 0.25, progress) * (1 - liftPhase),
        trackV: 0,
        stress: mix(0.88, 0.38, progress),
        rock: rockAmt * (1 - liftPhase),
        hood: 0,
        pump: 0,
        imuIso: 0,
        bktIso: 0.45,
        edgeIso: 0.96,
        expl: 0,
        pumpCavJitter: 0,
        pumpRpmScale: mix(1.2, 0.85, progress),
        pumpHealth: 'healthy',
        beaconMode: settled ? 'chime' : 'nominal',
      },
      cam: {
        az: 1.18 + Math.sin(wallT * 0.20) * 0.04,
        el: 0.20,
        dist: 13.6,
        tx: 0.22,
        ty: 2.38,
        tz: 2.35,
      },
      telemetry: {
        bar,
        cav: Math.round(mix(74, 26, progress)),
        vib: clamp(mix(2.15, 0.68, progress), 0.58, 2.3),
        temp: 68.2,
        rpm,
        bkt: actualAngle,
        targetBkt: targetAngle,
        targetRpm: 1420,
        cmsi: Math.round(mix(84, 46, progress)),
        strata: progress < 0.5 ? 'HARD_ROCK' : 'HARD_CLAY',
        alpha: 0.32,
        isAnom: false,
      },
      simFx: {
        psSampleMode: 'fast_100hz',
        packetMode: 'fast_100hz',
        hmiMode: 'ghost_needle',
        pumpHealthyOverride: true,
        ghostActual: actualAngle,
        ghostTarget: targetAngle,
        ghostSettled: settled,
      },
      vizState: {
        actualAngle,
        targetAngle,
        bar,
        rpm,
        latencyMs: 12.14,
        settled,
        progress,
      },
    };
  }

  /* ---- 04: PUSAT ARMADA (Ahmad — Confounder Disentanglement & 3D CSP Gate + Mobile Workshop Rig) ---- */
  const isPumpFault = subCase === 'pump_fault';
  const loopPhase = (wallT % 7.5) / 7.5;

  if (!isPumpFault) {
    // KASUS A: Vigorous heavy HARD_ROCK digging cycle WHILE rear open pump stays visibly EMERALD GREEN & smooth!
    const cyc = (wallT % 4.6) / 4.6;
    const bite = cyc < 0.65 ? Math.sin((cyc / 0.65) * Math.PI) : 0;
    const bar = clamp(248 + bite * 92 + 9 * Math.sin(wallT * 12), 236, 344);
    return {
      S: {
        swing: 0,
        boom: mix(0.24, -0.02, bite),
        arm: mix(0.54, 0.08, bite),
        bucket: mix(0.18, -0.64, bite),
        digLoad: clamp(bite * 1.2, 0.15, 0.85),
        digAct: bite > 0.25 ? 1.0 : 0.2,
        trackV: 0,
        stress: 0.55 + bite * 0.36,
        rock: bite > 0.2 ? 0.95 : 0.25,
        hood: 1,
        pump: 0.90,
        imuIso: 0,
        bktIso: 0.32,
        edgeIso: 0,
        expl: 0,
        pumpCavJitter: 0,
        pumpRpmScale: 1.05,
        pumpHealth: 'healthy', // Visibly EMERALD GREEN!
        beaconMode: isSolution ? 'nominal' : 'panic',
      },
      cam: {
        // Right side 3/4 wide view: frames 3D Mobile Rig + CSP Gate (left), OPEN GREEN PUMP (center), & HARD-ROCK BUCKET (right)!
        az: -1.32 + Math.sin(wallT * 0.16) * 0.07,
        el: 0.31,
        dist: 17.8,
        tx: -1.45,
        ty: 1.95,
        tz: 0.85,
      },
      telemetry: {
        bar,
        cav: 24,
        vib: clamp(1.35 + bite * 1.15, 1.1, 2.6),
        temp: 67.4,
        rpm: Math.round(1560 + bite * 240),
        bkt: Math.round(mix(44, 72, bite)),
        cmsi: Math.round(58 + bite * 22),
        strata: 'HARD_ROCK',
        alpha: 0.28,
        isAnom: !isSolution,
      },
      simFx: {
        psSampleMode: 'fast_100hz',
        packetMode: isSolution ? 'fast_100hz' : 'normal',
        hmiMode: isSolution ? 'confounder_ok' : 'panic_cloud',
        pumpHealthyOverride: true,
      },
      vizState: {
        isPumpFault: false,
        loopPhase,
        bar,
        alpha: 0.28,
      },
    };
  }

  // KASUS B: REAL PUMP FAULT — Boom struggles sluggishly & droops while open rear pump shudders CRIMSON RED (α=2.45)!
  const droop = 0.5 + 0.5 * Math.sin(wallT * 1.8);
  const bar = clamp(245 + droop * 90 + 16 * Math.sin(wallT * 26), 218, 348);
  return {
    S: {
      swing: 0,
      boom: 0.18 - droop * 0.10 + 0.015 * Math.sin(wallT * 22), // sluggish hydraulic pressure loss droop!
      arm: -0.32 + droop * 0.14,
      bucket: -0.35 - droop * 0.10,
      digLoad: 0.55,
      digAct: 0,
      trackV: 0,
      stress: 0.94,
      rock: 0,
      hood: 1,
      pump: 0.98,
      imuIso: 0,
      bktIso: 0,
      edgeIso: 0.45,
      expl: 0,
      pumpCavJitter: 1.3,
      pumpRpmScale: 0.72 + 0.35 * Math.sin(wallT * 9.0), // erratic stuttering pump failure!
      pumpHealth: 'fault', // CRIMSON RED!
      beaconMode: isSolution ? 'chime' : 'panic',
    },
    cam: {
      // Frames 3D Mobile Rig + CSP Gate + Reflexion Arc + Failing Red Rear Pump!
      az: -1.48 + Math.sin(wallT * 0.18) * 0.08,
      el: 0.33,
      dist: 15.8,
      tx: -1.75,
      ty: 2.05,
      tz: -0.95,
    },
    telemetry: {
      bar,
      cav: 142,
      vib: 1.94,
      temp: 79.8,
      rpm: 1440,
      bkt: 48,
      cmsi: 92,
      strata: 'MEDIUM',
      alpha: 2.45,
      isAnom: true,
    },
    simFx: {
      psSampleMode: 'fast_100hz',
      packetMode: 'fast_100hz',
      hmiMode: isSolution ? 'csp_dispatch' : 'panic_cloud',
      pumpHealthyOverride: false,
    },
    vizState: {
      isPumpFault: true,
      loopPhase,
      bar,
      alpha: 2.45,
    },
  };
}

/* ---------- Dedicated 60fps Live Mini-Visualizers inside the Problem Card ---------- */
export function renderProblemVisualizer(canvasEl, problemId, isSolution, subCase, vizState, wallT) {
  if (!canvasEl || !vizState) return;
  const w = canvasEl.clientWidth;
  const h = canvasEl.clientHeight;
  if (!w || !h) return;

  const ctx = canvasEl.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
    canvasEl.width = Math.round(w * dpr);
    canvasEl.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Subtle dark inset card canvas background
  ctx.fillStyle = 'rgba(4, 6, 10, 0.72)';
  ctx.fillRect(0, 0, w, h);

  if (problemId === 'edge-iot') {
    drawEdgeIotViz(ctx, w, h, isSolution, wallT);
  } else if (problemId === 'data-pipeline') {
    drawPipelineViz(ctx, w, h, isSolution, wallT);
  } else if (problemId === 'cabin-operator') {
    drawGhostNeedleViz(ctx, w, h, isSolution, vizState, wallT);
  } else if (problemId === 'fleet-ops') {
    drawNeuroSymbolicViz(ctx, w, h, isSolution, vizState, wallT);
  }
}

/* M1 Visualizer: Static Snapshot Tiling (flat staircase missing 142Hz) vs 100 Hz Sliding Window */
function drawEdgeIotViz(ctx, w, h, isSolution, t) {
  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  [0.28, 0.58, 0.86].forEach(ry => {
    ctx.beginPath();
    ctx.moveTo(0, h * ry);
    ctx.lineTo(w, h * ry);
    ctx.stroke();
  });

  // QATR Threshold dashed line
  const thrY = h * 0.34;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = isSolution ? 'rgba(16, 185, 129, 0.65)' : 'rgba(255, 71, 87, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, thrY);
  ctx.lineTo(w, thrY);
  ctx.stroke();
  ctx.restore();

  // True 142 Hz cavitation signal (shown as ghost red line in Masalah, captured bright in Solusi)
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const tt = t - (1 - u) * 3.0;
    const burst = Math.max(0, Math.sin(tt * 2.2) - 0.25) / 0.75;
    const val = 0.28 + burst * 0.52 + burst * 0.16 * Math.sin(tt * 34);
    const x = u * w;
    const y = h * (0.90 - clamp(val, 0.05, 0.94) * 0.76);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.strokeStyle = isSolution ? '#22d3ee' : 'rgba(255, 71, 87, 0.42)';
  ctx.lineWidth = isSolution ? 2.0 : 1.25;
  ctx.stroke();

  if (!isSolution) {
    // Flat staircase Static Snapshot Tiling (1 sample every 2.5s!)
    ctx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const u = i / 96;
      const tt = t - (1 - u) * 3.0;
      const stepIdx = Math.floor(tt / 1.45);
      const val = 0.30 + 0.07 * Math.sin(stepIdx * 2.1);
      const x = u * w;
      const y = h * (0.90 - val * 0.76);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.strokeStyle = '#ff6b2c';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // Labels
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.fillStyle = isSolution ? '#6ee7b7' : '#ff9aa3';
  ctx.fillText(
    isSolution ? '100 HZ CAPTURE · QATR THRESHOLD OK' : 'TILING 0.4 HZ (DATAR) · 142 HZ LOLOS',
    8,
    13,
  );
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(isSolution ? 'INT8: 230.7 KB · 1.34 MS' : 'MERAH TIPIS = KAVITASI ASLI', 8, h - 7);
}

/* M2 Visualizer: Processing-Time Chaos (49.98% wrong window) vs Event-Time Watermark (0% error) */
function drawPipelineViz(ctx, w, h, isSolution, t) {
  const padX = 10;
  const topY = 22;
  const rowH = (h - 36) / 3;
  const cols = 4;
  const colW = (w - padX * 2) / cols;

  // Draw 4 time-window columns (1s buckets)
  for (let c = 0; c < cols; c++) {
    const x = padX + c * colW;
    ctx.strokeStyle = isSolution ? 'rgba(34, 211, 238, 0.22)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2, topY, colW - 4, h - topY - 16);
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.font = '500 8px "JetBrains Mono", monospace';
    ctx.fillText(`W${c + 1} (1s)`, x + 6, h - 5);
  }

  const rows = [
    { name: 'PS1 >100Hz', col: '#22d3ee', count: 5 },
    { name: 'IMU 100Hz', col: '#10b981', count: 4 },
    { name: 'OIL ~12Hz', col: '#f4b41a', count: 2 },
  ];

  const shift = (t * 0.55) % 1;
  rows.forEach((row, r) => {
    const cy = topY + rowH * r + rowH * 0.5;
    for (let c = 0; c < cols; c++) {
      for (let k = 0; k < row.count; k++) {
        const baseU = (c + (k + 0.5) / row.count - shift * 0.25 + cols) % cols;
        let px = padX + baseU * colW;
        let fill = row.col;
        let rDot = 3.2;

        if (!isSolution) {
          // Visual chaos: delay spillover, duplicates, and red corrupt dots
          const sig = (r * 17 + c * 7 + k * 13) % 7;
          if (sig === 0) {
            px += colW * 0.62; // late arrival into wrong bucket!
            fill = '#ff6b2c';
          } else if (sig === 1) {
            fill = '#ff4757'; // corrupt
            rDot = 3.8;
          } else if (sig === 2) {
            // duplicate twin
            ctx.fillStyle = '#f4b41a';
            ctx.beginPath();
            ctx.arc(Math.min(w - 14, px + 5), cy - 3, 2.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        px = clamp(px, padX + 6, w - padX - 6);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(px, cy, rDot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  // Watermark sweep line in Solution mode
  if (isSolution) {
    const wmX = padX + ((t * 0.35) % 1) * (w - padX * 2);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wmX, topY);
    ctx.lineTo(wmX, h - 16);
    ctx.stroke();
  }

  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.fillStyle = isSolution ? '#6ee7b7' : '#ff9aa3';
  ctx.fillText(
    isSolution ? 'EVENT-TIME WATERMARK 1S · 0% SALAH' : 'PROCESSING TIME · 49.98% SALAH JENDELA',
    8,
    13,
  );
}

/* M3 Visualizer: Arifah's Target Ghost Needle (White actual vs Green target) + Cloud vs Offline RTT */
function drawGhostNeedleViz(ctx, w, h, isSolution, viz, t) {
  const cx = w * 0.30;
  const cy = h * 0.84;
  const rad = Math.min(w * 0.24, h * 0.62);

  // Colored safety arc (10°..80° mapped across 180° -> 0°)
  const a2rad = deg => Math.PI - (clamp((deg - 10) / 70, 0, 1)) * Math.PI;

  const drawSeg = (d0, d1, col) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, a2rad(d0), a2rad(d1), false);
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.stroke();
  };
  drawSeg(10, 25, '#f97316');
  drawSeg(25, 62, '#10b981');
  drawSeg(62, 80, '#ff4757');

  // Target Ghost Needle (Green) — only in Solusi mode!
  if (isSolution && viz.targetAngle != null) {
    const gRad = a2rad(viz.targetAngle);
    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(gRad) * (rad + 4), cy - Math.sin(gRad) * (rad + 4));
    ctx.stroke();
    ctx.restore();
    // Green tip triangle
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(gRad) * (rad + 5), cy - Math.sin(gRad) * (rad + 5), 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // White Actual Bucket Needle
  const curRad = a2rad(viz.actualAngle);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(curRad) * (rad - 2), cy - Math.sin(curRad) * (rad - 2));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Right side live readout inside canvas
  const rx = w * 0.56;
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.fillStyle = isSolution ? '#6ee7b7' : '#ff9aa3';
  ctx.fillText(isSolution ? 'TARGET GHOST NEEDLE' : 'CLOUD ALARM PANIK', rx, 16);

  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(
    isSolution ? `${viz.actualAngle}° → ${viz.targetAngle}°` : `${viz.actualAngle}° (NO GUIDE)`,
    rx,
    35,
  );

  ctx.font = '500 9px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText(`TEKANAN: ${Math.round(viz.bar)} BAR`, rx, 51);
  ctx.fillStyle = isSolution ? '#22d3ee' : '#ff6b2c';
  const blink = !isSolution && Math.sin(t * 9) > 0;
  ctx.fillText(
    isSolution
      ? `OFFLINE: 12.14 MS · ${viz.settled ? 'AMAN ✓' : 'KOREKSI...'}`
      : `CLOUD RTT: ${viz.latencyMs} MS ${blink ? '●' : ''}`,
    rx,
    66,
  );
}

/* M4 Visualizer: Confounder Disentanglement & Non-Leaking CSP Verifier + Reflexion Loop */
function drawNeuroSymbolicViz(ctx, w, h, isSolution, viz, t) {
  const nodes = viz.isPumpFault
    ? ['ONNX AE', 'QWEN3-4B', 'CSP AUDIT', 'SAP + RIG']
    : ['ONNX STRATA', 'ONNX AE', 'CSP CHECK', 'KEPUTUSAN'];

  const pad = 10;
  const gap = 8;
  const boxW = (w - pad * 2 - gap * 3) / 4;
  const boxY = 26;
  const boxH = 26;

  // Reflexion animation step for Fault + Solution
  const step = Math.floor(viz.loopPhase * 3); // 0 = R1 reject, 1 = R2 fix, 2 = PASS

  nodes.forEach((lbl, i) => {
    const x = pad + i * (boxW + gap);
    let border = 'rgba(255,255,255,0.22)';
    let bg = 'rgba(255,255,255,0.05)';
    let txtCol = '#e2e8f0';

    if (!isSolution) {
      if (i >= 2) {
        border = '#ff4757';
        bg = 'rgba(255, 71, 87, 0.18)';
        txtCol = '#ff9aa3';
      } else if (i === 1 && !viz.isPumpFault) {
        border = '#10b981';
        bg = 'rgba(16, 185, 129, 0.14)';
      }
    } else if (!viz.isPumpFault) {
      border = i === 0 ? '#f4b41a' : '#10b981';
      bg = i === 0 ? 'rgba(244, 180, 26, 0.14)' : 'rgba(16, 185, 129, 0.16)';
      txtCol = i === 0 ? '#fde68a' : '#6ee7b7';
    } else {
      // Pump fault + Solution: animated Reflexion loop!
      if (i === 2 && step === 0) {
        border = '#ff6b2c';
        bg = 'rgba(255, 107, 44, 0.22)';
        txtCol = '#ffb18f';
      } else if (i === 3 && step < 2) {
        border = 'rgba(255,255,255,0.2)';
      } else {
        border = '#10b981';
        bg = 'rgba(16, 185, 129, 0.16)';
        txtCol = '#6ee7b7';
      }
    }

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.2;
    ctx.fillRect(x, boxY, boxW, boxH);
    ctx.strokeRect(x, boxY, boxW, boxH);

    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillStyle = txtCol;
    ctx.textAlign = 'center';
    ctx.fillText(lbl, x + boxW * 0.5, boxY + 16);

    if (i < 3) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(x + boxW + 1, boxY + boxH * 0.5);
      ctx.lineTo(x + boxW + gap - 1, boxY + boxH * 0.5);
      ctx.stroke();
    }
  });
  ctx.textAlign = 'left';

  // Reflexion feedback arc in Fault + Solution
  if (isSolution && viz.isPumpFault && step <= 1) {
    const xFrom = pad + 2 * (boxW + gap) + boxW * 0.5;
    const xTo = pad + 1 * (boxW + gap) + boxW * 0.5;
    ctx.strokeStyle = '#ff6b2c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(xFrom, boxY);
    ctx.quadraticCurveTo((xFrom + xTo) * 0.5, boxY - 12, xTo, boxY);
    ctx.stroke();
  }

  // Top & Bottom status lines
  ctx.font = '600 9px "JetBrains Mono", monospace';
  if (!isSolution) {
    ctx.fillStyle = '#ff9aa3';
    ctx.fillText(
      viz.isPumpFault ? 'LLM 1-ARAH: STOK SAP=0 / RUL DILANGGAR!' : 'LLM LANGSUNG: 100% SALAH KIRIM MEKANIK!',
      8,
      14,
    );
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(
      viz.isPumpFault ? 'PELANGGARAN ATURAN: 49.6%' : 'POMPA SEHAT (α=0.28) TAPI TETAP DISPATCH',
      8,
      h - 7,
    );
  } else if (!viz.isPumpFault) {
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('CONFOUNDER TERPISAH · BATU KERAS SEHAT', 8, 14);
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('ONNX 0.783 MS · POMPA α=0.28 → 0% SALAH KIRIM', 8, h - 7);
  } else {
    ctx.fillStyle = step === 2 ? '#6ee7b7' : '#ffb18f';
    const msg =
      step === 0
        ? 'REFLEXION R1: CSP TEGUR STOK PART UTAMA = 0'
        : step === 1
          ? 'REFLEXION R2: PILIH OEM SUBSTITUTE + CEK RUL'
          : 'CSP VERIFIER PASS · WO VALID (0% PELANGGARAN)';
    ctx.fillText(msg, 8, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    const pulse = 0.6 + 0.4 * Math.sin(t * 6);
    ctx.fillStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
    ctx.fillText('SMART PRESERVATION · FAIL-SAFE READY', 8, h - 7);
  }
}
