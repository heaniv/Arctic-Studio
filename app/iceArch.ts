import {
  BoxGeometry,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  Object3D,
  ShaderMaterial,
} from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { iceLight, iceVertex, smoothIce } from "./iceModel";

const { abs, max, sqrt } = Math;

// Join the roof to a rising underside. The sea and opposite shore are
// visible through the opening from both the camera and its reflection.
function archGeometry() {
  const shape = new BoxGeometry(1, 1, 1, 168, 40, 38);
  const position = shape.attributes.position;
  const noise = new ImprovedNoise();
  const sample = (x: number, y: number, z: number) => noise.noise(x, y, z);
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) * 2;
    const v = position.getZ(i) * 2;
    const t = position.getY(i) + 0.5;
    const edge = abs(v) ** 3;
    const x = u * (1 - 0.055 * v * v);
    const fault = sample(4 * x, 1.52, v * 1.48);
    const ridge = max(
      1.21 - abs(x - 0.24 + 0.105 * v) * 1.75 - 0.34 * edge,
      0.94 - abs(x + 0.15 - 0.08 * v) * 1.05 - 0.3 * edge,
      0.58 - abs(x + 0.65) * 0.66 - 0.13 * edge,
      0.72 - abs(x + 0.48 - 0.06 * v) * 1.86 - 0.27 * edge,
      0.72 - abs(x - 0.605 + 0.09 * v) * 2.3 - 0.34 * edge,
      0.37 - abs(x - 0.81) * 0.59 - 0.12 * edge,
    );
    const crown =
      ridge +
      0.21 * fault -
      0.112 * abs(sample(12 * x, v * 3.1, 0.35)) +
      0.032 * sample(28 * x, 1.67, 7 * v) +
      0.02 * sample(64 * x, 2.1, 14 * v);
    const tunnel = (x + 0.186 - 0.01 * v) / (0.35 + 0.065 * edge);
    const bed =
      -0.115 +
      0.61 * sqrt(max(0, 1 - tunnel * tunnel)) +
      0.03 * fault +
      0.011 * sample(24 * x, v * 4, 2.3);
    const y = bed + max(0.092, crown - bed) * t;
    const lean =
      x - y * (0.125 + 0.19 * sample(x * 2, v * 0.95, 1.3)) + 0.05 * y * y;
    const flute =
      sample(10 * lean, 3 * y, v * 2.7) +
      0.33 * sample(29 * lean, y * 5.2, v * 7);
    const scar = sample(52 * x, y * 23, v * 18);
    const depth =
      0.4 +
      0.105 * sample(3.6 * x, 1.7 * y, 0.58) +
      0.11 * fault -
      0.105 * abs(sample(4.5 * lean, 1.43 * y, 0.7)) -
      0.05 * abs(sample(15 * lean, 1.67 * y, 3.8));
    const melt = 0.052 * Math.exp(-((y - 0.025 + 0.04 * fault) ** 2) * 480);
    const seam = 0.027 * sample(lean * 40, 6 * y, v * 2);
    position.setXYZ(
      i,
      x * (1 - melt) +
        y * (0.08 - 0.15 * x) +
        0.024 * flute +
        0.008 * scar +
        0.035 * sample(6 * x, 4 * y, 2 * v),
      y + 0.011 * scar,
      v * (depth * (1 - 0.4 * y * y - 0.22 * x * x) - melt) +
        0.049 * flute +
        seam +
        0.009 * scar,
    );
  }
  return smoothIce(shape);
}

