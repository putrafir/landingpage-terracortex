import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DUR,
  TR,
  SECT,
  clamp,
  sample,
  secAt,
  pressureBar,
  cavitationHz,
  vibrationG,
  oilTempC,
  engineRpm,
  bucketAngleDeg,
  cmsiScore,
  soilStrataLabel,
} from './timeline.js';
import { createMaterials, buildProceduralExcavator } from './excavator.js';
import { buildTerraCortexSensors } from './sensors.js';
import { createHybridGlbManager } from './glb-loader.js';
import { SENSOR_CATALOG, SECTION_COMPONENTS, getSensorById } from './sensor-catalog.js';
import { createComponentStudio } from './component-studio.js';
import {
  PROBLEM_ORDER,
  PROBLEM_SCENARIOS,
  evaluateProblemScenario,
  renderProblemVisualizer,
} from './problem-scenarios.js';
import { buildProblemFx } from './problem-fx.js';
import { createSlide3Stage } from './slide3-stage.js';

const $ = id => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Three.js Renderer & Luxury Automotive-Studio Lighting ---------- */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.78;

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 140);

// Dramatic overhead studio softbox key light (high contrast highlights like Roadster 3D)
const overheadKey = new THREE.DirectionalLight(0xffffff, 2.9);
overheadKey.position.set(5, 16, 7);
overheadKey.castShadow = true;
overheadKey.shadow.mapSize.set(2048, 2048);
Object.assign(overheadKey.shadow.camera, {
  left: -9.5,
  right: 9.5,
  top: 9.5,
  bottom: -9.5,
  near: 1,
  far: 45,
});
overheadKey.shadow.bias = -0.0005;
overheadKey.shadow.normalBias = 0.025;
overheadKey.shadow.radius = 4;
scene.add(overheadKey, overheadKey.target);

// Cool silver-white studio edge rim lights to carve the black steel & chrome silhouette
const rimBackLeft = new THREE.DirectionalLight(0xdce8f8, 1.55);
rimBackLeft.position.set(-10, 6.5, -8);
scene.add(rimBackLeft);

const rimRight = new THREE.DirectionalLight(0x9ec5f0, 0.95);
rimRight.position.set(11, 3.5, -5);
scene.add(rimRight);

// Subtle reactive amber bounce glow beneath bucket/chassis during high stress
const reactiveGlow = new THREE.PointLight(0xff6b2c, 0.4, 14);
reactiveGlow.position.set(1.2, 1.2, 4.2);
scene.add(reactiveGlow);

/* ---------- Build Studio XCMG XE4000 + 6 TerraCortex Sensors + Hybrid GLB ---------- */
const mats = createMaterials();
const excavator = buildProceduralExcavator(mats);
scene.add(excavator.root);

const sensors = buildTerraCortexSensors(mats, {
  hydraulicCore: excavator.parts.hydraulicCore,
  oilTank: excavator.parts.oilTankGroup,
  boom: excavator.parts.boomPivot,
  bucket: excavator.parts.bucketPivot,
  cab: excavator.parts.cab,
  teethTip: excavator.parts.teethTip,
});
scene.add(sensors.stage);
scene.add(sensors.packets);

const problemFx = buildProblemFx(mats, excavator.parts, sensors.anchors);
scene.add(problemFx.root);

const glbManager = createHybridGlbManager(scene, excavator.root);
const componentStudio = createComponentStudio();

/* ---------- 3D Callout Labels (Minimal Laser Leader Lines) ---------- */
const LABELS = {
  alert: [
    ['psArray', 'PS1–PS4 OVERLOAD', '348 BAR · CAVITATION 142 HZ', -24, -10],
    ['imuNode', 'MPU6050 IMPACT', '2.45 G · HARD ROCK STRATA', 14, -12],
    ['bktTeeth', 'STRATA CLASSIFIER', '1D-CNN+BiLSTM · HARD_ROCK', -22, 10],
  ],
  hydraulic: [
    ['psArray', 'PS1–PS4 TRANSDUCERS', '100 HZ · 120–350 BAR ARRAY', -22, -11],
    ['pumpCore', 'AXIAL-PISTON PUMP', '1D-CONV AE · AUC 0.8514', -24, 2],
    ['oilTemp', 'NTC OIL MANIFOLD', 'THERMAL MONITOR · 61–79 °C', -20, 12],
  ],
  imu: [
    ['imuNode', 'MPU6050 6-AXIS IMU', 'BOOM VIBRATION & STICK-SLIP', -22, -10],
    ['boomCyl', 'TWIN BOOM CYLINDERS', 'DUAL TELEMETRY LOAD FEEDBACK', -24, 5],
  ],
  bucket: [
    ['bktEncoder', 'BUCKET ROTARY ENCODER', '30°–85° LIVE DIGGING ANGLE', -22, -9],
    ['bktTeeth', 'SOIL STRATA SENSING', 'SOFT · MEDIUM · CLAY · ROCK', -22, 8],
  ],
  edge: [
    ['espEdge', 'ESP32 DEVKIT C V4', 'MQTT + SAE J1939 CAN-BUS EDGE', -22, -9],
    ['cabHmi', 'IN-CAB HMI & OLED', 'SSD1306 · BUZZER · WARNING LED', -22, 7],
  ],
  all: [
    ['pumpCore', 'HYDRAULIC PUMP CORE', 'PS1–PS4 + ACCUMULATOR + VALVE', -22, -13],
    ['imuNode', 'MPU6050 IMU NODE', '6-AXIS BOOM VIBRATION', 8, -14],
    ['espEdge', 'ESP32 EDGE & HMI', 'MQTT + J1939 + TABLET', -22, 10],
    ['bktEncoder', 'BUCKET & STRATA', '1D-CNN+BiLSTM · 99.45% ACC', 8, 12],
  ],
};

const tagWrap = $('tags');
const leaders = $('leaders');
const MAXT = 4;
const tagEl = [];
for (let i = 0; i < MAXT; i++) {
  const d = document.createElement('div');
  d.className = 'tag';
  d.style.opacity = '0';
  tagWrap.append(d);
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('r', '2.8');
  leaders.append(l, c);
  tagEl.push({ d, l, c, key: '' });
}

/* ---------- Static Pro HUD & Bottom Dock Scaffolding ---------- */
for (let i = 0; i < 40; i++) $('loadbar').append(document.createElement('i'));

const SENSOR_ROWS = ['PS1 BOOM', 'PS2 ARM', 'PS3 MAIN', 'PS4 ACCUM', 'MPU6050', 'NTC OIL', 'ENG RPM', 'BKT ANG'];
const senEls = SENSOR_ROWS.map(name => {
  const d = document.createElement('div');
  d.className = 'senrow';
  d.innerHTML = `<span>${name}</span><u><i></i></u><s></s>`;
  $('sensors').append(d);
  return { d, i: d.querySelector('i'), s: d.querySelector('s') };
});

const SUBS = [
  ['PS1–PS4 ARRAY', '100 HZ · 4-CH HYDRAULIC', 'LIVE', 'INSPECT'],
  ['MPU6050 IMU', '6-AXIS · STICK-SLIP VIB', 'TRACKING', 'ISOLATED'],
  ['1D-CNN + BiLSTM', 'STRATA · 99.45% ACC', '0.19 MS', 'SCANNING'],
  ['ESP32 + J1939', 'MQTT · OLED + BUZZER', 'STREAM', 'OPEN'],
  ['1D-CONV AE', 'ANOMALY · AUC 0.8514', '0.16 MS', 'ALERT'],
  ['LANGGRAPH OPS', 'DTC · SAP MM · DISPATCH', 'STANDBY', 'ACTIVE'],
];
const subEls = SUBS.map((s, i) => {
  const d = document.createElement('div');
  d.className = 'sub';
  d.innerHTML = `<span class="n">0${i + 1}</span><span>${s[0]}<i>${s[1]}</i></span><span class="ctag"></span>`;
  $('subs').append(d);
  return { d, tag: d.querySelector('.ctag') };
});

const ASM = {
  HERO: 0.05,
  HYDRAULIC: 7.35,
  'BOOM IMU': 10.40,
  BUCKET: 13.30,
  'ESP32 EDGE': 16.05,
};
const DOCK_LABELS = {
  HERO: 'Hero',
  HYDRAULIC: 'Hydraulic',
  'BOOM IMU': 'IMU',
  BUCKET: 'Bucket',
  'ESP32 EDGE': 'ESP32',
};
const asmEls = {};
const disEls = {};

for (const k in ASM) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = DOCK_LABELS[k];
  b.onclick = () => (k === 'HERO' ? resumeTour(ASM.HERO) : focusSensorAt(ASM[k]));
  $('asm').append(b);
  asmEls[k] = b;
}

