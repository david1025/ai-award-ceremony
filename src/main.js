import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGenesis } from './scene/genesis.js';
import { createObelisk } from './scene/obelisk.js';
import { createCeremonyStage, openingShot, STAGE_VIEWS, PODIUM_TOP } from './scene/ceremony-stage.js';
import { SAMPLE, awardShot, drawLED, drawOverlay } from './scene/ceremony-graphics.js';
import './style.css';
const $=id=>document.getElementById(id);
try { init(); } catch(e){$('error').textContent='3D 初始化失败：'+e.message;console.error(e);}
function init(){
const scene=new T.Scene(); scene.background=new T.Color(0x030711);scene.fog=new T.FogExp2(0x030711,.025);
const camera=new T.PerspectiveCamera(38,16/9,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1920,1080,false);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;$('stage').appendChild(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;scene.environmentIntensity=.65;room.dispose();pmrem.dispose();
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new T.Vector2(1920,1080),.12,.35,1.15));composer.addPass(new OutputPass());
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2.2,0);controls.enableDamping=true;controls.minDistance=1.8;controls.maxDistance=35;controls.maxPolarAngle=Math.PI*.49;
const gold=new T.MeshStandardMaterial({color:0xc99a50,metalness:1,roughness:.30});
const dark=new T.MeshStandardMaterial({color:0x101827,metalness:.65,roughness:.28});
const trim=new T.MeshStandardMaterial({color:0xe0b76e,metalness:1,roughness:.25});
const brushed=new T.MeshStandardMaterial({color:0xb58b44,metalness:1,roughness:.38});
const glass=new T.MeshPhysicalMaterial({color:0x9edbff,metalness:.12,roughness:.16,clearcoat:1,emissive:0x144a8f,emissiveIntensity:.10});
const glow=new T.MeshStandardMaterial({color:0x77dfff,emissive:0x178dff,emissiveIntensity:.32,metalness:.2,roughness:.2});
const led=new T.MeshBasicMaterial({color:0x205df0});
function mesh(g,m,parent,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
function cyl(parent,r1,r2,h,y,m=gold){return mesh(new T.CylinderGeometry(r1,r2,h,80),m,parent,0,y,0);}
function ring(parent,r,t,y,m=gold){const o=mesh(new T.TorusGeometry(r,t,16,100),m,parent,0,y,0);o.rotation.x=Math.PI/2;return o;}
const floor=mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x020306,metalness:.03,roughness:.93,envMapIntensity:.04}),scene);floor.rotation.x=-Math.PI/2;floor.position.y=-.04;

