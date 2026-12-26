import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Scene, Camera, Renderer ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b10);
scene.fog = new THREE.FogExp2(0x070b10, 0.022);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);
camera.position.set(11, 7.5, 14);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.2, 0);
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 5;
controls.maxDistance = 35;

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0x334155, 0.9);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e293b, 0.6);
scene.add(hemiLight);

// Warm industrial overhead lamps
const lampPositions = [
  [-6, 9, -4],
  [6, 9, -4],
  [0, 9, 5],
];
lampPositions.forEach(([x, y, z]) => {
  const spot = new THREE.SpotLight(0xf59e0b, 85, 30, Math.PI / 4, 0.5, 1.2);
  spot.position.set(x, y, z);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  scene.add(spot);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  bulb.position.set(x, y, z);
  scene.add(bulb);
});

// Cool cyan water underglow
const waterGlow = new THREE.PointLight(0x0ea5e9, 35, 22, 1.5);
waterGlow.position.set(0, -1.5, 0);
scene.add(waterGlow);

// --- Materials ---
const concreteMat = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  roughness: 0.88,
  metalness: 0.1,
});
const steelMat = new THREE.MeshStandardMaterial({
  color: 0x475569,
  roughness: 0.42,
  metalness: 0.78,
});
const darkSteelMat = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  roughness: 0.5,
  metalness: 0.85,
});
const copperMat = new THREE.MeshStandardMaterial({
  color: 0xd97706,
  roughness: 0.28,
  metalness: 0.88,
  emissive: 0x78350f,
  emissiveIntensity: 0.25,
});
const brassMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  roughness: 0.25,
  metalness: 0.9,
});

// --- 1. Hydroelectric Turbine Pit Structure ---
const pitGroup = new THREE.Group();
scene.add(pitGroup);

// Pit floor
const pitFloor = new THREE.Mesh(new THREE.BoxGeometry(28, 1, 24), concreteMat);
pitFloor.position.set(0, -4.5, 0);
pitFloor.receiveShadow = true;
pitGroup.add(pitFloor);

// Pit walls (back, left, right)
const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 1.2), concreteMat);
backWall.position.set(0, 2, -11);
backWall.receiveShadow = true;
pitGroup.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 24), concreteMat);
leftWall.position.set(-13.5, 2, 0);
leftWall.receiveShadow = true;
pitGroup.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 24), concreteMat);
rightWall.position.set(13.5, 2, 0);
rightWall.receiveShadow = true;
pitGroup.add(rightWall);

// Structural steel columns along walls
for (let x = -10; x <= 10; x += 5) {
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 13, 0.5), darkSteelMat);
  col.position.set(x, 2, -10.2);
  col.castShadow = true;
  pitGroup.add(col);
}

// --- 2. Flowing Water & Foam Particles ---
const waterGeo = new THREE.PlaneGeometry(26, 22, 64, 64);
waterGeo.rotateX(-Math.PI / 2);
const waterMat = new THREE.MeshStandardMaterial({
  color: 0x0284c7,
  roughness: 0.15,
  metalness: 0.35,
  transparent: true,
  opacity: 0.84,
});
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.position.set(0, -2.8, 0);
waterMesh.receiveShadow = true;
scene.add(waterMesh);

const waterBasePos = waterGeo.attributes.position.array.slice();

// Foam / spray particles
const particleCount = 260;
const particleGeo = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 22;
  particlePositions[i * 3 + 1] = -2.7 + Math.random() * 0.8;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0xbae6fd,
  size: 0.14,
  transparent: true,
  opacity: 0.7,
});
const foamParticles = new THREE.Points(particleGeo, particleMat);
scene.add(foamParticles);

// --- 3. Large Rotating Turbines ---
const turbines = [];
function createTurbine(x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  // Outer housing ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.22, 16, 48),
    darkSteelMat
  );
  ring.rotation.y = Math.PI / 2;
  group.add(ring);

  // Spinning rotor
  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 1.4, 24),
    steelMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.castShadow = true;
  rotor.add(hub);

  const bladeCount = 12;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.2, 0.55),
      steelMat
    );
    blade.position.set(0, Math.cos(angle) * 1.45, Math.sin(angle) * 1.45);
    blade.rotation.x = angle;
    blade.rotation.y = 0.35; // Pitch angle
    blade.castShadow = true;
    rotor.add(blade);
  }

  group.add(rotor);
  scene.add(group);
  turbines.push(rotor);
  return group;
}

