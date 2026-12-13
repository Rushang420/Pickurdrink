import * as THREE from 'three';
import {
  createAsahiLabelTexture,
  createHeinekenLabelTexture,
  createTsingtaoLabelTexture,
  createBudweiserLabelTexture,
  createCoronaLabelTexture,
  create1664LabelTexture,
  createSapporoLabelTexture,
  createKirinLabelTexture,
  createGuinnessLabelTexture,
  createCarlsbergLabelTexture,
  createHoegaardenLabelTexture,
  createSnowLabelTexture,
  createMysteryMotionBlurTexture,
  createCondensationMaps,
  createCorkTexture,
  createDynamicDrinkLabelTexture
} from './textures.js';

let sharedBaseCache = null;
const presetTextureCache = new Map();
const dynamicTextureCache = new Map();

const PRESET_GENERATORS = {
  asahi: createAsahiLabelTexture,
  heineken: createHeinekenLabelTexture,
  tsingtao: createTsingtaoLabelTexture,
  budweiser: createBudweiserLabelTexture,
  corona: createCoronaLabelTexture,
  kronenbourg1664: create1664LabelTexture,
  sapporo: createSapporoLabelTexture,
  kirin: createKirinLabelTexture,
  guinness: createGuinnessLabelTexture,
  carlsberg: createCarlsbergLabelTexture,
  hoegaarden: createHoegaardenLabelTexture,
  snow: createSnowLabelTexture
};

function getBaseTextures() {
  if (!sharedBaseCache) {
    sharedBaseCache = {
      mysteryBlur: createMysteryMotionBlurTexture(),
      condensation: createCondensationMaps(),
      cork: createCorkTexture()
    };
  }
  return sharedBaseCache;
}

function getLabelTextureForDrink(drink) {
  if (drink.labelPreset && PRESET_GENERATORS[drink.labelPreset]) {
    if (!presetTextureCache.has(drink.labelPreset)) {
      presetTextureCache.set(drink.labelPreset, PRESET_GENERATORS[drink.labelPreset]());
    }
    return presetTextureCache.get(drink.labelPreset);
  }

  const cacheKey = `${drink.id}|${drink.brand}|${drink.cnName}|${drink.containerType}|${drink.primaryColor}|${drink.secondaryColor}`;
  if (!dynamicTextureCache.has(cacheKey)) {
    dynamicTextureCache.set(cacheKey, createDynamicDrinkLabelTexture(drink));
  }
  return dynamicTextureCache.get(cacheKey);
}

/**
 * Smooth superellipse loft for iconic square whiskey/spirits bottles
 */
