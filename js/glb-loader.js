import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

/**
 * Hybrid GLB Loader for TerraCortex Field Simulator.
 * - Auto-checks ./assets/excavator.glb on boot (silent fallback if absent)
 * - Supports user drag-and-drop or file picker (.glb / .gltf)
 * - Normalizes bounding box & floor height automatically
 * - Inspects mesh hierarchy to detect articulated excavator nodes (boom, arm, bucket, turret, tracks)
 * - Supports X-Ray cutaway opacity so internal TerraCortex sensor rigs stay visible
 */
export function createHybridGlbManager(scene, proceduralRoot) {
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/');
  loader.setDRACOLoader(draco);

  const glbWrapper = new THREE.Group();
  glbWrapper.name = 'HybridGLBWrapper';
  glbWrapper.visible = false;
  scene.add(glbWrapper);

  const state = {
    mode: 'procedural', // 'procedural' | 'glb'
    filename: '',
    modelRoot: null,
    meshNames: [],
    boundNodes: { turret: null, boom: null, arm: null, bucket: null },
    baseRotations: new Map(),
    rotYDeg: 0,
    userScale: 1.0,
    baseScale: 1.0,
    xrayOpacity: 0.82,
    originalMaterials: new Map(),
  };

  function clearGlb() {
    if (state.modelRoot) {
      glbWrapper.remove(state.modelRoot);
      state.modelRoot.traverse(o => {
        if (o.isMesh) {
          o.geometry?.dispose();
        }
      });
      state.modelRoot = null;
    }
    state.meshNames = [];
    state.boundNodes = { turret: null, boom: null, arm: null, bucket: null };
    state.baseRotations.clear();
    state.originalMaterials.clear();
  }

  function applyCalibration() {
    if (!state.modelRoot) return;
    glbWrapper.rotation.y = (state.rotYDeg * Math.PI) / 180;
    const sc = state.baseScale * state.userScale;
    state.modelRoot.scale.setScalar(sc);

    // Re-ground bottom of model to y = 0 after scaling
    state.modelRoot.position.set(0, 0, 0);
    state.modelRoot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(state.modelRoot);
    const center = box.getCenter(new THREE.Vector3());
    state.modelRoot.position.set(-center.x, -box.min.y, -center.z + 0.55);

    // Apply X-ray cutaway transparency if < 0.99 so internal sensors shine through
    const xray = state.xrayOpacity < 0.98;
    state.modelRoot.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        const orig = state.originalMaterials.get(m);
        if (!orig) return;
        m.transparent = xray ? true : orig.transparent;
        m.opacity = xray ? Math.min(orig.opacity, state.xrayOpacity) : orig.opacity;
        m.depthWrite = xray ? false : orig.depthWrite;
        m.needsUpdate = true;
      });
    });
  }

  function bindGlbHierarchy(root) {
    const names = [];
    const matchNode = (obj, regex) => regex.test((obj.name || '').toLowerCase());

    root.traverse(o => {
      if (o.name) names.push(o.name);
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(m => {
          if (m && !state.originalMaterials.has(m)) {
            state.originalMaterials.set(m, {
              transparent: !!m.transparent,
              opacity: m.opacity ?? 1,
              depthWrite: m.depthWrite ?? true,
            });
            if ('envMapIntensity' in m) m.envMapIntensity = 1.25;
          }
        });
      }
      if (!state.boundNodes.turret && matchNode(o, /(turret|upper|house|cabin_base|swing|body)/)) {
        state.boundNodes.turret = o;
        state.baseRotations.set(o, o.rotation.clone());
      }
      if (!state.boundNodes.boom && matchNode(o, /(boom|main_arm)/)) {
        state.boundNodes.boom = o;
        state.baseRotations.set(o, o.rotation.clone());
      }
      if (!state.boundNodes.arm && matchNode(o, /(stick|dipper|forearm|arm_2|arm\b)/)) {
        state.boundNodes.arm = o;
        state.baseRotations.set(o, o.rotation.clone());
      }
      if (!state.boundNodes.bucket && matchNode(o, /(bucket|scoop|shovel)/)) {
        state.boundNodes.bucket = o;
        state.baseRotations.set(o, o.rotation.clone());
      }
    });

    state.meshNames = [...new Set(names)].slice(0, 60);
  }

  function activateGlb(gltf, filename) {
    clearGlb();
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    // Normalize target longest dimension to ~6.4 units to match our XCMG-EX-01 stage & sensor rig
    state.baseScale = 6.4 / maxDim;
    state.modelRoot = model;
    state.filename = filename;
    state.mode = 'glb';

    bindGlbHierarchy(model);
    glbWrapper.add(model);
    applyCalibration();

    // Hide procedural excavator meshes while keeping sensor nodes visible & active!
    setProceduralShellVisible(false);
    glbWrapper.visible = true;

    return {
      filename,
      meshCount: state.meshNames.length,
      meshNames: state.meshNames,
      bound: Object.fromEntries(
        Object.entries(state.boundNodes).map(([k, v]) => [k, v ? v.name : null]),
      ),
    };
  }

  function setProceduralShellVisible(visible) {
    proceduralRoot.traverse(o => {
      // Keep TerraCortex Sensor_* groups always visible in both Procedural and Hybrid GLB modes!
      if (o.name && o.name.startsWith('Sensor_')) return;
      if (o.isMesh) {
        let p = o.parent;
        let inSensor = false;
        while (p) {
          if (p.name && p.name.startsWith('Sensor_')) {
            inSensor = true;
            break;
          }
          p = p.parent;
        }
        if (!inSensor) o.visible = visible;
      }
    });
  }

  function useProcedural() {
    state.mode = 'procedural';
    glbWrapper.visible = false;
    setProceduralShellVisible(true);
  }

  function loadFromUrl(url, filename = 'excavator.glb') {
    return new Promise((resolve, reject) => {
      loader.load(
        url,
        gltf => resolve(activateGlb(gltf, filename)),
        undefined,
        err => reject(err),
      );
    });
  }

  function loadFromFile(file) {
    const objectUrl = URL.createObjectURL(file);
    return loadFromUrl(objectUrl, file.name).finally(() => URL.revokeObjectURL(objectUrl));
  }

  function update(S) {
    if (state.mode !== 'glb' || !state.modelRoot) return;
    const { turret, boom, arm, bucket } = state.boundNodes;
    if (turret) {
      const b = state.baseRotations.get(turret);
      turret.rotation.y = b.y + S.swing;
    }
    if (boom) {
      const b = state.baseRotations.get(boom);
      boom.rotation.x = b.x - (S.boom - 0.35) * 0.65;
    }
    if (arm) {
      const b = state.baseRotations.get(arm);
      arm.rotation.x = b.x - (S.arm + 0.85) * 0.65;
    }
    if (bucket) {
      const b = state.baseRotations.get(bucket);
      bucket.rotation.x = b.x - (S.bucket + 0.6) * 0.65;
    }
    // Slight lift during full teardown so sensor rig separation reads clearly
    glbWrapper.position.y = S.expl * 0.25;
  }

  return {
    state,
    loadFromUrl,
    loadFromFile,
    useProcedural,
    setRotationY(deg) {
      state.rotYDeg = deg;
      applyCalibration();
    },
    setUserScale(sc) {
      state.userScale = sc;
      applyCalibration();
    },
    setXrayOpacity(op) {
      state.xrayOpacity = op;
      applyCalibration();
    },
    update,
  };
}
