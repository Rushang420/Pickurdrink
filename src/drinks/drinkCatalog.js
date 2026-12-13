import defaultDrinksRaw from '../data/drinks-db.json';

const STORAGE_CELLAR_KEY = 'pickurdrink_home_cellar_v1';
const STORAGE_EXTRA_DB_KEY = 'pickurdrink_extra_db_v1';
const STORAGE_MODE_KEY = 'pickurdrink_mode_v1';

/**
 * 口味口感分类（核心风味维度，替代酒类分类）
 */
export const TASTE_OPTIONS = [
  {
    key: '清爽杀口',
    label: '清爽杀口',
    defaultPrimary: '#0d6833',
    defaultAccent: '#69c993',
    quote: '冰镇到起雾的利落杀口感，一口冲走白天的倦意。'
  },
  {
    key: '麦香醇厚',
    label: '麦香醇厚',
    defaultPrimary: '#b8181f',
    defaultAccent: '#e6be63',
    quote: '饱满圆润的谷物醇香，顺滑耐喝，越夜越上头。'
  },
  {
    key: '果香微甜',
    label: '果香微甜',
    defaultPrimary: '#124ab8',
    defaultAccent: '#82bdf7',
    quote: '轻盈果香带着恰到好处的微甜，是只属于今晚的温柔微醺。'
  },
  {
    key: '酸甜果香',
    label: '酸甜果香',
    defaultPrimary: '#b82548',
    defaultAccent: '#f29eb0',
    quote: '明亮莓果酸甜在舌尖跳动，清爽开胃，像夏夜里的一阵晚风。'
  },
  {
    key: '酒花微苦',
    label: '酒花微苦',
    defaultPrimary: '#15573c',
    defaultAccent: '#e0a238',
    quote: '柑橘松针与微苦回甘交织，专治白天的平淡无奇。'
  },
  {
    key: '焦香绵密',
    label: '焦香绵密',
    defaultPrimary: '#141519',
    defaultAccent: '#d9b25e',
    quote: '丝绒般的烘焙焦香在口中化开，适合安静放松的深夜。'
  },
  {
    key: '烟熏木桶',
    label: '烟熏木桶',
    defaultPrimary: '#241811',
    defaultAccent: '#d99e42',
    quote: '橡木桶的焦糖与轻烟熏感，配一首老歌和半块正在融化的冰。'
  },
  {
    key: '凛冽净爽',
    label: '凛冽净爽',
    defaultPrimary: '#1b3b75',
    defaultAccent: '#88c5ff',
    quote: '干净、凛冽、不绕弯子，像深夜推开窗那一阵清醒的冷风。'
  },
  {
    key: '绵柔回甘',
    label: '绵柔回甘',
    defaultPrimary: '#6e1d36',
    defaultAccent: '#e8c47a',
    quote: '入口绵柔顺喉、余韵悠长，慢慢抿不需要赶时间。'
  },
  {
    key: '酱香绵柔',
    label: '酱香绵柔',
    defaultPrimary: '#f2ece0',
    defaultAccent: '#e0b34c',
    quote: '酱香幽雅、空杯留香，小酌一口，今晚的余韵很长。'
  }
];

/**
 * 家庭酒柜极简录入选项：酒的种类（仅用于未命中酒库时智能补全默认配色、口味、酒精度与瓶型）
 */
