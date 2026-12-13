import * as THREE from 'three';
import { createSnowflakeTexture, createSoftGlowTexture } from '../drinks/textures.js';

/**
 * 1. Deep Background Out-of-Focus Bar Bokeh Orbs
 */
export class BarBokeh {
  constructor(scene) {
    const count = 28;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    this.seeds = [];

    const palette = [
      new THREE.Color('#c84438'),
      new THREE.Color('#d99342'),
      new THREE.Color('#e3b868'),
      new THREE.Color('#3b739c'),
      new THREE.Color('#b85d6b')
    ];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = 0.6 + Math.random() * 6.5;
      const z = -6.2 - Math.random() * 6.5;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 1.6 + Math.random() * 2.8;
      this.seeds.push({
        baseX: x,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        speed: 0.25 + Math.random() * 0.4
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const tex = createSoftGlowTexture(true);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: tex },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uOpacity: { value: 0.24 }
      },
      vertexShader: `
        attribute float aSize;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (320.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uOpacity;
        varying vec3 vColor;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor, tex.a * uOpacity);
        }
      `
    });

    this.points = new THREE.Points(geo, this.material);
    scene.add(this.points);
  }

  update(elapsed, targetOpacity = 0.24) {
    this.material.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      this.material.uniforms.uOpacity.value,
      targetOpacity,
      0.05
    );
    const pos = this.points.geometry.attributes.position.array;
    for (let i = 0; i < this.seeds.length; i++) {
      const s = this.seeds[i];
      pos[i * 3] = s.baseX + Math.sin(elapsed * s.speed + s.phase) * 0.22;
      pos[i * 3 + 1] = s.baseY + Math.cos(elapsed * s.speed * 0.8 + s.phase) * 0.14;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}

/**
 * 2. Summon Vortex + Pulsing Tabletop Light-Ripple Shockwaves!
 */