createTurbine(-5.5, -1.2, -3.5);
createTurbine(5.5, -1.2, -3.5);

// --- 4. Mechanical Platforms & Movable Gantry Bridge ---
const platformGroup = new THREE.Group();
scene.add(platformGroup);

// Main elevated platform (front-center)
const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 6), steelMat);
mainDeck.position.set(0, 1.0, 2.5);
mainDeck.castShadow = true;
mainDeck.receiveShadow = true;
platformGroup.add(mainDeck);

// Support pillars into the pit
[
  [-6.2, -1.5, 0],
  [6.2, -1.5, 0],
  [-6.2, -1.5, 5],
  [6.2, -1.5, 5],
].forEach(([x, y, z]) => {
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.25, 5.2, 12),
    darkSteelMat
  );
  pillar.position.set(x, y, z);
  pillar.castShadow = true;
  platformGroup.add(pillar);
});

// Safety railings
function addRailing(x1, z1, x2, z2, y = 1.65) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(len, 0.06, 0.06),
    brassMat
  );
  rail.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  rail.rotation.y = -Math.atan2(dz, dx);
  platformGroup.add(rail);
}
addRailing(-6.8, 5.3, 6.8, 5.3);
addRailing(-6.8, -0.3, -6.8, 5.3);
addRailing(6.8, -0.3, 6.8, 5.3);

// Movable Gantry Bridge spanning the turbine pit
const gantryBridge = new THREE.Group();
const gantryDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 1.8), darkSteelMat);
gantryBridge.add(gantryDeck);
gantryBridge.position.set(0, 3.2, -3.5);
scene.add(gantryBridge);

// --- 5. Flywheel-Coil Monochord Assembly ---
const monochordGroup = new THREE.Group();
monochordGroup.position.set(0, 1.3, 2.5);
scene.add(monochordGroup);

// Resonant soundboard base
const soundboard = new THREE.Mesh(
  new THREE.BoxGeometry(10.4, 0.35, 2.2),
  darkSteelMat.clone()
);
soundboard.castShadow = true;
soundboard.receiveShadow = true;
soundboard.userData.componentKey = 'soundboard';
monochordGroup.add(soundboard);

// Copper electromagnetic pickup coils under the strings
const coilMeshes = [];
for (let x = -3.2; x <= 3.2; x += 1.6) {
  const coil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.35, 20),
    copperMat.clone()
  );
  coil.position.set(x, 0.32, 0);
  coil.userData.componentKey = 'coils';
  monochordGroup.add(coil);
  coilMeshes.push(coil);
}

// Heavy spinning flywheel at the left end of the monochord
const flywheelGroup = new THREE.Group();
flywheelGroup.position.set(-5.6, 0.8, 0);
monochordGroup.add(flywheelGroup);

const flywheelRim = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.14, 16, 36),
  brassMat.clone()
);
flywheelRim.castShadow = true;
flywheelRim.userData.componentKey = 'flywheel';
flywheelGroup.add(flywheelRim);

for (let i = 0; i < 6; i++) {
  const spoke = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.85, 0.08),
    steelMat.clone()
  );
  spoke.rotation.z = (i / 6) * Math.PI;
  spoke.userData.componentKey = 'flywheel';
  flywheelGroup.add(spoke);
}

// String anchor posts (Left = -4.6, Right = +4.6 -> total length 9.2)
const stringLeftX = -4.6;
const stringRightX = 4.6;
const stringLength = stringRightX - stringLeftX;

[-4.6, 4.6].forEach((x) => {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.9, 16),
    brassMat
  );
  post.position.set(x, 0.55, 0);
  monochordGroup.add(post);
});

// Movable Bridge on the Monochord
const movableBridge = new THREE.Group();
const bridgeBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.22, 0.68, 1.5),
  brassMat.clone()
);
bridgeBody.position.y = 0.48;
bridgeBody.castShadow = true;
bridgeBody.userData.componentKey = 'bridge';
movableBridge.add(bridgeBody);