function createSuperellipseLoft(profile, radialSegments = 64) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const ringCount = profile.length;
  for (let r = 0; r < ringCount; r++) {
    const { y, rx, rz, power = 2 } = profile[r];
    const v = r / (ringCount - 1);

    for (let s = 0; s <= radialSegments; s++) {
      const u = s / radialSegments;
      const theta = Math.PI + u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const exp = 2 / power;

      const x = Math.sign(sinT) * Math.pow(Math.abs(sinT), exp) * rx;
      const z = Math.sign(cosT) * Math.pow(Math.abs(cosT), exp) * rz;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegments; s++) {
      const a = r * stride + s;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const CAN_FINISH = {
  asahi: { metalness: 0.76, roughness: 0.28 },
  sapporo: { metalness: 0.78, roughness: 0.26 },
  guinness: { metalness: 0.32, roughness: 0.44 },
  kirin: { metalness: 0.64, roughness: 0.3 }
};

/**
 * 1. Aluminum Beer Can ('can') with 3D pull-tab & inward score-flap
 */
function buildBeerCan(drink) {
  const baseTex = getBaseTextures();
  const labelTex = getLabelTextureForDrink(drink);
  const finish = CAN_FINISH[drink.labelPreset] || { metalness: 0.6, roughness: 0.3 };

  const group = new THREE.Group();
  const radius = 0.34;
  const height = drink.height || 1.66;

  const canPoints = [
    new THREE.Vector2(0.0, 0.03),
    new THREE.Vector2(0.24, 0.03),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.32, 0.045),
    new THREE.Vector2(radius, 0.11),
    new THREE.Vector2(radius, height - 0.14),
    new THREE.Vector2(0.295, height - 0.04),
    new THREE.Vector2(0.305, height - 0.008),
    new THREE.Vector2(0.295, height),
    new THREE.Vector2(0.282, height - 0.035),
    new THREE.Vector2(0.0, height - 0.038)
  ];

  const warmLid = drink.labelPreset === 'guinness' || drink.labelPreset === 'kirin';
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: warmLid ? 0xe5d3a3 : 0xdbe3ea,
    metalness: 0.92,
    roughness: 0.21,
    bumpMap: baseTex.condensation.bumpMap,
    bumpScale: 0.006
  });

  const shellMesh = new THREE.Mesh(new THREE.LatheGeometry(canPoints, 56), aluminumMat);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  group.add(shellMesh);

  const labelHeight = height - 0.25;
  const labelGeo = new THREE.CylinderGeometry(
    radius + 0.0025,
    radius + 0.0025,
    labelHeight,
    56,
    1,
    true,
    Math.PI,
    Math.PI * 2
  );
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    emissive: 0xffffff,
    emissiveMap: labelTex,
    emissiveIntensity: 0.15,
    metalness: finish.metalness,
    roughness: finish.roughness,
    roughnessMap: baseTex.condensation.roughnessMap,
    bumpMap: baseTex.condensation.bumpMap,
    bumpScale: 0.012
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.11 + labelHeight / 2;
  labelMesh.castShadow = true;
  group.add(labelMesh);

  const lidY = height - 0.036;
  const darkHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.074, 20),
    new THREE.MeshBasicMaterial({ color: 0x050607 })
  );
  darkHole.rotation.x = -Math.PI / 2;
  darkHole.position.set(0, lidY + 0.001, 0.125);
  darkHole.scale.set(0.86, 1.22, 1);
  group.add(darkHole);

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, lidY + 0.0025, 0.055);
  const flapMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.004, 20),
    new THREE.MeshStandardMaterial({ color: 0xc5cfd6, metalness: 0.9, roughness: 0.24 })
  );
  flapMesh.scale.set(0.82, 1, 1.15);
  flapMesh.position.set(0, 0, 0.068);
  flapPivot.add(flapMesh);
  group.add(flapPivot);

  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.012, 16), aluminumMat);
  rivet.position.set(0, lidY + 0.006, 0.0);
  group.add(rivet);

  const tabPivot = new THREE.Group();
  tabPivot.position.set(0, lidY + 0.013, 0.0);

  const tabShape = new THREE.Shape();
  tabShape.absarc(0, -0.08, 0.072, 0, Math.PI * 2, false);
  const fingerHole = new THREE.Path();
  fingerHole.absarc(0, -0.09, 0.042, 0, Math.PI * 2, true);
  tabShape.holes.push(fingerHole);

  const tabFront = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.009, 0.11), aluminumMat);
  tabFront.position.set(0, 0, 0.032);
  tabPivot.add(tabFront);

  const tabRingGeo = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.009,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2
  });
  tabRingGeo.rotateX(Math.PI / 2);
  const tabRing = new THREE.Mesh(tabRingGeo, aluminumMat);
  tabRing.position.set(0, 0.005, 0.0);
  tabPivot.add(tabRing);
  group.add(tabPivot);

  const setOpenProgress = (t) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    let tabAngle;
    if (clamped < 0.52) {
      const p = clamped / 0.52;
      tabAngle = (1 - Math.pow(1 - p, 3)) * 1.38;
    } else {
      const p = (clamped - 0.52) / 0.48;
      tabAngle = THREE.MathUtils.lerp(1.38, 1.06, p * p * (3 - 2 * p));
    }
    tabPivot.rotation.x = tabAngle;
    const flapP = THREE.MathUtils.clamp((clamped - 0.16) / 0.3, 0, 1);
    flapPivot.rotation.x = flapP * 1.18;
  };

  group.userData = {
    drinkId: drink.id,
    openType: 'can',
    mouthLocalPos: new THREE.Vector3(0, height + 0.02, 0.11),
    setOpenProgress
  };
  return group;
}

const TARGET_UNIFORM_HEIGHT = 1.66;

/**
 * Uniformly scales any bottle model to match the exact 1.66 beer-can visual height
 * while preserving authentic bottle silhouette proportions and accurate mouthLocalPos!
 */
function normalizeVesselHeight(rawGroup, rawHeight) {
  const factor = TARGET_UNIFORM_HEIGHT / rawHeight;
  const wrapper = new THREE.Group();
  rawGroup.scale.setScalar(factor);
  wrapper.add(rawGroup);

  const scaledMouth = rawGroup.userData.mouthLocalPos.clone().multiplyScalar(factor);
  wrapper.userData = {
    ...rawGroup.userData,
    mouthLocalPos: scaledMouth
  };
  return wrapper;
}

/**
 * 2. Long-Neck Glass Beer Bottle ('beer-bottle') with crimped 3D crown cap POP-OFF
 */