export class SummonVortex {
  constructor(scene) {
    const geo = new THREE.PlaneGeometry(5.6, 5.6);
    geo.rotateX(-Math.PI / 2);

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uPulsePhase: { value: 10 },
        uColor: { value: new THREE.Color('#8ec8f5') }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        uniform float uPulsePhase;
        uniform vec3 uColor;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float angle = atan(p.y, p.x);
          // Fast swirling spiral mist during spin
          float swirl = sin(angle * 5.0 - uTime * 9.5 + r * 14.0) * 0.5 + 0.5;
          float ring = smoothstep(0.75, 0.18, r) * smoothstep(0.05, 0.22, r);
          float core = exp(-r * r * 11.0);

          // Rhythmic expanding tabletop ripples while spinning
          float ripple1 = smoothstep(0.04, 0.0, abs(r - fract(uTime * 0.85) * 0.95));
          float ripple2 = smoothstep(0.035, 0.0, abs(r - fract(uTime * 0.85 + 0.5) * 0.95));
          float ripples = (ripple1 + ripple2 * 0.7) * (1.0 - r) * 0.55;

          float spinAlpha = (ring * (0.4 + 0.6 * swirl) + core * 0.8 + ripples) * uIntensity;

          // Single expanding golden celebration shockwave ring on open!
          float shockR = uPulsePhase * 1.15;
          float shock = smoothstep(0.075, 0.0, abs(r - shockR)) * max(0.0, 1.0 - uPulsePhase) * 0.95;

          vec3 col = mix(uColor, vec3(0.98, 0.94, 0.84), clamp(core * 0.6 + shock, 0.0, 1.0));
          float totalAlpha = spinAlpha * 0.72 + shock;
          gl_FragColor = vec4(col, totalAlpha);
        }
      `
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.set(0, 0.016, 0);
    scene.add(this.mesh);
  }

  triggerCelebrationPulse(colorHex) {
    this.material.uniforms.uPulsePhase.value = 0.0;
    if (colorHex) this.material.uniforms.uColor.value.set(colorHex);
  }

  update(dt, elapsed, intensity, colorHex) {
    this.material.uniforms.uTime.value = elapsed;
    this.material.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      this.material.uniforms.uIntensity.value,
      intensity,
      0.12
    );
    if (this.material.uniforms.uPulsePhase.value < 2.0) {
      this.material.uniforms.uPulsePhase.value += dt * 0.92;
    }
    if (colorHex) {
      this.material.uniforms.uColor.value.lerp(new THREE.Color(colorHex), 0.08);
    }
    this.mesh.visible =
      this.material.uniforms.uIntensity.value > 0.005 || this.material.uniforms.uPulsePhase.value < 1.2;
  }
}

/**
 * 3. SpinHelixParticles (NEW!) — Swirling rising frost & champagne-gold helix vortex during spin!
 * Makes the spinning phase hypnotic, rich, and full of anticipation.
 */
export class SpinHelixParticles {
  constructor(scene) {
    this.count = 260;
    this.items = [];

    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const alphas = new Float32Array(this.count);

    const palette = [
      new THREE.Color('#d8eeff'),
      new THREE.Color('#8ecaff'),
      new THREE.Color('#f7df9c'),
      new THREE.Color('#ffffff')
    ];

    for (let i = 0; i < this.count; i++) {
      const strand = i % 3;
      const heightFrac = Math.random();
      const angle = (strand * Math.PI * 2) / 3 + heightFrac * Math.PI * 4.5 + (Math.random() - 0.5) * 0.55;
      this.items.push({
        baseAngle: angle,
        heightFrac,
        speedY: 0.32 + Math.random() * 0.45,
        radiusOffset: 0.52 + Math.random() * 0.48,
        twinklePhase: Math.random() * Math.PI * 2
      });

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 0.06 + Math.random() * 0.13;
      alphas[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const tex = createSoftGlowTexture(false);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: tex },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (260.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor, tex.a * vAlpha);
        }
      `
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.currentIntensity = 0;
  }

  update(dt, elapsed, targetIntensity, rpmNorm) {
    this.currentIntensity = THREE.MathUtils.lerp(this.currentIntensity, targetIntensity, Math.min(1, dt * 6.5));
    this.points.visible = this.currentIntensity > 0.008;
    if (!this.points.visible) return;

    const pos = this.points.geometry.attributes.position.array;
    const alpha = this.points.geometry.attributes.aAlpha.array;

    const swirlSpeed = 2.6 + rpmNorm * 8.5;
    const radiusScale = 0.72 + rpmNorm * 0.55;

    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.heightFrac = (it.heightFrac + dt * it.speedY * (0.45 + rpmNorm * 1.35)) % 1.0;
      it.baseAngle += dt * swirlSpeed;

      const y = 0.08 + it.heightFrac * 2.45;
      const taper = 1.0 - it.heightFrac * 0.25;
      const r = it.radiusOffset * radiusScale * taper;

      pos[i * 3] = Math.cos(it.baseAngle) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(it.baseAngle) * r;

      const verticalEnv = Math.sin(it.heightFrac * Math.PI);
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 12 + it.twinklePhase);
      alpha[i] = this.currentIntensity * verticalEnv * twinkle * 0.88;
    }

    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.aAlpha.needsUpdate = true;
  }
}

/**
 * 4. Pressurized Beer Fountain / Effervescent Mist Spray (erupts directly from pull-tab or crown-cap!)
 */