const screenCanvas=document.createElement('canvas');screenCanvas.width=1600;screenCanvas.height=640;const ctx=screenCanvas.getContext('2d');const screenTex=new T.CanvasTexture(screenCanvas);screenTex.colorSpace=T.SRGBColorSpace;
let logo=null,logoRevision=0,lastGraphicKey='';
const overlayCanvas=document.createElement('canvas');overlayCanvas.width=960;overlayCanvas.height=540;
const overlayCtx=overlayCanvas.getContext('2d');const overlayTex=new T.CanvasTexture(overlayCanvas);overlayTex.colorSpace=T.SRGBColorSpace;
const overlayScene=new T.Scene(),overlayCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);overlayCamera.position.z=1;
const overlayMaterial=new T.MeshBasicMaterial({map:overlayTex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
overlayScene.add(new T.Mesh(new T.PlaneGeometry(2,2),overlayMaterial));
function getAward(){return {title:$('award-title').value.trim()||SAMPLE.title,winner:$('award-winner').value.trim()||SAMPLE.winner,reason:$('award-reason').value.trim()||SAMPLE.reason};}
function screen(t=0,mode=$('mode').value){
 const award=getAward(),theme=$('theme').value;
 const key=JSON.stringify([Math.round(t*30),mode,theme,award,logoRevision]);
 if(key===lastGraphicKey)return;lastGraphicKey=key;
 drawLED(ctx,t,mode,theme,award,logo);screenTex.needsUpdate=true;
 drawOverlay(overlayCtx,t,mode,award,logo);overlayTex.needsUpdate=true;
}
screen();
const venue=createCeremonyStage(screenTex);const stage=venue.root;scene.add(stage);venue.setTheme($('theme').value);
const trophy=new T.Group();scene.add(trophy);
const obsidian=new T.MeshStandardMaterial({color:0x090c12,roughness:.38,metalness:.28,envMapIntensity:.45});
const inset=new T.MeshStandardMaterial({color:0x12283a,metalness:.65,roughness:.33,emissive:0x163a55,emissiveIntensity:.12});
function sculpture(){
  // Original abstract humanoid: elongated, closed silhouette, no copied award pose.
  const g=new T.Group();trophy.add(g);
  const base=mesh(new RoundedBoxGeometry(1.12,.28,.84,4,.065),obsidian,g,0,.16,0);
  mesh(new RoundedBoxGeometry(1.15,.045,.87,3,.02),trim,g,0,.035,0);
  mesh(new RoundedBoxGeometry(.91,.075,.65,4,.03),brushed,g,0,.32,0);
  function form(points,depth,material=gold,x=0,y=0,z=0){
    const shape=new T.Shape();shape.moveTo(...points[0]);for(const q of points.slice(1))shape.lineTo(...q);shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:5,steps:1,curveSegments:24});geo.translate(0,0,-depth/2);
    return mesh(geo,material,g,x,y,z);
  }
  // Tapered architectural body, integrated lower limbs, strong shoulder silhouette.
  form([[-.23,.39],[.23,.39],[.22,.93],[.18,1.27],[.23,1.65],[.40,1.94],[.32,2.08],[.13,2.13],[-.13,2.13],[-.32,2.08],[-.40,1.94],[-.23,1.65],[-.18,1.27],[-.22,.93]],.25);
  const neck=mesh(new T.CylinderGeometry(.105,.14,.18,48),brushed,g,0,2.13,0);
  const head=mesh(new T.SphereGeometry(1,64,40),gold,g,0,2.40,0);head.scale.set(.205,.255,.175);
  // Swept arms integrated into the torso, avoiding a literal human replica.
  for(const sign of [-1,1]){
    const path=new T.CatmullRomCurve3([[sign*.31,1.99,0],[sign*.39,1.82,.015],[sign*.32,1.53,.075],[sign*.18,1.33,.19],[sign*.09,1.46,.20]].map(v=>new T.Vector3(...v)));
    mesh(new T.TubeGeometry(path,64,.075,18,false),trim,g);
    const seam=new T.CatmullRomCurve3([[sign*.13,.48,.15],[sign*.10,.95,.15],[sign*.07,1.25,.15],[sign*.11,1.57,.15],[sign*.22,1.87,.15]].map(v=>new T.Vector3(...v)));
    mesh(new T.TubeGeometry(seam,40,.009,8,false),brushed,g);
  }
  // Small embedded AI medallion, deliberately non-blooming.
  const core=mesh(new T.CylinderGeometry(.125,.125,.045,6),inset,g,0,1.76,.18);core.rotation.x=Math.PI/2;
  const bezel=mesh(new T.TorusGeometry(.14,.015,10,6),trim,g,0,1.76,.205);bezel.rotation.z=Math.PI/6;
  for(const sign of [-1,1])for(let i=0;i<3;i++){
    const y=1.68-i*.075;const pts=[[sign*.075,1.76,.207],[sign*.12,y,.187],[sign*(.19-i*.012),y,.157]].map(v=>new T.Vector3(...v));
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.005,6,false),inset,g);
    mesh(new T.SphereGeometry(.013,12,8),trim,g,sign*(.19-i*.012),y,.157);
  }
  // A clean, original geometric backplate rather than a luminous halo.
  for(const sign of [-1,1]){
    const path=new T.CatmullRomCurve3([[sign*.22,.49,-.06],[sign*.40,1.03,-.16],[sign*.47,1.63,-.17],[sign*.40,2.09,-.15],[sign*.24,2.35,-.10]].map(v=>new T.Vector3(...v)));
    mesh(new T.TubeGeometry(path,64,.035,12,false),brushed,g);
  }
}