function buildBeerBottle(drink) {
  const baseTex = getBaseTextures();
  const labelTex = getLabelTextureForDrink(drink);
  const group = new THREE.Group();

  const bodyR = 0.34;
  const totalH = 2.34;
  const neckTop = totalH - 0.05;

  const bottlePoints = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(bodyR * 0.85, 0.0),
    new THREE.Vector2(bodyR, 0.06),
    new THREE.Vector2(bodyR, 1.16),
    new THREE.Vector2(bodyR * 0.94, 1.32),
    new THREE.Vector2(0.24, 1.52),
    new THREE.Vector2(0.155, 1.74),
    new THREE.Vector2(0.125, 2.0),
    new THREE.Vector2(0.122, neckTop - 0.06),
    new THREE.Vector2(0.138, neckTop - 0.015),
    new THREE.Vector2(0.136, neckTop + 0.02),
    new THREE.Vector2(0.105, neckTop + 0.02)
  ];

  const glassCol = new THREE.Color(drink.glassColor || '#f9f7f0');
  const isTintedGlass = glassCol.r + glassCol.g + glassCol.b < 2.2;

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glassCol,
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: isTintedGlass ? 0.66 : 0.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 1.0,
    bumpMap: baseTex.condensation.bumpMap,
    bumpScale: 0.005,
    depthWrite: false
  });

  const bottleMesh = new THREE.Mesh(new THREE.LatheGeometry(bottlePoints, 56), glassMat);
  bottleMesh.renderOrder = 2;
  bottleMesh.castShadow = true;
  group.add(bottleMesh);

  const liquidCol = new THREE.Color(drink.liquidColor || '#dfa126');
  const baseGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(bodyR * 0.92, bodyR * 0.86, 0.16, 44),
    new THREE.MeshPhysicalMaterial({
      color: isTintedGlass ? glassCol : liquidCol,
      roughness: 0.1,
      transparent: true,
      opacity: 0.65,
      clearcoat: 1.0
    })
  );
  baseGlass.position.y = 0.09;
  group.add(baseGlass);

  const liquidPoints = [
    new THREE.Vector2(0.0, 0.15),
    new THREE.Vector2(bodyR * 0.91, 0.16),
    new THREE.Vector2(bodyR * 0.91, 1.15),
    new THREE.Vector2(0.22, 1.5),
    new THREE.Vector2(0.135, 1.76),
    new THREE.Vector2(0.0, 1.77)
  ];
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: liquidCol,
    emissive: liquidCol.clone().multiplyScalar(0.32),
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    clearcoat: 0.8
  });
  const liquidMesh = new THREE.Mesh(new THREE.LatheGeometry(liquidPoints, 44), liquidMat);
  liquidMesh.castShadow = true;
  group.add(liquidMesh);

  const foamDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.134, 0.045, 32),
    new THREE.MeshStandardMaterial({ color: 0xf7f1e1, roughness: 0.75 })
  );
  foamDisc.position.y = 1.79;
  group.add(foamDisc);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.128, 0.148, 0.34, 36),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(drink.primaryColor || '#10285a'),
      metalness: 0.55,
      roughness: 0.28
    })
  );
  collar.position.y = neckTop - 0.28;
  group.add(collar);

  const collarAccent = new THREE.Mesh(
    new THREE.CylinderGeometry(0.149, 0.151, 0.042, 36),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(drink.accentColor || '#e0b64e'),
      metalness: 0.65,
      roughness: 0.25
    })
  );
  collarAccent.position.y = neckTop - 0.44;
  group.add(collarAccent);

  const labelGeo = new THREE.CylinderGeometry(
    bodyR + 0.0035,
    bodyR + 0.0035,
    0.96,
    56,
    1,
    true,
    Math.PI,
    Math.PI * 2
  );
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    emissive: 0xffffff,
    emissiveMap: labelTex,
    emissiveIntensity: 0.22,
    transparent: true,
    alphaTest: 0.04,
    roughness: 0.32,
    metalness: 0.1
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.68;
  labelMesh.renderOrder = 3;
  group.add(labelMesh);

  // 3D Crimped Metallic Crown Cap
  const capGroup = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(drink.accentColor || '#e5bb4c'),
    metalness: 0.85,
    roughness: 0.22
  });
  capGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.148, 0.068, 32), capMat));

  const crimpGeo = new THREE.BoxGeometry(0.016, 0.056, 0.014);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const tooth = new THREE.Mesh(crimpGeo, capMat);
    tooth.position.set(Math.sin(a) * 0.146, -0.01, Math.cos(a) * 0.146);
    tooth.rotation.y = a;
    tooth.rotation.x = 0.16;
    capGroup.add(tooth);
  }

  const capStartY = neckTop + 0.036;
  capGroup.position.set(0, capStartY, 0);
  group.add(capGroup);

  const setOpenProgress = (t) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    if (clamped < 0.16) {
      const p = clamped / 0.16;
      capGroup.position.set(0, capStartY + p * 0.03, 0);
      capGroup.rotation.set(0, 0, -p * 0.32);
    } else {
      const p = (clamped - 0.16) / 0.84;
      const easeOut = 1 - Math.pow(1 - p, 3);
      const arcBoost = Math.sin(p * Math.PI) * 0.32;
      capGroup.position.y = capStartY + 0.03 + easeOut * 0.66 + arcBoost;
      capGroup.position.x = easeOut * 0.38;
      capGroup.position.z = easeOut * 0.08;
      capGroup.rotation.z = -0.32 - easeOut * Math.PI * 2.15;
      capGroup.rotation.x = easeOut * 0.55;
    }
  };

  group.userData = {
    drinkId: drink.id,
    openType: 'crown',
    mouthLocalPos: new THREE.Vector3(0, totalH + 0.04, 0),
    setOpenProgress
  };
  return normalizeVesselHeight(group, totalH);
}

