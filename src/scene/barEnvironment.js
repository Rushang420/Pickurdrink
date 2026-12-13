import * as THREE from 'three';

/**
 * Generates a realistic moody late-night cocktail bar HDR-like environment map via PMREM.
 * Gives glass bottles and metallic beer cans crisp dark-bar reflections (overhead softbox,
 * warm amber pendant bars, cool moonlight rim strip) instead of flat black CGI shading.
 */
export function createBarEnvironmentMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040507);

  // Overhead studio/bar pendant softbox (creates that sharp vertical metallic highlight!)
  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 5.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.25, 2.0) })
  );
  overhead.position.set(0, 8, 0);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  // Left cool-blue vertical light strip (sculpts bottle silhouettes & frosty edges)
  const leftRim = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 9.0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.45, 2.0) })
  );
  leftRim.position.set(-7.5, 2.4, -2.0);
  leftRim.lookAt(0, 1.5, 0);
  envScene.add(leftRim);

  // Right warm amber bar-shelf glow strip (gives whiskey & glass rich golden edge glints)
  const rightRim = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 8.0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.35, 0.72) })
  );
  rightRim.position.set(7.5, 2.2, -1.5);
  rightRim.lookAt(0, 1.5, 0);
  envScene.add(rightRim);

  // Front subtle soft fill strip so labels and clear glass never clip to dead black
  const frontSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 4.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.44, 0.48) })
  );
  frontSoft.position.set(0.6, 3.0, 9.0);
  frontSoft.lookAt(0, 1.2, 0);
  envScene.add(frontSoft);

  // Distant warm bar bokeh accents reflected in glass curves
  const orbColors = [
    new THREE.Color(2.0, 0.85, 0.35),
    new THREE.Color(1.8, 0.35, 0.32),
    new THREE.Color(0.6, 1.15, 1.8)
  ];
  const orbGeo = new THREE.SphereGeometry(0.55, 12, 12);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.4;
    const orb = new THREE.Mesh(
      orbGeo,
      new THREE.MeshBasicMaterial({ color: orbColors[i % orbColors.length] })
    );
    orb.position.set(Math.cos(angle) * 8.5, 1.5 + (i % 3) * 1.4, Math.sin(angle) * 8.5);
    envScene.add(orb);
  }

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Volumetric overhead spotlight beam cone (subtle atmospheric haze under the single bar light)
 */
export function createVolumetricSpotlightCone() {
  const geo = new THREE.ConeGeometry(3.8, 8.6, 48, 1, true);
  // Shift apex to top so positioning at y = 8.4 drops beam right onto table (y = 0)
  geo.translate(0, -4.3, 0);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#dfe8f4') },
      uIntensity: { value: 0.055 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        // Soft edge falloff using normal dot viewDir so cone edges never look sharp
        float edge = pow(abs(dot(normalize(vNormal), viewDir)), 1.75);
        // Fade gently from apex down to tabletop
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float alpha = edge * verticalFade * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 8.5, 0);
  return mesh;
}