// Add an Exploded tab directly to the sleek bottom dock
const explodeTab = document.createElement('button');
explodeTab.type = 'button';
explodeTab.textContent = 'Exploded';
explodeTab.onclick = () => focusSensorAt(19.25);
$('asm').append(explodeTab);

/* ---------- Hero Mode State (Default: Pure Hardware Mode; Saved Q&A Upgrade Demo on demand) ---------- */
let simMode = 'hardware'; // 'hardware' (default Slide 1) | 'problems' (saved Q&A Upgrade TA demo)
let activeProblemId = null;
let problemIsSolution = false;
let problemSubCase = 'rock_healthy';
let simClock = 0;
let activeSimFx = null;
let activeVizState = null;

const problemTabEls = {};
{
  const ovBtn = document.createElement('button');
  ovBtn.type = 'button';
  ovBtn.dataset.problem = '';
  ovBtn.textContent = 'Overview';
  ovBtn.className = 'on';
  ovBtn.onclick = () => selectProblem(null);
  $('problemTabs').append(ovBtn);
  problemTabEls[''] = ovBtn;

  PROBLEM_ORDER.forEach(pid => {
    const cfg = PROBLEM_SCENARIOS[pid];
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.problem = pid;
    b.innerHTML = `<span class="pt-dot" aria-hidden="true"></span>${cfg.tabLabel}`;
    b.onclick = () => selectProblem(pid);
    $('problemTabs').append(b);
    problemTabEls[pid] = b;
  });
}

function setDockMode(mode) {
  simMode = mode === 'problems' ? 'problems' : 'hardware';
  const isProb = simMode === 'problems';
  $('dockShell').classList.toggle('mode-problems', isProb);
  $('dockModeSwitch').hidden = !isProb;
  $('qaDemoBanner').hidden = !isProb;
  $('problemTabs').hidden = !isProb;
  $('asm').hidden = isProb;
  $('dockMeta').hidden = isProb;
  $('rail').hidden = isProb;

  [...$('dockModeSwitch').children].forEach(btn => {
    btn.classList.toggle('on', btn.dataset.dockMode === simMode);
  });

  for (const k in manual) delete manual[k];
  manSec = null;

  if (isProb) {
    lockedOnSensor = false;
    $('inspectorCard').classList.remove('show');
    syncProblemCardUI();
  } else {
    activeProblemId = null;
    $('problemCard').classList.remove('show');
    document.body.classList.remove('problem-active', 'sim-solution', 'sim-problem');
  }
}

function openQaUpgradeDemo(problemId) {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setDockMode('problems');
  selectProblem(problemId || PROBLEM_ORDER[0], true);
}

function exitQaUpgradeDemo() {
  setDockMode('hardware');
  resumeTour(ASM.HERO);
}

function syncProblemCardUI() {
  for (const key in problemTabEls) {
    const el = problemTabEls[key];
    const isOn = (key === '' && !activeProblemId) || key === activeProblemId;
    el.classList.toggle('on', isOn);
    el.classList.toggle('is-sol', isOn && problemIsSolution);
  }

  const card = $('problemCard');
  const isProbActive = simMode === 'problems' && !!activeProblemId;
  document.body.classList.toggle('problem-active', isProbActive);
  document.body.classList.toggle('sim-solution', isProbActive && problemIsSolution);
  document.body.classList.toggle('sim-problem', isProbActive && !problemIsSolution);

  if (!isProbActive) {
    card.classList.remove('show', 'is-solution');
    return;
  }

  const cfg = PROBLEM_SCENARIOS[activeProblemId];
  const block = problemIsSolution ? cfg.solution : cfg.problem;
  const idx = PROBLEM_ORDER.indexOf(activeProblemId);
  const prevCfg = PROBLEM_SCENARIOS[PROBLEM_ORDER[(idx - 1 + PROBLEM_ORDER.length) % PROBLEM_ORDER.length]];
  const nextCfg = PROBLEM_SCENARIOS[PROBLEM_ORDER[(idx + 1) % PROBLEM_ORDER.length]];

  card.classList.add('show');
  card.classList.toggle('is-solution', problemIsSolution);

  $('pcKicker').textContent = cfg.kicker;
  $('pcOwner').textContent = cfg.owner;
  $('pcTitle').textContent = cfg.title;

  let summaryText = block.summary;
  if (activeProblemId === 'fleet-ops' && problemSubCase === 'pump_fault') {
    summaryText = problemIsSolution
      ? 'Anomali pompa asli (α_t = 2,45) terdeteksi 1D-Conv AE. Agen Qwen3-4B yang diaudit Non-Leaking CSP Verifier + Reflexion Loop otomatis mengganti part kosong ke OEM Substitute SAP dan menjadwalkan Mobile Rig dalam batas RUL (0% pelanggaran).'
      : 'Saat pompa benar-benar rusak (α_t = 2,45), agen LLM satu arah tanpa pemeriksa aturan logika sering memilih suku cadang berstok nol di SAP atau menjadwalkan servis melewati sisa umur pakai komponen (49,6% melanggar aturan).';
  }
  $('pcSummary').textContent = summaryText;

  // Toggle Problem vs Solution buttons
  [...$('pcStateToggle').children].forEach(btn => {
    const isThis = (btn.dataset.state === 'solution') === problemIsSolution;
    btn.classList.toggle('on', isThis);
    btn.classList.toggle('is-problem', btn.dataset.state === 'problem');
    btn.classList.toggle('is-solution', btn.dataset.state === 'solution');
    btn.setAttribute('aria-selected', isThis ? 'true' : 'false');
  });

  // Optional M4 sub-case bar (Batu Keras Sehat vs Pompa Rusak Asli)
  const subBar = $('pcSubCaseBar');
  subBar.hidden = !cfg.hasSubCases;
  if (cfg.hasSubCases) {
    subBar.querySelectorAll('button[data-sub]').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.sub === problemSubCase);
    });
  }

  // 3 KPI metrics
  const mIds = [
    ['pcM1Label', 'pcM1Val'],
    ['pcM2Label', 'pcM2Val'],
    ['pcM3Label', 'pcM3Val'],
  ];
  block.metrics.forEach((m, i) => {
    $(mIds[i][0]).textContent = m.label;
    const valEl = $(mIds[i][1]);
    valEl.textContent = m.value;
    valEl.className = `tone-${m.tone}`;
  });

  $('pcPrevBtn').textContent = `← ${prevCfg.num} ${prevCfg.shortName}`;
  $('pcNextBtn').textContent = `${nextCfg.num} ${nextCfg.shortName} →`;
}

function selectProblem(id, resetToProblem = true) {
  if (simMode !== 'problems') setDockMode('problems');
  activeProblemId = id && id in PROBLEM_SCENARIOS ? id : null;
  if (resetToProblem) {
    problemIsSolution = false;
    if (activeProblemId === 'fleet-ops') problemSubCase = 'rock_healthy';
  }
  orbitX *= 0.12;
  orbitY *= 0.12;
  playing = true;
  updatePlayIcon();
  syncProblemCardUI();
}

function cycleNextProblem() {
  if (!activeProblemId) {
    selectProblem(PROBLEM_ORDER[0], true);
    return;
  }
  const idx = PROBLEM_ORDER.indexOf(activeProblemId);
  selectProblem(PROBLEM_ORDER[(idx + 1) % PROBLEM_ORDER.length], true);
}

function cyclePrevProblem() {
  if (!activeProblemId) {
    selectProblem(PROBLEM_ORDER[PROBLEM_ORDER.length - 1], true);
    return;
  }
  const idx = PROBLEM_ORDER.indexOf(activeProblemId);
  selectProblem(PROBLEM_ORDER[(idx - 1 + PROBLEM_ORDER.length) % PROBLEM_ORDER.length], true);
}

$('dockModeSwitch').addEventListener('click', e => {
  const btn = e.target.closest('button[data-dock-mode]');
  if (!btn) return;
  setDockMode(btn.dataset.dockMode);
});

$('pcStateToggle').addEventListener('click', e => {
  const btn = e.target.closest('button[data-state]');
  if (!btn) return;
  problemIsSolution = btn.dataset.state === 'solution';
  syncProblemCardUI();
});

$('pcSubCaseBar').addEventListener('click', e => {
  const btn = e.target.closest('button[data-sub]');
  if (!btn) return;
  problemSubCase = btn.dataset.sub;
  syncProblemCardUI();
});

$('pcCloseBtn').onclick = () => exitQaUpgradeDemo();
$('qaExitBtn').onclick = () => exitQaUpgradeDemo();
$('pcPrevBtn').onclick = () => cyclePrevProblem();
$('pcNextBtn').onclick = () => cycleNextProblem();

document.querySelectorAll('button[data-qa-demo]').forEach(btn => {
  btn.addEventListener('click', () => openQaUpgradeDemo(btn.dataset.qaDemo));
});