/**
 * 3. Bordeaux Wine / Sake Bottle ('wine-bottle') with natural cork extraction & POP!
 */
function buildWineBottle(drink) {
  const baseTex = getBaseTextures();
  const labelTex = getLabelTextureForDrink(drink);
  const group = new THREE.Group();

  const bodyR = 0.39;
  const neckR = 0.132;
  const height = 2.95;

  const winePoints = [
    new THREE.Vector2(0.0, 0.12),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.35, 0.0),
    new THREE.Vector2(bodyR, 0.06),
    new THREE.Vector2(bodyR, 1.72),
    new THREE.Vector2(0.37, 1.92),
    new THREE.Vector2(0.28, 2.08),
    new THREE.Vector2(0.165, 2.2),
    new THREE.Vector2(neckR, 2.32),
    new THREE.Vector2(neckR, 2.8),
    new THREE.Vector2(0.148, 2.83),
    new THREE.Vector2(0.148, 2.93),
    new THREE.Vector2(0.11, height),
    new THREE.Vector2(0.105, 2.65)
  ];

  const wineGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(drink.glassColor || '#0b160e'),
    metalness: 0.06,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    bumpMap: baseTex.condensation.bumpMap,
    bumpScale: 0.0025
  });

  const bottleMesh = new THREE.Mesh(new THREE.LatheGeometry(winePoints, 56), wineGlassMat);
  bottleMesh.castShadow = true;
  bottleMesh.receiveShadow = true;
  group.add(bottleMesh);

  const foilColor = drink.primaryColor || '#9e151d';
  const foilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.139, 0.14, 0.56, 40, 1, true),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(foilColor), metalness: 0.62, roughness: 0.28 })
  );
  foilMesh.position.y = 2.58;
  group.add(foilMesh);

  const foilBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.141, 0.141, 0.028, 40),
    new THREE.MeshStandardMaterial({ color: 0xd9b360, metalness: 0.85, roughness: 0.25 })
  );
  foilBand.position.y = 2.31;
  group.add(foilBand);

  const arcLen = Math.PI * 0.96;
  const labelGeo = new THREE.CylinderGeometry(
    bodyR + 0.003,
    bodyR + 0.003,
    1.08,
    44,
    1,
    true,
    -arcLen / 2,
    arcLen
  );
  const labelMesh = new THREE.Mesh(
    labelGeo,
    new THREE.MeshStandardMaterial({
      map: labelTex,
      emissive: 0xffffff,
      emissiveMap: labelTex,
      emissiveIntensity: 0.18,
      metalness: 0.04,
      roughness: 0.68
    })
  );
  labelMesh.position.y = 1.04;
  group.add(labelMesh);

  // Natural popping cork
  const corkGroup = new THREE.Group();
  corkGroup.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.102, 0.098, 0.42, 28),
      new THREE.MeshStandardMaterial({ map: baseTex.cork, roughness: 0.88 })
    )
  );
  const wineTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0985, 0.098, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: 0x4a0c18, roughness: 0.65 })
  );
  wineTip.position.y = -0.18;
  corkGroup.add(wineTip);

  const corkStartY = 2.74;
  corkGroup.position.set(0, corkStartY, 0);
  group.add(corkGroup);

  const setOpenProgress = (t) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    if (clamped < 0.34) {
      const p = clamped / 0.34;
      corkGroup.position.y = corkStartY + p * 0.16;
      corkGroup.position.x = 0;
      corkGroup.rotation.y = p * 1.4;
      corkGroup.rotation.z = 0;
    } else {
      const p = (clamped - 0.34) / 0.66;
      const easeOutBack = 1 + 1.35 * Math.pow(p - 1, 3) + 0.35 * Math.pow(p - 1, 2);
      corkGroup.position.y = corkStartY + 0.16 + easeOutBack * 0.68;
      corkGroup.position.x = Math.sin(p * Math.PI * 0.5) * 0.14;
      corkGroup.rotation.y = 1.4 + p * 2.8;
      corkGroup.rotation.z = -p * 0.28;
    }
  };

  group.userData = {
    drinkId: drink.id,
    openType: 'cork',
    mouthLocalPos: new THREE.Vector3(0, height + 0.04, 0),
    setOpenProgress
  };
  return normalizeVesselHeight(group, height);
}

/**
 * 4. Square Heavy Glass Whiskey / Aged Spirits Bottle ('whiskey-bottle') with ribbed screw cap
 */
