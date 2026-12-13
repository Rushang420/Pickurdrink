import * as THREE from 'three';
import {
  HOME_TYPE_OPTIONS,
  PACKAGING_OPTIONS,
  findDatabaseMatches,
  addHomeDrinkSimple,
  getAllCatalogDrinks,
  getHomeCellarDrinks,
  getActiveDrinkPool,
  getMode,
  setMode,
  addDrinkToHomeCellar,
  removeDrinkFromHomeCellar,
  isInHomeCellar,
  importDrinksFromJson,
  downloadDatabaseJson
} from './drinks/drinkCatalog.js';
import { createBarTableTextures } from './drinks/textures.js';
import {
  createDrinkModel,
  applyRevealClipPlane,
  createRevealScanRing,
  attachRevealBlurVeil
} from './drinks/bottleBuilder.js';
import { createBarEnvironmentMap, createVolumetricSpotlightCone } from './scene/barEnvironment.js';
import { createPostProcessing } from './effects/postprocessing.js';
import {
  BarBokeh,
  SummonVortex,
  SpinHelixParticles,
  OpeningMist,
  SnowflakeFireworks,
  CelebrationBubbles,
  CelebrationHalo
} from './effects/particles.js';
import { SoundEngine } from './audio/soundEngine.js';

// ============================================================
// 1. Core Renderer, Scene & Camera
// ============================================================
const container = document.getElementById('canvas-container');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040507);
scene.fog = new THREE.FogExp2(0x040507, 0.066);
scene.environment = createBarEnvironmentMap(renderer);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);

const IDLE_CAM_POS = new THREE.Vector3(0, 6.35, 6.55);
const IDLE_CAM_TARGET = new THREE.Vector3(0, 0.68, 0.16);
camera.position.copy(IDLE_CAM_POS);
camera.lookAt(IDLE_CAM_TARGET);

const postFX = createPostProcessing(renderer, scene, camera);
const sound = new SoundEngine();

// ============================================================
// 2. Moody Single-Overhead-Spotlight Rig + Orbiting Accent Rims
// ============================================================
const ambient = new THREE.AmbientLight(0x161922, 0.36);
scene.add(ambient);

const topSpot = new THREE.SpotLight(0xfff1dc, 62, 22, Math.PI * 0.28, 0.64, 1.35);
topSpot.position.set(0, 8.6, 0.25);
topSpot.target.position.set(0, 0, 0);
topSpot.castShadow = true;
topSpot.shadow.mapSize.set(2048, 2048);
topSpot.shadow.bias = -0.0004;
topSpot.shadow.camera.near = 2.0;
topSpot.shadow.camera.far = 15.0;
scene.add(topSpot);
scene.add(topSpot.target);

const lightCone = createVolumetricSpotlightCone();
scene.add(lightCone);

const leftRim = new THREE.SpotLight(0x8bc2f0, 15, 14, Math.PI * 0.36, 0.85, 1.5);
leftRim.position.set(-4.2, 3.6, -2.8);
leftRim.target.position.set(0, 1.1, 0);
scene.add(leftRim);
scene.add(leftRim.target);

const rightRim = new THREE.SpotLight(0xf2ae63, 13, 14, Math.PI * 0.36, 0.85, 1.5);
rightRim.position.set(4.2, 3.1, -2.5);
rightRim.target.position.set(0, 1.1, 0);
scene.add(rightRim);
scene.add(rightRim.target);

const heroFrontLight = new THREE.SpotLight(0xfff7ec, 0, 12, Math.PI * 0.36, 0.85, 1.35);
heroFrontLight.position.set(0.25, 1.75, 4.5);
heroFrontLight.target.position.set(0, 0.72, 0);
scene.add(heroFrontLight);
scene.add(heroFrontLight.target);

// ============================================================
// 3. Dark Walnut Bar Table
// ============================================================
const tableTextures = createBarTableTextures();
const tableGroup = new THREE.Group();

const tabletop = new THREE.Mesh(
  new THREE.CylinderGeometry(6.0, 6.1, 0.32, 72),
  new THREE.MeshStandardMaterial({
    map: tableTextures.map,
    roughnessMap: tableTextures.roughnessMap,
    roughness: 0.62,
    metalness: 0.08
  })
);
tabletop.position.y = -0.16;
tabletop.receiveShadow = true;
tableGroup.add(tabletop);

const coaster = new THREE.Mesh(
  new THREE.CylinderGeometry(0.68, 0.7, 0.025, 48),
  new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.78, metalness: 0.14 })
);
coaster.position.y = 0.012;
coaster.receiveShadow = true;
tableGroup.add(coaster);

scene.add(tableGroup);

// ============================================================
// 4. Dynamic Bar Table Population (Syncs with Active Mode & Home Cellar!)
// ============================================================
const tableBottlesGroup = new THREE.Group();
scene.add(tableBottlesGroup);

const FULL_TABLE_SLOTS = [
  { x: 0.05, z: 0.18, rotY: -0.12 },
  { x: 0.92, z: 0.35, rotY: -0.34 },
  { x: -0.92, z: 0.28, rotY: 0.32 },
  { x: -0.52, z: -0.78, rotY: 0.2 },
  { x: 0.66, z: -0.82, rotY: -0.25 },
  { x: -1.48, z: -0.42, rotY: 0.45 },
  { x: 1.56, z: -0.32, rotY: -0.52 },
  { x: -0.28, z: 1.12, rotY: 0.14 },
  { x: 0.64, z: 1.24, rotY: -0.24 },
  { x: -1.32, z: -1.48, rotY: 0.38 },
  { x: 1.48, z: -1.35, rotY: -0.44 },
  { x: -1.35, z: 1.05, rotY: 0.42 },
  { x: 1.98, z: 0.68, rotY: -0.62 },
  { x: -2.12, z: 0.44, rotY: 0.64 },
  { x: 0.12, z: -1.86, rotY: 0.08 },
  { x: -0.68, z: -1.96, rotY: 0.24 },
  { x: 2.24, z: -0.92, rotY: -0.68 },
  { x: 1.52, z: 1.44, rotY: -0.45 }
];