const manual = {};
let manSec = null;
let lastSec = null;
const flag = k => {
  if (k in manual) return manual[k];
  const s = lastSec || SECT[0];
  return k === 'LABELS' ? !!s.lab : (s.on || []).includes(k);
};

for (const k of ['LABELS', 'EXPLODED', 'DATA FLOW', 'TURNTABLE']) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = k;
  b.onclick = () => {
    manual[k] = !flag(k);
    manSec = lastSec;
  };
  $('dis').append(b);
  disEls[k] = b;
}

// Timeline tick marks along dock progress rail
SECT.forEach((s, i) => {
  if (!i || s.t === 21.2) return;
  const e = document.createElement('em');
  e.style.left = `${(s.t / DUR) * 100}%`;
  $('rail').append(e);
});

/* ---------- Top Nav (Fixed Scroll-Spy), Hero CTA & HUD Switch Wiring ---------- */
const hudToggle = $('hudToggle');
if (!('switch' in HTMLInputElement.prototype)) {
  hudToggle.setAttribute('role', 'switch');
}
hudToggle.addEventListener('change', () => {
  document.body.classList.toggle('pro-hud', hudToggle.checked);
  hudToggle.setAttribute('aria-checked', hudToggle.checked ? 'true' : 'false');
  if (hudToggle.checked && !heroVisible) {
    $('heroSection')?.scrollIntoView({ behavior: 'smooth' });
  }
});

const SLIDE_IDS = [
  'heroSection',
  'achievementSection',
  'problem3dSection',
  'goalSection',
  'archSection',
  'upgradeSection',
];
let currentSlideIdx = 0;

const topnav = $('topnav');
const navSectionLinks = [...document.querySelectorAll('.nav-link[data-nav]')];
const setActiveNav = id => {
  const mapped = id === 'teamSection' ? 'sensorsSection' : id;
  navSectionLinks.forEach(link => link.classList.toggle('on', link.dataset.nav === mapped));
  const sIdx = SLIDE_IDS.indexOf(id);
  if (sIdx >= 0) {
    currentSlideIdx = sIdx;
    if ($('slideCounter')) $('slideCounter').textContent = `0${sIdx + 1} / 06`;
  } else if ($('slideCounter')) {
    $('slideCounter').textContent = 'LAMPIRAN';
  }
};

function goToSlide(idx) {
  const targetIdx = clamp(idx, 0, SLIDE_IDS.length - 1);
  currentSlideIdx = targetIdx;
  const targetId = SLIDE_IDS[targetIdx];
  setActiveNav(targetId);
  if (targetId === 'heroSection') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    $(targetId)?.scrollIntoView({ behavior: 'smooth' });
  }
}

$('prevSlideBtn')?.addEventListener('click', () => goToSlide(currentSlideIdx - 1));
$('nextSlideBtn')?.addEventListener('click', () => goToSlide(currentSlideIdx + 1));

navSectionLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const targetId = link.dataset.nav;
    setActiveNav(targetId);
    if (targetId === 'heroSection') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      $(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

addEventListener('scroll', () => {
  if (topnav) topnav.classList.toggle('scrolled', scrollY > 36);
}, { passive: true });

if ('IntersectionObserver' in window) {
  const secObs = new IntersectionObserver(
    entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActiveNav(visible[0].target.id);
    },
    { threshold: [0.2, 0.45], rootMargin: '-15% 0px -45% 0px' },
  );
  [...SLIDE_IDS, 'sensorsSection', 'teamSection'].forEach(id => {
    const el = $(id);
    if (el) secObs.observe(el);
  });
}

/* ---------- Slide 2 Lightbox, Slide 3 Dual-Excavator 3D Stage, Slide 4 & 5 Spotlights ---------- */
const photoLightbox = $('photoLightbox');
if (photoLightbox) {
  const openLb = card => {
    $('lbImg').src = card.dataset.lightbox;
    $('lbImg').alt = card.dataset.caption || '';
    $('lbCaption').textContent = card.dataset.caption || '';
    photoLightbox.showModal();
  };
  document.querySelectorAll('[data-lightbox]').forEach(card => {
    card.addEventListener('click', () => openLb(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLb(card);
      }
    });
  });
  $('lbCloseBtn')?.addEventListener('click', () => photoLightbox.close());
}

const slide3Stage = createSlide3Stage($('slide3Canvas'));
let slide3Visible = false;
if ('IntersectionObserver' in window && $('problem3dSection')) {
  new IntersectionObserver(
    entries => {
      slide3Visible = entries[0]?.isIntersecting ?? false;
      slide3Stage.setVisible(slide3Visible);
    },
    { rootMargin: '120px 0px', threshold: 0.02 },
  ).observe($('problem3dSection'));
}

const HOUR_PRESETS = {
  250: {
    fatA: 9, lblA: '9% · SANGAT RINGAN',
    fatB: 38, lblB: '38% · BEBAN BERAT',
    note: 'Baru 250 jam: Unit B di batu keras sudah 4× lebih lelah dibanding Unit A!',
  },
  500: {
    fatA: 18, lblA: '18% · RINGAN',
    fatB: 74, lblB: '74% · KRITIS',
    note: 'Di 500 jam: Unit A masih segar (over-maintenance), Unit B sudah kritis!',
  },
  1000: {
    fatA: 36, lblA: '36% · NORMAL',
    fatB: 100, lblB: '100% · RISIKO BREAKDOWN',
    note: 'Di 1.000 jam: Unit B melewati batas fatigue jauh sebelum jadwal servis besar!',
  },
  2000: {
    fatA: 68, lblA: '68% · LAYAK SERVIS',
    fatB: 100, lblB: '100% · OVERDUE BERAT',
    note: 'Jadwal kaku 2.000 jam menyamakan dua unit dengan tingkat kerusakan kontras!',
  },
};

function setSlide3Hours(h) {
  const cfg = HOUR_PRESETS[h] || HOUR_PRESETS[500];
  const fmtH = h >= 1000 ? `${(h / 1000).toFixed(0)}.000 JAM` : `${h} JAM`;
  slide3Stage.setHours(h);
  document.querySelectorAll('[data-s3-hours]').forEach(el => { el.textContent = fmtH; });
  if ($('s3VsHours')) $('s3VsHours').textContent = `${fmtH} = ${fmtH}`;
  if ($('s3FatigueAVal')) $('s3FatigueAVal').textContent = cfg.lblA;
  if ($('s3FatigueABar')) $('s3FatigueABar').style.width = `${cfg.fatA}%`;
  if ($('s3FatigueBVal')) $('s3FatigueBVal').textContent = cfg.lblB;
  if ($('s3FatigueBBar')) $('s3FatigueBBar').style.width = `${cfg.fatB}%`;
  if ($('s3ScheduleNote')) $('s3ScheduleNote').textContent = cfg.note;
  $('s3HourBtns')?.querySelectorAll('button').forEach(b => b.classList.toggle('on', Number(b.dataset.hours) === h));
}

$('s3HourBtns')?.addEventListener('click', e => {
  const btn = e.target.closest('button[data-hours]');
  if (btn) setSlide3Hours(Number(btn.dataset.hours));
});