function buildSquareWhiskeyBottle(drink) {
  const labelTex = getLabelTextureForDrink(drink);
  const group = new THREE.Group();

  const bodyW = 0.39;
  const bodyTop = 1.58;
  const neckTop = 2.4;
  const totalH = 2.52;

  const glassProfile = [
    { y: 0.0, rx: bodyW * 0.94, rz: bodyW * 0.94, power: 6.0 },
    { y: 0.07, rx: bodyW, rz: bodyW, power: 6.5 },
    { y: bodyTop, rx: bodyW, rz: bodyW, power: 6.5 },
    { y: bodyTop + 0.11, rx: bodyW * 0.88, rz: bodyW * 0.88, power: 5.0 },
    { y: bodyTop + 0.25, rx: 0.19, rz: 0.19, power: 3.0 },
    { y: bodyTop + 0.36, rx: 0.145, rz: 0.145, power: 2.0 },
    { y: neckTop - 0.12, rx: 0.132, rz: 0.132, power: 2.0 },
    { y: neckTop, rx: 0.145, rz: 0.145, power: 2.0 },
    { y: totalH - 0.04, rx: 0.132, rz: 0.132, power: 2.0 }
  ];

  const bottleMesh = new THREE.Mesh(
    createSuperellipseLoft(glassProfile, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xf7efe4,
      metalness: 0.04,
      roughness: 0.06,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      depthWrite: false
    })
  );
  bottleMesh.renderOrder = 2;
  bottleMesh.castShadow = true;
  group.add(bottleMesh);

  const liquidCol = new THREE.Color(drink.liquidColor || '#8f430b');
  const liquidProfile = [
    { y: 0.2, rx: bodyW * 0.9, rz: bodyW * 0.9, power: 6.2 },
    { y: bodyTop - 0.04, rx: bodyW * 0.9, rz: bodyW * 0.9, power: 6.2 },
    { y: bodyTop + 0.08, rx: bodyW * 0.76, rz: bodyW * 0.76, power: 4.5 },
    { y: bodyTop + 0.12, rx: 0.01, rz: 0.01, power: 2.0 }
  ];
  const liquidMesh = new THREE.Mesh(
    createSuperellipseLoft(liquidProfile, 48),
    new THREE.MeshPhysicalMaterial({
      color: liquidCol,
      emissive: liquidCol.clone().multiplyScalar(0.36),
      emissiveIntensity: 0.68,
      metalness: 0.08,
      roughness: 0.12,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.92
    })
  );
  liquidMesh.castShadow = true;
  group.add(liquidMesh);

  // Neck threads
  const threadMat = new THREE.MeshPhysicalMaterial({ color: 0xe6dfd6, roughness: 0.18, transparent: true, opacity: 0.7 });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.009, 8, 28), threadMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = neckTop - 0.06 + i * 0.042;
    group.add(ring);
  }

  const frontLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW * 1.72, 1.24),
    new THREE.MeshStandardMaterial({
      map: labelTex,
      emissive: 0xffffff,
      emissiveMap: labelTex,
      emissiveIntensity: 0.18,
      roughness: 0.62,
      metalness: 0.06
    })
  );
  frontLabel.position.set(0, 0.91, bodyW + 0.004);
  frontLabel.renderOrder = 3;
  group.add(frontLabel);

  const neckSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.16, 0.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.5, metalness: 0.2 })
  );
  neckSeal.position.y = neckTop - 0.24;
  group.add(neckSeal);

  // Ribbed Screw Cap
  const capGroup = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.34, metalness: 0.35 });
  capGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.154, 0.26, 36), capMat));

  const ribGeo = new THREE.BoxGeometry(0.012, 0.22, 0.012);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, capMat);
    rib.position.set(Math.sin(a) * 0.152, 0, Math.cos(a) * 0.152);
    rib.rotation.y = a;
    capGroup.add(rib);
  }

  const capAccent = new THREE.Mesh(
    new THREE.CylinderGeometry(0.156, 0.156, 0.036, 36),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(drink.accentColor || '#dcb864'), metalness: 0.85, roughness: 0.24 })
  );
  capAccent.position.y = -0.09;
  capGroup.add(capAccent);

  const capStartY = totalH - 0.06;
  capGroup.position.set(0, capStartY, 0);
  group.add(capGroup);

  const setOpenProgress = (t) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    const spinEase = 1 - Math.pow(1 - clamped, 2.5);
    const liftEase =
      clamped < 0.15
        ? (clamped / 0.15) * 0.12
        : 0.12 + 0.88 * (1 - Math.pow(1 - (clamped - 0.15) / 0.85, 3));

    capGroup.rotation.y = spinEase * Math.PI * 5.0;
    capGroup.position.y = capStartY + liftEase * 0.62;
    capGroup.position.x = Math.max(0, (clamped - 0.5) * 2) * 0.18;
    capGroup.rotation.z = -Math.max(0, (clamped - 0.5) * 2) * 0.22;
  };

  group.userData = {
    drinkId: drink.id,
    openType: 'screw',
    mouthLocalPos: new THREE.Vector3(0, totalH + 0.02, 0),
    setOpenProgress
  };
  return normalizeVesselHeight(group, totalH);
}

