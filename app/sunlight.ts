import {
  DepthTexture,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type ShaderMaterial,
  type BufferGeometry,
  OrthographicCamera,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

// The sun and the ice are stationary. A single light-space depth pass
// serves both cameras (above and below the water) for the scene's lifetime.
export function bakeSun(
  renderer: WebGLRenderer,
  ice: Mesh<BufferGeometry, ShaderMaterial>,
  cave: boolean,
) {
  const size = 1024;
  const depth = new DepthTexture(size, size);
  const target = new WebGLRenderTarget(size, size, { depthTexture: depth });
  const extent = cave ? 2.85 : 5;
  const light = new OrthographicCamera(
    -extent,
    extent,
    extent,
    -extent,
    0.1,
    40.1,
  );
  const focus = cave ? new Vector3(0.92, 0, 0) : ice.position.clone().setY(1.7);
  const direction = (
    cave ? new Vector3(0.76, 0.67, 0.26) : new Vector3(-0.91, 0.54, -0.48)
  ).normalize();
  light.position.copy(focus).addScaledVector(direction, 20);
  light.lookAt(focus);
  const opaque = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false });
  const caster = new Mesh(ice.geometry, opaque);
  caster.position.copy(ice.position);
  caster.rotation.copy(ice.rotation);
  caster.scale.copy(ice.scale);
  renderer.setRenderTarget(target);
  renderer.render(caster, light);
  renderer.setRenderTarget(null);
  opaque.dispose();
  const uniforms = {
    sunDepth: { value: depth },
    toSun: {
      value: new Matrix4().multiplyMatrices(
        light.projectionMatrix,
        light.matrixWorldInverse,
      ),
    },
    sunlight: { value: direction },
  };
  Object.assign(ice.material.uniforms, uniforms);
  return { uniforms, dispose: () => target.dispose() };
}

export const sunShader = `
  uniform sampler2D sunDepth;
  uniform mat4 toSun;
  uniform vec3 sunlight;
  // Distance behind the first surface struck by the sun, in world units.
  float thickness(vec3 pt) {
    vec3 uv=(toSun*vec4(pt,1.)).xyz*.5+.5;
    if(any(greaterThan(abs(uv.xy-.5),vec2(.5))))return 0.;
    return max(0.,(uv.z-texture2D(sunDepth,uv.xy).r)*40.-.022);
  }
  float visibility(vec3 pt){
    vec3 uv=(toSun*vec4(pt,1.)).xyz*.5+.5;
    if(any(greaterThan(abs(uv.xy-.5),vec2(.5))))return 1.;
    vec2 stepSize=1.35/vec2(textureSize(sunDepth,0));
    float lit=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      float d=(uv.z-texture2D(sunDepth,uv.xy+vec2(i,j)*stepSize).r)*40.;
      lit+=1.-smoothstep(.028,.095,d);
    }
    return lit/9.;
  }
`;