$('s3Tabs')?.addEventListener('click', e => {
  const btn = e.target.closest('button[data-s3-tab]');
  if (!btn) return;
  const tab = btn.dataset.s3Tab;
  slide3Stage.setTab(tab);
  $('s3Tabs').querySelectorAll('button').forEach(b => {
    const on = b === btn;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('s3ParadoxHud').hidden = tab !== 'paradox';
  $('s3FragHud').hidden = tab !== 'fragmented';
  $('s3Caption').innerHTML =
    tab === 'paradox'
      ? 'Perawatan ekskavator umumnya masih memakai jadwal kaku berbasis <b>jam operasional</b> (250 / 500 / 1.000 / 2.000 jam). Padahal dua unit dengan jam kerja sama persis mengalami tingkat kelelahan mesin yang jauh berbeda antara menggali <b>tanah lunak</b> dan menghantam <b>batuan keras</b>.'
      : 'Alat berat modern sudah memiliki banyak sensor bawaan seperti <b>Komatsu Komtrax Plus</b> dan <b>Hitachi ConSite Mine</b>, tetapi datanya masih terpecah sebagai angka pemantauan pasif—belum disatukan menjadi konteks stres (<b>CMSI</b>) bagi <b>operator, manajer armada, dan tim pemeliharaan</b>.';
});

$('s3UnifiedToggle')?.addEventListener('click', e => {
  const btn = e.target.closest('button[data-unified]');
  if (!btn) return;
  const isUni = btn.dataset.unified === 'true';
  slide3Stage.setUnified(isUni);
  $('s3FragHud').classList.toggle('is-unified', isUni);
  $('s3UnifiedToggle').querySelectorAll('button').forEach(b => {
    const on = b === btn;
    b.classList.toggle('on', on);
    b.classList.toggle('is-problem', b.dataset.unified === 'false');
    b.classList.toggle('is-solution', b.dataset.unified === 'true');
  });
  $('s3StakeStack')?.querySelectorAll('p[data-passive]').forEach(p => {
    p.textContent = isUni ? p.dataset.unified : p.dataset.passive;
  });
});

// Slide 4 & Slide 5 interactive spotlight click
$('goalUsers')?.addEventListener('click', e => {
  const card = e.target.closest('.goal-user-card');
  if (!card) return;
  $('goalUsers').querySelectorAll('.goal-user-card').forEach(c => c.classList.toggle('on', c === card));
});

$('archFlow')?.addEventListener('click', e => {
  const stage = e.target.closest('.arch-stage');
  if (!stage) return;
  $('archFlow').querySelectorAll('.arch-stage').forEach(s => s.classList.toggle('on', s === stage));
});

function cycleNextSensor() {
  const sec = lastSec || SECT[0];
  if (sec.b === 'HERO') focusSensorAt(ASM.HYDRAULIC);
  else if (sec.b === 'HYDRAULIC') focusSensorAt(ASM['BOOM IMU']);
  else if (sec.b === 'BOOM IMU') focusSensorAt(ASM.BUCKET);
  else if (sec.b === 'BUCKET') focusSensorAt(ASM['ESP32 EDGE']);
  else focusSensorAt(ASM.HYDRAULIC);
}

$('heroCta').onclick = () => {
  if (simMode === 'problems') {
    cycleNextProblem();
  } else {
    cycleNextSensor();
  }
};
$('heroExplodeCta').onclick = () => {
  const isExpl = simMode === 'hardware' && (flag('EXPLODED') || (lastSec && lastSec.det));
  if (isExpl) {
    resumeTour(ASM.HERO);
  } else {
    setDockMode('hardware');
    focusSensorAt(19.25);
  }
};
$('insCloseBtn').onclick = () => resumeTour(ASM.HERO);
$('insResumeBtn').onclick = () => resumeTour();
$('insDetailBtn').onclick = () => {
  const sec = lastSec || SECT[0];
  const ids = SECTION_COMPONENTS[sec.b || 'ALL'] || ['ps-array'];
  openSensorDetail(ids[0]);
};

/* ---------- Section 2: 7-Card Sensor Grid (Live 3D Studio Previews) + Fullscreen SPA Detail View ---------- */
let activeFilter = 'ALL';
let activeDetailId = null;
let heroVisible = true;
let cardPreviews = [];
let cardObserver = null;

if ('IntersectionObserver' in window) {
  const heroEl = $('heroSection');
  if (heroEl) {
    new IntersectionObserver(
      entries => {
        heroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    ).observe(heroEl);
  }
}

function attachPreviewDrag(canvasEl, state) {
  canvasEl.addEventListener('pointerdown', e => {
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvasEl.setPointerCapture(e.pointerId);
  });
  canvasEl.addEventListener('pointermove', e => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.yaw += dx * 0.012;
    state.pitch = clamp(state.pitch + dy * 0.0085, -0.95, 0.95);
    state.lastX = e.clientX;
    state.lastY = e.clientY;
  });
  const stop = () => {
    state.dragging = false;
  };
  canvasEl.addEventListener('pointerup', stop);
  canvasEl.addEventListener('pointercancel', stop);
}

const dvCanvas3d = $('dvCanvas3d');
const dvOrbit = { yaw: 0.45, pitch: 0.16, dragging: false, lastX: 0, lastY: 0 };
if (dvCanvas3d) attachPreviewDrag(dvCanvas3d, dvOrbit);

function catClass(cat) {
  if (cat === 'Edge & HMI') return ' edge';
  if (cat === 'Komponen Mesin') return ' mech';
  return '';
}

function renderSensorGrid() {
  const grid = $('sensorGrid');
  if (!grid) return;
  if (cardObserver) {
    cardObserver.disconnect();
    cardObserver = null;
  }
  cardPreviews = [];

  const items = activeFilter === 'ALL'
    ? SENSOR_CATALOG
    : SENSOR_CATALOG.filter(s => s.category === activeFilter);
  grid.innerHTML = '';

  const previewByCard = new WeakMap();
  if ('IntersectionObserver' in window) {
    cardObserver = new IntersectionObserver(
      entries => {
        entries.forEach(ent => {
          const st = previewByCard.get(ent.target);
          if (st) st.visible = ent.isIntersecting;
        });
      },
      { rootMargin: '140px 0px', threshold: 0.01 },
    );
  }

  items.forEach((item, idx) => {
    const card = document.createElement('article');
    card.className = 'sensor-card';
    card.innerHTML = `
      <div>
        <div class="sc-top">
          <span class="sc-num">${item.num} / 07</span>
          <span class="sc-cat${catClass(item.category)}">${item.category}</span>
        </div>
        <div class="sc-preview">
          <canvas class="sc-canvas" data-studio-id="${item.id}" aria-label="Model 3D interaktif ${item.name}"></canvas>
          <span class="sc-3d-badge">3D · DRAG 360°</span>
        </div>
        <h3 class="sc-name">${item.name}</h3>
        <div class="sc-tag">${item.tagline}</div>
        <p class="sc-sum">${item.summary}</p>
        <div class="sc-sublist">${item.components.map(c => `<span>${c.name}</span>`).join('')}</div>
      </div>
      <div class="sc-actions">
        <button type="button" class="sc-btn-pri" data-open-detail="${item.id}">Lihat Detail →</button>
        <button type="button" class="sc-btn-sec" data-focus-3d="${item.focusKey}">Lihat di 3D</button>
      </div>`;
    grid.append(card);

    const previewCanvas = card.querySelector('.sc-canvas');
    const st = {
      canvas: previewCanvas,
      id: item.id,
      yaw: 0.35 + idx * 0.48,
      pitch: 0.16,
      dragging: false,
      lastX: 0,
      lastY: 0,
      visible: !cardObserver,
    };
    attachPreviewDrag(previewCanvas, st);
    cardPreviews.push(st);
    if (cardObserver) {
      previewByCard.set(card, st);
      cardObserver.observe(card);
    }
  });
}

$('sensorGrid').addEventListener('click', e => {
  const detBtn = e.target.closest('button[data-open-detail]');
  if (detBtn) {
    openSensorDetail(detBtn.dataset.openDetail);
    return;
  }
  const f3dBtn = e.target.closest('button[data-focus-3d]');
  if (f3dBtn) {
    const key = f3dBtn.dataset.focus3d;
    $('heroSection').scrollIntoView({ behavior: 'smooth' });
    if (key in ASM) focusSensorAt(ASM[key]);
  }
});

$('sensorFilters').addEventListener('click', e => {
  const btn = e.target.closest('button[data-cat]');
  if (!btn) return;
  activeFilter = btn.dataset.cat;
  [...$('sensorFilters').children].forEach(b => b.classList.toggle('on', b === btn));
  renderSensorGrid();
});

// Build top switcher pills inside Fullscreen Detail View
const dvSwitchBtns = {};
SENSOR_CATALOG.forEach(item => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = `${item.num} ${item.shortName}`;
  b.onclick = () => openSensorDetail(item.id);
  $('dvSwitcher').append(b);
  dvSwitchBtns[item.id] = b;
});

function populateDetailView(item) {
  const idx = SENSOR_CATALOG.findIndex(s => s.id === item.id);
  $('dvNum').textContent = `${item.num} / 07`;
  $('dvCat').textContent = item.category;
  $('dvTitle').textContent = item.name;
  $('dvTagline').textContent = item.tagline;
  $('dvFunc').textContent = item.functionText;
  $('dvPurpose').textContent = item.purposeText;
  $('dvTopic').textContent = item.mqttTopic;
  $('dvJson').textContent = item.jsonSample;

  $('dvCompList').innerHTML = item.components
    .map(c => `<div class="dv-comp-item"><b>${c.name}</b><span>${c.desc}</span></div>`)
    .join('');

  $('dvFlow').innerHTML = item.dataFlow
    .map(f => `<div class="dv-flow-step"><small>STEP ${f.step}</small><b>${f.node}</b><span>${f.detail}</span></div>`)
    .join('');

  $('dvSpecs').innerHTML = item.specs
    .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
    .join('');

  for (const id in dvSwitchBtns) {
    dvSwitchBtns[id].classList.toggle('on', id === item.id);
  }

  const prev = SENSOR_CATALOG[(idx - 1 + SENSOR_CATALOG.length) % SENSOR_CATALOG.length];
  const next = SENSOR_CATALOG[(idx + 1) % SENSOR_CATALOG.length];
  $('dvPrevBtn').textContent = `← ${prev.shortName}`;
  $('dvNextBtn').textContent = `${next.shortName} →`;
  $('dvPrevBtn').onclick = () => openSensorDetail(prev.id);
  $('dvNextBtn').onclick = () => openSensorDetail(next.id);
  $('dvFocus3dBtn').onclick = () => {
    closeSensorDetail();
    $('heroSection').scrollIntoView({ behavior: 'smooth' });
    if (item.focusKey in ASM) focusSensorAt(ASM[item.focusKey]);
  };
}

function openSensorDetail(id, pushHash = true) {
  const item = getSensorById(id);
  activeDetailId = item.id;
  dvOrbit.yaw = 0.45;
  dvOrbit.pitch = 0.16;
  dvOrbit.dragging = false;
  populateDetailView(item);
  $('detailView').hidden = false;
  $('detailView').scrollTop = 0;
  document.body.classList.add('detail-open');
  if (pushHash && location.hash !== `#sensor/${item.id}`) {
    history.pushState(null, '', `#sensor/${item.id}`);
  }
}

function closeSensorDetail(updateHash = true) {
  activeDetailId = null;
  $('detailView').hidden = true;
  document.body.classList.remove('detail-open');
  if (updateHash && location.hash.startsWith('#sensor/')) {
    history.pushState(null, '', location.pathname + location.search);
  }
}

$('dvBackBtn').onclick = () => closeSensorDetail();

addEventListener('hashchange', () => {
  if (location.hash.startsWith('#sensor/')) {
    const id = location.hash.slice('#sensor/'.length);
    openSensorDetail(id, false);
  } else if (activeDetailId) {
    closeSensorDetail(false);
  }
});

renderSensorGrid();
if (location.hash.startsWith('#sensor/')) {
  openSensorDetail(location.hash.slice('#sensor/'.length), false);
}

/* ---------- Live Pressure Waveform Renderer (shared for Pro HUD & Mini Inspector) ---------- */
function renderWaveform(canvasEl, t) {
  const w = canvasEl.clientWidth;
  const h = canvasEl.clientHeight;
  if (!w || !h) return;
  const c = canvasEl.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
    canvasEl.width = Math.round(w * dpr);
    canvasEl.height = Math.round(h * dpr);
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);

  c.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  c.lineWidth = 1;
  for (const y of [0.22, 0.56, 0.90]) {
    c.beginPath();
    c.moveTo(0, h * y);
    c.lineTo(w, h * y);
    c.stroke();
  }

  const threshY = h * (0.92 - ((285 - 100) / 270) * 0.78);
  c.save();
  c.setLineDash([4, 4]);
  c.strokeStyle = 'rgba(255, 71, 87, 0.42)';
  c.beginPath();
  c.moveTo(0, threshY);
  c.lineTo(w, threshY);
  c.stroke();
  c.restore();

  const trace = (lag, col, lw) => {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    const baseP = pressureBar(t);
    const livePhase = performance.now() / 1000;
    for (let i = 0; i <= 84; i++) {
      let val;
      if (lockedOnSensor) {
        const u = i / 84;
        const ph = livePhase * 2.8 - lag * 4 - (1 - u) * 7.5;
        val = clamp(baseP + 11 * Math.sin(ph) + 5 * Math.sin(ph * 2.3), 115, 355);
      } else {
        const tt = (((t - lag - ((84 - i) / 84) * 2.8) % DUR) + DUR) % DUR;
        val = pressureBar(tt);
      }
      const v = clamp((val - 100) / 270, 0, 1);
      const x = (i / 84) * (w - 6);
      const y = h * (0.92 - v * 0.78);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
  };

  trace(0.18, 'rgba(255, 255, 255, 0.25)', 1.0);
  const pNow = pressureBar(t);
  const activeCol = pNow > 285 ? '#ff4757' : '#f4b41a';
  trace(0, activeCol, 1.8);

  const vNow = clamp((pNow - 100) / 270, 0, 1);
  c.fillStyle = activeCol;
  c.beginPath();
  c.arc(w - 6, h * (0.92 - vNow * 0.78), 3.0, 0, Math.PI * 2);
  c.fill();
}

/* ---------- Viewport Resize ---------- */
let W = 1;
let H_ = 1;
function resize() {
  W = innerWidth;
  H_ = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(W, H_, false);
  camera.aspect = W / H_;
  camera.updateProjectionMatrix();
  leaders.setAttribute('viewBox', `0 0 ${W} ${H_}`);
}
addEventListener('resize', resize);
resize();

/* ---------- Input: Orbit, Scrub, Keyboard & Direct 3D Sensor Clicking ---------- */
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playT = prefersReduced ? 0.4 : 0;
let playing = !prefersReduced;
let lockedOnSensor = false;
let lockedTargetT = null;
let orbitX = 0;
let orbitY = 0;
let orbitXs = 0;
let orbitYs = 0;
let drag = null;
let dragMoved = 0;
let scrub = false;

function updatePlayIcon() {
  $('pi').setAttribute('d', playing ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M3 1l8 5-8 5z');
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
}
updatePlayIcon();

const seekTo = t => {
  playT = clamp(t, 0, DUR - 0.001);
  orbitX *= 0.2;
  orbitY *= 0.2;
  for (const k in manual) delete manual[k];
};

/* Lock camera & view squarely on a clicked sensor (no drifting away!) */
const focusSensorAt = t => {
  if (simMode !== 'hardware') setDockMode('hardware');
  playT = clamp(t, 0, DUR - 0.001);
  lockedOnSensor = true;
  playing = false;
  orbitX = 0;
  orbitY = 0;
  for (const k in manual) delete manual[k];
  updatePlayIcon();
};

/* Unlock sensor focus & resume continuous tour */
const resumeTour = (startT = null) => {
  lockedOnSensor = false;
  if (startT !== null) seekTo(startT);
  playing = true;
  updatePlayIcon();
};

$('play').onclick = () => {
  if (simMode === 'problems') {
    playing = !playing;
    updatePlayIcon();
    return;
  }
  if (lockedOnSensor) {
    resumeTour();
    return;
  }
  playing = !playing;
  updatePlayIcon();
};

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const hoverTip = $('hoverTip');

function pickAt(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(excavator.root.children, true);
  for (const hit of hits) {
    if (hit.object.visible && hit.object.userData?.pickKey) {
      return hit.object.userData;
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', e => {
  drag = [e.clientX, e.clientY];
  dragMoved = 0;
  canvas.classList.add('drag');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', e => {
  if (drag) {
    const dx = e.clientX - drag[0];
    const dy = e.clientY - drag[1];
    dragMoved += Math.hypot(dx, dy);
    orbitX -= dx * 0.006;
    orbitY = clamp(orbitY + dy * 0.0045, -0.45, 0.85);
    drag = [e.clientX, e.clientY];
    hoverTip.style.opacity = '0';
    return;
  }
  const hit = pickAt(e.clientX, e.clientY);
  if (hit) {
    canvas.classList.add('pick');
    hoverTip.innerHTML = `<span>INSPECT</span>${hit.pickLabel}`;
    hoverTip.style.transform = `translate(${Math.min(e.clientX + 14, W - 260)}px, ${Math.max(e.clientY - 36, 12)}px)`;
    hoverTip.style.opacity = '1';
  } else {
    canvas.classList.remove('pick');
    hoverTip.style.opacity = '0';
  }
});

const endDrag = e => {
  if (drag && dragMoved < 6) {
    const hit = pickAt(e.clientX, e.clientY);
    if (hit && hit.pickKey in ASM) {
      focusSensorAt(ASM[hit.pickKey]);
    }
  }
  drag = null;
  canvas.classList.remove('drag');
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', () => {
  drag = null;
  canvas.classList.remove('drag');
});
canvas.addEventListener('pointerleave', () => {
  hoverTip.style.opacity = '0';
});

const rail = $('rail');
const railX = e => {
  const r = rail.getBoundingClientRect();
  playT = clamp((e.clientX - r.left) / r.width, 0, 0.9999) * DUR;
};
rail.addEventListener('pointerdown', e => {
  lockedOnSensor = false;
  lockedTargetT = null;
  scrub = true;
  rail.setPointerCapture(e.pointerId);
  railX(e);
});
rail.addEventListener('pointermove', e => {
  if (scrub) railX(e);
});
rail.addEventListener('pointerup', () => (scrub = false));
rail.addEventListener('pointercancel', () => (scrub = false));
rail.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') seekTo((playT + 1) % DUR);
  if (e.key === 'ArrowLeft') seekTo((playT - 1 + DUR) % DUR);
});

