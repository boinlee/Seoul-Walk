import * as T from 'three';

// The horizon panorama is painted offline by blender/sky.py. Keep the solar
// disk analytic so it stays crisp on high-density screens at any camera FOV.
export function makeSky() {
  const loaded = { value: false };
  const skyMap = new T.TextureLoader().load(
    new URL('./assets/sky.webp', import.meta.url).href,
    () => { loaded.value = true; }
  );
  skyMap.colorSpace = T.SRGBColorSpace;
  skyMap.wrapS = T.RepeatWrapping;
  skyMap.generateMipmaps = false;
  skyMap.minFilter = T.LinearFilter;
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      panorama: { value: skyMap },
      loaded,
      sun: { value: new T.Vector3(0.037, 0.349, -1).normalize() }
    },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        vec4 projected = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = projected.xyww;
      }
    `,
    fragmentShader: `
      uniform sampler2D panorama;
      uniform bool loaded;
      uniform vec3 sun;
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        float el = asin(clamp(dir.y,-1.,1.));
        float u = atan(dir.x,-dir.z) * 0.15915494309 + .53236;
        float v = (el + .18 - .133 * smoothstep(.0,.34,el)) / 1.75079632679;
        vec3 color = loaded ? texture2D(panorama, vec2(u,v)).rgb :
          mix(vec3(1.,.65,.28), vec3(.17,.20,.60), smoothstep(.0,.55,el));
        float d = length(dir - sun);
        float aa = max(.00035, .7 * fwidth(d));
        float disk = 1.0 - smoothstep(.0378-aa, .0378+aa, d);
        float glow = exp(-max(0., d-.0378) * 62.);
        color = mix(color, vec3(1.,.99,.69), .55*glow);
        color = mix(color, vec3(1.,1.,.91), disk);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `
  });
  const dome = new T.Mesh(new T.SphereGeometry(1, 32, 18), material);
  dome.name = '한강 너머의 노을';
  dome.frustumCulled = false;
  dome.renderOrder = 999; // Draw only the sky pixels still visible after opaque geometry.
  return dome;
}
