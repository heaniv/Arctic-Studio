import {
  BoxGeometry,
  type BufferGeometry,
  Data3DTexture,
  DynamicDrawUsage,
  Vector3,
  Quaternion,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

const noise = new ImprovedNoise();
const { abs, max, pow, hypot } = Math;

// Box faces have separate vertices along their borders. Weld each piece
// independently so normals cross the seams while the fractures stay open.
function weld(box: BoxGeometry) {
  box.deleteAttribute("uv");
  box.deleteAttribute("normal");
  return mergeVertices(box, 1e-6);
}

export function smoothIce(box: BoxGeometry) {
  return smooth(weld(box));
}

function smooth(mesh: BufferGeometry) {
  const triangles = mesh.getIndex()!.array;
  const points = mesh.getAttribute("position");
  const sums = new Float32Array(points.count * 3);
  const degrees = new Uint8Array(points.count);

  // The mesh is closed, so following each triangle in winding order
  // visits both directions of every edge. Do this only during creation.
  for (let pass = 0; pass < 2; pass++) {
    sums.fill(0);
    degrees.fill(0);
    for (let i = 0; i < triangles.length; i++) {
      const from = triangles[i];
      const to = triangles[i % 3 === 2 ? i - 2 : i + 1];
      degrees[from]++;
      sums[from * 3] += points.getX(to);
      sums[from * 3 + 1] += points.getY(to);
      sums[from * 3 + 2] += points.getZ(to);
    }
    for (let i = 0; i < points.count; i++) {
      const weight = 0.52 / degrees[i];
      points.setXYZ(
        i,
        0.48 * points.getX(i) + weight * sums[i * 3],
        0.48 * points.getY(i) + weight * sums[i * 3 + 1],
        0.48 * points.getZ(i) + weight * sums[i * 3 + 2],
      );
    }
  }
  mesh.computeVertexNormals();
  return mesh;
}

// Sample adjacent blocks in a common coordinate system so both sides of
// each fracture match when the four pieces come together.
function block(grid: BufferGeometry, index: number) {
  const shape = grid.clone();
  const position = shape.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const u = (index + position.getX(i) - 1.5) * 0.5;
    const v = position.getZ(i) * 2;
    const depth = 0.5 - position.getY(i);
    const n = (scale: number, offset = 0) =>
      noise.noise(u * scale, v * scale * 0.72, offset + 0.38);
    const edge = pow(abs(u), 3) + pow(abs(v), 3);
    const x = u * (1 - 0.18 * v * v) + v * 0.095 + 0.16 * n(2) + 0.04 * n(6);
    const z = v * (0.64 - 0.15 * u * u) + 0.18 * n(2, 2) + 0.045 * n(8, 3);
    const ridge = max(
      0.91 - hypot(x - 0.23, 1.3 * (z + 0.05)) * 1.28,
      0.56 - hypot(x + 0.42, z + 0.14) * 1.13,
      0.49 - hypot(x - 0.67, z - 0.1) * 1.64,
      0.29 - 0.12 * edge,
    );
    const peak =
      ridge + 0.32 * n(3, 5) - 0.16 * abs(n(8)) + 0.075 * n(17) + 0.038 * n(37);
    const bed = -0.57 + 0.18 * edge + 0.23 * n(2, 8) + 0.065 * n(9);
    const y = peak + (bed - peak) * depth;
    const taper = 1 - depth * depth * 0.27;
    const fault = noise.noise(10 * x, 3 * y, 8 * z) * 0.038;
    position.setXYZ(
      i,
      x * taper + depth * 0.11 + fault,
      y,
      z * taper + depth * 0.035 + fault,
    );
  }
  return smooth(shape);
}