const bridgeIndicator = new THREE.Mesh(
  new THREE.SphereGeometry(0.1, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
);
bridgeIndicator.position.y = 0.92;
bridgeIndicator.userData.componentKey = 'bridge';
movableBridge.add(bridgeIndicator);
monochordGroup.add(movableBridge);

// 3D Position Indicators (ruler ticks + exact ratio markers along front edge)
const rulerGroup = new THREE.Group();
rulerGroup.position.set(0, 0.2, 0.95);
monochordGroup.add(rulerGroup);

for (let t = 0.15; t <= 0.851; t += 0.05) {
  const tick = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.05, 0.14),
    steelMat
  );
  tick.position.x = stringLeftX + t * stringLength;
  rulerGroup.add(tick);
}

[0.5, 2 / 3, 0.75, 0.8].forEach((ratioPos) => {
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.09, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  marker.position.x = stringLeftX + ratioPos * stringLength;
  rulerGroup.add(marker);
});

// Vibrating Strings (3 parallel strings for rich visual & harmonic feel)
const stringOffsetsZ = [-0.35, 0, 0.35];
const stringSegments = 60;
const stringMeshes = [];

stringOffsetsZ.forEach((zOff) => {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array((stringSegments + 1) * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({
    color: zOff === 0 ? 0x38bdf8 : 0xfbbf24,
    linewidth: 2,
  });
  const line = new THREE.Line(geo, mat);
  line.position.set(0, 0.85, zOff);
  monochordGroup.add(line);
  stringMeshes.push(line);
});

// --- 6. Interactive State, Ratio Detection & Web Audio ---
let bridgeRatio = 0.5; // 0.15 to 0.85
let pluckAmplitude = 0.0;
let turbineSpeedMultiplier = 1.0;
let audioEnabled = true;
let audioCtx = null;

const KNOWN_RATIOS = [
  { val: 0.5, label: '2 : 1 (Octave)', mult: 2.0 },
  { val: 2 / 3, label: '3 : 2 (Perfect Fifth)', mult: 1.5 },
  { val: 0.75, label: '4 : 3 (Perfect Fourth)', mult: 4 / 3 },
  { val: 0.8, label: '5 : 4 (Major Third)', mult: 1.25 },
  { val: 1 / 3, label: '3 : 1 (Twelfth)', mult: 3.0 },
  { val: 0.25, label: '4 : 1 (Double Octave)', mult: 4.0 },
];

function getDetectedRatio(pos) {
  let closest = null;
  let minDiff = 0.018;
  for (const r of KNOWN_RATIOS) {
    const diff = Math.abs(pos - r.val);
    if (diff < minDiff) {
      minDiff = diff;
      closest = r;
    }
  }
  const baseFreq = 110; // A2
  const freq = baseFreq / pos;
  return {
    label: closest ? closest.label : `${(1 / pos).toFixed(2)} : 1 (Inharmonic)`,
    isExact: Boolean(closest),
    freq,
  };
}

function playPluckSound(freq) {
  if (!audioEnabled) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 1.85);
  osc2.stop(now + 1.85);
}

// --- UI Bindings ---
const slider = document.getElementById('bridge-slider');
const nudgeLeftBtn = document.getElementById('nudge-left-btn');
const nudgeRightBtn = document.getElementById('nudge-right-btn');
const segmentLenVal = document.getElementById('segment-len-val');
const bridgePosVal = document.getElementById('bridge-pos-val');
const ratioVal = document.getElementById('ratio-val');
const freqVal = document.getElementById('freq-val');
const presetButtons = document.querySelectorAll('.preset-buttons button');
const pluckBtn = document.getElementById('pluck-btn');
const stabilizeBtn = document.getElementById('stabilize-btn');
const spikeBtn = document.getElementById('spike-btn');
const slowmoBtn = document.getElementById('slowmo-btn');
const focusBtn = document.getElementById('focus-btn');
const turbineBtn = document.getElementById('turbine-btn');
const audioBtn = document.getElementById('audio-btn');
const componentPill = document.getElementById('component-pill');
const inspectorDesc = document.getElementById('inspector-desc');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeStatusEl = document.getElementById('challenge-status');
const torqueValEl = document.getElementById('torque-val');
const torqueFillEl = document.getElementById('torque-fill');

const CHALLENGES = [
  { pos: 0.5, label: '2 : 1 (Octave)' },
  { pos: 2 / 3, label: '3 : 2 (Perfect Fifth)' },
  { pos: 0.75, label: '4 : 3 (Perfect Fourth)' },
  { pos: 0.8, label: '5 : 4 (Major Third)' },
];
let currentChallengeIdx = 0;

