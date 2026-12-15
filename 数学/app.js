const documents = [
  { category: "線形代数", name: "senkeioyo_cs_08 (1).pdf", path: "線形代数/senkeioyo_cs_08%20(1).pdf" },
  { category: "線形代数", name: "senkeioyo_cs_09 (1).pdf", path: "線形代数/senkeioyo_cs_09%20(1).pdf" },
  { category: "線形代数", name: "senkeioyo_cs_10 (2).pdf", path: "線形代数/senkeioyo_cs_10%20(2).pdf" },
  { category: "線形代数", name: "senkeioyo_cs_11 (1).pdf", path: "線形代数/senkeioyo_cs_11%20(1).pdf" },
  { category: "線形代数", name: "senkeioyo_cs_12 (1).pdf", path: "線形代数/senkeioyo_cs_12%20(1).pdf" },
  { category: "線形代数", name: "senkeioyo_kimatumae kadai.pdf", path: "線形代数/senkeioyo_kimatumae%20kadai.pdf" },
  { category: "微分積分", name: "biseki_2a_2026_08 (1).pdf", path: "微分積分/biseki_2a_2026_08%20(1).pdf" },
  { category: "微分積分", name: "biseki_2a_2026_09.pdf", path: "微分積分/biseki_2a_2026_09.pdf" },
  { category: "微分積分", name: "biseki_2a_2026_10 (1).pdf", path: "微分積分/biseki_2a_2026_10%20(1).pdf" },
  { category: "微分積分", name: "biseki_2a_2026_11.pdf", path: "微分積分/biseki_2a_2026_11.pdf" },
  { category: "微分積分", name: "biseki_a_2026_kimatumae kadai.pdf", path: "微分積分/biseki_a_2026_kimatumae%20kadai.pdf" },
];

const groups = document.querySelector("#file-groups");
const frame = document.querySelector("#pdf-frame");
document.querySelector(".sidebar-heading .count").textContent = `${String(documents.length).padStart(2, "0")} FILES`;
let selected = 0;
for (const category of [...new Set(documents.map((doc) => doc.category))]) {
  const list = documents.map((doc, index) => ({ ...doc, index })).filter((doc) => doc.category === category);
  const heading = document.createElement("div");
  heading.className = "group-title";
  heading.innerHTML = `<span>${category}</span><small>${String(list.length).padStart(2, "0")}</small>`;
  groups.append(heading);
  for (const doc of list) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `file-item${doc.index === selected ? " active" : ""}`;
    button.innerHTML = `<span class="pdf-icon">PDF</span><span class="file-label" title="${doc.name}">${doc.name}</span>`;
    button.addEventListener("click", () => selectDocument(doc.index));
    groups.append(button);
  }
}

function selectDocument(index) {
  selected = index;
  const doc = documents[index];
  frame.src = `${doc.path}#zoom=70`;
  document.querySelector("#current-category").textContent = doc.category;
  document.querySelector("#file-name").textContent = doc.name;
  const open = document.querySelector("#open-pdf");
  open.href = doc.path;
  document.querySelectorAll(".file-item").forEach((item, itemIndex) => item.classList.toggle("active", itemIndex === index));
}

const layer = document.querySelector("#model-layer");
const canvas = document.querySelector("#model-canvas");
const message = document.querySelector("#model-message");
let THREE, scene, camera, renderer, baseModel, instances = [], animationFrame;
let spawnTimer = null;
let lastTime = 0;
let starting = false;

async function startTsumo() {
  if (instances.length) {
    stopTsumo();
    return;
  }
  if (starting) return;
  starting = true;
  layer.classList.add("active");
  layer.setAttribute("aria-hidden", "false");
  document.querySelector("#tsumo-button").classList.add("is-running");
  document.querySelector("#tsumo-button").setAttribute("aria-pressed", "true");
  message.textContent = "";
  try {
    if (!renderer) await initializeScene();
    addModel();
    spawnTimer = window.setInterval(() => {
      const targetCount = instances.length * 2;
      while (instances.length < targetCount) addModel();
    }, 5000);
    starting = false;
    lastTime = performance.now();
    animate(lastTime);
  } catch (error) {
    console.error(error);
    message.textContent = "3Dモデルを読み込めませんでした。ローカルサーバーから開いてください。";
    stopTsumo();
    starting = false;
  }
}