function disposeTrophy(root){
  const geometries=new Set(),ownedMaterials=new Set(),textures=new Set();
  root.traverse(node=>{
    if(node.geometry?.isBufferGeometry)geometries.add(node.geometry);
    const materials=Array.isArray(node.material)?node.material:[node.material];
    for(const material of materials){
      if(!material?.isMaterial||!material.userData.trophyOwned)continue;
      ownedMaterials.add(material);
      if(material.map?.isTexture)textures.add(material.map);
    }
  });
  root.clear();
  for(const geometry of geometries)geometry.dispose();
  for(const texture of textures)texture.dispose();
  for(const material of ownedMaterials)material.dispose();
}
function build(kind){disposeTrophy(trophy);
if(kind==='obelisk'){trophy.add(createObelisk({gold,trim,brushed,obsidian}));}else if(kind==='genesis'){trophy.add(createGenesis({gold,trim,brushed,obsidian}));}else if(kind==='sculpture'){sculpture();}else{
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
}
const plaque=document.createElement('canvas');plaque.width=512;plaque.height=128;const p=plaque.getContext('2d');p.fillStyle='#1c2028';p.fillRect(0,0,512,128);p.fillStyle='#e2b96a';p.textAlign='center';p.font='bold 38px sans-serif';p.fillText('AI AWARDS',256,55);p.font='28px sans-serif';p.fillText('2026',256,100);const tx=new T.CanvasTexture(plaque);tx.colorSpace=T.SRGBColorSpace;const plaqueMaterial=new T.MeshBasicMaterial({map:tx});plaqueMaterial.userData.trophyOwned=true;mesh(new T.PlaneGeometry(.65,.16),plaqueMaterial,trophy,0,kind==='obelisk'?.23:kind==='genesis'?.16:kind==='sculpture'?.16:.28,kind==='obelisk'?.565:kind==='genesis'?.597:kind==='sculpture'?.426:.643);$('stage').dataset.trophy=kind;}
build('obelisk');
const key=new T.SpotLight(0xffdfaa,90,35,.45,.5,1.5);key.position.set(4,9,7);key.target.position.set(0,2,0);scene.add(key,key.target);const rim=new T.PointLight(0xffb54a,38,30,1.5);rim.position.set(-5,4,-3);scene.add(rim,new T.HemisphereLight(0xb8d9ff,0x19101b,.45));
const fill=new T.DirectionalLight(0xffecd4,.8);fill.position.set(-4,3,5);scene.add(fill);
let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const pos=new Float32Array(3600);for(let i=0;i<pos.length;i+=3){pos[i]=(rand()-.5)*24;pos[i+1]=rand()*8;pos[i+2]=-6+rand()*3;}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));const stars=new T.Points(pg,new T.PointsMaterial({color:0xd6ad68,size:.027,transparent:true,opacity:.45,depthWrite:false}));scene.add(stars);
let time=0,playing=false,recording=false,rec=null,last=performance.now();
function resetCamera(){const mode=$('mode').value;if(mode!=='asset'){const v=STAGE_VIEWS.wide;camera.position.set(...v.position);controls.target.set(...v.target);controls.update();return;}const genesis=['genesis','obelisk'].includes($('design').value);camera.position.set(mode==='asset'?3.1:8,mode==='asset'?2.6:5.2,mode==='asset'?(genesis?6.0:5.1):14);controls.target.set(0,mode==='asset'?(genesis?1.56:1.45):2.2,0);controls.update();}
resetCamera();
function render(t){
 const mode=$('mode').value,opening=mode==='opening',award=mode==='award',cinematic=opening||award;
 stage.visible=mode!=='asset';stars.visible=cinematic;
 stars.position.y=.25*Math.sin(t*.35);stars.rotation.z=.015*Math.sin(t*.2);
 trophy.position.y=mode==='asset'?0:PODIUM_TOP;trophy.rotation.y=mode==='asset'?t*.35:t*.095;
 controls.enabled=!cinematic&&!recording;venue.update(t,cinematic);
 if(cinematic){
   const shot=opening?openingShot(t):awardShot(t);
   camera.position.set(...shot.position);camera.lookAt(...shot.target);trophy.rotation.y=shot.rotation;
   key.intensity=opening?90*(.2+.8*shot.rise):t>=17?115:90;$('shot').textContent=shot.name;
 }else{key.intensity=90;controls.update();$('shot').textContent=mode==='asset'?'奖杯素材审核':'主舞台审核';}
 screen(t,mode);composer.render();
 if(cinematic){const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(overlayScene,overlayCamera);renderer.autoClear=auto;}
 $('time').value=t;$('clock').textContent=t.toFixed(1)+' / 30s';$('stage').dataset.mode=mode;$('stage').dataset.frame=t.toFixed(3);
}
function frame(now){const dt=Math.max(0,(now-last)/1000);last=now;if(playing){time=Math.min(30,time+dt);if(time>=30){playing=false;$('play').textContent='播放';}}render(time);if(recording&&time>=30&&rec?.state==='recording')rec.stop();requestAnimationFrame(frame);}requestAnimationFrame(frame);
function startMode(mode){if(recording)return;$('mode').value=mode;time=0;playing=true;last=performance.now();$('play').textContent='暂停';render(time);}
$('play-opening').onclick=()=>startMode('opening');$('play-award').onclick=()=>startMode('award');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen();}catch(e){$('error').textContent='全屏不可用：'+e.message;}};
$('play').onclick=()=>{if(recording)return;if(time>=30)time=0;playing=!playing;$('play').textContent=playing?'暂停':'播放';};
$('time').oninput=e=>{if(!recording){time=Number(e.target.value);playing=false;$('play').textContent='播放';}};
$('design').onchange=e=>{build(e.target.value);if($('mode').value==='asset'){time=0;playing=false;$('play').textContent='播放';resetCamera();}};$('mode').onchange=()=>{time=0;playing=false;$('play').textContent='播放';resetCamera();render(time);};$('theme').onchange=e=>{const v=e.target.value;rim.color.set(v==='gold'?0xffb54a:v==='white'?0xffffff:0x286aff);venue.setTheme(v);render(time);};
$('logo').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>15*1024*1024){$('error').textContent='图片请控制在15MB以内';return;}const url=URL.createObjectURL(f);const im=new Image();im.onload=()=>{logo=im;logoRevision++;render(time);URL.revokeObjectURL(url);};im.onerror=()=>{URL.revokeObjectURL(url);$('error').textContent='图片加载失败';};im.src=url;};$('clear').onclick=()=>{logo=null;logoRevision++;$('logo').value='';render(time);};
for(const id of ['award-title','award-winner','award-reason'])$(id).addEventListener('input',()=>render(time));
const names={obelisk:'F · AI Monolith 智能方尖碑',genesis:'E · AI Genesis 智能之巅',sculpture:'D · AI 荣耀雕塑',classic:'A · 经典金杯',orbit:'B · 星核雕塑',chip:'C · 芯片纪念碑'};
const approvalKey='award-trophy-v014';
let approved=null;
try{approved=localStorage.getItem(approvalKey);}catch{}
const showApproval=()=>{$('approval').textContent=approved?'已确认：'+names[approved]+(approved!==$('design').value?'（当前预览不是已确认方案）':''):'尚未确认本版奖杯';};
$('approve').onclick=()=>{approved=$('design').value;try{localStorage.setItem(approvalKey,approved);}catch{$('error').textContent='浏览器限制本地保存，仅本次有效';}showApproval();};
$('design').addEventListener('change',showApproval);showApproval();
function inspectionView(v){if(recording)return;playing=false;time=0;$('play').textContent='播放';$('mode').value='asset';const genesis=['genesis','obelisk'].includes($('design').value);controls.target.set(0,genesis?1.56:1.45,0);const views=genesis?{front:[0,1.7,6.1],side:[6.1,1.7,0],detail:[1.1,2.85,2.6],hero:[3.1,2.6,6.0]}:{front:[0,1.65,5.9],side:[5.9,1.65,0],detail:[1.5,2.65,3.25],hero:[3.1,2.6,5.1]};camera.position.set(...views[v]);if(v==='detail')controls.target.set(0,genesis?2.5:2.12,0);controls.update();render(time);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>inspectionView(b.dataset.view));
document.querySelectorAll('[data-stage-view]').forEach(b=>b.onclick=()=>{
  if(recording)return;playing=false;time=0;$('play').textContent='播放';$('mode').value='stage';
  const v=STAGE_VIEWS[b.dataset.stageView];camera.position.set(...v.position);controls.target.set(...v.target);controls.update();render(time);
});