let tableBottleItems = [];

function computeSlotsForCount(count) {
  if (count <= 0) return [];
  if (count === 1) return [{ x: 0, z: 0.05, rotY: 0 }];
  if (count <= 6) {
    // Graceful semi-circular cluster right inside the spotlight pool
    const slots = [];
    const radius = count <= 3 ? 0.92 : 1.18;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.72 + (i / Math.max(1, count - 1)) * Math.PI * 1.44;
      const x = Math.sin(a) * radius;
      const z = -Math.cos(a) * radius * 0.72 + 0.15;
      slots.push({ x, z, rotY: -x * 0.26 });
    }
    return slots;
  }
  return FULL_TABLE_SLOTS.slice(0, Math.min(count, FULL_TABLE_SLOTS.length));
}

const TABLE_SHOWCASE_IDS = [
  'asahi',
  'jackdaniels',
  'penfolds389',
  'moutaifeitian',
  'heineken',
  'johnniewalkerblack',
  'corona',
  'lafiterothschild',
  'wuliangye',
  'kronenbourg1664',
  'macallan12',
  'fenjiuqinghua20',
  'budweiser',
  'hibiki',
  'opusone',
  'yanghem6',
  'guinness',
  'guojiao1573'
];

function rebuildTableBottles() {
  // Remove previous models cleanly
  while (tableBottlesGroup.children.length > 0) {
    tableBottlesGroup.remove(tableBottlesGroup.children[0]);
  }
  tableBottleItems = [];

  const activePool = getActiveDrinkPool();
  if (activePool.length === 0) return;

  let displayDrinks;
  if (getMode() === 'all') {
    // Showcase a curated diverse mix of beers, whiskeys, red wines & baijiu on the initial 45° table!
    const byId = new Map(activePool.map((d) => [d.id, d]));
    const picked = TABLE_SHOWCASE_IDS.map((id) => byId.get(id)).filter(Boolean);
    for (const d of activePool) {
      if (picked.length >= FULL_TABLE_SLOTS.length) break;
      if (!picked.some((p) => p.id === d.id)) picked.push(d);
    }
    displayDrinks = picked;
  } else {
    displayDrinks = activePool.slice(0, FULL_TABLE_SLOTS.length);
  }
  const slots = computeSlotsForCount(displayDrinks.length);

  displayDrinks.forEach((drink, idx) => {
    const slot = slots[idx];
    const model = createDrinkModel(drink);
    model.position.set(slot.x, 0, slot.z);
    model.rotation.y = slot.rotY;

    const outward = new THREE.Vector3(slot.x, 0, slot.z);
    if (outward.lengthSq() < 0.01) outward.set(1, 0, 0);
    outward.normalize();

    tableBottlesGroup.add(model);
    tableBottleItems.push({
      model,
      basePos: new THREE.Vector3(slot.x, 0, slot.z),
      baseRotY: slot.rotY,
      outward
    });
  });
}

// ============================================================
// 5. Particle, Spin Mystery & Celebration Systems
// ============================================================
const barBokeh = new BarBokeh(scene);
const summonVortex = new SummonVortex(scene);
const spinHelix = new SpinHelixParticles(scene);
const openingMist = new OpeningMist(scene);
const snowflakeFireworks = new SnowflakeFireworks(scene);
const celebrationBubbles = new CelebrationBubbles(scene);
const celebrationHalo = new CelebrationHalo(scene);

// Horizontal clipping plane + glowing emergence ring for silky bottom-to-top spinning reveal
const revealClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const revealScanRing = createRevealScanRing();
revealScanRing.group.position.set(0, 0.025, 0);
revealScanRing.group.visible = false;
scene.add(revealScanRing.group);

// ============================================================
// 6. State Machine & Animation Choreography
// ============================================================
let appState = 'IDLE';
let stateTime = 0;
let lastDrinkId = null;
let currentDrink = null;

const heroContainer = new THREE.Group();
scene.add(heroContainer);
let heroBottle = null;
let heroRevealVeil = null;
let heroClipActive = false;
let mistTriggered = false;
let fireworksTriggered = false;
let soundOpenTriggered = false;

const camPosTarget = IDLE_CAM_POS.clone();
const camLookCurrent = IDLE_CAM_TARGET.clone();
const camLookTarget = IDLE_CAM_TARGET.clone();
let targetFov = 40;
let tableVisibility = 1.0;

const pointer = { x: 0, y: 0 };
let isDragging = false;
let dragStartX = 0;
let inspectRotY = 0;
let inspectRotTargetY = 0;

// ============================================================
// 7. DOM HUD & Home Cellar Drawer Binding
// ============================================================
const brandSub = document.getElementById('brand-sub');
const idleControls = document.getElementById('idle-controls');
const modeBanner = document.getElementById('mode-banner');
const spinningHint = document.getElementById('spinning-hint');
const statusText = document.getElementById('status-text');
const revealedControls = document.getElementById('revealed-controls');
const drinkCard = document.getElementById('drink-card');
const cardTime = document.getElementById('card-time');
const cardCategory = document.getElementById('card-category');
const cardName = document.getElementById('card-name');
const cardCnName = document.getElementById('card-cn-name');
const cardQuote = document.getElementById('card-quote');

