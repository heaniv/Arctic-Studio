import {
  BoxGeometry,
  Mesh,
  RepeatWrapping,
  ShaderMaterial,
  TextureLoader,
} from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { floatingIce } from "./driftIce";
import { sunShader } from "./sunlight";
import { iceLight, iceVertex, smoothIce } from "./iceModel";

const { abs, max, sqrt } = Math;

// Join the roof to a rising underside. The sea and opposite shore are
// visible through the opening from both the camera and its reflection.
function archGeometry() {
  const shape = new BoxGeometry(1, 1, 1, 192, 44, 44);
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
      0.026 * sample(64 * x, 2.1, 14 * v) -
      0.036 * abs(sample(47 * x, 2.1, v * 21));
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
    const melt = 0.031 * Math.exp(-((y - 0.025 + 0.04 * fault) ** 2) * 480);
    const seam = 0.03 * sample(lean * 39, 5 * y, v * 2);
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
        0.016 * scar -
        0.024 * abs(sample(42 * lean, 8 * y, v * 14)),
    );
  }
  return smoothIce(shape);
}

const archColour = `
  ${sunShader}
  uniform highp sampler3D grain;
  uniform sampler2D sky, firn;
  varying vec3 local, surface, world;
  float noiseAt(vec3 p) {return texture(grain,p/64.).r-.5;}
  void main() {
    if(world.y<0.) discard;
    vec3 n=normalize(surface);
    vec3 eye=normalize(cameraPosition-world);
    vec3 p=local;
    float h=p.y;
    vec3 strut=vec3(p.x-h*.24,h*.40,p.z);
    float detail=noiseAt(strut*24.)+.53*noiseAt(strut*58.)+.32*noiseAt(strut*121.);
    float fold=h-.23*p.x+.32*p.x*p.x+.032*noiseAt(p*3.)+.014*detail;
    float band=noiseAt(vec3(p.x*3.,fold*42.,p.z*7.));
    float layer=noiseAt(vec3(p.x*12.,fold*158.,p.z*30.));
    // The compressed ice bends across the arch. Melt channels run downhill
    // through these layers, with a second, finer grain on the snow.
    vec2 face=vec2(strut.x+.35*p.z,h-.48*p.z+.083*p.x);
    vec2 run=face+vec2(.025*noiseAt(strut*7.),.012*detail);
    vec2 flute=run*vec2(1.48,.65);
    float cut=texture2D(firn,flute).r-.62;
    float chips=texture2D(firn,face*vec2(2.6,1.9)).r-.62;
    float powder=texture2D(firn,vec2(p.x+.34*h,p.z+.59*h)*1.8).r-.62;
    float streak=noiseAt(strut*vec3(140.,18.,170.));
    float path=thickness(world);
    float lit=visibility(world+n*.009);
    float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    float relief=.0008*band+.00014*layer+.0021*detail;
    vec3 dx=dFdx(world),dy=dFdy(world);
    vec3 u=cross(dy,n),v=cross(n,dx);
    float det=dot(dx,u);
    vec3 gradient=(u*dFdx(relief)+v*dFdy(relief))*sign(det)/max(abs(det),.00001);
    // Sample the fluted surface in object space so the glints stay
    // anchored to the ice, including on low-density screens.
    vec2 d=vec2(2./float(textureSize(firn,0).x),0.);
    float gx=texture2D(firn,flute+d.xy).r-texture2D(firn,flute-d.xy).r;
    float gy=texture2D(firn,flute+d.yx).r-texture2D(firn,flute-d.yx).r;
    vec3 grooves=vec3(gx,gy*.46-.24*gx,.35*gx-.24*gy);
    vec3 micro=normalize(n-2.05*gradient-1.6*grooves);
    float sun=lit*max(0.,dot(micro,sunlight)+.16*powder);
    vec3 r=reflect(-eye,micro);
    vec2 uv=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
    float hdr=dot(texture2D(sky,uv).rgb,vec3(.21,.72,.07));
    float inner=(1.-smoothstep(.07,.34,p.z))*(1.-smoothstep(.32,.68,h))*
         (1.-smoothstep(.3,.54,abs(p.x+.18)));
    float salt=.22*band+.21*layer+.18*streak+.29*detail;
    float depth=smoothstep(-.06,.96,h+.17*detail+salt*.26);
    float frost=smoothstep(.28,.6,.4*n.y+.09*micro.y+h*.50+.18*salt+.27*cut+.43*powder+.06*sun-.27*inner);
    float seam=abs(noiseAt(vec3(3.*p.x,fold*19.,p.z*6.))+.065*detail);
    float vein=abs(noiseAt(p*4.8)+.035*detail);
    float crack=1.-smoothstep(.0,.014,vein);
    float split=smoothstep(.11,.29,-cut);
    float scatter=exp(-path*1.72)*(.50+.50*max(0.,dot(n,sunlight)+.3));
    float light=clamp(.65+n.x*.16+.32*n.y+.13*detail-.46*inner+.36*sun, .07,1.);
    vec3 ice=mix(vec3(.001,.018,.062),vec3(.027,.37,.67),depth);
    ice*=light*(.42+.85*sun+salt*.81);
    ice+=vec3(.002,.26,.38)*scatter*(.54+.53*depth+salt*.3);
    ice+=vec3(.002,.062,.18)*exp(-path*.54)*(.75+.4*detail);
    ice+=vec3(.0,.088,.14)*exp(-h*4.)*(.76+salt)*(.4+.6*light);
    ice*=clamp(.97+cut*2.35+1.05*chips+.58*salt,.18,1.67);
    ice+=vec3(.001,.15,.25)*scatter*(.54+streak+cut)*smoothstep(.12,.52,h);
    ice*=1.-.4*(1.-smoothstep(.0,.063,seam));
    ice+=vec3(.001,.022,.035)*(1.-smoothstep(.0,.034,abs(seam-.075)));
    ice+=vec3(.14,.49,.79)*(.11*crack+.16*split*scatter);
    ice+=vec3(.28,.65,.81)*smoothstep(.056,.25,cut+.49*chips)*(.135+.26*sun);
    // Snow diffusely reflects the sky, while bare ice picks up sharp glints.
    vec3 snow=mix(vec3(.09,.19,.33),vec3(1.04,1.03,1.04),.085+.75*sun+.13*scatter+.11*max(0.,n.y));
    snow*=.88+.83*powder+.45*chips+.26*salt+.37*cut;
    vec3 color=mix(ice,snow,frost);
    color+=vec3(.37,.73,.96)*(min(hdr,2.)*.048+rim*.115)*(.54+.46*lit);
    color+=vec3(1.,.84,.65)*pow(max(0.,dot(r,sunlight)),70.)*lit;
    color+=vec3(.6,.81,1.)*pow(max(0.,dot(r,normalize(vec3(-.48,.67,.40)))),33.)*.31;
    color*=1.-inner*.84;
    color+=vec3(.0,.027,.077)*inner;
    color=mix(color,vec3(.018,.54,.79)*max(.18,.43+cut+.62*detail),exp(-h*36.)*.79);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export async function createArch() {
  const [{ sky, grain }, firn] = await Promise.all([
    iceLight(),
    new TextureLoader().loadAsync("/firn.webp"),
  ]);
  firn.wrapS = firn.wrapT = RepeatWrapping;

  const material = new ShaderMaterial({
    vertexShader: iceVertex,
    fragmentShader: archColour,
    uniforms: {
      sky: { value: sky },
      grain: { value: grain },
      firn: { value: firn },
    },
  });
  const arch = new Mesh(archGeometry(), material);
  arch.scale.setScalar(3.48);
  arch.position.set(2.73, 0, -12.1);
  arch.rotation.y = 0.165;
  const { floes, footprint } = floatingIce(grain, firn);
  return {
    body: arch,
    grain,
    floes,
    footprint,
    dispose() {
      footprint.dispose();
      firn.dispose();
      floes.geometry.dispose();
      floes.material.dispose();
      arch.geometry.dispose();
      sky.dispose();
      grain.dispose();
      material.dispose();
    },
  };
}