export const HOME_TYPE_OPTIONS = [
  {
    key: 'beer',
    label: '啤酒',
    defaultPackaging: 'can',
    defaultTaste: '清爽杀口',
    defaultAbv: '5.0%',
    defaultVolume: '500mL',
    primaryColor: '#0e6935',
    secondaryColor: '#f5efe2',
    accentColor: '#48c276',
    glassColor: '#f9f7f0',
    liquidColor: '#dfa126',
    quote: '冰镇到起雾的一口，今晚的疲惫先泡在泡沫里。'
  },
  {
    key: 'wine',
    label: '红酒 / 葡萄酒',
    defaultPackaging: 'wine-bottle',
    defaultTaste: '绵柔回甘',
    defaultAbv: '13.5%',
    defaultVolume: '750mL',
    primaryColor: '#8f1924',
    secondaryColor: '#f4eee2',
    accentColor: '#d95365',
    glassColor: '#0b160e',
    liquidColor: '#5c0c18',
    quote: '拔出木塞慢慢醒开，把白天的急促留给夜色。'
  },
  {
    key: 'whiskey',
    label: '威士忌',
    defaultPackaging: 'screw-bottle',
    defaultTaste: '烟熏木桶',
    defaultAbv: '40%',
    defaultVolume: '700mL',
    primaryColor: '#121215',
    secondaryColor: '#ebd9b5',
    accentColor: '#d99e42',
    glassColor: '#f7efe4',
    liquidColor: '#8f430b',
    quote: '倒上一指宽的琥珀色，配一首老歌和半块正在融化的冰。'
  },
  {
    key: 'vodka',
    label: '伏特加 / 金酒',
    defaultPackaging: 'screw-bottle',
    defaultTaste: '凛冽净爽',
    defaultAbv: '40%',
    defaultVolume: '700mL',
    primaryColor: '#164ec2',
    secondaryColor: '#edf4ff',
    accentColor: '#5c9bff',
    glassColor: '#eaf4ff',
    liquidColor: '#d8ebff',
    quote: '干净、凛冽、不绕弯子，像深夜推开窗那一阵清醒的冷风。'
  },
  {
    key: 'baijiu',
    label: '白酒',
    defaultPackaging: 'screw-bottle',
    defaultTaste: '绵柔回甘',
    defaultAbv: '52%',
    defaultVolume: '500mL',
    primaryColor: '#f2ece0',
    secondaryColor: '#b81c22',
    accentColor: '#e0b356',
    glassColor: '#f2ece0',
    liquidColor: '#ebe4d5',
    quote: '家里珍藏的好酒，小酌一口，醇香慢慢回甘。'
  },
  {
    key: 'other',
    label: '清酒 / 果酒 / 其他',
    defaultPackaging: 'screw-bottle',
    defaultTaste: '果香微甜',
    defaultAbv: '12%',
    defaultVolume: '500mL',
    primaryColor: '#1f4d36',
    secondaryColor: '#f5efe2',
    accentColor: '#82cf9e',
    glassColor: '#e8f5ee',
    liquidColor: '#d4a342',
    quote: '微甜带着淡淡果香与余韵，是只属于今晚家里的放松时刻。'
  }
];

/**
 * 瓶装类型（直接对应 3D 外形与开瓶方式）
 */
export const PACKAGING_OPTIONS = [
  { key: 'can', label: '易拉罐' },
  { key: 'beer-bottle', label: '啤酒瓶（皇冠盖）' },
  { key: 'wine-bottle', label: '木塞瓶' },
  { key: 'screw-bottle', label: '拧盖瓶' }
];

const UNIFORM_DRINK_HEIGHT = 1.66;
const UNIFORM_HERO_CAM_Y = 1.22;
const UNIFORM_HERO_CAM_Z = 3.88;

const CONTAINER_DEFAULTS = {
  can: {
    openType: 'can',
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    defaultVolume: '500mL',
    defaultAbv: '5.0%',
    glassColor: '#eef4fa',
    liquidColor: '#dfa126'
  },
  'beer-bottle': {
    openType: 'crown',
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    defaultVolume: '330mL',
    defaultAbv: '4.8%',
    glassColor: '#f9f7f0',
    liquidColor: '#dfa126'
  },
  'wine-bottle': {
    openType: 'cork',
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    defaultVolume: '750mL',
    defaultAbv: '13.5%',
    glassColor: '#0b160e',
    liquidColor: '#5c0c18'
  },
  'whiskey-bottle': {
    openType: 'screw',
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    defaultVolume: '700mL',
    defaultAbv: '40%',
    glassColor: '#f7efe4',
    liquidColor: '#8f430b'
  },
  'vodka-bottle': {
    openType: 'screw',
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    defaultVolume: '700mL',
    defaultAbv: '40%',
    glassColor: '#eaf4ff',
    liquidColor: '#d8ebff'
  }
};

function getTastePreset(taste) {
  return TASTE_OPTIONS.find((t) => t.key === taste) || TASTE_OPTIONS[0];
}

/**
 * Normalize any raw drink entry (from drinks-db.json, user import, or Home Cellar form)
 */