addEventListener('keydown', e => {
  if ($('glbDialog').open || $('photoLightbox')?.open) return;
  if (activeDetailId) {
    if (e.key === 'Escape') closeSensorDetail();
    return;
  }
  if (e.key === 'PageDown' || (e.altKey && e.key === 'ArrowDown')) {
    e.preventDefault();
    goToSlide(currentSlideIdx + 1);
    return;
  }
  if (e.key === 'PageUp' || (e.altKey && e.key === 'ArrowUp')) {
    e.preventDefault();
    goToSlide(currentSlideIdx - 1);
    return;
  }
  if (e.code === 'Space' && heroVisible) {
    e.preventDefault();
    $('play').click();
  } else if (simMode === 'problems' && e.key === '1') {
    selectProblem(PROBLEM_ORDER[0]);
  } else if (simMode === 'problems' && e.key === '2') {
    selectProblem(PROBLEM_ORDER[1]);
  } else if (simMode === 'problems' && e.key === '3') {
    selectProblem(PROBLEM_ORDER[2]);
  } else if (simMode === 'problems' && e.key === '4') {
    selectProblem(PROBLEM_ORDER[3]);
  } else if (simMode === 'problems' && (e.key === '0' || e.key === 'Escape')) {
    exitQaUpgradeDemo();
  } else if ((e.key === 't' || e.key === 'T') && simMode === 'problems' && activeProblemId) {
    problemIsSolution = !problemIsSolution;
    syncProblemCardUI();
  } else if (e.key === 'h' || e.key === 'H') {
    hudToggle.checked = !hudToggle.checked;
    hudToggle.dispatchEvent(new Event('change'));
  } else if (e.key === 'e' || e.key === 'E') {
    if (simMode === 'problems') {
      exitQaUpgradeDemo();
      focusSensorAt(19.25);
    } else {
      manual.EXPLODED = !flag('EXPLODED');
      manSec = lastSec;
    }
  }
});

