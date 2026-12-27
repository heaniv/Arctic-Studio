import {
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { createIce } from "./iceModel";

// Elevation and colour share a grid parameterized by distance and x / -z.
// The mesh is denser near the camera, with a different silhouette on each shore.
const ridgeVertex = `
uniform sampler2D relief;
varying vec2 tile;
varying vec3 point;
void main(){
  tile=uv;
  float distance=9.+uv.y*34.;
  float altitude=11.*texture2D(relief,(uv*vec2(384.,144.)+.5)/vec2(385.,145.)).r-.6;
  point=vec3((uv.x-.5)*2.68*distance,altitude,-distance);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;
const ridgeColour = `
uniform sampler2D slopes;
varying vec2 tile;
varying vec3 point;
void main(){
  if(point.y<0.) discard;
  float fog=smoothstep(8.,42.,-point.z);
  vec3 colour=texture2D(slopes,tile,-1.25).rgb;
  vec3 mist=vec3(.50,.69,.88);
  colour=mix(colour,mist,.04+fog*.82+.20*exp(-point.y*1.65)*smoothstep(10.,23.,-point.z));
  gl_FragColor=vec4(colour,1.);
}`;

const backdrop = `
  varying vec2 coord;
  void main(){
    coord=uv;
    gl_Position=vec4(position.xy,.99999,1.);
  }`;
const atmosphere = `
  uniform highp sampler3D grain;
  uniform vec2 center;
  uniform float aspect;
  varying vec2 coord;
  float cloud(vec2 p){return texture(grain,vec3(p,.33)).r-.5;}
  void main(){
    vec2 p=(coord-center)*vec2(aspect,1.);
    float h=max(p.y,0.);
    float fog=exp(-4.3*h);
    vec3 sky=mix(vec3(.015,.065,.142),vec3(.62,.85,.98),fog);
    vec2 q=p*vec2(.17,.65);
    float haze=cloud(q)+.45*cloud(q*2.7)+.21*cloud(q*5.7)+.1*cloud(q*12.);
    sky+=haze*vec3(.19,.21,.23)*fog;
    sky+=vec3(.49,.31,.16)*exp(-length((p+vec2(.14,-.10))*vec2(4.,12.)));
    gl_FragColor=vec4(sky,1.);
  }`;

const seaVertex = `
  varying vec3 point;
  void main(){
    point=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`;
const seaColour = `
  uniform sampler2D reflection;
  uniform highp sampler3D grain;
  uniform vec2 resolution;
  uniform float horizon,phase;
  varying vec3 point;
  float swell(vec2 p){return texture(grain,vec3(p,phase)).r-.5;}
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution;
    vec2 p=point.xz*vec2(.071,.55);
    float wave=swell(p)+.55*swell(2.5*p)+.24*swell(5.2*p);
    float angle=horizon-uv.y;
    vec2 st=vec2(uv.x,2.*horizon-uv.y);
    st+=vec2(.018*swell(p*1.3),.29*wave)*angle;
    vec3 reflected=texture2D(reflection,st).rgb;
    vec3 deep=vec3(.008,.105,.17);
    vec3 colour=mix(deep,reflected,clamp(.94-1.96*angle,.10,.9));
    colour+=vec3(.05,.13,.16)*wave;
    gl_FragColor=vec4(colour,1.);
  }`;

export async function makeFjord(context: WebGL2RenderingContext) {
  const textures = new TextureLoader();
  const [ice, relief, slopes] = await Promise.all([
    createIce(),
    textures.loadAsync("/ridge-height.png"),
    textures.loadAsync("/ridge.webp"),
  ]);
  relief.flipY = slopes.flipY = false;
  const renderer = new WebGLRenderer({
    canvas: context.canvas,
    context,
    alpha: true,
  });
  const scene = new Scene(),
    camera = new PerspectiveCamera(44, 1, 0.1, 95);
  const mirror = new WebGLRenderTarget(1, 1);
  const horizon = { value: 0.39 },
    aspect = { value: 1 },
    center = { value: new Vector2() },
    resolution = { value: new Vector2() },
    phase = { value: 0 },
    grain = { value: ice.grain };
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: backdrop,
      fragmentShader: atmosphere,
      depthWrite: false,
      uniforms: { aspect, center, grain },
    }),
  );
  sky.renderOrder = -1;
  const land = new Mesh(
    new PlaneGeometry(1, 1, 384, 144),
    new ShaderMaterial({
      vertexShader: ridgeVertex,
      fragmentShader: ridgeColour,
      uniforms: { relief: { value: relief }, slopes: { value: slopes } },
    }),
  );
  land.frustumCulled = sky.frustumCulled = false;
  const water = new Mesh(
    new PlaneGeometry(150, 70, 8, 18)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, -38),
    new ShaderMaterial({
      vertexShader: seaVertex,
      fragmentShader: seaColour,
      uniforms: {
        resolution,
        phase,
        grain,
        horizon,
        reflection: { value: mirror.texture },
      },
    }),
  );
  water.renderOrder = 1;
  scene.add(sky, land, water);
  for (const piece of ice.pieces) {
    piece.scale.set(3.25, 3.25, 3.25);
    piece.position.set(3.04, 0.16, -11.9);
    piece.rotation.y = -0.26;
    piece.material.defines.FJORD = 1;
    scene.add(piece);
  }
  renderer.debug.onShaderError = () => {
    throw new Error("Cannot render fjord");
  };
  return {
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
      mirror.setSize(Math.ceil(w * 0.52), Math.ceil(h * 0.52));
      resolution.value.set(w, h);
      aspect.value = camera.aspect = w / h;
    },
    draw(scroll: number, x: number, y: number) {
      const narrow = Math.max(0, Math.min(1, (1.45 - camera.aspect) / 0.87));
      camera.fov = 44 + narrow * 12;
      camera.position.set(
        x * 0.42 - scroll * 0.86,
        1.72 + y * 0.12 + scroll * 0.26,
        -scroll * 1.42,
      );
      const span = 2 * Math.tan((camera.fov * Math.PI) / 360);
      const pan =
        (narrow * 0.147 - camera.position.x / 21) / (camera.aspect * span);
      horizon.value = 0.39 - 0.045 * narrow + scroll * 0.055 - y * 0.009;
      center.value.set(0.5 - pan, horizon.value);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = pan * 2;
      camera.projectionMatrix.elements[9] = 1 - 2 * horizon.value;
      phase.value = 0.28 + scroll * 0.083 + x * 0.009;
      // A second view below sea level mirrors every visible shoreline.
      water.visible = false;
      camera.position.y *= -1;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      water.visible = true;
      camera.position.y *= -1;
      renderer.render(scene, camera);
    },
    dispose() {
      ice.dispose();
      mirror.dispose();
      relief.dispose();
      slopes.dispose();
      for (const mesh of [land, sky, water]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      renderer.dispose();
    },
  };
}
