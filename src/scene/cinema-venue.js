import * as T from 'three';
import {revealLighting} from './reveal-motion.js';

// Original photographic studio, rather than a simulated auditorium.
// Backdrop and soft pools are analytic / procedural; no downloaded assets.
function backdrop(){
 const c=document.createElement('canvas');c.width=1920;c.height=1080;
 const x=c.getContext('2d'),W=c.width,H=c.height;
 x.fillStyle='#100b08';x.fillRect(0,0,W,H);
 function glow(px,py,rx,ry,stops){
  x.save();x.translate(px,py);x.scale(rx,ry);
  const g=x.createRadialGradient(0,0,0,0,0,1);stops.forEach(([p,v])=>g.addColorStop(p,v));
  x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
 }
 glow(1380,100,790,860,[[0,'rgba(255,214,150,.38)'],[.26,'rgba(192,126,55,.24)'],[.65,'rgba(94,49,19,.17)'],[1,'rgba(0,0,0,0)']]);
 glow(1320,780,930,340,[[0,'rgba(223,159,80,.17)'],[.42,'rgba(136,79,35,.19)'],[1,'rgba(0,0,0,0)']]);
 glow(470,480,880,720,[[0,'rgba(91,57,31,.24)'],[1,'rgba(0,0,0,0)']]);
 const edge=x.createRadialGradient(W*.53,H*.47,350,W*.53,H*.47,1120);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,'rgba(0,0,0,.65)');x.fillStyle=edge;x.fillRect(0,0,W,H);
 // Fine static film grain, not per-frame random noise.
 let seed=781;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<38000;i++){x.fillStyle=i%2?'rgba(255,217,164,.035)':'rgba(0,0,0,.05)';x.fillRect(rnd()*W,rnd()*H,1+rnd(),1+rnd());}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;return tex;
}
export function createStudioEnvironment(pmrem){
 const s=new T.Scene();s.background=new T.Color(0x11100d);
 const cards=[
  [[-4,4,4],[3.2,6.5],0xffe2b3,4.0],
  [[3.8,4.8,1.5],[1.25,5.4],0xfff0d8,5.0],
  [[0,7,0],[4.5,3.2],0xffd49a,3.5],
  [[-2,2,-5],[2.0,5],0xe9ab61,2.7],
  [[4,2,-4],[3.5,4.5],0x665447,.65],
  [[0,2.2,6],[5,4.5],0xfff0d7,2.8],
  [[-2.8,1.8,4.5],[1.6,4.0],0xffe5b5,2.1]
 ];
 for(const [p,size,color,power] of cards){
  const mat=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide,toneMapped:false});
  const m=new T.Mesh(new T.PlaneGeometry(...size),mat);m.position.set(...p);m.lookAt(0,1.45,0);s.add(m);
 }
 const target=pmrem.fromScene(s,.06);
 s.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 return target;
}
export function createCinemaVenue(){
 const root=new T.Group();root.name='Photographic black gold studio';
 const background=backdrop();
 const uniforms={strength:{value:1},tint:{value:new T.Color(0xd9a057)}};
 const pool=new T.Mesh(new T.PlaneGeometry(24,24),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv;uniform float strength;uniform vec3 tint;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float halo=exp(-r*r*13.);float fade=1.-smoothstep(.4,1.,r);float shadow=exp(-r*r*160.);vec3 col=mix(tint*.42,vec3(.012,.009,.007),shadow*.96);gl_FragColor=vec4(col,clamp((halo*.60+shadow*.65)*fade*strength,0.,.94)); #include <colorspace_fragment> }'.replace(' #include','\n#include').replace('fragment> }','fragment>\n}')
 }));
 pool.rotation.x=-Math.PI/2;pool.position.y=-.006;root.add(pool);
 // Soft contact shadow beneath the existing trophy base, rather than a second pedestal.
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const c=canvas.getContext('2d'),gr=c.createRadialGradient(64,64,12,64,64,63);
 gr.addColorStop(0,'rgba(0,0,0,.92)');gr.addColorStop(.45,'rgba(0,0,0,.53)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,128,128);
 const shadow=new T.Mesh(new T.PlaneGeometry(2.15,2.15),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.003;root.add(shadow);
 const key=new T.SpotLight(0xffe0b2,115,24,.43,.95,1.5);key.position.set(-1,7,3.5);key.target.position.set(0,1.2,0);
 const rim=new T.PointLight(0xffba6d,28,18,1.5);rim.position.set(2.8,4,-2.6);
 const fill=new T.DirectionalLight(0xffe9ca,.82);fill.position.set(-4,2,5);
 root.add(key,key.target,rim,fill);
 // Sparse floating motes with radial falloff, rather than opaque squares or hard light cones.
 const n=260,pos=new Float32Array(n*3),sizes=new Float32Array(n),phases=new Float32Array(n);
 let seed=93;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<n;i++){pos[i*3]=(rnd()-.5)*14;pos[i*3+1]=rnd()*7;pos[i*3+2]=-4+rnd()*5;sizes[i]=1+rnd()*2.9;phases[i]=rnd()*6.28;}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('aSize',new T.BufferAttribute(sizes,1));geo.setAttribute('aPhase',new T.BufferAttribute(phases,1));
 const dustMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},power:{value:.7}},
 vertexShader:'attribute float aSize;attribute float aPhase;uniform float time;varying float vAlpha;void main(){vec3 p=position;p.y+=.10*sin(time*.32+aPhase);p.x+=.15*sin(time*.17+aPhase);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aSize;vAlpha=.16+.35*(.5+.5*sin(time*.5+aPhase));}',
 fragmentShader:'varying float vAlpha;uniform float power;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.05,1.,d))*vAlpha*power;gl_FragColor=vec4(1.,.76,.40,a);}'});
 const dust=new T.Points(geo,dustMat);root.add(dust);
 function update(t,kind,theme,hatchVisible=false){
  // These flat transparent planes otherwise span the entire shaft opening.
  pool.visible=!hatchVisible;shadow.visible=!hatchVisible;
  const reveal=kind==='award'?Math.max(0,Math.min(1,(t-5)/3)):1;
  key.position.set(-1,7,3.5);key.target.position.set(0,1.2,0);
  key.intensity=95+32*reveal;rim.intensity=22+10*reveal;fill.intensity=.82;
  if(kind==='opening'){
   const lighting=revealLighting(t);
   key.position.set(-2.4,5.2,4.8);key.target.position.set(0,1.65,0);
   key.intensity=lighting.key;rim.intensity=lighting.rim;fill.intensity=lighting.fill;
  }
  const focus=kind==='opening'?Math.max(0,Math.min(1,(t-15)/2))*Math.max(0,Math.min(1,(25-t)/2)):kind==='closing'?.65:0;
  uniforms.strength.value=(.8+.2*reveal)*(1-.30*focus);
  pool.scale.setScalar(1-.18*focus);
  key.angle=.43-.05*focus;if(kind!=='opening'){fill.intensity+=.22*focus;rim.intensity+=9*focus;}
  rim.color.set(theme==='blue'?0xc4d6ff:theme==='red'?0xe5a087:0xffba6d);
  dustMat.uniforms.time.value=t;dustMat.uniforms.power.value=kind==='asset'?.25:kind==='opening'?.95-.35*focus:kind==='closing'?.40:.75;
 }
 return {root,background,update};
}
export const CINEMA_VIEWS={wide:{position:[0,2.9,9.5],target:[0,1.45,0]},angle:{position:[3.5,2.7,6.7],target:[0,1.45,0]},low:{position:[1.1,1.85,6.3],target:[0,1.45,0]},screen:{position:[0,2.2,5.6],target:[0,1.55,0]}};