/**
 * 5. Clear Apothecary / Spirits / Baijiu / Liqueur Bottle ('vodka-bottle') with metallic screw cap
 */
function buildSpiritsBottle(drink) {
  const baseTex = getBaseTextures();
  const labelTex = getLabelTextureForDrink(drink);
  const group = new THREE.Group();

  const bodyR = 0.42;
  const totalH = 2.38;

  const points = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.35, 0.0),
    new THREE.Vector2(bodyR, 0.07),
    new THREE.Vector2(bodyR, 1.48),
    new THREE.Vector2(0.4, 1.66),
    new THREE.Vector2(0.32, 1.82),
    new THREE.Vector2(0.21, 1.94),
    new THREE.Vector2(0.155, 2.02),
    new THREE.Vector2(0.155, 2.26),
    new THREE.Vector2(0.165, 2.32),
    new THREE.Vector2(0.135, totalH - 0.02)
  ];

  // Ceramic/porcelain baijiu bottles (Moutai ivory, Moutai 1935 crimson, Qinghua Lang navy, Xijiu teal, Gujing obsidian)
  const clearGlassSet = new Set(['#eaf4ff', '#f2f6fa', '#f0f5fa', '#edf5fa', '#eef4fa', '#e6f2fc', '#e8eff7', '#f5f7fa']);
  const isOpaqueCeramic = Boolean(
    drink.glassColor && !clearGlassSet.has(drink.glassColor.toLowerCase())
  );
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isOpaqueCeramic ? drink.glassColor : drink.glassColor || '#eaf4ff'),
    metalness: 0.06,
    roughness: isOpaqueCeramic ? 0.18 : 0.06,
    transparent: !isOpaqueCeramic,
    opacity: isOpaqueCeramic ? 1.0 : 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    bumpMap: baseTex.condensation.bumpMap,
    bumpScale: isOpaqueCeramic ? 0.0015 : 0.004,
    depthWrite: isOpaqueCeramic
  });

  const bottleMesh = new THREE.Mesh(new THREE.LatheGeometry(points, 56), glassMat);
  bottleMesh.renderOrder = isOpaqueCeramic ? 1 : 2;
  bottleMesh.castShadow = true;
  group.add(bottleMesh);

  if (!isOpaqueCeramic) {
    const liqCol = new THREE.Color(drink.liquidColor || '#d6e9ff');
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(bodyR * 0.91, bodyR * 0.91, 1.36, 48),
      new THREE.MeshPhysicalMaterial({
        color: liqCol,
        emissive: liqCol.clone().multiplyScalar(0.22),
        emissiveIntensity: 0.45,
        roughness: 0.08,
        transparent: true,
        opacity: 0.52,
        clearcoat: 0.8
      })
    );
    liquid.position.y = 0.9;
    group.add(liquid);
  }

  const labelGeo = new THREE.CylinderGeometry(
    bodyR + 0.0035,
    bodyR + 0.0035,
    1.34,
    56,
    1,
    true,
    Math.PI,
    Math.PI * 2
  );
  const labelMesh = new THREE.Mesh(
    labelGeo,
    new THREE.MeshStandardMaterial({
      map: labelTex,
      emissive: 0xffffff,
      emissiveMap: labelTex,
      emissiveIntensity: 0.2,
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.28,
      metalness: 0.14
    })
  );
  labelMesh.position.y = 0.88;
  labelMesh.renderOrder = 4;
  group.add(labelMesh);

  // Glass neck threads
  const threadMat = new THREE.MeshPhysicalMaterial({ color: 0xdcecff, roughness: 0.15, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.009, 8, 28), threadMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 2.16 + i * 0.042;
    group.add(ring);
  }

  const capGroup = new THREE.Group();
  const capColor = isOpaqueCeramic ? '#b81c22' : '#dbe4ef';
  capGroup.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.172, 0.25, 36),
      new THREE.MeshStandardMaterial({ color: capColor, metalness: 0.8, roughness: 0.22 })
    )
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.174, 0.174, 0.06, 36),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(drink.accentColor || '#e0b356'), metalness: 0.72, roughness: 0.24 })
  );
  band.position.y = -0.075;
  capGroup.add(band);

  const capStartY = totalH - 0.05;
  capGroup.position.set(0, capStartY, 0);
  group.add(capGroup);

  const setOpenProgress = (t) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    const spinEase = 1 - Math.pow(1 - clamped, 2.5);
    const liftEase =
      clamped < 0.15
        ? (clamped / 0.15) * 0.12
        : 0.12 + 0.88 * (1 - Math.pow(1 - (clamped - 0.15) / 0.85, 3));

    capGroup.rotation.y = spinEase * Math.PI * 5.0;
    capGroup.position.y = capStartY + liftEase * 0.6;
    capGroup.position.x = Math.max(0, (clamped - 0.5) * 2) * 0.16;
    capGroup.rotation.z = -Math.max(0, (clamped - 0.5) * 2) * 0.2;
  };

  group.userData = {
    drinkId: drink.id,
    openType: 'screw',
    mouthLocalPos: new THREE.Vector3(0, totalH + 0.02, 0),
    setOpenProgress
  };
  return normalizeVesselHeight(group, totalH);
}