export class OpeningMist {
  constructor(scene) {
    this.maxCount = 300;
    this.particles = [];

    const positions = new Float32Array(this.maxCount * 3);
    const colors = new Float32Array(this.maxCount * 3);
    const sizes = new Float32Array(this.maxCount);
    const alphas = new Float32Array(this.maxCount);

    for (let i = 0; i < this.maxCount; i++) {
      this.particles.push({
        active: false,
        age: 0,
        life: 1,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        drag: 0.96,
        gravity: -1.4,
        baseSize: 0.2,
        isSpark: false
      });
      alphas[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const tex = createSoftGlowTexture(false);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: tex },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (270.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor, tex.a * vAlpha);
        }
      `
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  trigger(originWorldPos, openType, tintHex = '#eaf5ff') {
    const tint = new THREE.Color(tintHex);
    const gold = new THREE.Color('#fae2ad');
    const colAttr = this.points.geometry.attributes.color.array;
    const sizeAttr = this.points.geometry.attributes.aSize.array;

    const isCan = openType === 'can';
    const spawnCount = 260;

    let spawned = 0;
    for (let i = 0; i < this.maxCount && spawned < spawnCount; i++) {
      const p = this.particles[i];
      p.active = true;
      p.age = Math.random() * 0.22; // lively sustained effervescent spray
      p.life = 0.85 + Math.random() * 1.1;
      p.pos.copy(originWorldPos);
      p.pos.x += (Math.random() - 0.5) * 0.07;
      p.pos.z += (Math.random() - 0.5) * 0.07;

      const angle = Math.random() * Math.PI * 2;
      const spread = isCan ? 0.55 + Math.random() * 0.95 : 0.42 + Math.random() * 0.82;
      const upSpeed = isCan ? 1.85 + Math.random() * 2.55 : 1.7 + Math.random() * 2.35;

      p.vel.set(Math.cos(angle) * spread, upSpeed, Math.sin(angle) * spread);
      p.isSpark = Math.random() < 0.62;
      p.drag = p.isSpark ? 0.968 : 0.935;
      p.gravity = p.isSpark ? -2.45 : 0.22;
      p.baseSize = p.isSpark ? 0.065 + Math.random() * 0.1 : 0.3 + Math.random() * 0.44;

      const c = p.isSpark && Math.random() > 0.42 ? gold : tint;
      colAttr[i * 3] = c.r;
      colAttr[i * 3 + 1] = c.g;
      colAttr[i * 3 + 2] = c.b;
      sizeAttr[i] = p.baseSize;

      spawned++;
    }
    this.points.geometry.attributes.color.needsUpdate = true;
    this.points.geometry.attributes.aSize.needsUpdate = true;
  }

  update(dt) {
    const posAttr = this.points.geometry.attributes.position.array;
    const alphaAttr = this.points.geometry.attributes.aAlpha.array;
    const sizeAttr = this.points.geometry.attributes.aSize.array;
    let dirty = false;

    for (let i = 0; i < this.maxCount; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        alphaAttr[i] = 0;
        continue;
      }

      const t = p.age / p.life;
      p.vel.y += p.gravity * dt;
      p.vel.multiplyScalar(Math.pow(p.drag, dt * 60));
      p.pos.addScaledVector(p.vel, dt);

      posAttr[i * 3] = p.pos.x;
      posAttr[i * 3 + 1] = p.pos.y;
      posAttr[i * 3 + 2] = p.pos.z;

      const fadeIn = Math.min(1, t * 8);
      const fadeOut = Math.pow(1 - t, 1.45);
      alphaAttr[i] = fadeIn * fadeOut * (p.isSpark ? 0.98 : 0.3);
      sizeAttr[i] = p.isSpark ? p.baseSize * (1 - t * 0.35) : p.baseSize * (1 + t * 1.5);
    }

    if (dirty) {
      this.points.geometry.attributes.position.needsUpdate = true;
      this.points.geometry.attributes.aAlpha.needsUpdate = true;
      this.points.geometry.attributes.aSize.needsUpdate = true;
    }
  }
}

/**
 * 5. Grand Multi-Stage Snowflake Fireworks Behind the Bottle (Bottom-to-Top Rockets -> Crystalline Blooms!)
 * Stage 1: Shimmering firework rockets ascend from bottom of screen behind bottle leaving sparkle trails.
 * Stage 2: At apex behind/above the bottle, each rocket bursts into concentric 360° snowflake crystal blooms!
 */
export class SnowflakeFireworks {
  constructor(scene) {
    this.maxCount = 960;
    this.particles = [];
    this.rockets = [];
    this.scheduledRockets = [];
    this.cursor = 0;

    const positions = new Float32Array(this.maxCount * 3);
    const colors = new Float32Array(this.maxCount * 3);
    const sizes = new Float32Array(this.maxCount);
    const alphas = new Float32Array(this.maxCount);
    const rotations = new Float32Array(this.maxCount);

    for (let i = 0; i < this.maxCount; i++) {
      this.particles.push({
        active: false,
        age: 0,
        life: 1,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        spin: 0,
        drag: 0.96,
        gravity: -0.7,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.25,
        baseSize: 0.2,
        twinkleSpeed: 7 + Math.random() * 9
      });
      alphas[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aRot', new THREE.BufferAttribute(rotations, 1));

    const snowTex = createSnowflakeTexture();
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: snowTex },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aRot;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vRot;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vRot = aRot;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (350.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vRot;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec2 centered = gl_PointCoord - 0.5;
          float c = cos(vRot);
          float s = sin(vRot);
          vec2 rotated = vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5;
          vec4 tex = texture2D(uMap, rotated);
          gl_FragColor = vec4(vColor, tex.a * vAlpha);
        }
      `
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  triggerShow(paletteHex = ['#eef7ff', '#b8daf7', '#f5dfa8']) {
    // Immediate upward fountain plume from bottom behind bottle + 6 full ascending rocket-to-bloom bursts!
    this._spawnUpwardPlume(0, -1.9, 130, paletteHex);

    this.scheduledRockets = [
      { delay: 0.0, startX: 0.0, targetX: 0.0, targetY: 2.28, z: -2.15, burstCount: 155, speed: 2.55, paletteHex },
      { delay: 0.15, startX: -0.5, targetX: -1.45, targetY: 1.92, z: -2.35, burstCount: 125, speed: 2.35, paletteHex },
      { delay: 0.24, startX: 0.5, targetX: 1.45, targetY: 1.98, z: -2.35, burstCount: 125, speed: 2.35, paletteHex },
      { delay: 0.54, startX: -0.25, targetX: -0.95, targetY: 2.52, z: -2.6, burstCount: 130, speed: 2.5, paletteHex },
      { delay: 0.68, startX: 0.25, targetX: 0.95, targetY: 2.48, z: -2.6, burstCount: 130, speed: 2.5, paletteHex },
      { delay: 1.02, startX: 0.0, targetX: 0.0, targetY: 2.62, z: -2.45, burstCount: 165, speed: 2.8, paletteHex }
    ];
  }

  _spawnParticle(pos, vel, color, size, life, drag = 0.96, gravity = -0.8) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.maxCount;
    const p = this.particles[i];
    p.active = true;
    p.age = 0;
    p.life = life;
    p.pos.copy(pos);
    p.vel.copy(vel);
    p.drag = drag;
    p.gravity = gravity;
    p.spin = (Math.random() - 0.5) * 3.0;
    p.swayPhase = Math.random() * Math.PI * 2;
    p.swayAmp = 0.18 + Math.random() * 0.34;
    p.baseSize = size;

    const colAttr = this.points.geometry.attributes.color.array;
    const sizeAttr = this.points.geometry.attributes.aSize.array;
    colAttr[i * 3] = color.r;
    colAttr[i * 3 + 1] = color.g;
    colAttr[i * 3 + 2] = color.b;
    sizeAttr[i] = size;
  }