function updateChallengeUI() {
  const ch = CHALLENGES[currentChallengeIdx];
  const diff = Math.abs(bridgeRatio - ch.pos);
  const isLocked = diff <= 0.015;
  challengeTargetEl.textContent = `Target ${currentChallengeIdx + 1}/${CHALLENGES.length}: ${ch.label}`;
  if (isLocked) {
    challengeStatusEl.textContent = 'RATIO LOCKED! Press Verify & Pluck';
    challengeStatusEl.classList.add('locked');
    bridgeIndicator.material.color.setHex(0x34d399);
  } else {
    challengeStatusEl.textContent = `Move bridge to ${ch.pos.toFixed(3)} (current: ${bridgeRatio.toFixed(3)})`;
    challengeStatusEl.classList.remove('locked');
    bridgeIndicator.material.color.setHex(0x38bdf8);
  }
}

const COMPONENT_INFO = {
  flywheel: {
    title: 'Kinetic Flywheel',
    desc: 'Driven by the hydroelectric turbines below, the spinning flywheel stabilizes rotational energy and induces alternating current in the pickup coils—directly controlling string sustain and vibration amplitude.',
  },
  coils: {
    title: 'Copper Electromagnetic Coils',
    desc: 'Positioned beneath the tensioned strings, these copper coils convert the flywheel’s kinetic energy into magnetic pulses that excite the steel strings into continuous standing waves.',
  },
  bridge: {
    title: 'Movable Harmonic Bridge',
    desc: 'Slides along the soundboard to divide the vibrating string into two exact mathematical segments. Aligning it to integer ratios (2:1, 3:2, 4:3) locks the string into pure harmonic resonance.',
  },
  soundboard: {
    title: 'Resonant Soundboard',
    desc: 'The heavy steel-and-alloy chassis that anchors the string posts, houses the electromagnetic coils, and amplifies the acoustic vibrations of the divided strings.',
  },
};

let selectedComponent = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function highlightComponent(key) {
  selectedComponent = key;
  monochordGroup.traverse((obj) => {
    if (!obj.isMesh || !obj.material || !obj.material.emissive) return;
    if (obj.userData.componentKey === key) {
      obj.material.emissive.setHex(0x0ea5e9);
      obj.material.emissiveIntensity = 0.65;
    } else {
      obj.material.emissive.setHex(
        obj.userData.componentKey === 'coils' ? 0x78350f : 0x000000
      );
      obj.material.emissiveIntensity =
        obj.userData.componentKey === 'coils' ? 0.25 : 0;
    }
  });

  if (key && COMPONENT_INFO[key]) {
    componentPill.textContent = `Selected: ${COMPONENT_INFO[key].title}`;
    inspectorDesc.textContent = COMPONENT_INFO[key].desc;
  }
}

const stringTabButtons = document.querySelectorAll('#string-tabs button');
const stringBridgePositions = [0.35, 0.42, 0.58];
let activeStringIdx = 0;

function selectString(idx) {
  activeStringIdx = idx;
  currentChallengeIdx = idx;
  stringTabButtons.forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
  });
  stringMeshes.forEach((line, i) => {
    line.material.color.setHex(i === idx ? 0x38bdf8 : 0xfbbf24);
  });
  const pos = stringBridgePositions[idx];
  slider.value = pos;
  updateBridgeUI(pos);
}

stringTabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectString(parseInt(btn.dataset.str, 10));
  });
});

function setBridgePosition(pos) {
  if (backspinTimer > 0) {
    challengeStatusEl.textContent = 'INSTRUMENT UNSTABLE! Click "Stabilize Flywheel" first.';
    return;
  }
  const clamped = Math.min(0.85, Math.max(0.15, pos));
  stringBridgePositions[activeStringIdx] = clamped;
  slider.value = clamped;
  updateBridgeUI(clamped);
}

nudgeLeftBtn.addEventListener('click', () => {
  setBridgePosition(bridgeRatio - 0.01);
});

nudgeRightBtn.addEventListener('click', () => {
  setBridgePosition(bridgeRatio + 0.01);
});

window.addEventListener('keydown', (e) => {
  if (e.key === '1') selectString(0);
  else if (e.key === '2') selectString(1);
  else if (e.key === '3') selectString(2);
  else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    const step = e.shiftKey ? 0.002 : 0.01;
    setBridgePosition(bridgeRatio - step);
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    const step = e.shiftKey ? 0.002 : 0.01;
    setBridgePosition(bridgeRatio + step);
  }
});