/**
 * Universal Factory: builds the exact realistic 3D vessel for any drink in JSON DB or User Home Cellar!
 */
export function createDrinkModel(drink) {
  switch (drink.containerType) {
    case 'beer-bottle':
      return buildBeerBottle(drink);
    case 'wine-bottle':
      return buildWineBottle(drink);
    case 'whiskey-bottle':
      return buildSquareWhiskeyBottle(drink);
    case 'vodka-bottle':
      return buildSpiritsBottle(drink);
    case 'can':
    default:
      return buildBeerCan(drink);
  }
}

/**
 * Brand-Agnostic Mystery Optical Motion-Blur Vessel (completely hides identity until deceleration!)
 */
export function createMysterySpinVessel() {
  const baseTex = getBaseTextures();
  const group = new THREE.Group();

  const blurTex = baseTex.mysteryBlur.clone();
  blurTex.needsUpdate = true;

  const coreProfile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.3, 0.04),
    new THREE.Vector2(0.35, 0.14),
    new THREE.Vector2(0.35, 1.24),
    new THREE.Vector2(0.29, 1.44),
    new THREE.Vector2(0.22, 1.58),
    new THREE.Vector2(0.18, 1.65),
    new THREE.Vector2(0.0, 1.66)
  ];

  const coreMat = new THREE.MeshStandardMaterial({
    map: blurTex,
    color: 0xd8e5f2,
    emissive: 0x1a2838,
    emissiveIntensity: 0.45,
    metalness: 0.72,
    roughness: 0.24,
    transparent: true,
    opacity: 0
  });
  const coreMesh = new THREE.Mesh(new THREE.LatheGeometry(coreProfile, 48), coreMat);
  group.add(coreMesh);

  const ghostLayers = [
    { scaleX: 1.15, scaleZ: 0.94, color: 0xcbe4fa, maxOpacity: 0.28 },
    { scaleX: 1.32, scaleZ: 0.86, color: 0xeed9b0, maxOpacity: 0.18 },
    { scaleX: 1.48, scaleZ: 0.78, color: 0x99caf5, maxOpacity: 0.12 }
  ];
  const ghosts = ghostLayers.map((cfg) => {
    const gMat = new THREE.MeshBasicMaterial({
      map: blurTex,
      color: cfg.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const m = new THREE.Mesh(new THREE.LatheGeometry(coreProfile, 36), gMat);
    m.scale.set(cfg.scaleX, 1.0, cfg.scaleZ);
    m.userData.maxOpacity = cfg.maxOpacity;
    group.add(m);
    return m;
  });

  const streakRibbons = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const y = 0.1 + t * 1.48;
    const r = (t > 0.72 ? 0.28 : 0.4) + Math.sin(t * Math.PI) * 0.08;
    const arc = Math.PI * (0.55 + Math.random() * 0.85);
    const ringMat = new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0x9bd2ff : 0xf2d394,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.032 + Math.random() * 0.055, 32, 1, true, 0, arc),
      ringMat
    );
    ring.position.y = y;
    ring.rotation.y = Math.random() * Math.PI * 2;
    ring.userData.speed = 10 + Math.random() * 14;
    group.add(ring);
    streakRibbons.push(ring);
  }

  return {
    group,
    update(alpha, rpmNorm, dt, elapsed, emergeScale = 1.0, morphProgress = 0.0, targetHeight = 1.66) {
      const a = THREE.MathUtils.clamp(alpha, 0, 1);
      group.visible = a > 0.008;
      if (!group.visible) return;

      const heightRatio = THREE.MathUtils.lerp(1.0, targetHeight / 1.66, THREE.MathUtils.clamp(morphProgress, 0, 1));
      group.scale.set(emergeScale, emergeScale * heightRatio, emergeScale);

      blurTex.offset.x = (blurTex.offset.x + dt * (3.5 + rpmNorm * 14.0)) % 1;
      coreMesh.rotation.y += dt * (8 + rpmNorm * 26);
      coreMat.opacity = a * 0.96;

      ghosts.forEach((g, idx) => {
        g.material.opacity = a * g.userData.maxOpacity * (0.45 + rpmNorm * 0.75);
        g.rotation.y = -elapsed * (12 + idx * 5);
        const wobble = 1 + Math.sin(elapsed * 22 + idx) * 0.04 * rpmNorm;
        g.scale.x = ghostLayers[idx].scaleX * wobble;
      });

      streakRibbons.forEach((ring, idx) => {
        ring.rotation.y += dt * ring.userData.speed * (0.4 + rpmNorm * 1.1);
        ring.material.opacity = a * (0.14 + 0.24 * rpmNorm) * (0.7 + 0.3 * Math.sin(elapsed * 18 + idx));
      });
    }
  };
}

