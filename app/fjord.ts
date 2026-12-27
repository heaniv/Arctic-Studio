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
import { createArch } from "./iceArch";
import { bakeSun, sunShader } from "./sunlight";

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
  altitude*=.81-.23*smoothstep(.48,.69,uv.x);
  altitude-=4.*(1.-smoothstep(15.,26.,distance))*smoothstep(.40,.54,uv.x);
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
  vec3 mist=vec3(.46,.69,.86);
  float veil=exp(-point.y*1.35)*smoothstep(11.,19.,-point.z);
  colour=mix(colour*.79,mist,min(1.,.03+fog*.84+.48*veil));
  colour+=vec3(.16,.18,.19)*veil;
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
    float fog=exp(-5.3*h);
    vec3 sky=mix(vec3(.006,.036,.105),vec3(.58,.85,.98),fog);
    vec2 q=p*vec2(.17,.65);
    float haze=cloud(q)+.45*cloud(q*2.7)+.21*cloud(q*5.7)+.1*cloud(q*12.);
    sky+=haze*vec3(.19,.21,.23)*fog;
    sky+=vec3(.72,.36,.15)*exp(-length((p+vec2(.14,-.095))*vec2(4.,12.)));

    // A curtain of light at high altitude; the ridges mask its lower edge.
    float u=p.x-.23*p.y;
    float arc=h-.29-.16*sin(4.5*u-.38)-.038*sin(12.*u)-.004*sin(38.*u);
    float fold=cloud(vec2(.13*u,.12*h))+.24*cloud(vec2(.6*u,.016*h));
    arc+=.026*fold;
    float glow=exp(-max(0.,arc)*10.-abs(min(0.,arc))*27.);
    float ray=cloud(vec2(1.1*u,.07*h))+.45*cloud(vec2(3.1*u,.16*h));
    float wisp=abs(arc+.042+.048*sin(8.*u));
    glow+=.26*exp(-wisp*42.)*(.74+.59*fold);
    vec3 aurora=mix(vec3(.035,.65,.59),vec3(.33,.38,.9),smoothstep(.0,.17,arc));
    sky+=aurora*glow*(.64+.48*fold+.43*ray)*smoothstep(-.28,.34,u);
    vec2 grid=p*127.;
    float star=fract(134.91*fract(dot(floor(grid),vec2(.21991,.35149))));
    sky+=vec3(.57,.74,.91)*smoothstep(.981,1.,star)*smoothstep(.17,.45,h)
      *(1.-smoothstep(.015,.178,length(fract(grid)-.5)));
    gl_FragColor=vec4(sky,1.);
  }`;

const seaVertex = `
  varying vec3 point;
  void main(){
    point=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`;
const seaColour = `
  ${sunShader}
  uniform sampler2D reflection, footprint;
  uniform highp sampler3D grain;
  uniform vec2 resolution;
  uniform float horizon,phase;
  varying vec3 point;
  float swell(vec2 p){return texture(grain,vec3(p,phase)).r-.5;}
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution;
    vec2 p=point.xz*vec2(.039,.21);
    float longWave=swell(p)+.49*swell(2.6*p);
    float wave=longWave+.29*swell(5.2*p)+.14*swell(11.9*p);
    float angle=horizon-uv.y;
    float ripples=swell(p*vec2(7.5,3.8)+.31*longWave)+.42*swell(p*vec2(14.,8.));
    wave+=.16*ripples;
    vec2 st=vec2(uv.x,2.*horizon-uv.y);
    st+=vec2(.069*swell(p*1.3),.48*wave)*angle*(angle+.106);
    vec2 plan=(point.xz+vec2(8.,15.))/16.;
    float bank=textureLod(footprint,plan,2.1).a;
    float halo=textureLod(footprint,plan+.006*wave,3.25).a;
    st=mix(st,vec2(uv.x,2.*horizon-uv.y),.85*smoothstep(.0,.47,bank));
    vec3 reflected=texture2D(reflection,st).rgb;
    vec3 deep=vec3(.008,.127,.21);
    vec3 colour=mix(deep,reflected,clamp(.94-1.46*angle,.32,.88));
    colour+=vec3(.09,.16,.21)*(wave*.46+.42*smoothstep(.35,.8,wave));
    // Catch narrow highlights from the sunset in the open channel.
    float glint=exp(-abs(point.x/point.z-.12)*11.);
    colour+=vec3(.83,.78,.71)*glint*smoothstep(.46,.79,ripples+.34*wave)*.62;
    float shadow=exp(-thickness(point)*2.5);
    colour*=.69+.31*shadow;
    // Light scattered from the submerged shelf dissolves into dark water.
    vec2 a=point.xz-vec2(2.7,-12.);
    float dist=length(vec2(a.x*.47,(a.y+.15*a.x)*.83));
    float shelf=exp(-dist*dist*.48);
    colour+=vec3(.0,.38,.40)*shelf*(.63+.46*wave);
    colour+=vec3(.0,.38,.45)*halo*(.86+.44*wave);
    colour*=1.-.53*bank;
    gl_FragColor=vec4(colour,1.);
  }`;

// Match the camera behind each still frame in Home. Cover crops the
// sides of a wider frame without changing the vertical field of view.
function framing(aspect: number) {
  if (aspect <= 0.66) return { fov: 69, shift: 0.238, horizon: 0.274 };
  if (aspect <= 1.1) return { fov: 57, shift: 0.164, horizon: 0.304 };
  if (aspect <= 1.55) return { fov: 51, shift: 0.067, horizon: 0.33 };
  return { fov: 44, shift: 0, horizon: 0.38 };
}

export async function makeFjord(context: WebGL2RenderingContext) {
  const textures = new TextureLoader();
  const [ice, relief, slopes] = await Promise.all([
    createArch(),
    textures.loadAsync("/ridge-height.png"),
    textures.loadAsync("/ridge.webp"),
  ]);
  relief.flipY = slopes.flipY = false;
  const renderer = new WebGLRenderer({
    canvas: context.canvas,
    context,
    alpha: true,
  });
  const shadow = bakeSun(renderer, ice.body, false);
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
  sky.renderOrder = 2;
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
      .translate(0, 0, -36),
    new ShaderMaterial({
      vertexShader: seaVertex,
      fragmentShader: seaColour,
      uniforms: {
        ...shadow.uniforms,
        resolution,
        phase,
        grain,
        horizon,
        reflection: { value: mirror.texture },
        footprint: { value: ice.footprint },
      },
    }),
  );
  water.renderOrder = 1;
  scene.add(sky, land, water);
  scene.add(ice.body);
  Object.assign(ice.floes.material.uniforms, shadow.uniforms);
  scene.add(ice.floes);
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
      const frame = framing(camera.aspect);
      camera.fov = frame.fov;
      camera.position.set(
        x * 0.59 - scroll * 1.15,
        1.22 + y * 0.135 + scroll * 0.26,
        -scroll * 1.42,
      );
      const span = 2 * Math.tan((camera.fov * Math.PI) / 360);
      const pan =
        (frame.shift - camera.position.x / 21) / (camera.aspect * span);
      horizon.value = frame.horizon + scroll * 0.055 - y * 0.009;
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
      shadow.dispose();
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
