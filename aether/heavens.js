// Studio/Cycle's catalogue in a rotating equatorial frame. The vault is a
// sphere, so there is no edge where the horizon meets the zenith.
import * as T from './foam/vendor/three.module.min.js';
import { STARS, LINES } from './studio/cycle/stars.js';
import { starColour, sky, atSolarHour } from './studio/cycle/astro.js';
const rad = Math.PI / 180;
function sphere(ra, dec, r = 112) {
  const a = ra * rad,
    b = dec * rad;
  return [r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a)];
}
export function heavens(scene) {
  const dome = new T.Group(),
    firmament = new T.Group();
  scene.add(dome);
  dome.add(firmament);
  const model = sky(atSolarHour(Date.now(), 0, 23), 46, 0);
  firmament.rotation.order = 'XZY';
  firmament.rotation.x = -(90 - model.lat) * rad;
  const uniforms = { night: { value: 0 }, time: { value: 0 } };
  const shell = new T.Mesh(
    new T.SphereGeometry(126, 52, 36),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    varying vec3 ray;
    uniform float time,night;
    float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=noise(p)*a;p=mat2(1.59,1.27,-1.27,1.59)*p+7.;a*=.52;}return v;}
    void main(){
      vec3 d=normalize(ray);
      float h=max(d.y,0.),u=smoothstep(.13,.84,h);
      float stars=mix(u,1.,night);
      vec2 p=vec2(d.x+.29*d.y,d.z+.37*d.y);
      float mist=fb(p*6.+vec2(time*.006,0.));
      float vein=fb(p*22.+mist*2.);
      float band=abs(dot(d,normalize(vec3(.65,-.18,.8)))+.33*(mist-.52));
      float milk=exp(-6.5*band)*smoothstep(.1,.75,h);
      vec3 dust=mix(vec3(.018,.15,.22),vec3(.28,.13,.39),vein)*milk*(mist*.68+vein*.76);
      dust+=vec3(.2,.5,.46)*pow(milk,3.)*pow(vein,2.)*1.5;
      float sun=pow(max(0.,dot(d,normalize(vec3(-.86,.37,-.22)))),18.);
      vec3 day=mix(vec3(1.25,.87,.44),vec3(.15,.26,.33),smoothstep(.0,.6,h));
      day+=vec3(1.,.72,.38)*(sun*2.4+smoothstep(.35,.75,mist)*.35);
      vec3 dark=mix(vec3(.048,.13,.19),vec3(.002,.005,.021),smoothstep(0.,.51,h))+dust;
      float curtain=sin(p.x*11.+time*.11+mist*5.)*.08+h-.47;
      dark+=vec3(.018,.21,.156)*exp(-abs(curtain)*11.)*smoothstep(.25,.76,vein);
      gl_FragColor=vec4(mix(day,dark,stars),1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  shell.renderOrder = 5;
  dome.add(shell);
  const points = [],
    colors = [],
    sizes = [],
    segments = [];
  for (let i = 0; i < STARS.length; i += 4) {
    const [ra, dec, mag, bv] = STARS.slice(i, i + 4);
    points.push(...sphere(ra, dec));
    colors.push(...starColour(bv));
    sizes.push(Math.max(1.8, 6.4 - mag * 0.89));
  }
  for (const line of LINES)
    for (let i = 2; i < line.length; i += 2) {
      segments.push(...sphere(line[i - 2], line[i - 1]), ...sphere(line[i], line[i + 1]));
    }
  function geom(vertices) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    return g;
  }
  const g = geom(points);
  g.setAttribute('tint', new T.Float32BufferAttribute(colors, 3));
  g.setAttribute('radius', new T.Float32BufferAttribute(sizes, 1));
  const vertex = `uniform float night,time;varying float lum;
    void locate(){vec4 pos=modelMatrix*vec4(position,1.);
    float altitude=normalize(pos.xyz-cameraPosition).y;
    lum=smoothstep(.015,.24,altitude)*mix(smoothstep(.24,.77,altitude),1.,night);
    gl_Position=projectionMatrix*viewMatrix*pos;}`;
  const shared = { uniforms, transparent: true, blending: T.AdditiveBlending, depthWrite: false };
  const stars = new T.Points(
    g,
    new T.ShaderMaterial({
      ...shared,
      vertexShader:
        vertex +
        `attribute vec3 tint;attribute float radius;varying vec3 hue;
      void main(){locate();hue=tint;lum*=.84+.16*sin(position.x*11.+time*1.7);
      gl_PointSize=radius*1.86;}`,
      fragmentShader: `varying vec3 hue;varying float lum;void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(hue,lum*(exp(-r*r*70.)+.27*exp(-r*r*12.)));}`,
    }),
  );
  const lines = new T.LineSegments(
    geom(segments),
    new T.ShaderMaterial({
      ...shared,
      vertexShader: vertex + 'void main(){locate();}',
      fragmentShader: 'varying float lum;void main(){gl_FragColor=vec4(.54,.72,.94,lum*.19);}',
    }),
  );
  firmament.add(lines, stars);
  return (player, t, night) => {
    dome.position.set(player.x, 1.86, player.z);
    uniforms.night.value = night;
    uniforms.time.value = t;
    firmament.rotation.y = -model.st * rad + t * 0.006;
  };
}