/**
 * Attaches or removes a world-space horizontal clipping plane on every mesh material
 * inside the hero bottle so it smoothly materializes from bottom to top while spinning!
 */
export function applyRevealClipPlane(group, plane) {
  const planes = plane ? [plane] : [];
  group.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    if (Array.isArray(obj.material)) {
      obj.material.forEach((m) => {
        m.clippingPlanes = planes;
        m.needsUpdate = true;
      });
    } else {
      obj.material.clippingPlanes = planes;
      obj.material.needsUpdate = true;
    }
  });
}

/**
 * Sleek luminous horizontal emergence ring that glides smoothly from y = 0 to y = 1.68
 * along the rising bottom-to-top bottle reveal edge!
 */
export function createRevealScanRing() {
  const group = new THREE.Group();

  // Sharp crisp inner luminous halo ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.014, 12, 56), ringMat);
  torus.rotation.x = Math.PI / 2;
  group.add(torus);

  // Soft wide horizontal light disc around the emerging waterline
  const discGeo = new THREE.PlaneGeometry(1.7, 1.7);
  discGeo.rotateX(-Math.PI / 2);
  const discMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uOpacity: { value: 0 },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;
        float angle = atan(p.y, p.x);
        float ring = exp(-pow((r - 0.46) * 5.2, 2.0));
        float shimmer = 0.72 + 0.28 * sin(angle * 6.0 - uTime * 16.0);
        float softFill = exp(-r * r * 5.0) * 0.35;
        vec3 col = mix(vec3(0.68, 0.88, 1.0), vec3(0.98, 0.88, 0.68), shimmer * 0.5);
        gl_FragColor = vec4(col, (ring * shimmer + softFill) * uOpacity);
      }
    `
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  group.add(disc);

  return {
    group,
    update(yPos, intensity, elapsed, radiusScale = 1.0) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      group.visible = v > 0.005;
      if (!group.visible) return;
      group.position.y = yPos;
      group.scale.set(radiusScale, 1, radiusScale);
      ringMat.opacity = v * 0.92;
      discMat.uniforms.uOpacity.value = v * 0.78;
      discMat.uniforms.uTime.value = elapsed;
    }
  };
}

/**
 * Silky bottom-up frosted motion-blur veil + orbital speed streaks attached directly to the
 * single continuous bottle — grows from bottom to top in exact sync with revealHeight!
 */
export function attachRevealBlurVeil(bottleGroup, drinkMeta) {
  const baseTex = getBaseTextures();
  const blurTex = baseTex.mysteryBlur.clone();
  blurTex.needsUpdate = true;

  const veilGroup = new THREE.Group();
  const h = drinkMeta.height || 1.66;
  const baseR = 0.37;

  // Translucent horizontal-streaked motion blur shell wrapping the emerging section
  const shroudMat = new THREE.MeshBasicMaterial({
    map: blurTex,
    color: new THREE.Color('#dceeff'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 1.04, baseR * 1.12, h, 36, 1, true), shroudMat);
  shroud.position.y = h * 0.5;
  veilGroup.add(shroud);

  // Subtle luminous speed streak rings around the emerging bottle
  const streaks = [];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const r = baseR * (1.08 + Math.sin(t * Math.PI) * 0.14);
    const arc = Math.PI * (0.65 + (i % 3) * 0.28);
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffffff : 0xf4dca4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.036, 28, 1, true, 0, arc), mat);
    m.position.y = 0.08 + t * (h - 0.16);
    m.rotation.y = (i * Math.PI) / 4;
    veilGroup.add(m);
    streaks.push(m);
  }

  bottleGroup.add(veilGroup);

  return {
    setVeil(intensity, revealHeight, dt, elapsed) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      veilGroup.visible = v > 0.005 && revealHeight > 0.02;
      if (!veilGroup.visible) return;

      const frac = THREE.MathUtils.clamp(revealHeight / h, 0.02, 1.0);
      veilGroup.scale.set(1, frac, 1);

      blurTex.offset.x = (blurTex.offset.x + dt * (5 + v * 14)) % 1;
      shroudMat.opacity = v * 0.52;
      shroud.rotation.y = elapsed * 14;

      streaks.forEach((ring, idx) => {
        ring.rotation.y += dt * (10 + idx * 1.4);
        ring.material.opacity = v * 0.32 * (0.65 + 0.35 * Math.sin(elapsed * 16 + idx));
      });
    }
  };
}
