import {
  CatmullRomCurve3,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { iceLight, iceVertex } from "./iceModel";
import { bakeSun, sunShader } from "./sunlight";

const distance = 3.2;
const aspect = 1860 / 846;

// A vertical melt channel winds between overlapping lips of blue ice.
// Each section runs from the recessed wall through three curled ledges.
function carveWall() {
  const mesh = new PlaneGeometry(1, 1, 206, 182);
  const { position, uv } = mesh.attributes;
  const noise = new ImprovedNoise();
  const lip = new CatmullRomCurve3(
    [
      [-0.37, -0.16],
      [-0.25, 0],
      [0.045, 0.085],
      [0.092, 0.17],
      [0.0, 0.31],
      [-0.054, 0.42],
      [-0.017, 0.5],
      [0.114, 0.57],
      [0.177, 0.67],
      [0.194, 0.75],
      [0.108, 0.82],
      [-0.056, 0.94],
      [-0.32, 1.12],
    ].map(([x, y]) => new Vector3(x, y, 0)),
  );
  const q = new Vector3();
  for (let row = 0; row <= mesh.parameters.heightSegments; row++) {
    const start = row * (mesh.parameters.widthSegments + 1);
    const { x, y } = lip.getPoint(row / mesh.parameters.heightSegments);
    const h = 0.5 - y;
    const wave = Math.sin(9 * y + 0.7);
    const next = 0.34 + x * 0.74 + 0.087 * Math.sin(10 * y - 0.91);
    const front = 0.78 - 0.179 * Math.cos(8 * y + 1.3) + x * 0.57;
    const section = new CatmullRomCurve3(
      [
        [-0.93, -1.23],
        [x - 0.18, -0.93],
        [x + 0.095, -0.55],
        [x, -0.15],
        [x + 0.03, 0.053],
        [x + 0.138, 0.09],
        [next + 0.012, -0.24],
        [next - 0.085, 0.21],
        [next, 0.39],
        [next + 0.16, 0.32],
        [front + 0.1, -0.01],
        [front, 0.4],
        [front + 0.08, 0.615],
        [1.35, 0.34],
      ].map(([u, z]) => new Vector3(u, h, z)),
    );
    for (let i = start; i <= start + mesh.parameters.widthSegments; i++) {
      const u = uv.getX(i);
      section.getPoint(u, q);
      const n = noise.noise(q.x * 4, y * 4, q.z * 2);
      const ripple = noise.noise(q.x * 9, y * 10, q.z * 6);
      const z = q.z + 0.121 * n + 0.034 * ripple + 0.055 * wave;
      const scale = 2 * (1 - z / distance);
      position.setXYZ(
        i,
        (q.x + 0.022 * n + 0.008 * ripple) * scale,
        (q.y + 0.02 * n + 0.006 * ripple) * scale,
        z,
      );
    }
  }
  mesh.computeVertexNormals();
  return mesh;
}

const blueIce = `
  ${sunShader}
  uniform highp sampler3D grain;
  uniform sampler2D sky, inclusions;
  varying vec3 local,surface,world;
  float noiseAt(vec3 p){return texture(grain,p/64.).r-.5;}
  void main(){
    vec3 n=normalize(surface)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(cameraPosition-world);
    vec3 p=local;
    // Register the original cave's internal fractures in object space.
    vec2 uv=vec2(.5)+p.xy/(vec2(${aspect},1.)*2.*(1.-p.z/${distance}));
    vec3 base=texture2D(inclusions,uv).rgb;
    float mask=smoothstep(.002,.30,base.b);
    float grains=noiseAt(p*43.)+.56*noiseAt(p*91.)+.37*noiseAt(p*222.);
    float wet=noiseAt(p*5.)+.35*noiseAt(p*13.)+.046*grains;
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 u=cross(dy,n),v=cross(n,dx);
    float det=dot(dx,u);
    vec3 micro=normalize(n-sign(det)*(dFdx(wet)*u+dFdy(wet)*v)/max(.000001,abs(det))*.009);
    vec3 r=reflect(-eye,micro);
    float fresnel=pow(1.-clamp(dot(eye,micro),0.,1.),3.);
    vec2 dir=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
    float skyLight=min(3.,dot(texture2D(sky,dir).rgb,vec3(.21,.72,.07)));
    float path=thickness(p);
    float lit=visibility(p+.007*n)*max(0.,dot(micro,sunlight));
    float scatter=exp(-path*3.1);
    vec3 transmitted=texture2D(inclusions,uv+.024*micro.xy*(.25+path)).rgb;
    float spec=pow(max(0.,dot(r,sunlight)),96.);
    float strip=exp(-abs(r.x+.46*r.y-.16)*34.)*smoothstep(.0,.48,r.z);
    vec3 ice=mix(base,transmitted,.12)*(.53+.31*scatter+.44*lit+.067*grains);
    ice*=vec3(.86,1.08,1.32);
    ice+=vec3(.003,.084,.162)*lit*mask;
    ice+=vec3(.37,.84,1.)*mask*(.063*skyLight+.30*fresnel+.81*spec+.36*strip);
    float edgeLight=exp(-abs(r.x-.85*r.y+.31)*68.)*smoothstep(.0,.45,r.z);
    ice+=vec3(.52,.92,1.)*mask*edgeLight*(.72+grains*.42);
    gl_FragColor=vec4(ice,1.);
    #include <colorspace_fragment>
  }`;

export async function makeCavern(context: WebGL2RenderingContext) {
  // The fallback stays in the document. Reuse its decoded pixels.
  const source = (context.canvas as HTMLCanvasElement).previousElementSibling;
  if (!(source instanceof HTMLImageElement))
    throw new Error("Missing ice texture");
  const [light] = await Promise.all([iceLight(), source.decode()]);
  const image = new Texture(source);
  image.needsUpdate = true;
  image.colorSpace = SRGBColorSpace;
  const renderer = new WebGLRenderer({
    canvas: context.canvas,
    context,
    alpha: true,
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 15);
  const ice = new Mesh(
    carveWall(),
    new ShaderMaterial({
      vertexShader: iceVertex,
      fragmentShader: blueIce,
      side: DoubleSide,
      uniforms: {
        grain: { value: light.grain },
        sky: { value: light.sky },
        inclusions: { value: image },
      },
    }),
  );
  scene.add(ice);
  const shadow = bakeSun(renderer, ice, true);
  renderer.debug.onShaderError = () => {
    throw new Error("Cannot render ice wall");
  };
  return {
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov =
        (360 / Math.PI) *
        Math.atan(Math.min(1, aspect / camera.aspect) / distance);
    },
    draw(scroll: number, x: number, y: number) {
      const offset = 1 - scroll;
      camera.position.set(
        x * 0.37 + offset * 0.38,
        y * 0.22 - offset * 0.2,
        distance - offset * 0.14,
      );
      camera.updateProjectionMatrix();
      const m = camera.projectionMatrix.elements;
      m[8] =
        0.56 * Math.max(0, aspect / camera.aspect - 1) -
        (m[0] * camera.position.x) / distance;
      m[9] = (-m[5] * camera.position.y) / distance;
      renderer.render(scene, camera);
    },
    dispose() {
      shadow.dispose();
      ice.geometry.dispose();
      ice.material.dispose();
      image.dispose();
      light.sky.dispose();
      light.grain.dispose();
      renderer.dispose();
    },
  };
}