// Repeatable volume noise stays fixed inside the ice as the camera moves.
function bubbles() {
  const data = new Uint8Array(64 ** 3);
  let seed = 341;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const texture = new Data3DTexture(data, 64, 64, 64);
  texture.format = RedFormat;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export const iceVertex = `
  varying vec3 local, surface, world;
  void main(){
    local = position;
    surface = mat3(modelMatrix) * normal;
    world = (modelMatrix * vec4(position,1.)).xyz;
    gl_Position=projectionMatrix * viewMatrix * vec4(world,1.);
  }`;

// Depth-dependent blue absorption, stress lines and a frosted upper crust.
// Read the HDR panorama directly instead of building a filtered cube map.
const fragmentShader = `
  uniform highp sampler3D grain;
  uniform sampler2D sky;
  varying vec3 local, surface, world;
  float noiseAt(vec3 p) { return texture(grain,p/64.).r-.5; }
  void main() {
    vec3 n=normalize(surface);
    vec3 eye=normalize(cameraPosition-world);
    vec3 p=local*vec3(1.,.34,1.);
    float detail=noiseAt(p*21.)+.51*noiseAt(p*51.)+.3*noiseAt(p*123.);
    float stratum=local.y*2.7+local.x*.63+.34*noiseAt(local*2.)+.057*detail;
    float layer=noiseAt(vec3(stratum*28.,p.x*4.,p.z*4.));
    float crack=1.-smoothstep(.0,.046,abs(noiseAt(p*7.)+.12*detail));
    float frost=smoothstep(.08,.60,n.y*.60+local.y*.40+detail*.39+layer*.15);
    float sun=max(0.,dot(n,normalize(vec3(-.88,.64,.18))));
    float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    vec3 r=reflect(-eye, normalize(n+detail*.085));
    vec2 uv=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
    vec3 hdr=texture2D(sky,uv).rgb;
    float light=dot(hdr,vec3(.21,.72,.07));
    float depth=smoothstep(-.62,.42,local.y+.09*detail+.07*layer);
    vec3 ice=mix(vec3(.002,.016,.063),vec3(.024,.55,.86),depth*depth);
    ice*=.33+sun+detail*.48+layer*.38;
    ice+=vec3(.015,.38,.64)*(.12+depth)*crack*.31;
    vec3 snow=mix(vec3(.064,.20,.46),vec3(1.05,1.14,1.28),sun);
    float flake=noiseAt(local*220.);
    float fissure=1.-smoothstep(.0,.032,abs(noiseAt(p*18.)+.105*detail));
    ice+=vec3(.085,.56,.76)*fissure*.22*(depth+.15);
    vec3 color=mix(ice,snow,frost)*(.84+.27*flake+.23*detail);
    color+=vec3(.42,.85,1.)*(min(light,2.)*(.078+.39*rim)+rim*.082)*(.45+depth);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export async function iceLight() {
  const sky = await new HDRLoader().loadAsync("/glacier-sky.hdr");
  return { sky, grain: bubbles() };
}

// Every ray in this orthographic view has the same direction. Test each
// triangle against that direction before submitting it to the GPU.
function makeFaceSelector(piece: Mesh, camera: OrthographicCamera) {
  const shape = piece.geometry;
  const index = shape.getIndex()!;
  const source = index.array.slice();
  index.setUsage(DynamicDrawUsage);
  const position = shape.getAttribute("position");
  // Unit face normals let us reuse the index buffer across nearby views.
  // A change of at most margin in the unit view vector changes any dot
  // product by at most margin. Retain all grazing faces within this band.
  const margin = 0.055;
  const previous = new Vector3();
  const rotation = new Quaternion();
  const normals = new Float32Array(source.length);
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  for (let i = 0; i < source.length; i += 3) {
    a.fromBufferAttribute(position, source[i]);
    b.fromBufferAttribute(position, source[i + 1]);
    c.fromBufferAttribute(position, source[i + 2]);
    b.sub(a).cross(c.sub(a)).normalize().toArray(normals, i);
  }
  return () => {
    const view = camera
      .getWorldDirection(a)
      .applyQuaternion(piece.getWorldQuaternion(rotation).invert());
    if (previous.distanceToSquared(view) < margin * margin) return;
    previous.copy(view);
    const { x, y, z } = view;
    let end = 0;
    for (let i = 0; i < source.length; i += 3) {
      if (x * normals[i] + y * normals[i + 1] + z * normals[i + 2] > margin)
        continue;
      index.array[end++] = source[i];
      index.array[end++] = source[i + 1];
      index.array[end++] = source[i + 2];
    }
    index.clearUpdateRanges();
    index.addUpdateRange(0, end);
    index.needsUpdate = true;
    shape.setDrawRange(0, end);
  };
}

async function createIce() {
  const { sky, grain } = await iceLight();
  const material = new ShaderMaterial({
    vertexShader: iceVertex,
    fragmentShader,
    uniforms: { sky: { value: sky }, grain: { value: grain } },
  });

  // All four fractures use the same grid. Weld its seams once, before
  // displacing vertices, and let input and scrolling run between pieces.
  const grid = weld(new BoxGeometry(1, 1, 1, 28, 18, 58));
  const pieces: Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    pieces.push(new Mesh(block(grid, i), material));
  }
  return {
    pieces,
    dispose() {
      for (const piece of pieces) piece.geometry.dispose();
      material.dispose();
      sky.dispose();
      grain.dispose();
    },
  };
}

export async function makeGlacier(context: WebGL2RenderingContext) {
  const ice = await createIce();
  const scene = new Scene();
  const { pieces } = ice;
  scene.add(...pieces);
  const camera = new OrthographicCamera(-1.55, 1.55, 1.04, -1.04, 0.1, 20);
  camera.position.set(0, 1.65, 6);
  camera.lookAt(0, 0.1, 0);
  const cull = pieces.map((p) => makeFaceSelector(p, camera));
  const renderer = new WebGLRenderer({
    canvas: context.canvas,
    context,
    alpha: true,
  });
  renderer.debug.onShaderError = () => {
    throw new Error("Unable to shade the glacier");
  };
  return {
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
    },
    draw(progress: number, x: number, y: number) {
      const split = progress * progress * (3 - 2 * progress);
      scene.rotation.y = -0.54 + progress * 0.595 + x * 0.17;
      scene.rotation.x = 0.01 + progress * 0.09 + y * 0.08;
      pieces.forEach((piece, i) => {
        const offset = i - 1.5;
        piece.position.set(
          offset * (0.005 + 0.34 * split),
          -0.09 * abs(offset) * split,
          offset * 0.045 * split,
        );
        piece.rotation.z = -offset * 0.043 * split;
      });
      scene.scale.setScalar(1.055 - split * 0.185);
      for (const select of cull) select();
      renderer.render(scene, camera);
    },
    dispose() {
      ice.dispose();
      renderer.dispose();
    },
  };
}
