import { BoxGeometry, Mesh, ShaderMaterial } from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { floatingIce } from "./driftIce";
import { sunShader } from "./sunlight";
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
      1.19 - abs(x - 0.24 + 0.13 * v) * 1.98 - 0.325 * edge,
      1.035 - abs(x - 0.37 - 0.065 * v) * 2.45 - 0.29 * edge,
      0.91 - abs(x + 0.15 - 0.11 * v) * 1.22 - 0.25 * edge,
      0.49 - abs(x + 0.71) * 0.42 - 0.086 * edge,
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
      0.65 * sqrt(max(0, 1 - tunnel * tunnel)) +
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
        0.052 * flute -
        0.055 * abs(sample(16 * lean, 4 * y, 3 * v)) +
        seam +
        0.009 * scar,
    );
  }
  return smoothIce(shape);
}

const archColour = `
  ${sunShader}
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
    float fine=abs(noiseAt(p*12.)+.038*streak);
    float crack=1.-smoothstep(.0,.017,vein);
    float path=thickness(world);
    float lit=visibility(world+n*.009);
    float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    float facet=abs(noiseAt(strut*55.)+.32*noiseAt(p*33.));
    float relief=band*.0016+streak*.00062+layer*.00018+detail*.0038-facet*.0027;
    vec3 dx=dFdx(world),dy=dFdy(world);
    vec3 u=cross(dy,n),v=cross(n,dx);
    float det=dot(dx,u);
    vec3 gradient=(u*dFdx(relief)+v*dFdy(relief))*sign(det)/max(abs(det),.00001);
    vec3 micro=normalize(n-2.8*gradient);
    float sun=lit*max(0.,dot(micro,sunlight));
    vec3 r=reflect(-eye,micro);
    vec2 uv=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
    float hdr=dot(texture2D(sky,uv).rgb,vec3(.21,.72,.07));
    float inner=(1.-smoothstep(.07,.34,p.z))*(1.-smoothstep(.32,.68,h))*
         (1.-smoothstep(.3,.54,abs(p.x+.18)));
    float light=clamp(.65+n.x*.16+.32*n.y+.13*detail-.46*inner+.36*sun, .07,1.);
    float salt=.32*band+.22*layer+.37*streak+.26*detail;
    float depth=smoothstep(-.06,.96,h+.17*detail+salt*.26);
    float frost=smoothstep(.23,.66,.49*n.y+.09*micro.y+h*.53+.36*salt+.11*sun-.27*inner);
    float seam=abs(noiseAt(vec3(3.*p.x,fold*19.,p.z*6.))+.065*detail);
    float sediment=1.-smoothstep(.0,.053,seam);
    vec3 ice=mix(vec3(.001,.036,.115),vec3(.10,.51,.89),depth);
    ice*=light*(.48+.85*sun+salt*.76);
    ice*=1.-.39*sediment;
    ice+=vec3(.003,.051,.08)*(1.-smoothstep(.0,.06,abs(seam-.072)));
    float scatter=exp(-path*1.85)*(.48+.48*max(0.,dot(n,sunlight)+.3));
    ice+=vec3(.008,.31,.39)*scatter*(.54+.53*depth+salt*.3);
    ice+=vec3(.005,.11,.21)*exp(-path*.54)*(.75+.4*detail);
    ice+=vec3(.0,.15,.20)*exp(-h*4.)*(.76+salt)*(.4+.6*light);
    ice+=vec3(.12,.38,.55)*(crack*.26+.1*(1.-smoothstep(.0,.018,fine)));
    vec3 snow=mix(vec3(.054,.2,.39),vec3(1.35,1.25,1.19),.084+.84*sun+.21*scatter+.12*max(0.,n.y));
    float flake=noiseAt(p*243.);
    vec3 color=mix(ice,snow,frost)*(.78+.18*flake+.43*salt+.11*light);
    color+=vec3(.38,.84,1.)*(min(hdr,2.)*.055+rim*.12)*(.6+.4*lit);
    color+=vec3(1.,.84,.65)*pow(max(0.,dot(r,sunlight)),70.)*lit;
    color+=vec3(.6,.81,1.)*pow(max(0.,dot(r,normalize(vec3(-.48,.67,.40)))),26.)*.52;
    color+=vec3(.15,.55,.88)*max(0.,salt)*exp(-abs(fold-.06)*33.);
    color*=1.-inner*.84;
    color+=vec3(.0,.035,.092)*inner;
    color=mix(color,vec3(.018,.59,.78)*(.63+detail),exp(-h*22.)*.88);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export async function createArch() {
  const { sky, grain } = await iceLight();
  const material = new ShaderMaterial({
    vertexShader: iceVertex,
    fragmentShader: archColour,
    uniforms: { sky: { value: sky }, grain: { value: grain } },
  });
  const arch = new Mesh(archGeometry(), material);
  arch.scale.setScalar(3.48);
  arch.position.set(2.73, 0, -12.1);
  arch.rotation.y = 0.165;
  const floes = floatingIce();
  return {
    body: arch,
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