const pickBtn = document.getElementById('pick-btn');
const againBtn = document.getElementById('again-btn');
const backBtn = document.getElementById('back-btn');
const soundToggle = document.getElementById('sound-toggle');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

// Cellar Drawer Elements
const cellarOpenBtn = document.getElementById('cellar-open-btn');
const cellarBtnLabel = document.getElementById('cellar-btn-label');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const cellarDrawer = document.getElementById('cellar-drawer');
const drawerCloseBtn = document.getElementById('drawer-close-btn');
const modeAllBtn = document.getElementById('mode-all-btn');
const modeCellarBtn = document.getElementById('mode-cellar-btn');
const tabAllCount = document.getElementById('tab-all-count');
const tabCellarCount = document.getElementById('tab-cellar-count');
const addDrinkForm = document.getElementById('add-drink-form');
const inputDrinkName = document.getElementById('input-drink-name');
const dbMatchBox = document.getElementById('db-match-box');
const typeChipsEl = document.getElementById('type-chips');
const packagingChipsEl = document.getElementById('packaging-chips');
const cellarListEl = document.getElementById('cellar-list');
const cellarListSummary = document.getElementById('cellar-list-summary');
const catalogSearchInput = document.getElementById('catalog-search-input');
const catalogTasteFilterEl = document.getElementById('catalog-taste-filter');
const catalogQuickListEl = document.getElementById('catalog-quick-list');
const catalogListSummary = document.getElementById('catalog-list-summary');
const exportDbBtn = document.getElementById('export-db-btn');
const exportCellarBtn = document.getElementById('export-cellar-btn');
const importJsonInput = document.getElementById('import-json-input');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2600);
}

// Simple 3-field form & filter state
let selectedTypeOpt = HOME_TYPE_OPTIONS[0];
let selectedPackagingOpt = PACKAGING_OPTIONS[0];
let selectedMatchedDbId = null;
let catalogTasteFilter = '全部';
let catalogSearchQuery = '';

function packagingKeyFromContainer(containerType) {
  if (containerType === 'can') return 'can';
  if (containerType === 'beer-bottle') return 'beer-bottle';
  if (containerType === 'wine-bottle') return 'wine-bottle';
  return 'screw-bottle';
}

function renderFormSelectors() {
  typeChipsEl.innerHTML = '';
  HOME_TYPE_OPTIONS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-chip${opt.key === selectedTypeOpt.key ? ' selected' : ''}`;
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      selectedTypeOpt = opt;
      // Smartly auto-select matching default packaging when switching drink type
      const autoPkg = PACKAGING_OPTIONS.find((p) => p.key === opt.defaultPackaging);
      if (autoPkg) selectedPackagingOpt = autoPkg;
      renderFormSelectors();
    });
    typeChipsEl.appendChild(btn);
  });

  packagingChipsEl.innerHTML = '';
  PACKAGING_OPTIONS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-chip${opt.key === selectedPackagingOpt.key ? ' selected' : ''}`;
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      selectedPackagingOpt = opt;
      renderFormSelectors();
    });
    packagingChipsEl.appendChild(btn);
  });
}

function updateLiveDatabaseMatch() {
  const query = inputDrinkName.value.trim();
  const matches = findDatabaseMatches(query, 4);

  if (matches.length === 0) {
    selectedMatchedDbId = null;
    dbMatchBox.classList.add('hidden');
    dbMatchBox.innerHTML = '';
    return;
  }

  // Default to the top match unless user explicitly tapped another pill
  if (!matches.some((m) => m.id === selectedMatchedDbId)) {
    selectedMatchedDbId = matches[0].id;
  }
  const activeMatch = matches.find((m) => m.id === selectedMatchedDbId) || matches[0];

  // Sync drink type & packaging selectors automatically to matched DB drink
  const matchedPkgKey = packagingKeyFromContainer(activeMatch.containerType);
  const pkgOpt = PACKAGING_OPTIONS.find((p) => p.key === matchedPkgKey);
  if (pkgOpt) {
    const inferredTypeKey =
      activeMatch.containerType === 'wine-bottle'
        ? 'wine'
        : activeMatch.containerType === 'whiskey-bottle'
          ? 'whiskey'
          : activeMatch.containerType === 'vodka-bottle'
            ? 'baijiu'
            : 'beer';
    selectedTypeOpt = HOME_TYPE_OPTIONS.find((t) => t.key === inferredTypeKey) || HOME_TYPE_OPTIONS[0];
    selectedPackagingOpt = pkgOpt;
    renderFormSelectors();
  }

  dbMatchBox.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'match-box-title';
  title.textContent = `酒库已匹配「${activeMatch.cnName}」· 添加时将自动同步完整酒标与口味数据`;
  dbMatchBox.appendChild(title);

  const chipRow = document.createElement('div');
  chipRow.className = 'match-chips';
  matches.forEach((m) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `match-chip${m.id === selectedMatchedDbId ? ' active' : ''}`;
    const pkgText = m.containerType === 'can' ? '易拉罐' : '瓶装';
    chip.textContent = `${m.cnName} · ${pkgText}`;
    chip.addEventListener('click', () => {
      selectedMatchedDbId = m.id;
      inputDrinkName.value = m.cnName;
      updateLiveDatabaseMatch();
    });
    chipRow.appendChild(chip);
  });
  dbMatchBox.appendChild(chipRow);
  dbMatchBox.classList.remove('hidden');
}

inputDrinkName.addEventListener('input', () => {
  selectedMatchedDbId = null;
  updateLiveDatabaseMatch();
});