export function normalizeDrink(raw, fallbackIndex = 0) {
  const containerType =
    raw.containerType && CONTAINER_DEFAULTS[raw.containerType] ? raw.containerType : 'can';
  const cDef = CONTAINER_DEFAULTS[containerType];

  const taste = (raw.taste || '清爽杀口').trim();
  const tPreset = getTastePreset(taste);

  const brand = (raw.brand || raw.cnName || `House Pick #${fallbackIndex + 1}`).trim();
  const cnName = (raw.cnName || raw.brand || brand).trim();
  const abv = (raw.abv || cDef.defaultAbv).trim();
  const volume = (raw.volume || cDef.defaultVolume).trim();
  const style = (raw.style || '').trim().toUpperCase();
  const primaryColor = raw.primaryColor || tPreset.defaultPrimary;
  const accentColor = raw.accentColor || raw.primaryColor || tPreset.defaultAccent;

  return {
    id: raw.id || `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    brand,
    cnName,
    taste,
    style,
    abv,
    volume,
    containerType,
    openType: raw.openType || cDef.openType,
    labelPreset: raw.labelPreset || null,
    primaryColor,
    secondaryColor: raw.secondaryColor || '#f5efe2',
    accentColor,
    glassColor: raw.glassColor || cDef.glassColor,
    liquidColor: raw.liquidColor || cDef.liquidColor,
    mistColor: raw.mistColor || '#eef6ff',
    fireworkPalette:
      Array.isArray(raw.fireworkPalette) && raw.fireworkPalette.length >= 2
        ? raw.fireworkPalette
        : ['#f5faff', accentColor, '#f5dca4'],
    badgeText: raw.badgeText || `${taste} · ${abv}`,
    metaLabel: `${taste} · ${abv} · ${volume}`,
    quote: raw.quote || tPreset.quote,
    height: UNIFORM_DRINK_HEIGHT,
    heroCameraY: UNIFORM_HERO_CAM_Y,
    heroCameraZ: UNIFORM_HERO_CAM_Z,
    isCustom: Boolean(raw.isCustom)
  };
}

let importedExtraDrinks = loadJsonStorage(STORAGE_EXTRA_DB_KEY, []);
let homeCellarDrinks = loadJsonStorage(STORAGE_CELLAR_KEY, []);
let activeMode = loadStringStorage(STORAGE_MODE_KEY, 'all');

function loadJsonStorage(key, fallback) {
  try {
    const str = window.localStorage.getItem(key);
    if (!str) return fallback;
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadStringStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val === 'cellar' || val === 'all' ? val : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    window.localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getAllCatalogDrinks() {
  const merged = [];
  const seenIds = new Set();

  for (let i = 0; i < defaultDrinksRaw.length; i++) {
    const d = normalizeDrink(defaultDrinksRaw[i], i);
    merged.push(d);
    seenIds.add(d.id);
  }
  for (let i = 0; i < importedExtraDrinks.length; i++) {
    const d = normalizeDrink(importedExtraDrinks[i], merged.length);
    if (!seenIds.has(d.id)) {
      merged.push(d);
      seenIds.add(d.id);
    }
  }
  return merged;
}

export function getHomeCellarDrinks() {
  return homeCellarDrinks.map((d, i) => normalizeDrink(d, i));
}

export function getMode() {
  return activeMode;
}

export function setMode(mode) {
  activeMode = mode === 'cellar' ? 'cellar' : 'all';
  saveStorage(STORAGE_MODE_KEY, activeMode);
  return activeMode;
}

export function getActiveDrinkPool() {
  if (activeMode === 'cellar') {
    return getHomeCellarDrinks();
  }
  return getAllCatalogDrinks();
}

/**
 * Fuzzy-match user input name against the built-in 100-drink database
 */
function cleanQuery(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\s·\-_'".()（）]/g, '');
}

export function findDatabaseMatches(query, limit = 4) {
  const q = cleanQuery(query);
  if (!q) return [];

  const all = getAllCatalogDrinks();
  const scored = [];

  for (const d of all) {
    const cn = cleanQuery(d.cnName);
    const br = cleanQuery(d.brand);
    const id = cleanQuery(d.id);

    let score = 0;
    if (cn === q || br === q || id === q) {
      score = 100;
    } else if (cn.startsWith(q) || br.startsWith(q) || id.startsWith(q)) {
      score = 80;
    } else if (cn.includes(q) || br.includes(q) || (q.length >= 2 && (q.includes(cn) || q.includes(br)))) {
      score = 60;
    }

    if (score > 0) {
      scored.push({ drink: d, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.drink);
}

/**
 * Simple 3-field Home Cellar addition:
 * 1) If the drink exists in our database (exact or matched), auto-sync ALL database attributes!
 * 2) Otherwise, infer smart defaults cleanly from (name + drinkType + packaging).
 */
export function addHomeDrinkSimple({ name, drinkTypeKey = 'beer', packagingKey = 'can', matchedId = null }) {
  const rawName = String(name || '').trim();
  const all = getAllCatalogDrinks();

  let dbMatch = null;
  if (matchedId) {
    dbMatch = all.find((d) => d.id === matchedId) || null;
  }
  if (!dbMatch && rawName) {
    const matches = findDatabaseMatches(rawName, 1);
    if (matches.length > 0) {
      dbMatch = matches[0];
    }
  }

  // Map packaging + drinkType -> concrete 3D containerType
  const resolveContainerType = (pkg, typeKey) => {
    if (pkg === 'screw-bottle') {
      return typeKey === 'whiskey' ? 'whiskey-bottle' : 'vodka-bottle';
    }
    return pkg;
  };

  if (dbMatch) {
    const desiredContainer = resolveContainerType(packagingKey, drinkTypeKey);
    const synced = normalizeDrink({
      ...dbMatch,
      // Honor user's chosen packaging if they explicitly switched e.g. can vs bottle
      containerType: desiredContainer || dbMatch.containerType,
      // Only keep labelPreset if containerType matches the preset's native shape
      labelPreset: desiredContainer === dbMatch.containerType ? dbMatch.labelPreset : null,
      openType: undefined,
      isCustom: false
    });
    return {
      drink: addDrinkToHomeCellar(synced),
      syncedFromDb: true
    };
  }

  const typeDef = HOME_TYPE_OPTIONS.find((t) => t.key === drinkTypeKey) || HOME_TYPE_OPTIONS[0];
  const containerType = resolveContainerType(packagingKey || typeDef.defaultPackaging, typeDef.key);

  const created = normalizeDrink({
    brand: rawName,
    cnName: rawName,
    taste: typeDef.defaultTaste,
    abv: typeDef.defaultAbv,
    volume: typeDef.defaultVolume,
    containerType,
    primaryColor: typeDef.primaryColor,
    secondaryColor: typeDef.secondaryColor,
    accentColor: typeDef.accentColor,
    glassColor: typeDef.glassColor,
    liquidColor: typeDef.liquidColor,
    quote: typeDef.quote,
    isCustom: true
  });

  return {
    drink: addDrinkToHomeCellar(created),
    syncedFromDb: false
  };
}

export function addDrinkToHomeCellar(rawInput) {
  const drink = normalizeDrink({ ...rawInput, isCustom: rawInput.isCustom ?? true });
  const existsIdx = homeCellarDrinks.findIndex((item) => item.id === drink.id);
  if (existsIdx >= 0) {
    return normalizeDrink(homeCellarDrinks[existsIdx]);
  }
  homeCellarDrinks.unshift(drink);
  saveStorage(STORAGE_CELLAR_KEY, homeCellarDrinks);
  return drink;
}

export function removeDrinkFromHomeCellar(id) {
  homeCellarDrinks = homeCellarDrinks.filter((item) => item.id !== id);
  saveStorage(STORAGE_CELLAR_KEY, homeCellarDrinks);
}

export function isInHomeCellar(id) {
  return homeCellarDrinks.some((item) => item.id === id);
}

export function importDrinksFromJson(jsonText, target = 'catalog') {
  const parsed = JSON.parse(jsonText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.drinks) ? parsed.drinks : null;
  if (!arr || arr.length === 0) {
    throw new Error('JSON 格式需为数组（如 [ { "brand": "...", "cnName": "...", "taste": "清爽杀口" } ]）');
  }

  let added = 0;
  if (target === 'cellar') {
    arr.forEach((raw, idx) => {
      const d = normalizeDrink({ ...raw, isCustom: true }, idx);
      if (!homeCellarDrinks.some((item) => item.id === d.id)) {
        homeCellarDrinks.unshift(d);
        added++;
      }
    });
    saveStorage(STORAGE_CELLAR_KEY, homeCellarDrinks);
  } else {
    const existingIds = new Set(getAllCatalogDrinks().map((d) => d.id));
    arr.forEach((raw, idx) => {
      const d = normalizeDrink(raw, idx);
      if (!existingIds.has(d.id)) {
        importedExtraDrinks.push(d);
        existingIds.add(d.id);
        added++;
      }
    });
    saveStorage(STORAGE_EXTRA_DB_KEY, importedExtraDrinks);
  }
  return added;
}

export function downloadDatabaseJson(scope = 'catalog') {
  const list = scope === 'cellar' ? getHomeCellarDrinks() : getAllCatalogDrinks();
  const cleanExport = list.map((d) => ({
    id: d.id,
    brand: d.brand,
    cnName: d.cnName,
    taste: d.taste,
    style: d.style || undefined,
    abv: d.abv,
    volume: d.volume,
    containerType: d.containerType,
    labelPreset: d.labelPreset || undefined,
    primaryColor: d.primaryColor,
    secondaryColor: d.secondaryColor,
    accentColor: d.accentColor,
    glassColor: d.glassColor,
    liquidColor: d.liquidColor,
    badgeText: d.badgeText,
    quote: d.quote
  }));

  const blob = new Blob([JSON.stringify(cleanExport, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = scope === 'cellar' ? 'my-home-bar-drinks.json' : 'pickurdrink-drinks-db.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
