import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let BASE_URL = './';
let dom = {};
let state = {};
let showToastFn = null;
let DINOS = {};

let scene, camera, renderer, controls, loader;
let currentModel = null;
let currentMixer = null;
let currentLoadingPath = null;
let humanModel = null;
let humanMixer = null;
let currentDinoRenderedHeight = 3.1;

export function initThreeViewer(baseUrl, domElements, gameState, showToast, gameDinos) {
  BASE_URL = baseUrl;
  dom = domElements;
  state = gameState;
  showToastFn = showToast;
  DINOS = gameDinos;
}

export function setupThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.8, 6.2);
  renderer = new THREE.WebGLRenderer({ canvas: dom.dinoCanvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.6;
  controls.maxDistance = 9;
  controls.target.set(0, 1.1, 0);
  loader = new GLTFLoader();

  const ambient = new THREE.AmbientLight(0xffffff, 1.55);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.width = 1024;
  key.shadow.mapSize.height = 1024;
  scene.add(key);
  const rim = new THREE.PointLight(0xffd48a, 2, 9);
  rim.position.set(-3.5, 2, 2.5);
  scene.add(rim);
  const floor = createFloor();
  scene.add(floor);

  const resizeObserver = new ResizeObserver(resizeThreeRenderer);
  resizeObserver.observe(dom.dinoCanvas.parentElement);
  
  applyThreeGraphicsSettings();
  loadHumanModel();
}

function createFloor() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#10131f'; ctx.fillRect(0,0,256,256);
  ctx.strokeStyle = 'rgba(242,211,139,.26)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 32) { ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i,256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(256,i); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  for (let i=0;i<120;i++) ctx.fillRect(Math.random()*256, Math.random()*256, 1, 1);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4,4);
  const mat = new THREE.MeshStandardMaterial({ color: 0x23283b, roughness: .9, metalness: .02, map: texture, flatShading: true });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.75, .08, 64), mat);
  mesh.position.y = -.02;
  mesh.receiveShadow = true;
  return mesh;
}

export function resizeThreeRenderer() {
  if (!renderer) return;
  const parent = dom.dinoCanvas.parentElement;
  const { width, height } = parent.getBoundingClientRect();
  if (!width || !height) return;
  const pixel = state.settings.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : state.settings.quality === 'medium' ? Math.min(window.devicePixelRatio, 1.5) : 1;
  renderer.setPixelRatio(pixel);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function modelPath(file) {
  return `${BASE_URL}models/${file}`;
}

export function loadDinoModel(dino) {
  dom.loading3d.classList.remove('hidden');
  const path = modelPath(dino.model);
  currentLoadingPath = path;
  
  if (currentModel) {
    scene.remove(currentModel);
    currentModel.traverse?.(obj => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) Array.isArray(obj.material) ? obj.material.forEach(m => m.dispose?.()) : obj.material.dispose?.();
    });
    currentModel = null;
  }
  currentMixer = null;
  
  loader.load(path, gltf => {
    if (currentLoadingPath !== path) {
      gltf.scene.traverse?.(obj => {
        if (obj.geometry) obj.geometry.dispose?.();
        if (obj.material) Array.isArray(obj.material) ? obj.material.forEach(m => m.dispose?.()) : obj.material.dispose?.();
      });
      return;
    }
    
    const model = gltf.scene;
    currentModel = normalizeModel(model, dino);
    
    currentModel.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = state.settings.shadows;
        obj.receiveShadow = true;
        if (obj.material) {
          obj.material.roughness = Math.min(obj.material.roughness ?? .8, .9);
          obj.material.metalness = Math.min(obj.material.metalness ?? 0, .05);
        }
      }
    });
    scene.add(currentModel);
    
    const dinoBbox = new THREE.Box3().setFromObject(currentModel);
    currentDinoRenderedHeight = Math.max(dinoBbox.getSize(new THREE.Vector3()).y, 0.01);
    repositionHumanModel(dino);

    if (gltf.animations?.length) {
      gltf.animations.forEach(clip => {
        clip.tracks = clip.tracks.filter(track => {
          const isRootPosition = track.name.endsWith('.position') && (
            track.name === '.position' ||
            track.name.startsWith('Armature.position') ||
            track.name.startsWith('RootNode.position') ||
            !track.name.includes('/')
          );
          return !isRootPosition;
        });
      });

      const shouldAnimate = dino.id !== 'brachiosaurus' && 
                            dino.id !== 'meteor' && 
                            !dino.model.includes('brachiosaurus') && 
                            !dino.model.includes('k-pg');

      if (shouldAnimate) {
        currentMixer = new THREE.AnimationMixer(model);
        const action = currentMixer.clipAction(gltf.animations[0]);
        action.play();
      }
    }

    dom.loading3d.classList.add('hidden');
    showToastFn(`${dino.name} berhasil dibuka di DinoDex`);
  }, undefined, err => {
    console.error(err);
    currentModel = createFallbackModel(dino);
    scene.add(currentModel);
    dom.loading3d.classList.add('hidden');
    showToastFn('GLB tidak terbaca, memakai fallback procedural model.');
  });
}