  _spawnUpwardPlume(x, z, count, paletteHex) {
    const colors = paletteHex.map((h) => new THREE.Color(h));
    for (let k = 0; k < count; k++) {
      const fanAngle = (Math.random() - 0.5) * Math.PI * 0.65;
      const upSpeed = 3.2 + Math.random() * 2.6;
      const pos = new THREE.Vector3(
        x + (Math.random() - 0.5) * 0.6,
        -0.4 + Math.random() * 0.25,
        z + (Math.random() - 0.5) * 0.5
      );
      const vel = new THREE.Vector3(
        Math.sin(fanAngle) * (1.2 + Math.random() * 1.4),
        upSpeed,
        (Math.random() - 0.5) * 0.9
      );
      const size = Math.random() < 0.45 ? 0.22 + Math.random() * 0.22 : 0.1 + Math.random() * 0.1;
      this._spawnParticle(pos, vel, colors[k % colors.length], size, 2.3 + Math.random() * 1.8, 0.964, -1.25);
    }
    this.points.geometry.attributes.color.needsUpdate = true;
    this.points.geometry.attributes.aSize.needsUpdate = true;
  }

  _burstRocket(rocket) {
    const colors = rocket.paletteHex.map((h) => new THREE.Color(h));
    const white = new THREE.Color('#ffffff');

    for (let k = 0; k < rocket.burstCount; k++) {
      // Layered concentric firework bloom (outer snowflake ring + inner golden stardust core)
      const isOuterRing = k < rocket.burstCount * 0.65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = isOuterRing
        ? rocket.speed * (0.78 + Math.random() * 0.42)
        : rocket.speed * (0.28 + Math.random() * 0.42);

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed * 0.85 + 0.55, // slight upward firework lift!
        Math.sin(phi) * Math.sin(theta) * speed * 0.45
      );

      const c = isOuterRing ? colors[k % colors.length] : k % 2 === 0 ? white : colors[2 % colors.length];
      const size = isOuterRing ? 0.22 + Math.random() * 0.24 : 0.1 + Math.random() * 0.12;
      const life = isOuterRing ? 2.2 + Math.random() * 1.9 : 1.5 + Math.random() * 1.2;
      this._spawnParticle(rocket.pos, vel, c, size, life, 0.945, -0.78);
    }
    this.points.geometry.attributes.color.needsUpdate = true;
    this.points.geometry.attributes.aSize.needsUpdate = true;
  }

  clear() {
    this.scheduledRockets = [];
    this.rockets = [];
    const alphaAttr = this.points.geometry.attributes.aAlpha.array;
    for (let i = 0; i < this.maxCount; i++) {
      this.particles[i].active = false;
      alphaAttr[i] = 0;
    }
    this.points.geometry.attributes.aAlpha.needsUpdate = true;
  }

  update(dt, elapsed) {
    // Launch scheduled bottom-to-top rockets
    for (let i = this.scheduledRockets.length - 1; i >= 0; i--) {
      this.scheduledRockets[i].delay -= dt;
      if (this.scheduledRockets[i].delay <= 0) {
        const spec = this.scheduledRockets[i];
        this.rockets.push({
          ...spec,
          pos: new THREE.Vector3(spec.startX, -0.5, spec.z),
          duration: 0.42,
          age: 0,
          trailTimer: 0
        });
        this.scheduledRockets.splice(i, 1);
      }
    }

    // Advance ascending rockets and emit glowing launch tails from bottom to top
    let spawnedAny = false;
    for (let r = this.rockets.length - 1; r >= 0; r--) {
      const rk = this.rockets[r];
      rk.age += dt;
      const p = Math.min(1, rk.age / rk.duration);
      const ease = 1 - Math.pow(1 - p, 2.2);

      rk.pos.x = THREE.MathUtils.lerp(rk.startX, rk.targetX, ease);
      rk.pos.y = THREE.MathUtils.lerp(-0.5, rk.targetY, ease);

      rk.trailTimer += dt;
      if (rk.trailTimer >= 0.018) {
        rk.trailTimer = 0;
        const c = new THREE.Color(rk.paletteHex[0]);
        this._spawnParticle(
          rk.pos,
          new THREE.Vector3((Math.random() - 0.5) * 0.25, -0.45, (Math.random() - 0.5) * 0.2),
          c,
          0.14 + Math.random() * 0.08,
          0.42,
          0.92,
          -0.4
        );
        spawnedAny = true;
      }

      if (p >= 1) {
        this._burstRocket(rk);
        this.rockets.splice(r, 1);
        spawnedAny = true;
      }
    }

    if (spawnedAny) {
      this.points.geometry.attributes.color.needsUpdate = true;
      this.points.geometry.attributes.aSize.needsUpdate = true;
    }

    // Integrate active snowflake particles
    const posAttr = this.points.geometry.attributes.position.array;
    const alphaAttr = this.points.geometry.attributes.aAlpha.array;
    const rotAttr = this.points.geometry.attributes.aRot.array;
    let dirty = false;

    for (let i = 0; i < this.maxCount; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;

      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        alphaAttr[i] = 0;
        continue;
      }

      const t = p.age / p.life;
      p.vel.y += p.gravity * dt;
      p.vel.multiplyScalar(Math.pow(p.drag, dt * 60));

      const flutter = Math.sin(elapsed * 2.6 + p.swayPhase) * p.swayAmp * Math.min(1, t * 2.5);
      p.pos.x += (p.vel.x + flutter) * dt;
      p.pos.y += p.vel.y * dt;
      p.pos.z += p.vel.z * dt;

      posAttr[i * 3] = p.pos.x;
      posAttr[i * 3 + 1] = p.pos.y;
      posAttr[i * 3 + 2] = p.pos.z;

      rotAttr[i] += p.spin * dt;

      const fadeIn = Math.min(1, t * 8.0);
      const fadeOut = Math.pow(1 - t, 1.4);
      const twinkle = 0.68 + 0.32 * Math.sin(elapsed * p.twinkleSpeed + p.swayPhase);
      alphaAttr[i] = fadeIn * fadeOut * twinkle * 0.96;
    }

    if (dirty) {
      this.points.geometry.attributes.position.needsUpdate = true;
      this.points.geometry.attributes.aAlpha.needsUpdate = true;
      this.points.geometry.attributes.aRot.needsUpdate = true;
    }
  }
}

