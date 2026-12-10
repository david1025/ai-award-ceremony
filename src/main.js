import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';
const $=id=>document.getElementById(id);
try { init(); } catch(e){$('error').textContent='3D 初始化失败：'+e.message;console.error(e);}
function init(){
const scene=new T.Scene(); scene.background=new T.Color(0x030711);scene.fog=new T.FogExp2(0x030711,.025);
const camera=new T.PerspectiveCamera(38,16/9,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1920,1080,false);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('stage').appendChild(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new T.Vector2(1920,1080),.35,.6,.85));composer.addPass(new OutputPass());
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2.2,0);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=28;controls.maxPolarAngle=Math.PI*.49;
const gold=new T.MeshStandardMaterial({color:0xd9a64a,metalness:.96,roughness:.22});
const dark=new T.MeshStandardMaterial({color:0x101827,metalness:.65,roughness:.28});
const trim=new T.MeshStandardMaterial({color:0xf0ca82,metalness:1,roughness:.16});
const brushed=new T.MeshStandardMaterial({color:0xb58b44,metalness:1,roughness:.38});
const glass=new T.MeshPhysicalMaterial({color:0x9edbff,metalness:.12,roughness:.16,clearcoat:1,emissive:0x144a8f,emissiveIntensity:.35});
const glow=new T.MeshStandardMaterial({color:0x77dfff,emissive:0x178dff,emissiveIntensity:2.6,metalness:.2,roughness:.2});
const led=new T.MeshBasicMaterial({color:0x205df0});
function mesh(g,m,parent,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
function cyl(parent,r1,r2,h,y,m=gold){return mesh(new T.CylinderGeometry(r1,r2,h,80),m,parent,0,y,0);}
function ring(parent,r,t,y,m=gold){const o=mesh(new T.TorusGeometry(r,t,16,100),m,parent,0,y,0);o.rotation.x=Math.PI/2;return o;}
const floor=mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x090e1c,metalness:.6,roughness:.25}),scene);floor.rotation.x=-Math.PI/2;floor.position.y=-.04;
const stage=new T.Group();scene.add(stage);cyl(stage,5.6,5.8,.25,.1,dark);ring(stage,5.5,.025,.24,led);cyl(stage,1.55,1.7,.38,.4,dark);ring(stage,1.56,.025,.59,led);
const screenCanvas=document.createElement('canvas');screenCanvas.width=1600;screenCanvas.height=640;const ctx=screenCanvas.getContext('2d');const screenTex=new T.CanvasTexture(screenCanvas);screenTex.colorSpace=T.SRGBColorSpace;
let logo=null;
function screen(){ctx.fillStyle='#071329';ctx.fillRect(0,0,1600,640);const grad=ctx.createLinearGradient(0,0,1600,640);grad.addColorStop(0,'#102247');grad.addColorStop(.5,'#080f20');grad.addColorStop(1,'#152b50');ctx.fillStyle=grad;ctx.fillRect(0,0,1600,640);ctx.strokeStyle='#a98a50';ctx.lineWidth=3;ctx.strokeRect(35,35,1530,570);ctx.textAlign='center';ctx.fillStyle='#d9b66f';ctx.font='32px sans-serif';ctx.fillText('0xAI  /  2026 AI MODEL AWARDS',800,125);if(logo){const s=Math.min(520/logo.width,220/logo.height);ctx.drawImage(logo,800-logo.width*s/2,175,logo.width*s,logo.height*s);}else{ctx.font='bold 76px sans-serif';ctx.fillStyle='#f2e8d1';ctx.fillText('2026 AI 年度盛典',800,315);}ctx.font='28px sans-serif';ctx.fillStyle='#b9c9e0';ctx.fillText('THE YEAR IN ARTIFICIAL INTELLIGENCE',800,490);screenTex.needsUpdate=true;}screen();
mesh(new T.BoxGeometry(12.3,4.9,.2),dark,stage,0,3.8,-5.1);mesh(new T.PlaneGeometry(12,4.8),new T.MeshBasicMaterial({map:screenTex}),stage,0,3.8,-4.98);
for(const side of [-1,1])for(let i=0;i<6;i++){const x=side*(6.4+i*.35);mesh(new T.BoxGeometry(.06,3.4+i*.19,.06),led,stage,x,2.4,-4.5+i*.45);}
const trophy=new T.Group();scene.add(trophy);
function build(kind){while(trophy.children.length){const o=trophy.children[0];trophy.remove(o);o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material?.map&&c.material!==gold&&c.material!==dark&&c.material!==glow){c.material.map.dispose();c.material.dispose();}});}
cyl(trophy,.72,.76,.08,.04,dark);cyl(trophy,.64,.72,.08,.12,trim);cyl(trophy,.60,.64,.26,.29,dark);ring(trophy,.61,.012,.41,trim);cyl(trophy,.36,.49,.10,.47,brushed);cyl(trophy,.23,.36,.10,.56,trim);
const stemPoints=[[.23,.60],[.21,.69],[.15,.81],[.12,.94],[.14,1.08],[.20,1.18],[.18,1.27]].map(p=>new T.Vector2(...p));
mesh(new T.LatheGeometry(stemPoints,96),gold,trophy);ring(trophy,.22,.018,.65,trim);ring(trophy,.18,.012,1.22,trim);
for(let i=0;i<12;i++){const a=i*Math.PI/6;const pts=[[.21,.68],[.153,.84],[.128,.96],[.157,1.1]].map(([r,y])=>new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.006,6,false),i%3===0?glow:brushed,trophy);}
if(kind==='classic'){const points=[[.13,1.2],[.27,1.36],[.48,1.62],[.61,2.0],[.67,2.32],[.67,2.39],[.60,2.39],[.55,2.05],[.38,1.73],[.18,1.49],[.13,1.4]].map(p=>new T.Vector2(...p));mesh(new T.LatheGeometry(points,96),gold,trophy);ring(trophy,.67,.035,2.39);for(const sign of [-1,1]){const pts=[[sign*.55,2.23,0],[sign*.94,2.3,0],[sign*1.02,1.88,0],[sign*.64,1.56,0],[sign*.35,1.53,0]].map(p=>new T.Vector3(...p));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.055,12,false),gold,trophy);}mesh(new T.IcosahedronGeometry(.32,0),glass,trophy,0,2.57,0);mesh(new T.IcosahedronGeometry(.19,1),glow,trophy,0,2.57,0);
for(let i=0;i<2;i++){const o=mesh(new T.TorusGeometry(.43,.012,12,96),trim,trophy,0,2.57,0);o.rotation.set(Math.PI/2+i*.52,0,i*.75);}
ring(trophy,.65,.014,2.32,trim);ring(trophy,.46,.015,1.67,brushed);
for(let i=0;i<24;i++){const a=i*Math.PI/12;const pts=[[.49,1.69],[.55,1.84],[.59,1.99],[.63,2.19]].map(([r,y])=>new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.005,6,false),i%6===0?glow:trim,trophy);}
}
else if(kind==='orbit'){for(let i=0;i<3;i++){const o=mesh(new T.TorusGeometry(.77,.075,18,100),gold,trophy,0,2.15,0);o.rotation.set(i*Math.PI/3,.6+i*.6,0);}mesh(new T.IcosahedronGeometry(.43,2),glow,trophy,0,2.15,0);}
else{const plate=mesh(new T.BoxGeometry(1.18,1.48,.22),gold,trophy,0,2.02,0);plate.rotation.z=Math.PI/12;mesh(new T.BoxGeometry(.65,.65,.27),dark,plate,0,0,0);mesh(new T.BoxGeometry(.4,.4,.29),glow,plate,0,0,0);for(let i=0;i<7;i++){const p=(i-3)*.13;mesh(new T.BoxGeometry(.06,.25,.12),gold,plate,p,.82,0);mesh(new T.BoxGeometry(.06,.25,.12),gold,plate,p,-.82,0);}}
const plaque=document.createElement('canvas');plaque.width=512;plaque.height=128;const p=plaque.getContext('2d');p.fillStyle='#1c2028';p.fillRect(0,0,512,128);p.fillStyle='#e2b96a';p.textAlign='center';p.font='bold 38px sans-serif';p.fillText('AI AWARDS',256,55);p.font='28px sans-serif';p.fillText('2026',256,100);const tx=new T.CanvasTexture(plaque);tx.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(.65,.16),new T.MeshBasicMaterial({map:tx}),trophy,0,.28,.643);}
build('classic');
const key=new T.SpotLight(0xffdfaa,150,35,.45,.5,1.5);key.position.set(4,9,7);key.target.position.set(0,2,0);scene.add(key,key.target);const rim=new T.PointLight(0x286aff,120,30,1.5);rim.position.set(-5,4,-3);scene.add(rim,new T.HemisphereLight(0xb8d9ff,0x19101b,1.5));
let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const pos=new Float32Array(3600);for(let i=0;i<pos.length;i+=3){pos[i]=(rand()-.5)*32;pos[i+1]=rand()*15;pos[i+2]=(rand()-.5)*30;}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));const stars=new T.Points(pg,new T.PointsMaterial({color:0x8ebcff,size:.035,transparent:true,opacity:.65}));scene.add(stars);
let time=0,playing=false,recording=false,rec=null,last=performance.now();
function resetCamera(){const mode=$('mode').value;camera.position.set(mode==='asset'?3.1:8,mode==='asset'?2.6:5.2,mode==='asset'?5.1:14);controls.target.set(0,mode==='asset'?1.55:2.2,0);controls.update();}
resetCamera();
function render(t){const mode=$('mode').value;stage.visible=mode!=='asset';trophy.position.y=mode==='asset'?0:.6;trophy.rotation.y=t*.35;stars.rotation.y=t*.012;controls.enabled=mode!=='opening'&&!recording;if(mode==='opening'){const u=t/30;camera.position.set(8*Math.cos(u*1.1),5.4-u*2,16-u*7);camera.lookAt(0,2.4,0);trophy.position.y=.6+Math.min(0,(t-7)*.16);key.intensity=150*Math.min(1,.12+t/5);}else{key.intensity=150;controls.update();}composer.render();$('time').value=t;$('clock').textContent=t.toFixed(1)+' / 30s';}
function frame(now){const dt=Math.max(0,(now-last)/1000);last=now;if(playing){time=Math.min(30,time+dt);if(time>=30){playing=false;$('play').textContent='播放';}}render(time);if(recording&&time>=30&&rec?.state==='recording')rec.stop();requestAnimationFrame(frame);}requestAnimationFrame(frame);
$('play').onclick=()=>{if(recording)return;if(time>=30)time=0;playing=!playing;$('play').textContent=playing?'暂停':'播放';};
$('time').oninput=e=>{if(!recording){time=Number(e.target.value);playing=false;$('play').textContent='播放';}};
$('design').onchange=e=>build(e.target.value);$('mode').onchange=()=>{time=0;resetCamera();};$('theme').onchange=e=>{const v=e.target.value;rim.color.set(v==='gold'?0xffb54a:v==='white'?0xffffff:0x286aff);};
$('logo').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>15*1024*1024){$('error').textContent='图片请控制在15MB以内';return;}const url=URL.createObjectURL(f);const im=new Image();im.onload=()=>{logo=im;screen();URL.revokeObjectURL(url);};im.onerror=()=>{URL.revokeObjectURL(url);$('error').textContent='图片加载失败';};im.src=url;};$('clear').onclick=()=>{logo=null;$('logo').value='';screen();};
const names={classic:'A · 经典金杯',orbit:'B · 星核雕塑',chip:'C · 芯片纪念碑'};
const approvalKey='award-trophy-v011';
let approved=null;
try{approved=localStorage.getItem(approvalKey);}catch{}
const showApproval=()=>{$('approval').textContent=approved?'已确认：'+names[approved]+(approved!==$('design').value?'（当前预览不是已确认方案）':''):'尚未确认本版奖杯';};
$('approve').onclick=()=>{approved=$('design').value;try{localStorage.setItem(approvalKey,approved);}catch{$('error').textContent='浏览器限制本地保存，仅本次有效';}showApproval();};
$('design').addEventListener('change',showApproval);showApproval();
function inspectionView(v){if(recording)return;playing=false;time=0;$('play').textContent='播放';$('mode').value='asset';controls.target.set(0,1.45,0);const views={front:[0,1.65,5.9],side:[5.9,1.65,0],detail:[1.5,2.65,3.25],hero:[3.1,2.6,5.1]};camera.position.set(...views[v]);if(v==='detail')controls.target.set(0,2.12,0);controls.update();render(time);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>inspectionView(b.dataset.view));
$('snapshot').onclick=()=>{render(time);renderer.domElement.toBlob(blob=>{if(!blob){$('error').textContent='截图失败';return;}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-awards-'+$('design').value+'-'+$('mode').value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);},'image/png');};
window.__awardStudioReady=true;
$('record').onclick=()=>{if(recording){if(rec?.state==='recording')rec.stop();return;}if(!window.MediaRecorder||!renderer.domElement.captureStream){$('error').textContent='浏览器不支持录制';return;}let stream;try{stream=renderer.domElement.captureStream(30);const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw Error('WebM 编码不可用');rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:10000000});const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));const a=document.createElement('a');a.href=url;a.download='ai-awards-preview.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);stream.getTracks().forEach(t=>t.stop());recording=false;playing=false;$('record').textContent='录制 WebM';$('play').textContent='播放';document.querySelectorAll('aside input,aside select,aside button,#time,#play').forEach(x=>x.disabled=false);};time=0;render(0);rec.start();recording=true;playing=true;last=performance.now();$('record').textContent='停止并保存';document.querySelectorAll('aside input,aside select,aside button,#time,#play').forEach(x=>x.disabled=true);}catch(e){stream?.getTracks().forEach(t=>t.stop());$('error').textContent=e.message;}};
window.renderFrame=t=>{playing=false;time=Math.max(0,Math.min(30,t));render(time);};
}