/* ---------- Hybrid .GLB Modal Dialog & Drag-and-Drop Wiring ---------- */
const glbDialog = $('glbDialog');
const glbStatus = $('glbStatus');
const meshList = $('meshList');
const rigBadge = $('rigBadge');

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, d) => {
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOut = false;
  glbDialog.addEventListener('pointerdown', e => {
    pressedOut = outside(e, glbDialog);
  });
  glbDialog.addEventListener('pointerup', e => {
    if (pressedOut && outside(e, glbDialog)) glbDialog.close();
  });
}

if ($('openGlbBtn')) $('openGlbBtn').onclick = () => glbDialog.showModal();
$('closeGlbBtn').onclick = () => glbDialog.close();
$('doneGlbBtn').onclick = () => glbDialog.close();

function showGlbInfo(info) {
  const boundKeys = Object.entries(info.bound)
    .filter(([, v]) => !!v)
    .map(([k, v]) => `${k.toUpperCase()}→${v}`);
  glbStatus.innerHTML = `Active Hybrid Rig: <b>${info.filename}</b> (${info.meshCount} nodes) · Sensor Rig locked on.`;
  rigBadge.textContent = `HYBRID GLB · ${info.filename.toUpperCase()}`;
  meshList.textContent =
    (boundKeys.length
      ? `Auto-Bound Articulated Joints:\n${boundKeys.join(' | ')}\n\n`
      : 'Single-mesh or custom hierarchy detected — TerraCortex Sensor Rig & X-Ray Cutaway active.\n\n') +
    `Discovered Nodes:\n${info.meshNames.join(', ') || '(unnamed meshes)'}`;
}

async function handleGlbFile(file) {
  if (!file) return;
  glbStatus.textContent = `Loading ${file.name}...`;
  try {
    const info = await glbManager.loadFromFile(file);
    showGlbInfo(info);
  } catch (err) {
    glbStatus.innerHTML = `<b style="color:var(--danger)">Failed to load ${file.name}:</b> ${err?.message || 'Invalid GLB/GLTF file'}`;
  }
}

$('glbFileInput').addEventListener('change', e => handleGlbFile(e.target.files?.[0]));

$('useProceduralBtn').onclick = () => {
  glbManager.useProcedural();
  glbStatus.innerHTML = 'Active Rig: <b>Built-in Studio XCMG XE4000</b> (6 articulated TerraCortex sensor modules attached).';
  rigBadge.textContent = 'XCMG XE4000';
};

$('rotBtns').addEventListener('click', e => {
  const btn = e.target.closest('button[data-rot]');
  if (!btn) return;
  const deg = Number(btn.dataset.rot);
  glbManager.setRotationY(deg);
  $('rotVal').textContent = `${deg}°`;
  [...$('rotBtns').children].forEach(b => b.classList.toggle('on', b === btn));
});

$('scaleSlider').addEventListener('input', e => {
  const v = Number(e.target.value);
  glbManager.setUserScale(v);
  $('scaleVal').textContent = `${v.toFixed(2)}×`;
});

$('xraySlider').addEventListener('input', e => {
  const v = Number(e.target.value);
  glbManager.setXrayOpacity(v);
  $('xrayVal').textContent = `${Math.round(v * 100)}%`;
});

const dropOverlay = $('dropOverlay');
let dragDepth = 0;
addEventListener('dragenter', e => {
  e.preventDefault();
  dragDepth++;
  dropOverlay.classList.add('show');
});
addEventListener('dragover', e => e.preventDefault());
addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropOverlay.classList.remove('show');
});
addEventListener('drop', e => {
  e.preventDefault();
  dragDepth = 0;
  dropOverlay.classList.remove('show');
  const file = [...(e.dataTransfer?.files || [])].find(f => /\.(glb|gltf)$/i.test(f.name));
  if (file) handleGlbFile(file);
});

fetch('./assets/excavator.glb', { method: 'HEAD' })
  .then(r => (r.ok ? glbManager.loadFromUrl('./assets/excavator.glb', 'excavator.glb') : null))
  .then(info => {
    if (info) showGlbInfo(info);
  })
  .catch(() => {});

