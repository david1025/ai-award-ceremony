import * as T from 'three';
import {openingState} from './opening-sequence.js';
// Single low-cost screen-space pass: orbiting fine lines, warm diagonal light
// sweeps and moving signal points. No per-frame canvas texture upload.
export function createOpeningFX(){
 const scene=new T.Scene();
 const uniforms={time:{value:0},energy:{value:0},sweep:{value:0},dark:{value:0},chapter:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec2 vUv;
 uniform float time,energy,sweep,dark,chapter;
 void main(){
  vec2 p=(vUv-.5)*vec2(1.77778,1.);
  float r=length(p),a=atan(p.y,p.x);
  float ring=0.;
  for(int i=0;i<4;i++){
   float fi=float(i),rr=.29+fi*.138+.018*sin(time*.65+fi);
   float line=exp(-abs(r-rr)*430.);
   float arc=smoothstep(-.25,.75,cos(a*2.+time*.44+fi*1.5));
   ring+=line*arc;
  }
  float rays=0.;
  for(int j=0;j<7;j++){
   float fj=float(j);
   float y=.12*sin(p.x*3.5+time*.6+fj*.48)+(fj-3.)*.085;
   float envelope=exp(-pow((p.x+.24*sin(time*.5+fj))/.72,2.));
   rays+=exp(-abs(p.y-y)*270.)*envelope;
  }
  float diag=p.x*.78+p.y*.55;
  float beam=exp(-pow((diag-.27*sin(time*1.8))/.055,2.))*sweep;
  float ambient=exp(-pow((diag-.48*sin(time*.24))/.19,2.))*.06;
  float lineAlpha=clamp((ring*.19+rays*.12)*energy+beam*.32+ambient,0.,.58);
  vec3 rgb=mix(vec3(.63,.35,.12),vec3(1.,.83,.50),clamp(beam+ring*.20,0.,1.));
  // Composite dark opening/closing envelope and colored light in one pass.
  float alpha=dark+(1.-dark)*lineAlpha;
  gl_FragColor=vec4(rgb*(1.-dark)*lineAlpha/max(alpha,.00001),alpha);
 }`});
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 return {scene,update(t,layer){
  const s=openingState(t);
  uniforms.time.value=t;uniforms.chapter.value=s.chapter.start;
  uniforms.energy.value=t<11?.85:t<17?.11:t<23?.40:.13;
  uniforms.sweep.value=s.sweep;
  // Darkness is rendered only AFTER foreground title plates.
  uniforms.dark.value=layer==='end'?s.dark:0;
  if(layer==='end'){uniforms.energy.value=0;uniforms.sweep.value=0;}
 }};
}
