import {section,OUTLET} from './tract.js';
import * as T from 'three';
// A patch of open ocean seen beyond the rectum. The end view holds the same
// horizon as the opening, with a school climbing through the light.
export function ocean(scene){
 const uniforms={time:{value:0},family:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,depthWrite:true,side:T.DoubleSide,
  vertexShader:`varying vec2 xy; void main(){
   xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,fragmentShader:`
  uniform float time,family;
  varying vec2 xy;
  float rand(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float lights(vec2 p){
   vec2 uv=p*vec2(36.,26.);
   vec2 id=floor(uv);float t=rand(id);vec2 q=fract(uv)-.5-.22*cos(vec2(t*24.,t*18.)+time*.34);
   return smoothstep(.87,.98,t)*(.64+.36*sin(t*20.+time*1.6))*exp(-dot(q,q)*190.);
  }
  void main(){
    vec2 p=xy;
    float ax=(p.x-.27)/(1.28-p.y);
    float a=.5+.5*sin(ax*29.+sin(14.*ax+time*.31)*1.2+time*.22);
    float b=.5+.5*sin(ax*53.-1.4*cos(7.*ax+time*.28));
    float beam=(.4*a+.28*b+.26*pow(a,6.)+.09*sin(ax*121.))*exp(-1.4*abs(ax));
    float high=smoothstep(-.93,1.1,p.y);
    float ripples=sin(124.*p.y+sin(p.x*11.+time)*3.+.75*cos(p.x*34.-time));
    vec3 sky=mix(vec3(.002,.046,.104),vec3(.028,.54,.65),pow(high,2.));
    sky+=vec3(.30,1.,.94)*(beam*.64+.14*ripples*smoothstep(.45,1.,p.y))*high;
    sky+=vec3(.55,.97,.93)*exp(-3.8*length((p-vec2(.27,.82))*vec2(1.2,.84)));
    sky+=vec3(.54,.87,.87)*lights(p+vec2(.02,-.018)*time);
    sky+=vec3(.4,.59,.45)*lights(p*1.4+vec2(-.016,-.01)*time)*.66;
    if(family>0.)for(int i=0;i<17;i++){
       float fi=float(i);float t=max(0.,family-.37*fi);
       vec2 q=p-vec2(.41+.28*sin(7.4*fi+.54*t),-.37+.11*t+.14*cos(fi));
       float g=length(q)*(.65+.09*t);
       sky+=vec3(.54,.95,.74)*smoothstep(0.,.85,t)*(exp(-g*45.)+.15*exp(-g*9.));
    }
    gl_FragColor=vec4(sky,1.);
  }`});
 const pane=new T.Mesh(new T.CircleGeometry(2.78,72),mat);
 const a=section(OUTLET);
 pane.rotation.y=-Math.PI/2;pane.position.set(OUTLET+1.9,a.y,a.z);scene.add(pane);
 const endView=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10),endPlane=new T.Mesh(new T.PlaneGeometry(2,2),mat);
 cam.position.z=1;endView.add(endPlane);
 const lamp=new T.PointLight(0x70eeff,17,9,1.8);lamp.position.set(OUTLET+.7,a.y,a.z);scene.add(lamp);
 return {uniforms,draw(renderer){renderer.render(endView,cam)}};
}