async function initializeScene() {
  THREE = await import("three");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const SkeletonUtils = await import("three/addons/utils/SkeletonUtils.js");
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.z = 30;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  scene.add(new THREE.HemisphereLight(0xfff2d9, 0x362c27, 2.3));
  const key = new THREE.DirectionalLight(0xffe3ad, 3.2);
  key.position.set(4, 7, 8);
  scene.add(key);
  const rim = new THREE.PointLight(0xf05232, 35, 35);
  rim.position.set(-4, 2, 5);
  scene.add(rim);
  const gltf = await new GLTFLoader().loadAsync("public/models/mahjong_ai_taco_bombardment.glb");
  baseModel = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(baseModel);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  baseModel.position.sub(center);
  baseModel.scale.setScalar(2.8 / Math.max(size.x, size.y, size.z, 0.001));
  fitScene();
  window.addEventListener("resize", fitScene);
  initializeScene.cloneModel = SkeletonUtils.clone;
  initializeScene.animations = gltf.animations;
}

function addModel() {
  const object = initializeScene.cloneModel(baseModel);
  scene.add(object);
  const extent = objectSize(object);
  const w = window.innerWidth / 100;
  const h = window.innerHeight / 100;
  const marginX = Math.min(extent, w * 0.3);
  const marginY = Math.min(extent, h * 0.3);
  object.position.set((Math.random() - 0.5) * Math.max(0, w - marginX * 2), (Math.random() - 0.5) * Math.max(0, h - marginY * 2), 0);
  object.rotation.y = Math.random() * Math.PI * 2;
  const direction = Math.random() * Math.PI * 2;
  const speed = 1.1 + Math.random() * 1.15;
  const mixer = initializeScene.animations.length ? new THREE.AnimationMixer(object) : null;
  if (mixer) initializeScene.animations.forEach((clip) => mixer.clipAction(clip).play());
  instances.push({ object, mixer, vx: Math.cos(direction) * speed, vy: Math.sin(direction) * speed, extent });
}

function objectSize(object) {
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  return Math.max(size.x, size.y) / 2;
}

function fitScene() {
  if (!renderer || !camera) return;
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  renderer.setSize(width, height, false);
  const worldWidth = width / 100;
  const worldHeight = height / 100;
  camera.left = -worldWidth / 2;
  camera.right = worldWidth / 2;
  camera.top = worldHeight / 2;
  camera.bottom = -worldHeight / 2;
  camera.updateProjectionMatrix();
  for (const item of instances) keepOnScreen(item);
}

function keepOnScreen(item) {
  const halfW = Math.max(0, window.innerWidth / 200 - item.extent * 0.65);
  const halfH = Math.max(0, window.innerHeight / 200 - item.extent * 0.65);
  item.object.position.x = THREE.MathUtils.clamp(item.object.position.x, -halfW, halfW);
  item.object.position.y = THREE.MathUtils.clamp(item.object.position.y, -halfH, halfH);
}

function animate(now) {
  animationFrame = requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  for (const item of instances) {
    const xLimit = Math.max(0, window.innerWidth / 200 - item.extent * 0.65);
    const yLimit = Math.max(0, window.innerHeight / 200 - item.extent * 0.65);
    item.object.position.x += item.vx * dt;
    item.object.position.y += item.vy * dt;
    if (Math.abs(item.object.position.x) >= xLimit) item.vx *= -1;
    if (Math.abs(item.object.position.y) >= yLimit) item.vy *= -1;
    keepOnScreen(item);
    item.object.rotation.y += dt * 1.1;
    item.object.rotation.z = -Math.atan2(item.vy, item.vx) * 0.16;
    item.object.position.z = Math.sin(now / 340 + item.object.id) * 0.18;
    if (item.mixer) item.mixer.update(dt);
  }
  renderer.render(scene, camera);
}

function stopTsumo() {
  if (spawnTimer) window.clearInterval(spawnTimer);
  spawnTimer = null;
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = null;
  for (const { object } of instances) scene?.remove(object);
  instances = [];
  layer.classList.remove("active");
  layer.setAttribute("aria-hidden", "true");
  document.querySelector("#tsumo-button").classList.remove("is-running");
  document.querySelector("#tsumo-button").setAttribute("aria-pressed", "false");
  message.textContent = "";
}

document.querySelector("#tsumo-button").addEventListener("click", startTsumo);
window.addEventListener("keydown", (event) => { if (event.key === "Escape" && instances.length) stopTsumo(); });