const archColour = `
  uniform highp sampler3D grain;
  uniform sampler2D sky;
  varying vec3 local, surface, world;
  float noiseAt(vec3 p) {return texture(grain,p/64.).r-.5;}
  void main() {
    if(world.y<0.) discard;
    vec3 n=normalize(surface);
    vec3 eye=normalize(cameraPosition-world);
    vec3 p=local;
    float h=p.y;
    vec3 strut=vec3(p.x-h*.24,h*.32,p.z);
    float detail=noiseAt(strut*24.)+.53*noiseAt(strut*58.)+.32*noiseAt(strut*121.);
    float fold=h-.23*p.x+.32*p.x*p.x+.028*noiseAt(p*3.)+.014*detail;
    float band=noiseAt(vec3(p.x*3.,fold*42.,p.z*7.));
    float layer=noiseAt(vec3(p.x*12.,fold*158.,p.z*30.));
    float streak=noiseAt(strut*vec3(140.,18.,170.));
    float vein=abs(noiseAt(p*4.8)+.035*detail);
    float crack=1.-smoothstep(.0,.017,vein);
    float sun=max(0.,dot(n,normalize(vec3(-.84,.5,-.05))));
    float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    vec3 r=reflect(-eye, normalize(n+detail*.085));
    vec2 uv=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
    float hdr=dot(texture2D(sky,uv).rgb,vec3(.21,.72,.07));
    float inner=(1.-smoothstep(.07,.34,p.z))*(1.-smoothstep(.32,.68,h))*
         (1.-smoothstep(.3,.54,abs(p.x+.18)));
    float light=clamp(.65+n.x*.16+.32*n.y+.13*detail-.46*inner+.36*sun, .07,1.);
    float salt=.32*band+.22*layer+.37*streak+.26*detail;
    float depth=smoothstep(-.06,.96,h+.17*detail+salt*.26);
    float frost=smoothstep(.22,.77,.53*n.y+h*.48+.36*salt+.16*sun-.26*inner);
    vec3 ice=mix(vec3(.002,.047,.165),vec3(.18,.71,.99),depth);
    ice*=light*(.74+.61*sun+salt);
    ice+=vec3(.0,.15,.20)*exp(-h*4.)*(.76+salt)*(.4+.6*light);
    ice+=vec3(.12,.38,.55)*crack*.21;
    vec3 snow=mix(vec3(.065,.24,.50),vec3(1.04,1.12,1.17),.15+.85*sun);
    float flake=noiseAt(p*243.);
    vec3 color=mix(ice,snow,frost)*(.78+.18*flake+.43*salt+.11*light);
    color+=vec3(.38,.84,1.)*(min(hdr,2.)*.042+rim*.075);
    color*=1.-inner*.84;
    color+=vec3(.0,.035,.092)*inner;
    color=mix(color,vec3(.018,.59,.78)*(.63+detail),exp(-h*22.)*.88);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

// One instanced draw for the brash ice. Each bank breaks into a loose
// trail of smaller fragments. Keep the centre of the passage navigable.
function floatingIce() {
  const count = 128;
  const floes = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new ShaderMaterial({
      vertexShader: `
      varying vec3 point, outward;
      void main(){
        vec3 wedge=position;
        wedge.y+=.32*position.x-.17*position.z;
        wedge.x*=1.-.33*position.y;
        outward=transpose(inverse(mat3(instanceMatrix)))*normal;
        point=(instanceMatrix*vec4(wedge,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
      fragmentShader: `
      varying vec3 point, outward;
      void main(){
        if(point.y<0.) discard;
        vec3 face=normalize(cross(dFdx(point),dFdy(point)));
        vec3 n=normalize(mix(face,normalize(outward),.68));
        float light=max(0.,dot(n,normalize(vec3(-.84,.5,.12))));
        vec3 blue=mix(vec3(.016,.32,.49),vec3(.16,.42,.67),smoothstep(.0,.09,point.y));
        vec3 ice=mix(blue,vec3(.69,.86,.98),smoothstep(.18,.92,n.y));
        gl_FragColor=vec4(ice*(.42+.59*light)+.16*light,1.);
      }
    `,
    }),
    count,
  );
  let seed = 127;
  function random() {
    seed = Math.imul(seed, 16807) >>> 0;
    return seed / 4294967296;
  }
  const pose = new Object3D();
  for (let i = 0; i < count; i++) {
    const left = i % 2 === 0;
    const distance = random() ** 1.8;
    const size = 0.014 + 0.23 * random() ** 3;
    const x =
      (left ? -0.65 : 5.54) +
      (left ? -1 : 1) * distance * 5 +
      (random() - 0.5) * 2;
    const z = -10.48 + (random() - 0.46) * (1.12 + distance * 12);
    pose.position.set(x, -0.025 * size, z);
    pose.rotation.set(random() * 0.22, random() * Math.PI, random() * 0.29);
    pose.scale.set(
      size * (0.95 + random()),
      size * (0.11 + 0.45 * random() ** 3),
      size * (0.38 + 0.53 * random()),
    );
    pose.updateMatrix();
    floes.setMatrixAt(i, pose.matrix);
  }
  return floes;
}

export async function createArch() {
  const { sky, grain } = await iceLight();
  const material = new ShaderMaterial({
    vertexShader: iceVertex,
    fragmentShader: archColour,
    uniforms: { sky: { value: sky }, grain: { value: grain } },
  });
  const arch = new Mesh(archGeometry(), material);
  const floes = floatingIce();
  return {
    arch,
    grain,
    floes,
    dispose() {
      floes.dispose();
      floes.geometry.dispose();
      floes.material.dispose();
      arch.geometry.dispose();
      sky.dispose();
      grain.dispose();
      material.dispose();
    },
  };
}