function normalizeModel(model, dino) {
  const wrapper = new THREE.Group();
  const box0 = new THREE.Box3().setFromObject(model);
  const size0 = box0.getSize(new THREE.Vector3());
  const maxDim = Math.max(size0.x, size0.y, size0.z) || 1;
  const target = dino.era === 'extinction' ? 2.6 : 3.1;
  model.scale.setScalar(target / maxDim);

  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -box.min.y, -center.z);

  wrapper.add(model);
  wrapper.rotation.y = -0.35;
  return wrapper;
}

function loadHumanModel() {
  const humanLoader = new GLTFLoader();
  humanLoader.load(
    `${BASE_URL}models/human/human_skeleton.glb`,
    gltf => {
      humanModel = new THREE.Group();
      const inner = gltf.scene;
      const box0 = new THREE.Box3().setFromObject(inner);
      const size0 = box0.getSize(new THREE.Vector3());
      const rawYHeight = size0.y || size0.x || 1;
      inner.scale.setScalar(1 / rawYHeight);

      const box1 = new THREE.Box3().setFromObject(inner);
      const c1 = box1.getCenter(new THREE.Vector3());
      inner.position.set(-c1.x, -box1.min.y, -c1.z);

      inner.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      humanModel.add(inner);
      humanModel.visible = false;
      scene.add(humanModel);

      if (gltf.animations?.length) {
        humanMixer = new THREE.AnimationMixer(inner);
        const action = humanMixer.clipAction(gltf.animations[0]);
        action.play();
      }

      const activeDino = DINOS[state.dino];
      if (activeDino) repositionHumanModel(activeDino);
    },
    undefined,
    err => console.warn('Human skeleton model not found:', err)
  );
}

function repositionHumanModel(dino) {
  if (!humanModel) return;
  const dinoRealHeight = dino.height || 1.7;
  const renderedHeight = currentDinoRenderedHeight || 3.1;
  const unitsPerMetre = renderedHeight / dinoRealHeight;
  const humanThreeHeight = 1.7 * unitsPerMetre;
  humanModel.scale.setScalar(humanThreeHeight);

  const dinoHalfWidth = Math.min(renderedHeight * 0.55, 2.0);
  const humanHalfWidth = humanThreeHeight * 0.25;
  const gap = 0.25;
  humanModel.position.set(dinoHalfWidth + humanHalfWidth + gap, 0, 0);
  humanModel.rotation.y = 0;
  humanModel.visible = state.compare;
}

function createFallbackModel(dino) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ff8b35'), roughness: .85, flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 10), mat);
  body.scale.set(1.45, .55, .55);
  body.position.y = 1;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 8), mat);
  head.position.set(1.55, 1.25, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.6, 10), mat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-1.65, 1.05, 0);
  group.add(body, head, tail);
  group.traverse(obj => { if (obj.isMesh) obj.castShadow = obj.receiveShadow = true; });
  return group;
}

export function tickThreeViewer(rotDelta, autoRotate, compare) {
  if (currentModel && autoRotate) currentModel.rotation.y += rotDelta;
  if (humanModel && compare && currentModel && autoRotate) {
    humanModel.rotation.y = currentModel.rotation.y;
  }
  if (currentMixer) currentMixer.update(0.016);
  if (humanMixer) humanMixer.update(0.016);
  controls?.update();
  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

export function applyThreeGraphicsSettings() {
  if (!renderer) return;
  renderer.shadowMap.enabled = !!state.settings.shadows;
  resizeThreeRenderer();
  if (currentModel) currentModel.traverse(obj => { if (obj.isMesh) obj.castShadow = !!state.settings.shadows; });
}

export function setHumanVisible(visible) {
  if (humanModel) {
    humanModel.visible = visible;
  }
}

export function updateHumanPosition(dino) {
  repositionHumanModel(dino);
}