function syncCellarUI() {
  const allDrinks = getAllCatalogDrinks();
  const cellarDrinks = getHomeCellarDrinks();
  const mode = getMode();

  tabAllCount.textContent = String(allDrinks.length);
  tabCellarCount.textContent = String(cellarDrinks.length);
  cellarListSummary.textContent = `${cellarDrinks.length} 瓶`;
  catalogSearchInput.placeholder = `搜索酒名 / 英文品牌 / 风格（共 ${allDrinks.length} 款）…`;

  modeAllBtn.classList.toggle('active', mode === 'all');
  modeCellarBtn.classList.toggle('active', mode === 'cellar');

  cellarOpenBtn.classList.toggle('cellar-active', mode === 'cellar');
  if (mode === 'cellar') {
    cellarBtnLabel.textContent = `我家酒柜 · ${cellarDrinks.length} 瓶`;
    brandSub.textContent = `MY HOME BAR · ${cellarDrinks.length} DRINKS`;
    modeBanner.textContent =
      cellarDrinks.length > 0
        ? `当前模式：只随机「我的酒柜」(${cellarDrinks.length} 瓶)`
        : '「我的酒柜」还是空的，点右上角添加家里有的酒';
    modeBanner.classList.remove('hidden');
  } else {
    cellarBtnLabel.textContent =
      cellarDrinks.length > 0 ? `我的酒柜 (${cellarDrinks.length})` : '我的酒柜';
    brandSub.textContent = `LATE NIGHT BAR · ${allDrinks.length} DRINKS`;
    modeBanner.classList.add('hidden');
  }

  // Render Home Cellar list
  cellarListEl.innerHTML = '';
  if (cellarDrinks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-tip';
    empty.textContent = '酒柜还是空的。在上方输入家里有的酒，或从下方酒库一键收录。';
    cellarListEl.appendChild(empty);
  } else {
    cellarDrinks.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'cellar-item';
      row.innerHTML = `
        <div class="cellar-item-left">
          <span class="item-swatch" style="background:${d.primaryColor}"></span>
          <div class="item-info">
            <div class="item-name">${escapeHtml(d.cnName || d.brand)}</div>
            <div class="item-meta">${escapeHtml(d.metaLabel)}</div>
          </div>
        </div>
      `;
      const rmBtn = document.createElement('button');
      rmBtn.className = 'remove-btn';
      rmBtn.title = '移出酒柜';
      rmBtn.textContent = '✕';
      rmBtn.addEventListener('click', () => {
        removeDrinkFromHomeCellar(d.id);
        syncCellarUI();
        rebuildTableBottles();
        showToast(`已从酒柜移除「${d.cnName}」`);
      });
      row.appendChild(rmBtn);
      cellarListEl.appendChild(row);
    });
  }

  // Render Taste Filter bar for built-in library
  const availableTastes = ['全部', ...Array.from(new Set(allDrinks.map((d) => d.taste).filter(Boolean)))];
  if (!availableTastes.includes(catalogTasteFilter)) catalogTasteFilter = '全部';
  catalogTasteFilterEl.innerHTML = '';
  availableTastes.forEach((taste) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-chip${taste === catalogTasteFilter ? ' selected' : ''}`;
    btn.textContent = taste;
    btn.addEventListener('click', () => {
      catalogTasteFilter = taste;
      syncCellarUI();
    });
    catalogTasteFilterEl.appendChild(btn);
  });

  // Render Quick-Add filtered by taste + instant search query
  const q = catalogSearchQuery.trim().toLowerCase();
  const filteredCatalog = allDrinks.filter((d) => {
    const matchTaste = catalogTasteFilter === '全部' || d.taste === catalogTasteFilter;
    if (!matchTaste) return false;
    if (!q) return true;
    return (
      d.cnName.toLowerCase().includes(q) ||
      d.brand.toLowerCase().includes(q) ||
      (d.style || '').toLowerCase().includes(q) ||
      (d.taste || '').toLowerCase().includes(q)
    );
  });
  catalogListSummary.textContent = `${filteredCatalog.length} / ${allDrinks.length} 款`;

  catalogQuickListEl.innerHTML = '';
  filteredCatalog.forEach((d) => {
    const added = isInHomeCellar(d.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `quick-pill${added ? ' added' : ''}`;
    btn.innerHTML = `
      <span class="quick-pill-name">
        ${escapeHtml(d.cnName)}
        <span class="quick-pill-meta">${escapeHtml(d.taste)}</span>
      </span>
      <span>${added ? '✓' : '+'}</span>
    `;
    btn.addEventListener('click', () => {
      if (isInHomeCellar(d.id)) {
        removeDrinkFromHomeCellar(d.id);
        showToast(`已移出酒柜：${d.cnName}`);
      } else {
        addDrinkToHomeCellar({ ...d, isCustom: false });
        showToast(`已收录到「我的酒柜」：${d.cnName}`);
      }
      syncCellarUI();
      if (getMode() === 'cellar') rebuildTableBottles();
    });
    catalogQuickListEl.appendChild(btn);
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openDrawer() {
  syncCellarUI();
  drawerBackdrop.classList.add('open');
  cellarDrawer.classList.add('open');
}

function closeDrawer() {
  drawerBackdrop.classList.remove('open');
  cellarDrawer.classList.remove('open');
}

cellarOpenBtn.addEventListener('click', openDrawer);
drawerCloseBtn.addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', closeDrawer);

catalogSearchInput.addEventListener('input', (e) => {
  catalogSearchQuery = e.target.value || '';
  syncCellarUI();
});

modeAllBtn.addEventListener('click', () => {
  setMode('all');
  lastDrinkId = null;
  syncCellarUI();
  rebuildTableBottles();
  showToast('已切换为「全部酒库」随机模式');
});

modeCellarBtn.addEventListener('click', () => {
  setMode('cellar');
  lastDrinkId = null;
  syncCellarUI();
  rebuildTableBottles();
  const count = getHomeCellarDrinks().length;
  showToast(
    count > 0
      ? `已开启「我的酒柜」模式（仅随机你家的 ${count} 瓶酒）`
      : '已切换为「我的酒柜」模式，请先添加家里有的酒'
  );
});

addDrinkForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const rawName = inputDrinkName.value.trim();
  if (!rawName) return;

  const hadEmptyCellar = getHomeCellarDrinks().length === 0;
  const { drink: added, syncedFromDb } = addHomeDrinkSimple({
    name: rawName,
    drinkTypeKey: selectedTypeOpt.key,
    packagingKey: selectedPackagingOpt.key,
    matchedId: selectedMatchedDbId
  });

  // Automatically switch into Cellar Mode when adding their very first home drink for effortless UX!
  if (hadEmptyCellar && getMode() !== 'cellar') {
    setMode('cellar');
  }

  inputDrinkName.value = '';
  selectedMatchedDbId = null;
  dbMatchBox.classList.add('hidden');
  dbMatchBox.innerHTML = '';

  syncCellarUI();
  rebuildTableBottles();

  const syncTag = syncedFromDb ? '（已自动同步酒库完整数据）' : '';
  showToast(
    hadEmptyCellar
      ? `已收录「${added.cnName}」${syncTag}，并自动切换为酒柜模式！`
      : `已收录「${added.cnName}」${syncTag}`
  );
});

exportDbBtn.addEventListener('click', () => {
  downloadDatabaseJson('catalog');
  showToast('已导出完整酒库 JSON（pickurdrink-drinks-db.json）');
});

exportCellarBtn.addEventListener('click', () => {
  if (getHomeCellarDrinks().length === 0) {
    showToast('你的酒柜目前是空的，先添加几瓶酒再导出吧');
    return;
  }
  downloadDatabaseJson('cellar');
  showToast('已导出家庭酒柜 JSON（my-home-bar-drinks.json）');
});

importJsonInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const target = getMode() === 'cellar' ? 'cellar' : 'catalog';
    const addedCount = importDrinksFromJson(text, target);
    syncCellarUI();
    rebuildTableBottles();
    showToast(
      addedCount > 0
        ? `成功导入 ${addedCount} 款酒到${target === 'cellar' ? '「我的酒柜」' : '「啤酒库」'}！`
        : '文件已解析，但没有发现新的酒款（ID 可能重复）'
    );
  } catch (err) {
    showToast(`导入失败：${err.message}`);
  } finally {
    importJsonInput.value = '';
  }
});

// ============================================================
// 8. Core Selection Flow
// ============================================================
function setHudMode(mode) {
  idleControls.classList.toggle('active', mode === 'IDLE');
  spinningHint.classList.toggle('active', mode === 'SPINNING');
  revealedControls.classList.toggle('active', mode === 'REVEALED');
  drinkCard.classList.toggle('visible', mode === 'REVEALED');
  container.classList.toggle('draggable', mode === 'REVEALED');
  if (mode !== 'REVEALED') container.classList.remove('dragging');
}

function updateCardContent(drink) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  cardTime.textContent = `${hh}:${mm} · ${getMode() === 'cellar' ? '我的酒柜' : '今夜微醺'}`;
  cardCategory.textContent = drink.metaLabel;
  cardName.textContent = drink.brand;
  cardCnName.textContent = drink.cnName === drink.brand ? drink.taste : drink.cnName;
  cardQuote.textContent = drink.quote;
}

function pickRandomDrink() {
  const pool = getActiveDrinkPool();
  if (pool.length === 0) return null;
  const candidates = pool.length > 1 ? pool.filter((d) => d.id !== lastDrinkId) : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  lastDrinkId = chosen.id;
  return chosen;
}

function clearHeroBottle() {
  if (heroBottle) {
    applyRevealClipPlane(heroBottle, null);
    heroContainer.remove(heroBottle);
    heroBottle = null;
    heroRevealVeil = null;
    heroClipActive = false;
  }
  heroContainer.visible = false;
  heroContainer.rotation.set(0, 0, 0);
  heroContainer.position.set(0, 0.025, 0);
  heroContainer.scale.set(1, 1, 1);
  revealScanRing.group.visible = false;
  inspectRotY = 0;
  inspectRotTargetY = 0;
}

function prepareHeroBottleForBottomUpSpin() {
  clearHeroBottle();
  heroBottle = createDrinkModel(currentDrink);
  heroRevealVeil = attachRevealBlurVeil(heroBottle, currentDrink);
  // Start strictly clipped at y = 0 so the bottle smoothly emerges from the bottom as it spins!
  revealClipPlane.constant = 0.025;
  applyRevealClipPlane(heroBottle, revealClipPlane);
  heroClipActive = true;
  heroContainer.add(heroBottle);
  heroContainer.visible = true;
  heroContainer.position.set(0, 0.025, 0);
  heroContainer.scale.set(1, 1, 1);
  heroContainer.rotation.set(0, 0, 0);
}

function startDrinkSelection() {
  if (appState !== 'IDLE' && appState !== 'REVEALED') return;

  const chosen = pickRandomDrink();
  if (!chosen) {
    showToast('你的酒柜里还没有酒，先添加家里有的酒再抽吧！');
    openDrawer();
    return;
  }

  closeDrawer();
  sound.playButtonClick();
  snowflakeFireworks.clear();
  celebrationBubbles.setActive(false);

  currentDrink = chosen;
  updateCardContent(currentDrink);

  // Pre-build bottle & label texture right away so SPINNING runs at locked 60fps with zero stutter!
  prepareHeroBottleForBottomUpSpin();

  const fromIdle = appState === 'IDLE';
  appState = fromIdle ? 'APPROACH' : 'SPINNING';
  stateTime = 0;
  mistTriggered = false;
  fireworksTriggered = false;
  soundOpenTriggered = false;

  statusText.textContent =
    getMode() === 'cellar' ? '正在从你的酒柜盲选…' : '正在冰镇盲选今晚的酒…';
  setHudMode('SPINNING');

  if (!fromIdle) {
    sound.startSpinSound();
  }
}

function returnToTable() {
  if (appState !== 'REVEALED') return;
  sound.playButtonClick();
  snowflakeFireworks.clear();
  celebrationBubbles.setActive(false);
  appState = 'RETURNING';
  stateTime = 0;
  setHudMode('IDLE');
}

pickBtn.addEventListener('click', startDrinkSelection);
againBtn.addEventListener('click', startDrinkSelection);
backBtn.addEventListener('click', returnToTable);

soundToggle.addEventListener('click', () => {
  const next = !sound.enabled;
  sound.setEnabled(next);
  iconSoundOn.classList.toggle('hidden', !next);
  iconSoundOff.classList.toggle('hidden', next);
  if (next) sound.playButtonClick();
});

window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;

  if (isDragging && appState === 'REVEALED') {
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    inspectRotTargetY = THREE.MathUtils.clamp(inspectRotTargetY + dx * 0.0085, -1.35, 1.35);
  }
});

container.addEventListener('pointerdown', (e) => {
  if (appState !== 'REVEALED') return;
  isDragging = true;
  dragStartX = e.clientX;
  container.classList.add('dragging');
});

window.addEventListener('pointerup', () => {
  isDragging = false;
  container.classList.remove('dragging');
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  postFX.setSize(w, h);
});

// ============================================================
// 9. Main Animation Loop
// ============================================================
const clock = new THREE.Clock();
const APPROACH_DURATION = 0.56;
const SPIN_DURATION = 3.0;
const SPIN_TURNS = 11;
const OPEN_ANTICIPATION = 0.34;
const OPEN_ANIM_DURATION = 1.05;

function updateTableVisibility(targetVis, dt) {
  tableVisibility = THREE.MathUtils.lerp(tableVisibility, targetVis, Math.min(1, dt * 5.2));
  tableBottlesGroup.visible = tableVisibility > 0.01;
  if (!tableBottlesGroup.visible) return;

  const retreat = 1 - tableVisibility;
  const easedRetreat = retreat * retreat;
  for (let i = 0; i < tableBottleItems.length; i++) {
    const item = tableBottleItems[i];
    item.model.position.x = item.basePos.x + item.outward.x * easedRetreat * 2.8;
    item.model.position.z = item.basePos.z + item.outward.z * easedRetreat * 2.8;
    item.model.position.y = -easedRetreat * 1.4;
    item.model.scale.setScalar(Math.max(0.001, tableVisibility));
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  stateTime += dt;

  let desiredTableVis = 1.0;
  let desiredFrontFill = 2.5;
  let desiredVortex = 0.0;
  let desiredHelix = 0.0;
  let helixRpm = 0.0;
  let desiredBokehOpacity = 0.24;
  let desiredHalo = 0.0;
  let scanRingY = 0.025;
  let scanRingIntensity = 0.0;
  let scanRingRadius = 1.0;
  let rimOrbitAngle = 0.0;

  // Smart portrait framing offset (keeps bottle cleanly ABOVE the bottom info card on mobile/narrow viewports!)
  const isPortrait = camera.aspect < 0.82;
  const portraitZBoost = isPortrait ? 0.65 : 0.0;
  const portraitLookShift = isPortrait ? -0.42 : 0.0;

  if (appState === 'IDLE') {
    desiredTableVis = 1.0;
    desiredFrontFill = 2.6;
    desiredBokehOpacity = 0.22;
    targetFov = 40;

    camPosTarget.set(
      IDLE_CAM_POS.x + pointer.x * 0.45 + Math.sin(elapsed * 0.38) * 0.14,
      IDLE_CAM_POS.y - pointer.y * 0.22 + Math.cos(elapsed * 0.32) * 0.08,
      IDLE_CAM_POS.z
    );
    camLookTarget.copy(IDLE_CAM_TARGET);
  } else if (appState === 'APPROACH') {
    desiredTableVis = 0.0;
    desiredFrontFill = 3.5;
    desiredVortex = 1.0;
    desiredHelix = 0.55;
    helixRpm = 0.85;
    desiredBokehOpacity = 0.34;
    targetFov = 42.0;

    // Keep bottle clipped completely at the bottom while camera sweeps down to tabletop
    revealClipPlane.constant = 0.025;
    scanRingY = 0.03;
    scanRingIntensity = Math.min(1, stateTime / APPROACH_DURATION) * 0.85;
    scanRingRadius = 1.1;

    camPosTarget.set(0.45, 1.5, 4.25 + portraitZBoost);
    camLookTarget.set(0, 0.95 + portraitLookShift, 0);

    if (stateTime >= APPROACH_DURATION) {
      appState = 'SPINNING';
      stateTime = 0;
      sound.startSpinSound();
    }
  } else if (appState === 'SPINNING') {
    desiredTableVis = 0.0;
    desiredBokehOpacity = 0.34;

    const t = Math.min(stateTime / SPIN_DURATION, 1);
    // Silky single-curve deceleration: fast continuous spin -> smooth glide to front (0 mod 2PI)
    const progress = 1 - Math.pow(1 - t, 3.35);
    const rpmNorm = Math.pow(1 - t, 2.35);

    // Progressive bottom-to-top bottle manifestation (0.0 -> 1.0 over first 78% of spin!)
    const riseT = THREE.MathUtils.clamp(t / 0.78, 0, 1);
    const riseEase = riseT < 0.5
      ? 2 * riseT * riseT
      : 1 - Math.pow(-2 * riseT + 2, 2) / 2;
    const bottleH = currentDrink.height || 1.66;
    const revealedHeight = riseEase * (bottleH + 0.12);

    heroContainer.visible = true;
    heroContainer.rotation.y = progress * Math.PI * 2 * SPIN_TURNS;

    if (riseT < 1) {
      revealClipPlane.constant = 0.025 + revealedHeight;
      scanRingY = 0.025 + Math.min(revealedHeight, bottleH);
      // Softly fade ring in from bottom and gracefully dissipate at the top cap
      const ringEnv = Math.sin(Math.min(1, riseT) * Math.PI);
      scanRingIntensity = Math.max(0.25 * (1 - riseT), ringEnv);
      // Slightly tighten ring radius near the narrower bottle neck
      scanRingRadius = riseT > 0.65 && currentDrink.openType !== 'can' ? THREE.MathUtils.lerp(1.05, 0.58, (riseT - 0.65) / 0.35) : 1.05;
    } else {
      // Bottle is 100% emerged -> detach clipping plane cleanly for full crisp glass rendering!
      if (heroClipActive && heroBottle) {
        applyRevealClipPlane(heroBottle, null);
        heroClipActive = false;
      }
      scanRingIntensity = 0;
    }

    // Dynamic frosted motion-blur veil follows the exact emerging height and melts away on deceleration!
    if (heroRevealVeil) {
      const veilAmt = Math.min(1, rpmNorm * 1.35 + (1 - riseT) * 0.45);
      heroRevealVeil.setVeil(veilAmt, Math.max(0.05, revealedHeight), dt, elapsed);
    }

    // Surrounding tabletop vortex & helix swirl fade smoothly as bottle locks in
    desiredVortex = Math.max(0, 1.0 - Math.max(0, t - 0.45) * 1.9);
    desiredHelix = Math.max(0, 1.0 - Math.max(0, t - 0.65) * 3.0);
    helixRpm = rpmNorm;
    rimOrbitAngle = elapsed * (3.0 + rpmNorm * 4.2);

    // Front label light rises smoothly as bottle finishes revealing and decelerating
    desiredFrontFill = THREE.MathUtils.lerp(4.0, 14.2, Math.pow(t, 1.6));
    sound.updateSpinSound(rpmNorm);

    // Smooth continuous arc sweep (no abrupt angle jumps!)
    const sweepAngle = Math.sin(t * Math.PI) * 0.32;
    const baseDist = THREE.MathUtils.lerp(4.25, currentDrink.heroCameraZ, Math.pow(t, 1.25)) + portraitZBoost;
    const camY = THREE.MathUtils.lerp(1.48, currentDrink.heroCameraY, Math.pow(t, 1.2)) + Math.sin(t * Math.PI) * 0.16;
    camPosTarget.set(Math.sin(sweepAngle) * baseDist, camY, Math.cos(sweepAngle) * baseDist);
    camLookTarget.set(0, THREE.MathUtils.lerp(0.92, 1.06, t) + portraitLookShift, 0);
    targetFov = 40.5 + Math.sin(t * Math.PI) * 3.2;

    if (t >= 1) {
      if (heroClipActive && heroBottle) {
        applyRevealClipPlane(heroBottle, null);
        heroClipActive = false;
      }
      heroContainer.rotation.y = 0;
      if (heroRevealVeil) heroRevealVeil.setVeil(0, bottleH, dt, elapsed);
      scanRingIntensity = 0;

      sound.stopSpinSound();
      sound.playLockChime();

      appState = 'OPENING';
      stateTime = 0;
      statusText.textContent = `今晚就喝 · ${currentDrink.cnName}`;
    }
  } else if (appState === 'OPENING') {
    desiredTableVis = 0.0;
    desiredFrontFill = 15.0;
    desiredBokehOpacity = 0.42;
    targetFov = 43.8;

    const focusRatio = Math.min(1, stateTime / (OPEN_ANTICIPATION + 0.38));
    camPosTarget.set(
      0,
      currentDrink.heroCameraY + 0.16 * focusRatio,
      currentDrink.heroCameraZ + 0.22 * focusRatio + portraitZBoost
    );
    camLookTarget.set(0, 1.08 + 0.24 * focusRatio + portraitLookShift, 0);

    if (stateTime >= OPEN_ANTICIPATION) {
      const openElapsed = stateTime - OPEN_ANTICIPATION;
      const openT = Math.min(openElapsed / OPEN_ANIM_DURATION, 1);

      if (!soundOpenTriggered) {
        soundOpenTriggered = true;
        sound.playOpenSound(currentDrink.openType);
      }

      if (heroBottle && heroBottle.userData.setOpenProgress) {
        heroBottle.userData.setOpenProgress(openT);
      }

      const popMoment =
        currentDrink.openType === 'can'
          ? 0.12
          : currentDrink.openType === 'crown'
            ? 0.16
            : currentDrink.openType === 'cork'
              ? 0.34
              : 0.42;

      if (!mistTriggered && openT >= popMoment) {
        mistTriggered = true;
        const mouthWorld = heroBottle.userData.mouthLocalPos.clone();
        heroBottle.localToWorld(mouthWorld);
        openingMist.trigger(mouthWorld, currentDrink.openType, currentDrink.mistColor);
      }

      if (!fireworksTriggered && openT >= popMoment) {
        fireworksTriggered = true;
        snowflakeFireworks.triggerShow(currentDrink.fireworkPalette);
        celebrationBubbles.setActive(true);
        summonVortex.triggerCelebrationPulse(currentDrink.accentColor);
      }

      if (openT >= popMoment) {
        desiredHalo = 1.15;
      }

      if (openT >= popMoment && openT < popMoment + 0.28) {
        const p = (openT - popMoment) / 0.28;
        const kick = Math.sin(p * Math.PI);
        heroContainer.position.y = 0.025 + kick * 0.055;
        camPosTarget.y += kick * 0.05;
        camPosTarget.z += kick * 0.08;
      } else {
        heroContainer.position.y = 0.025;
      }

      if (openT >= 1) {
        heroContainer.position.y = 0.025;
        appState = 'REVEALED';
        stateTime = 0;
        setHudMode('REVEALED');
      }
    }
  } else if (appState === 'REVEALED') {
    desiredTableVis = 0.0;
    desiredFrontFill = 15.2;
    desiredBokehOpacity = 0.4;
    desiredHalo = 0.82 + Math.sin(elapsed * 1.8) * 0.12;
    targetFov = 42.5;

    camPosTarget.set(
      Math.sin(elapsed * 0.45) * 0.16 + pointer.x * 0.08,
      currentDrink.heroCameraY + 0.12 + Math.cos(elapsed * 0.38) * 0.04,
      currentDrink.heroCameraZ + 0.2 + portraitZBoost
    );
    camLookTarget.set(0, 1.22 + portraitLookShift, 0);

    inspectRotY = THREE.MathUtils.lerp(inspectRotY, inspectRotTargetY, Math.min(1, dt * 8));
    heroContainer.rotation.y = inspectRotY;
  } else if (appState === 'RETURNING') {
    desiredTableVis = 1.0;
    desiredFrontFill = 2.6;
    desiredBokehOpacity = 0.22;
    desiredHalo = 0.0;
    targetFov = 40;

    if (heroBottle) {
      const s = Math.max(0.001, 1 - stateTime * 2.8);
      heroContainer.scale.setScalar(s);
      if (s <= 0.01) clearHeroBottle();
    }

    camPosTarget.copy(IDLE_CAM_POS);
    camLookTarget.copy(IDLE_CAM_TARGET);

    if (stateTime >= 0.85) {
      clearHeroBottle();
      appState = 'IDLE';
      stateTime = 0;
    }
  }

  if (appState === 'SPINNING') {
    leftRim.position.set(Math.cos(rimOrbitAngle) * 4.5, 3.3, Math.sin(rimOrbitAngle) * 4.5);
    rightRim.position.set(Math.cos(rimOrbitAngle + Math.PI) * 4.5, 2.9, Math.sin(rimOrbitAngle + Math.PI) * 4.5);
    leftRim.intensity = THREE.MathUtils.lerp(leftRim.intensity, 24, dt * 6);
    rightRim.intensity = THREE.MathUtils.lerp(rightRim.intensity, 22, dt * 6);
  } else {
    leftRim.position.lerp(new THREE.Vector3(-4.2, 3.6, -2.8), Math.min(1, dt * 4));
    rightRim.position.lerp(new THREE.Vector3(4.2, 3.1, -2.5), Math.min(1, dt * 4));
    leftRim.intensity = THREE.MathUtils.lerp(leftRim.intensity, 15, dt * 4);
    rightRim.intensity = THREE.MathUtils.lerp(rightRim.intensity, 13, dt * 4);
  }

  updateTableVisibility(desiredTableVis, dt);
  heroFrontLight.intensity = THREE.MathUtils.lerp(heroFrontLight.intensity, desiredFrontFill, Math.min(1, dt * 5));

  const camLerp = appState === 'APPROACH' ? 4.4 : appState === 'RETURNING' ? 3.8 : 4.5;
  camera.position.lerp(camPosTarget, Math.min(1, dt * camLerp));
  camLookCurrent.lerp(camLookTarget, Math.min(1, dt * camLerp));
  camera.lookAt(camLookCurrent);

  if (Math.abs(camera.fov - targetFov) > 0.02) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 4.5));
    camera.updateProjectionMatrix();
  }

  lightCone.material.uniforms.uIntensity.value = THREE.MathUtils.lerp(
    lightCone.material.uniforms.uIntensity.value,
    appState === 'IDLE' || appState === 'RETURNING' ? 0.058 : 0.034,
    Math.min(1, dt * 3)
  );

  revealScanRing.update(scanRingY, scanRingIntensity, elapsed, scanRingRadius);
  barBokeh.update(elapsed, desiredBokehOpacity);
  summonVortex.update(
    dt,
    elapsed,
    desiredVortex,
    appState === 'SPINNING' ? '#8ec8f5' : currentDrink ? currentDrink.accentColor : '#8ec8f5'
  );
  spinHelix.update(dt, elapsed, desiredHelix, helixRpm);
  openingMist.update(dt);
  snowflakeFireworks.update(dt, elapsed);
  celebrationBubbles.update(dt, elapsed);
  celebrationHalo.update(
    dt,
    elapsed,
    desiredHalo,
    currentDrink ? currentDrink.accentColor : '#e8c27a',
    currentDrink ? currentDrink.height * 0.56 : 1.15
  );
  postFX.update(elapsed);

  postFX.composer.render();
}

// Initialize UI & 3D table
renderFormSelectors();
syncCellarUI();
rebuildTableBottles();
setHudMode('IDLE');
animate();
