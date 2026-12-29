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
      cycle:{value:new T.Vector4(.1,0,0,0)},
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
      uniform vec4 cycle;
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        float el = asin(clamp(dir.y,-1.,1.));
        float u = atan(dir.x,-dir.z) * 0.15915494309 + .53236;
        float v = (el + .18 - .133 * smoothstep(.0,.34,el)) / 1.75079632679;
        vec3 color = loaded ? texture2D(panorama, vec2(u,v)).rgb :
          mix(vec3(1.,.65,.28), vec3(.17,.20,.60), smoothstep(.0,.55,el));
        // x = daylight, y = night, z = mist, w = storm cover
        vec3 noon=mix(vec3(.95,.84,.65),vec3(.106,.46,.94),smoothstep(-.06,1.1,el));
        float ink=dot(color,vec3(.25,.55,.2));
        noon=mix(noon,vec3(1.,.97,.9),smoothstep(.43,.98,ink)*.74);
        color=mix(color,noon,cycle.x);
        vec3 midnight=mix(vec3(.11,.058,.14),vec3(.006,.011,.065),smoothstep(-.02,.59,el));
        midnight+=vec3(.073,.049,.10)*ink*ink;
        vec2 grid=vec2(u*1140.,el*174.);
        float n=fract(sin(dot(floor(grid),vec2(93.31,57.19)))*42179.22);
        midnight+=step(.993,n)*smoothstep(.19,.5,el)*(1.-smoothstep(.035,.21,length(fract(grid)-.5)));
        color=mix(color,midnight,cycle.y);
        float d = length(dir - sun);
        float aa = max(.00035, .7 * fwidth(d));
        float disk = 1.0 - smoothstep(.0378-aa, .0378+aa, d);
        float glow = exp(-max(0., d-.0378) * 62.);
        color = mix(color, vec3(1.,.99,.69), .55*glow);
        color = mix(color, vec3(1.,1.,.91), disk);
        color=mix(color,vec3(.32,.37,.47)*(1.-.84*cycle.y)+ink*.08,cycle.w*.79);
        color=mix(color,vec3(.82,.72,.72)*(1.-.81*cycle.y),cycle.z*(1.-smoothstep(.0,1.,el))*.7);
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
