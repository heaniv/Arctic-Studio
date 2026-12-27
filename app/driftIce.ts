import {
  BufferGeometry,
  CanvasTexture,
  type Data3DTexture,
  type Texture,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
} from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { sunShader } from "./sunlight";

const floeColour = `
  ${sunShader}
  uniform highp sampler3D grain;
  uniform sampler2D firn;
  varying vec3 point, outward;
  varying float crust;
  float noiseAt(vec3 p){return texture(grain,p/64.).r-.5;}
  void main(){
    if(point.y<0.) discard;
    vec3 n=normalize(outward);
    vec3 v=normalize(cameraPosition-point);
    vec3 p=point*vec3(1.,1.4,1.);
    float dust=noiseAt(p*98.)+.47*noiseAt(p*239.);
    float drift=noiseAt(p*9.)+.52*noiseAt(p*23.)+.29*dust;
    float layer=noiseAt(p*vec3(21.,127.,21.)+drift);
    float fleck=texture2D(firn,point.xz*.58+point.y*vec2(.09,.4)).r-.62;
    float split=texture2D(firn,vec2(p.x-.41*p.z,p.y+.13*p.z)*.87).r-.62;
    float lit=exp(-thickness(point)*1.6);
    float sun=lit*max(0.,dot(n,sunlight)+.37*fleck+.14*dust);
    float cap=smoothstep(.35,.76,crust+.38*drift+.32*layer+.25*dust+.42*split);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 deep=vec3(.008,.066,.132);
    vec3 glass=mix(deep,vec3(.14,.44,.61),clamp(.19+.53*sun+.13*n.y+.47*layer+.12*dust+.26*drift+1.5*split,0.,1.));
    glass+=vec3(.012,.098,.16)*smoothstep(.0,.08,point.y)*lit;
    glass*=.27+.73*smoothstep(.0,.026,point.y);
    vec3 snow=mix(vec3(.105,.21,.33),vec3(.99,1.,1.02),sun);
    snow*=(.73+.24*n.y+.18*drift+.18*dust+.52*fleck)*(.63+.37*lit);
    vec3 color=mix(glass,snow,cap);
    color+=vec3(.33,.66,.85)*edge*(.1+.16*sun);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

// Leave an open channel below the arch in landscape and portrait.
// X, distance, radius, depth radius, freeboard, rotation.
const sheets: [number, number, number, number, number, number][] = [
  [-3.47, 6.16, 1.55, 0.61, 0.12, -0.13],
  [-1.42, 7.15, 0.38, 0.2, 0.047, 0.27],
  [-3.36, 8.36, 0.49, 0.21, 0.066, -0.32],
  [-0.31, 5.68, 0.86, 0.34, 0.072, 0.19],
  [-0.05, 4.08, 0.68, 0.32, 0.075, -0.41],
  [3.43, 5.47, 1.31, 0.64, 0.128, -0.19],
  [3.41, 7.71, 0.73, 0.29, 0.071, 0.4],
  [5.24, 8.74, 0.64, 0.37, 0.103, -0.04],
  [-1.02, 8.94, 0.46, 0.22, 0.074, -0.4],
  [0.83, 7.26, 0.29, 0.11, 0.041, -0.32],
  [1.03, 4.62, 0.18, 0.115, 0.043, -0.19],
];

export function floatingIce(grain: Data3DTexture, firn: Texture) {
  const shape = new BufferGeometry();
  const positions: number[] = [],
    cover: number[] = [],
    indices: number[] = [];
  const noise = new ImprovedNoise();
  let seed = 127;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Draw the same outlines once to filter the submerged edges in the sea shader.
  const mask = document.createElement("canvas");
  mask.width = mask.height = 512;
  const ctx = mask.getContext("2d")!;
  ctx.fillStyle = "white";
  // Same 16-unit square as the water shader, X from -8 to 8, Z from -15 to 1.
  ctx.setTransform(32, 0, 0, -32, 256, 32);

  function sheet(
    cx: number,
    distance: number,
    rx: number,
    rz: number,
    height: number,
    turn: number,
  ) {
    const big = rx > 0.26;
    const steps = big ? 96 : 12;
    const facets = 5 + Math.floor(random() * 4);
    const a = Math.cos(turn),
      b = Math.sin(turn);
    const cuts = Array.from({ length: facets }, () => 0.81 + 0.34 * random());
    const first = cover.length;
    const raised = random() * Math.PI * 2;
    const rings = big ? 14 : 5;
    const snow = (u: number, v: number) =>
      noise.noise(3 * u, distance, 5 * v) +
      0.45 * noise.noise(11 * u, cx, 15 * v);
    ctx.beginPath();
    for (let i = 0; i < steps; i++) {
      const angle = (i * 2 * Math.PI) / steps;
      const x = Math.cos(angle),
        z = Math.sin(angle);
      // Start with an uneven polygon, then chip the exposed lip.
      let radius = 2;
      for (let f = 0; f < facets; f++) {
        const d = Math.cos(angle - (f * 2 * Math.PI) / facets);
        if (d > 0) radius = Math.min(radius, cuts[f] / d);
      }
      const nick =
        noise.noise(6 * x, 6 * z, cx) +
        0.49 * noise.noise(18 * x, 18 * z, distance);
      radius *= 1 + 0.192 * nick;
      const dx = (rx * x * a - rz * z * b) * radius,
        dz = (rx * x * b + rz * z * a) * radius;
      ctx.lineTo(cx + dx, -distance + dz);
      const rim = [0.98, 1, 0.98 + 0.043 * nick];
      const wind = 0.32 * Math.cos(angle - raised);
      for (let j = 0; j < rings; j++) {
        // Two vertical strata, a bevel, then the wind-packed snow blanket.
        const r = rim[j] ?? (0.91 * (rings - j)) / (rings - 3);
        const u = cx + r * dx,
          v = -distance + r * dz;
        const drift = 1 + wind * r + 0.42 * snow(u, v) + 0.22 * nick * r * r;
        const level =
          j === 1 ? 0.35 + 0.25 * nick : j === 2 ? 0.63 : 1.04 + 0.21 * (1 - r);
        const y = j === 0 ? -0.035 : height * level * drift;
        positions.push(u, y, v);
        cover.push(j < 2 ? 0 : j === 2 ? 0.47 : 1);
        const at = first + i * rings + j,
          next = first + ((i + 1) % steps) * rings + j;
        if (j < rings - 1)
          indices.push(at, at + 1, next, next, at + 1, next + 1);
        else indices.push(at, first + steps * rings, next);
      }
    }
    ctx.fill();
    positions.push(
      cx,
      height * (1.25 * (1 + 0.42 * snow(cx, -distance))),
      -distance,
    );
    cover.push(1);
  }
  for (const dimensions of sheets) sheet(...dimensions);
  for (let i = 0; i < 157; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 5.1 + random() * 8.7;
    const x = (0.16 + side * (0.14 + random() * 0.59)) * z;
    const size = 0.02 + 0.168 * random() ** 3;
    if (
      sheets.some(
        ([cx, d, rx, rz]) =>
          Math.abs(cx - x) < rx * 1.17 + size &&
          Math.abs(z - d) < rz * 1.5 + size,
      )
    )
      continue;
    sheet(
      x,
      z,
      size,
      size * (0.4 + 0.28 * random()),
      size * (0.12 + 0.21 * random()),
      random() * Math.PI,
    );
  }
  shape.setAttribute("position", new Float32BufferAttribute(positions, 3));
  shape.setAttribute("snow", new Float32BufferAttribute(cover, 1));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  const footprint = new CanvasTexture(mask);
  const floes = new Mesh(
    shape,
    new ShaderMaterial({
      uniforms: { grain: { value: grain }, firn: { value: firn } },
      vertexShader: `
      attribute float snow;
      varying vec3 point, outward;
      varying float crust;
      void main(){
        point=position;
        outward=normal;
        crust=snow;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
      fragmentShader: floeColour,
    }),
  );
  return { floes, footprint };
}