/**
 * 6. CelebrationBubbles (NEW!) — Rising 3D golden champagne/beer micro-bubbles & shimmer dust
 * swirling softly AROUND the revealed beer for authentic foreground/midground depth!
 */
export class CelebrationBubbles {
  constructor(scene) {
    this.count = 160;
    this.items = [];
    this.active = false;
    this.opacity = 0;

    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const alphas = new Float32Array(this.count);

    const palette = [
      new THREE.Color('#fae2a5'),
      new THREE.Color('#eef7ff'),
      new THREE.Color('#f5c970')
    ];

    for (let i = 0; i < this.count; i++) {
      this.items.push({
        x: (Math.random() - 0.5) * 4.4,
        y: Math.random() * 3.8,
        z: -0.9 + Math.random() * 2.3,
        speedY: 0.35 + Math.random() * 0.65,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.08 + Math.random() * 0.16,
        twinkle: 4 + Math.random() * 7
      });

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 0.045 + Math.random() * 0.085;
      alphas[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const tex = createSoftGlowTexture(false);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: tex },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (240.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor, tex.a * vAlpha);
        }
      `
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  setActive(flag) {
    this.active = flag;
  }

  update(dt, elapsed) {
    const target = this.active ? 1.0 : 0.0;
    this.opacity = THREE.MathUtils.lerp(this.opacity, target, Math.min(1, dt * 2.2));
    this.points.visible = this.opacity > 0.005;
    if (!this.points.visible) return;

    const pos = this.points.geometry.attributes.position.array;
    const alpha = this.points.geometry.attributes.aAlpha.array;

    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.y += it.speedY * dt;
      if (it.y > 3.8) {
        it.y = -0.15;
        it.x = (Math.random() - 0.5) * 4.4;
      }

      pos[i * 3] = it.x + Math.sin(elapsed * 1.8 + it.swayPhase) * it.swayAmp;
      pos[i * 3 + 1] = it.y;
      pos[i * 3 + 2] = it.z;

      const env = Math.sin(THREE.MathUtils.clamp((it.y + 0.15) / 3.95, 0, 1) * Math.PI);
      const twinkle = 0.55 + 0.45 * Math.sin(elapsed * it.twinkle + it.swayPhase);
      alpha[i] = this.opacity * env * twinkle * 0.72;
    }

    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.aAlpha.needsUpdate = true;
  }
}

/**
 * 7. CelebrationHalo (NEW!) — Warm editorial backlight halo behind the opened beer
 */
export class CelebrationHalo {
  constructor(scene) {
    const geo = new THREE.PlaneGeometry(5.2, 5.2);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#e8c27a') },
        uIntensity: { value: 0 },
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
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;
          float glow = exp(-r * r * 3.8);
          float rays = 0.85 + 0.15 * sin(atan(p.y, p.x) * 8.0 + uTime * 1.2);
          float alpha = glow * rays * uIntensity * 0.36;
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.set(0, 1.25, -1.35);
    scene.add(this.mesh);
  }

  update(dt, elapsed, targetIntensity, colorHex, yPos = 1.25) {
    this.material.uniforms.uTime.value = elapsed;
    this.material.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      this.material.uniforms.uIntensity.value,
      targetIntensity,
      Math.min(1, dt * 3.2)
    );
    if (colorHex) {
      this.material.uniforms.uColor.value.lerp(new THREE.Color(colorHex), 0.1);
    }
    this.mesh.position.y = THREE.MathUtils.lerp(this.mesh.position.y, yPos, 0.1);
    this.mesh.visible = this.material.uniforms.uIntensity.value > 0.005;
  }
}
