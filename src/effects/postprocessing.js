import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Custom 35mm Night-Film Shader:
 * - Organic animated film grain (matching the tactile vintage video reference)
 * - Cinematic radial vignette
 * - Ultra-subtle optical edge chromatic aberration
 * - Filmic contrast curve with rich shadows
 */
const CinemaFilmShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainIntensity: { value: 0.042 },
    uVignetteStrength: { value: 0.58 },
    uChromatic: { value: 0.0011 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainIntensity;
    uniform float uVignetteStrength;
    uniform float uChromatic;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle photographic lens chromatic dispersion near edges
      vec2 offset = centered * dist * uChromatic * 2.2;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 color = vec3(r, g, b);

      // Filmic subtle lift in shadows + slight warm/cool split tone
      color = color * vec3(1.01, 1.0, 1.02);

      // Animated fine 35mm film grain
      float grain = (rand(vUv * vec2(1180.0, 740.0) + fract(uTime * 17.3)) - 0.5) * uGrainIntensity;
      color += grain;

      // Soft dark bar radial vignette
      float vignette = smoothstep(0.95, 0.28, dist * (1.0 + uVignetteStrength * 0.55));
      color *= mix(1.0 - uVignetteStrength, 1.0, vignette);

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `
};

export function createPostProcessing(renderer, scene, camera) {
  const size = new THREE.Vector2();
  renderer.getSize(size);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(size.x, size.y);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Subtle restrained bloom for bottle specular rims, bokeh, mist & crystalline snowflake glow
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(size.x, size.y),
    0.34, // strength
    0.58, // radius
    0.72  // threshold
  );
  composer.addPass(bloomPass);

  const filmPass = new ShaderPass(CinemaFilmShader);
  composer.addPass(filmPass);

  return {
    composer,
    bloomPass,
    filmPass,
    setSize(w, h) {
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    },
    update(elapsed) {
      filmPass.uniforms.uTime.value = elapsed;
    }
  };
}