let isDraggingBridge = false;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.8);
const dragIntersect = new THREE.Vector3();

window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#hud')) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(monochordGroup.children, true);
  const hitWithKey = hits.find((h) => h.object.userData.componentKey);
  if (hitWithKey) {
    const key = hitWithKey.object.userData.componentKey;
    highlightComponent(key);
    if (key === 'bridge') {
      isDraggingBridge = true;
      controls.enabled = false;
    }
  }
});

window.addEventListener('pointermove', (e) => {
  if (!isDraggingBridge) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
    const pos = (dragIntersect.x - stringLeftX) / stringLength;
    setBridgePosition(pos);
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingBridge) {
    isDraggingBridge = false;
    controls.enabled = true;
  }
});

let backspinTimer = 0;

function triggerBackspinSpike() {
  backspinTimer = 4.5;
  challengeStatusEl.textContent = 'BACKSPIN SPIKE! Lock ratio & Verify to stabilize!';
  challengeStatusEl.classList.remove('locked');
  challengeStatusEl.style.color = '#f87171';
}

function stabilizeInstrument() {
  if (backspinTimer > 0) {
    backspinTimer = 0;
    waterGlow.color.setHex(0x0ea5e9);
    challengeStatusEl.style.color = '';
    updateChallengeUI();
  }
}

stabilizeBtn.addEventListener('click', stabilizeInstrument);
spikeBtn.addEventListener('click', triggerBackspinSpike);

// Trigger the first backspin spike shortly after Phase 8 loads
setTimeout(triggerBackspinSpike, 2500);
let waveTimeScale = 1.0;
slowmoBtn.addEventListener('click', () => {
  if (waveTimeScale === 1.0) {
    waveTimeScale = 0.18;
    slowmoBtn.textContent = 'Slow-Mo: ON';
  } else {
    waveTimeScale = 1.0;
    slowmoBtn.textContent = 'Slow-Mo: OFF';
  }
});

let isFocusedOnMonochord = false;
focusBtn.addEventListener('click', () => {
  isFocusedOnMonochord = !isFocusedOnMonochord;
  if (isFocusedOnMonochord) {
    camera.position.set(0, 4.2, 8.8);
    controls.target.set(0, 1.8, 2.5);
    focusBtn.textContent = 'Pit Overview';
  } else {
    camera.position.set(11, 7.5, 14);
    controls.target.set(0, 1.2, 0);
    focusBtn.textContent = 'Focus Monochord';
  }
  controls.update();
});

function updateBridgeUI(pos) {
  bridgeRatio = pos;
  movableBridge.position.x = stringLeftX + pos * stringLength;

  const info = getDetectedRatio(pos);
  segmentLenVal.textContent = `${(pos * 100).toFixed(1)}% / ${((1 - pos) * 100).toFixed(1)}%`;
  bridgePosVal.textContent = pos.toFixed(3);
  ratioVal.textContent = info.label;
  ratioVal.style.color = info.isExact ? '#38bdf8' : '#f59e0b';
  freqVal.textContent = `${info.freq.toFixed(1)} Hz`;

  presetButtons.forEach((btn) => {
    const p = parseFloat(btn.dataset.pos);
    btn.classList.toggle('active', Math.abs(p - pos) < 0.005);
  });
  updateChallengeUI();
}

slider.addEventListener('input', (e) => {
  updateBridgeUI(parseFloat(e.target.value));
});

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const pos = parseFloat(btn.dataset.pos);
    slider.value = pos;
    updateBridgeUI(pos);
    triggerPluck();
  });
});

function triggerPluck() {
  pluckAmplitude = 0.22;
  const info = getDetectedRatio(bridgeRatio);
  playPluckSound(info.freq);

  const ch = CHALLENGES[currentChallengeIdx];
  if (Math.abs(bridgeRatio - ch.pos) <= 0.015) {
    if (backspinTimer > 0) {
      backspinTimer = 0;
      waterGlow.color.setHex(0x0ea5e9);
      challengeStatusEl.style.color = '';
    }
    currentChallengeIdx = (currentChallengeIdx + 1) % CHALLENGES.length;
    updateChallengeUI();
  }
}

pluckBtn.addEventListener('click', triggerPluck);

turbineBtn.addEventListener('click', () => {
  if (turbineSpeedMultiplier === 1.0) {
    turbineSpeedMultiplier = 0.45;
    turbineBtn.textContent = 'Turbine Flow: LOW';
  } else {
    turbineSpeedMultiplier = 1.0;
    turbineBtn.textContent = 'Turbine Flow: HIGH';
  }
});