/* ---------- Per-Frame Simulation & Dual-Mode HUD Update ---------- */
const S = {};
const camSmooth = { az: 0.96, el: 0.20, dist: 17.2, tx: -0.55, ty: 1.92, tz: 1.95, init: false };
const tmp = V(0, 0, 0);
const fmtDeg = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°`;
const setTxt = (el, v) => {
  if (el && el.textContent !== v) el.textContent = v;
};

let telemetrySnap = { bar: 160, cav: 28, vib: 0.6, temp: 64, rpm: 1320, bkt: 48, cmsi: 32, strata: 'SOFT_SOIL' };

function apply(t, wall) {
  let goalTx;
  let goalTy;
  let goalTz;
  let goalAz;
  let goalEl;
  let goalDist;

  if (simMode === 'problems') {
    const pState = evaluateProblemScenario(activeProblemId, problemIsSolution, problemSubCase, simClock);
    Object.assign(S, pState.S);
    telemetrySnap = pState.telemetry;
    activeSimFx = pState.simFx;
    activeVizState = pState.vizState;

    const isAnom = !!telemetrySnap.isAnom;
    reactiveGlow.intensity = 0.28 + (S.rock || 0) * 1.9 + (isAnom ? 0.65 : 0);
    if (problemIsSolution && activeProblemId) {
      reactiveGlow.color.setHex(0x10b981);
    } else {
      reactiveGlow.color.setHex(isAnom ? 0xff4757 : S.rock > 0.4 ? 0xff6b2c : 0xf4b41a);
    }

    excavator.update(S, simClock, 0);
    glbManager.update(S);
    const showLegacyPackets = activeProblemId !== 'edge-iot' && activeProblemId !== 'data-pipeline';
    sensors.update(S, simClock, telemetrySnap, showLegacyPackets, activeSimFx);

    goalAz = pState.cam.az;
    goalEl = pState.cam.el;
    goalDist = pState.cam.dist;
    goalTx = pState.cam.tx;
    goalTy = pState.cam.ty;
    goalTz = pState.cam.tz;
  } else {
    activeSimFx = null;
    activeVizState = null;
    for (const k in TR) S[k] = sample(TR[k], t);
    S.pumpCavJitter = 0;
    S.pumpHealth = null;
    S.beaconMode = null;

    const sec = secAt(t);
    if (sec !== lastSec) {
      lastSec = sec;
      if (manSec && manSec !== sec) {
        for (const k in manual) delete manual[k];
        manSec = null;
      }
    }

    if ('EXPLODED' in manual) {
      S.expl = manual.EXPLODED ? 1 : sec.det ? 0 : S.expl;
      if (manual.EXPLODED) {
        S.hood = 1;
        S.pump = 1;
        S.edgeIso = 1;
      }
    }

    telemetrySnap = {
      bar: pressureBar(t),
      cav: cavitationHz(t),
      vib: vibrationG(t),
      temp: oilTempC(t),
      rpm: engineRpm(t),
      bkt: bucketAngleDeg(t),
      cmsi: cmsiScore(t),
      strata: soilStrataLabel(t),
    };

    reactiveGlow.intensity = 0.25 + S.rock * 2.2;
    reactiveGlow.color.setHex(S.rock > 0.5 ? 0xff4757 : 0xf4b41a);

    const animT = lockedOnSensor ? wall : t;
    const trackPhase = animT * 0.04 * S.trackV;
    excavator.update(S, animT, trackPhase);
    glbManager.update(S);
    sensors.update(S, animT, telemetrySnap, flag('DATA FLOW'), null);

    const turn = 'TURNTABLE' in manual ? (manual.TURNTABLE ? wall * 0.42 : 0) : S.turn;
    const proMode = document.body.classList.contains('pro-hud');
    goalTx = proMode && sec.b === 'HERO' ? 0.1 : S.tx;
    goalTy = S.ty;
    goalTz = proMode && sec.b === 'HERO' ? 0.42 : S.tz;
    goalAz = S.az + turn;
    goalEl = S.el;
    goalDist = S.dist;
  }

  // Camera spherical orbit with direct silky damping
  orbitXs += (orbitX - orbitXs) * 0.12;
  orbitYs += (orbitY - orbitYs) * 0.12;

  if (!camSmooth.init || scrub) {
    Object.assign(camSmooth, { az: goalAz, el: goalEl, dist: goalDist, tx: goalTx, ty: goalTy, tz: goalTz, init: true });
  } else {
    const k = simMode === 'problems' ? 0.10 : lockedOnSensor ? 0.11 : 0.18;
    let dAz = goalAz - camSmooth.az;
    while (dAz > Math.PI) dAz -= Math.PI * 2;
    while (dAz < -Math.PI) dAz += Math.PI * 2;
    camSmooth.az += dAz * k;
    camSmooth.el += (goalEl - camSmooth.el) * k;
    camSmooth.dist += (goalDist - camSmooth.dist) * k;
    camSmooth.tx += (goalTx - camSmooth.tx) * k;
    camSmooth.ty += (goalTy - camSmooth.ty) * k;
    camSmooth.tz += (goalTz - camSmooth.tz) * k;
  }

  const az = camSmooth.az + orbitXs;
  const el = clamp(camSmooth.el + orbitYs, 0.06, 1.15);
  const portrait = clamp(1.38 / camera.aspect, 1, 2.05);
  const d = camSmooth.dist * portrait;

  const tg = tmp.set(camSmooth.tx, camSmooth.ty, camSmooth.tz);
  camera.position.set(
    tg.x + Math.sin(az) * Math.cos(el) * d,
    tg.y + Math.sin(el) * d,
    tg.z + Math.cos(az) * Math.cos(el) * d,
  );
  camera.lookAt(tg);
  problemFx.update(
    simMode === 'problems' ? activeProblemId : null,
    problemIsSolution,
    problemSubCase,
    simMode === 'problems' ? simClock : t,
    S,
    activeVizState,
    camera,
  );
}

function hud(t) {
  const sec = lastSec || SECT[0];
  const tm = telemetrySnap;
  const isAnom = tm.isAnom !== undefined ? tm.isAnom : tm.bar > 285 || tm.cmsi >= 82;
  const det = simMode === 'hardware' && (!!sec.det || flag('EXPLODED'));
  const proMode = document.body.classList.contains('pro-hud');

  // Left Hero CTA adapts cleanly to active mode
  if (simMode === 'problems') {
    setTxt($('heroCta'), activeProblemId ? 'Masalah Berikutnya →' : 'Simulasi 4 Masalah →');
    setTxt($('heroExplodeCta'), 'Explode Rig');
  } else {
    setTxt($('heroCta'), lockedOnSensor || sec.ins ? 'Next Sensor →' : 'Inspect Sensors');
    setTxt($('heroExplodeCta'), det ? 'Reassemble Rig' : 'Explode Rig');
  }

  // Micro telemetry strip
  setTxt($('microCmsi'), `${tm.cmsi} / 100`);
  $('microCmsi').style.color = isAnom ? 'var(--danger)' : tm.cmsi > 65 ? 'var(--gold)' : '#ffffff';
  setTxt($('microBar'), `${Math.round(tm.bar)} BAR`);
  setTxt($('microStrata'), tm.strata);
  $('microStrata').style.color = tm.strata === 'HARD_ROCK' ? 'var(--amber)' : 'var(--cyan)';

  // Contextual Right-Side Cards (Problem Simulation Card in 'problems' mode vs Sensor Inspector in 'hardware' mode)
  const insCard = $('inspectorCard');
  const probCard = $('problemCard');
  if (simMode === 'problems') {
    insCard.classList.remove('show');
    if (activeProblemId && !proMode) {
      probCard.classList.add('show');
      renderProblemVisualizer($('problemViz'), activeProblemId, problemIsSolution, problemSubCase, activeVizState, simClock);
    } else {
      probCard.classList.remove('show');
    }

    const cfg = activeProblemId ? PROBLEM_SCENARIOS[activeProblemId] : null;
    const block = cfg ? (problemIsSolution ? cfg.solution : cfg.problem) : null;
    setTxt(
      $('msg'),
      block ? block.log : 'KEYS 1–4: FILTER MASALAH · T: MASALAH/SOLUSI · DRAG TO ORBIT',
    );
  } else {
    probCard.classList.remove('show');
    if (sec.ins && !proMode) {
      insCard.classList.add('show');
      setTxt($('insKicker'), sec.ins.kicker);
      $('insLockPill').classList.toggle('on', lockedOnSensor);
      setTxt($('insTitle'), sec.ins.title);
      setTxt($('insSummary'), sec.ins.func);
      setTxt($('insM1Label'), sec.ins.m1);
      setTxt($('insM2Label'), sec.ins.m2);
      setTxt($('insM3Label'), sec.ins.m3);

      const secKey = sec.b || 'ALL';
      if (insCard.dataset.secKey !== secKey) {
        insCard.dataset.secKey = secKey;
        const compIds = SECTION_COMPONENTS[secKey] || ['ps-array'];
        const wrap = $('insCompChips');
        wrap.innerHTML = '';
        compIds.forEach(cid => {
          const item = getSensorById(cid);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = item.shortName;
          btn.onclick = () => openSensorDetail(item.id);
          wrap.append(btn);
        });
      }

      if (sec.b === 'HYDRAULIC') {
        setTxt($('insM1Val'), `${Math.round(tm.bar)} BAR`);
        setTxt($('insM2Val'), `${tm.temp.toFixed(1)} °C`);
        setTxt($('insM3Val'), '0.8514');
      } else if (sec.b === 'BOOM IMU') {
        setTxt($('insM1Val'), `${tm.vib.toFixed(2)} G`);
        setTxt($('insM2Val'), fmtDeg(S.boom * 57.3));
        setTxt($('insM3Val'), '35 HZ');
      } else if (sec.b === 'BUCKET') {
        setTxt($('insM1Val'), tm.strata);
        setTxt($('insM2Val'), `${tm.bkt}°`);
        setTxt($('insM3Val'), '99.45%');
      } else if (sec.b === 'ESP32 EDGE') {
        setTxt($('insM1Val'), '0.78 MS');
        setTxt($('insM2Val'), `${tm.rpm}`);
        setTxt($('insM3Val'), 'MQTT LIVE');
      } else if (sec.det) {
        setTxt($('insM1Val'), '6 NODES');
        setTxt($('insM2Val'), '2 ONNX');
        setTxt($('insM3Val'), 'EXPLODED');
      } else {
        setTxt($('insM1Val'), `${Math.round(tm.bar)} BAR`);
        setTxt($('insM2Val'), `${tm.cav} HZ`);
        setTxt($('insM3Val'), `${tm.cmsi} / 100`);
      }
      renderWaveform($('miniChart'), t);
    } else {
      insCard.classList.remove('show');
    }

    // Bottom dock progress & log line (Hardware mode)
    const pct = (t / DUR) * 100;
    $('fill').style.width = `${pct}%`;
    $('knob').style.left = `${pct}%`;
    $('rail').setAttribute('aria-valuenow', String(Math.floor(t)));
    setTxt($('tc'), `00:${String(Math.floor(t)).padStart(2, '0')} / 00:25`);
    setTxt($('msg'), sec.log);

    for (const k in asmEls) {
      asmEls[k].classList.toggle('on', !det && sec.b === k);
    }
    explodeTab.classList.toggle('on', det);
  }

  // Pro HUD Drawers (updated cleanly when visible)
  if (proMode) {
    setTxt($('loadv'), `${tm.cmsi} / 100`);
    const loadRatio = tm.cmsi / 100;
    [...$('loadbar').children].forEach((b, i) => {
      const on = i / 40 < loadRatio;
      b.style.background = on
        ? i > 31
          ? 'var(--danger)'
          : i > 20
            ? 'var(--amber)'
            : '#ffffff'
        : '';
    });

    setTxt($('barVal'), String(Math.round(tm.bar)));
    setTxt($('cavVal'), String(tm.cav));
    setTxt($('aeState'), isAnom ? '1D-CONV AE ANOMALY' : '1D-CONV AE NOMINAL');
    $('aeState').style.color = isAnom ? 'var(--danger)' : 'var(--emerald)';
    renderWaveform($('chart'), simMode === 'problems' ? simClock % DUR : t);

    setTxt($('oilVal'), `${tm.temp.toFixed(1)} °C`);
    setTxt($('rpmVal'), `${tm.rpm} RPM`);
    setTxt($('vibVal'), `${tm.vib.toFixed(2)} G`);
    const alpha =
      tm.alpha !== undefined
        ? Number(tm.alpha).toFixed(2)
        : isAnom
          ? (1.85 + 0.62 * Math.sin(t * 4.5)).toFixed(2)
          : (0.24 + 0.14 * S.stress).toFixed(2);
    setTxt($('alphaVal'), alpha);
    const rtSec = Math.floor(simMode === 'problems' ? simClock % 60 : t);
    setTxt($('rt'), `00:00:${String(rtSec).padStart(2, '0')}`);

    setTxt($('ddStrata'), tm.strata);
    $('ddStrata').style.color = tm.strata === 'HARD_ROCK' ? 'var(--amber)' : 'var(--cyan)';
    setTxt($('ddBucket'), `${tm.bkt}°`);
    const boomDeg = S.boom * 57.3;
    const swingDeg = S.swing * 57.3;
    setTxt($('ddBoom'), fmtDeg(boomDeg));
    setTxt($('ddSwing'), fmtDeg(swingDeg));
    $('hg').setAttribute('transform', `rotate(${(swingDeg * 0.7).toFixed(1)}) translate(0 ${((boomDeg - 22) * 0.75).toFixed(1)})`);

    const vals = [
      { p: (tm.bar - 100) / 260, txt: `${Math.round(tm.bar)} BAR` },
      { p: (tm.bar * 0.92 - 100) / 260, txt: `${Math.round(tm.bar * 0.92)} BAR` },
      { p: (tm.bar * 0.97 - 100) / 260, txt: `${Math.round(tm.bar * 0.97)} BAR` },
      { p: clamp((135 - S.rock * 38) / 160, 0.2, 0.95), txt: `${Math.round(135 - S.rock * 38)} BAR` },
      { p: tm.vib / 3.0, txt: `${tm.vib.toFixed(2)} G` },
      { p: (tm.temp - 40) / 50, txt: `${Math.round(tm.temp)} °C` },
      { p: (tm.rpm - 900) / 1100, txt: `${tm.rpm}` },
      { p: tm.bkt / 90, txt: `${tm.bkt}°` },
    ];
    senEls.forEach((row, i) => {
      row.d.classList.toggle('det', det);
      if (det) {
        setTxt(row.s, 'EXPLODED');
        return;
      }
      const v = clamp(vals[i].p, 0.08, 1);
      row.i.style.width = `${Math.round(v * 100)}%`;
      row.i.style.background = v > 0.78 ? 'var(--danger)' : v > 0.6 ? 'var(--amber)' : 'var(--cyan)';
      setTxt(row.s, vals[i].txt);
    });
    const stg = $('sentag');
    setTxt(stg, det ? 'EXPLODED' : isAnom ? 'OVERLOAD' : simMode === 'problems' ? 'NOMINAL' : sec.tag);
    stg.className = `ctag${isAnom ? ' crit' : sec.hot || det ? ' hot' : ''}`;

    subEls.forEach((s, i) => {
      const active =
        simMode === 'problems'
          ? (activeProblemId === 'edge-iot' && i === 0) ||
            (activeProblemId === 'data-pipeline' && i === 3) ||
            (activeProblemId === 'cabin-operator' && i === 2) ||
            (activeProblemId === 'fleet-ops' && (i === 4 || i === 5))
          : sec.subIdx === i || (isAnom && i === 4) || (t >= 21.2 && i === 5);
      s.d.classList.toggle('on', active);
      let txt = SUBS[i][2];
      if (det) txt = 'EXPLODED';
      else if (active) txt = SUBS[i][3];
      setTxt(s.tag, txt);
      s.tag.className = `ctag${isAnom && i === 4 ? ' crit' : active || det ? ' hot' : txt === 'STANDBY' ? ' idle' : ''}`;
    });

    for (const k in disEls) {
      disEls[k].classList.toggle('on', flag(k));
    }
  }

  // Project 3D sensor anchors to crisp SVG leader lines & floating callouts
  let want = [];
  if (simMode === 'problems') {
    if (activeProblemId) {
      const cfg = PROBLEM_SCENARIOS[activeProblemId];
      const block = problemIsSolution ? cfg.solution : cfg.problem;
      want =
        activeProblemId === 'fleet-ops' && problemSubCase === 'pump_fault' && block.faultLabels
          ? block.faultLabels
          : block.labels || [];
    }
  } else {
    want = flag('LABELS') ? LABELS[sec.lab] || LABELS.all : [];
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const leftBound = proMode ? 31 * rem : simMode === 'problems' && activeProblemId ? 35 * rem : 38 * rem;
  const rightCardVisible = simMode === 'problems' ? !!activeProblemId : !!sec.ins;
  const rightBound = proMode ? W - 31 * rem : rightCardVisible ? W - 39.8 * rem : W - 6 * rem;

  tagEl.forEach((e, i) => {
    const l = want[i];
    if (!l || !sensors.anchors[l[0]]) {
      e.d.style.opacity = '0';
      e.l.setAttribute('opacity', '0');
      e.c.setAttribute('opacity', '0');
      return;
    }
    const labelKey = `${l[1]}|${l[2]}`;
    if (e.key !== labelKey) {
      e.key = labelKey;
      e.d.innerHTML = `<b></b>${l[1]}<i>${l[2]}</i>`;
    }
    sensors.anchors[l[0]].updateWorldMatrix(true, false);
    tmp.setFromMatrixPosition(sensors.anchors[l[0]].matrixWorld).project(camera);
    const x = ((tmp.x + 1) / 2) * W;
    const y = ((1 - tmp.y) / 2) * H_;
    const left = l[3] < 0;
    const boxW = e.d.offsetWidth || 168;
    const lx = clamp(W / 2 + l[3] * rem * 0.78 + (x - W / 2) * 0.22, leftBound, Math.max(leftBound + 40, rightBound));
    const ly = clamp(H_ / 2 + l[4] * rem * 1.15, 10.5 * rem, H_ - 14.5 * rem);
    const tx = clamp(left ? lx - boxW : lx, leftBound, Math.max(leftBound, rightBound - boxW));
    e.d.style.transform = `translate(${tx}px, ${ly - 0.55 * rem}px)`;
    e.d.style.opacity = '1';

    const endx = x < tx ? tx : x > tx + boxW ? tx + boxW : tx + boxW * 0.5;
    e.l.setAttribute('x1', x.toFixed(1));
    e.l.setAttribute('y1', y.toFixed(1));
    e.l.setAttribute('x2', endx.toFixed(1));
    e.l.setAttribute('y2', ly.toFixed(1));
    e.l.setAttribute('opacity', '0.78');
    e.c.setAttribute('cx', x.toFixed(1));
    e.c.setAttribute('cy', y.toFixed(1));
    e.c.setAttribute('opacity', '1');
  });
}

/* ---------- Animation Loop (GPU-Gated Hero + Shared 3D Component Studio) ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const wall = now / 1000;

  if (!document.hidden) {
    if (activeDetailId) {
      if (dvCanvas3d) {
        if (!dvOrbit.dragging && !prefersReduced) dvOrbit.yaw += dt * 0.36;
        componentStudio.renderToCanvas(dvCanvas3d, activeDetailId, wall, dvOrbit.yaw, dvOrbit.pitch, 4.85);
      }
    } else {
      if (heroVisible) {
        if (simMode === 'problems') {
          if (playing) simClock += dt;
        } else if (!lockedOnSensor && playing && !scrub) {
          playT = (playT + dt) % DUR;
        }
        apply(playT, wall);
        renderer.render(scene, camera);
        hud(playT);
      }
      if (slide3Visible) {
        slide3Stage.render(wall);
      }
      for (const p of cardPreviews) {
        if (!p.visible) continue;
        if (!p.dragging && !prefersReduced) p.yaw += dt * 0.42;
        componentStudio.renderToCanvas(p.canvas, p.id, wall, p.yaw, p.pitch, 5.4);
      }
    }
  }
  requestAnimationFrame(loop);
}

setDockMode('hardware');
setSlide3Hours(500);
document.fonts.ready.then(() => {
  apply(playT, performance.now() / 1000);
  hud(playT);
});
requestAnimationFrame(loop);
