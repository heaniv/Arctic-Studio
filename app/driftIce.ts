import {
  IcosahedronGeometry,
  InstancedMesh,
  Object3D,
  ShaderMaterial,
} from "three";
import { sunShader } from "./sunlight";

// One instanced draw for the brash ice. Each bank breaks into a loose
// trail of smaller fragments. Keep the centre of the passage navigable.
export function floatingIce() {
  const count = 128;
  const floes = new InstancedMesh(
    new IcosahedronGeometry(1, 2),
    new ShaderMaterial({
      vertexShader: `
      varying vec3 point, outward;
      void main(){
        vec3 wedge=position;
        wedge.y+=.42*position.x-.17*position.z;
        wedge*=1.+.118*sin(position.y*7.+position.x*5.+position.z*7.)+.08*cos(position.z*14.-position.x*11.);
        wedge.x*=1.-.33*position.y;
        outward=transpose(inverse(mat3(instanceMatrix)))*normal;
        point=(instanceMatrix*vec4(wedge,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
      fragmentShader: `
      ${sunShader}
      varying vec3 point, outward;
      void main(){
        if(point.y<0.) discard;
        vec3 face=normalize(cross(dFdx(point),dFdy(point)));
        vec3 n=normalize(mix(face,normalize(outward),.68));
        float light=max(0.,dot(n,sunlight))*exp(-thickness(point));
        float glitter=fract(sin(dot(point,vec3(13.13,71.37,4.6)))*753.5);
        vec3 blue=mix(vec3(.016,.32,.49),vec3(.16,.42,.67),smoothstep(.0,.09,point.y));
        vec3 ice=mix(blue,vec3(.69,.86,.98),smoothstep(.18,.92,n.y));
        vec3 color=ice*(.38+.72*light+.11*glitter)+.21*light;
        gl_FragColor=vec4(color,1.);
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
    const size = 0.018 + 0.208 * random() ** 3;
    const x =
      (left ? -0.65 : 5.54) +
      (left ? -1 : 1) * distance * 5 +
      (random() - 0.5) * 2;
    const z = -10.48 + (random() - 0.46) * (1.12 + distance * 12);
    pose.position.set(x, -0.053 * size, z);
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