audioBtn.addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  audioBtn.textContent = audioEnabled ? 'Audio: ON' : 'Audio: OFF';
});

updateBridgeUI(0.35);

// --- 7. Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const isBackspin = backspinTimer > 0;
  if (isBackspin) {
    backspinTimer = Math.max(0, backspinTimer - 0.016);
    waterGlow.color.setHex(0xef4444);
    if (backspinTimer === 0) {
      waterGlow.color.setHex(0x0ea5e9);
      challengeStatusEl.style.color = '';
      updateChallengeUI();
    }
  }
  const spinDir = isBackspin ? -1.8 : 1.0;

  // Animate flowing water waves
  const posAttr = waterGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const bx = waterBasePos[i * 3];
    const bz = waterBasePos[i * 3 + 2];
    const wave =
      Math.sin(bx * 0.6 + elapsed * 3.2 * turbineSpeedMultiplier * spinDir) * (isBackspin ? 0.24 : 0.14) +
      Math.cos(bz * 0.8 + elapsed * 2.4 * turbineSpeedMultiplier * spinDir) * 0.1;
    posAttr.setY(i, wave);
  }
  posAttr.needsUpdate = true;
  waterGeo.computeVertexNormals();

  // Animate foam particles flowing forward (or surging backward during backspin)
  const fPos = particleGeo.attributes.position;
  for (let i = 0; i < particleCount; i++) {
    let z = fPos.getZ(i) + 0.08 * turbineSpeedMultiplier * spinDir;
    if (z > 9) z = -9;
    if (z < -9) z = 9;
    fPos.setZ(i, z);
  }
  fPos.needsUpdate = true;

  // Spin turbines & flywheel
  turbines.forEach((rotor, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    rotor.rotation.x += 0.035 * turbineSpeedMultiplier * dir * spinDir;
  });
  flywheelGroup.rotation.z -= 0.06 * turbineSpeedMultiplier * spinDir;

  // Update Backspin Torque Meter & apply excessive torque bridge drift
  const baseTorque = turbineSpeedMultiplier * 32 + Math.sin(elapsed * 2.5) * 6;
  const torquePct = Math.min(
    100,
    Math.max(8, Math.round(isBackspin ? 82 + Math.sin(elapsed * 9) * 12 : baseTorque))
  );
  torqueValEl.textContent = `${torquePct}%`;
  torqueValEl.style.color = torquePct > 75 ? '#f87171' : '#38bdf8';
  torqueFillEl.style.width = `${torquePct}%`;

  if (torquePct > 75 && !isDraggingBridge) {
    setBridgePosition(bridgeRatio + Math.sin(elapsed * 6) * 0.0018);
  }

  // Subtle gantry bridge oscillation
  gantryBridge.position.z = -3.5 + Math.sin(elapsed * 0.4) * 1.4;

  // Animate vibrating strings (standing waves driven by flywheel + pluck)
  const bridgeX = stringLeftX + bridgeRatio * stringLength;
  const waveTime = elapsed * waveTimeScale;
  stringMeshes.forEach((line, idx) => {
    const arr = line.geometry.attributes.position.array;
    const flywheelDrive = 0.012 + 0.014 * turbineSpeedMultiplier;
    const baseAmp = flywheelDrive + pluckAmplitude;
    const freqFactor = 14 + idx * 3;

    for (let i = 0; i <= stringSegments; i++) {
      const t = i / stringSegments;
      const x = stringLeftX + t * stringLength;
      let y = 0;

      if (x <= bridgeX) {
        const localT = (x - stringLeftX) / (bridgeX - stringLeftX);
        y =
          Math.sin(localT * Math.PI) *
          Math.sin(waveTime * (freqFactor / bridgeRatio)) *
          baseAmp;
      } else {
        const localT = (x - bridgeX) / (stringRightX - bridgeX);
        y =
          Math.sin(localT * Math.PI) *
          Math.sin(waveTime * (freqFactor / (1 - bridgeRatio))) *
          baseAmp *
          0.85;
      }

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = 0;
    }
    line.geometry.attributes.position.needsUpdate = true;
  });

  pluckAmplitude *= 0.96;

  controls.update();
  renderer.render(scene, camera);
}

animate();

// --- Resize Handler ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