$('snapshot').onclick=()=>{render(time);renderer.domElement.toBlob(blob=>{if(!blob){$('error').textContent='截图失败';return;}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-awards-'+$('design').value+'-'+$('mode').value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);},'image/png');};
window.__awardStudioReady=true;
$('record').onclick=()=>{if(recording){if(rec?.state==='recording')rec.stop();return;}if(!['opening','award'].includes($('mode').value)){$('mode').value='opening';time=0;playing=false;resetCamera();render(time);}if(!window.MediaRecorder||!renderer.domElement.captureStream){$('error').textContent='浏览器不支持录制';return;}let stream;try{stream=renderer.domElement.captureStream(30);const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw Error('WebM 编码不可用');rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:10000000});const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));const a=document.createElement('a');a.href=url;a.download='ai-awards-'+$('mode').value+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);stream.getTracks().forEach(t=>t.stop());recording=false;playing=false;$('record').textContent='录制当前动画';$('play').textContent='播放';document.querySelectorAll('aside input,aside select,aside button,#time,#play,#play-opening,#play-award').forEach(x=>x.disabled=false);};time=0;render(0);rec.start();recording=true;playing=true;last=performance.now();$('record').textContent='停止并保存';document.querySelectorAll('aside input,aside select,aside button,#time,#play,#play-opening,#play-award').forEach(x=>x.disabled=true);}catch(e){stream?.getTracks().forEach(t=>t.stop());$('error').textContent=e.message;}};
window.renderFrame=t=>{playing=false;time=Math.max(0,Math.min(30,t));render(time);};
}
