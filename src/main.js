import {H3_ID,H3_SOURCE,frameIndex,prepareH3Pack,readH3,writeH3,removeH3} from './project/h3-sample.js';
import {h3VoiceStart} from './project/timing.js';
import {readEvidence,saveEvidence,deleteEvidence,decodeEvidence} from './project/evidence-media.js';
import {VERIFIED_SOURCES} from './project/verified-sources.js';
import {awardEvidence,evidenceRegister} from './project/production-brief.js';
import {applyProductionBrief} from './project/project.js';
import {transitionAt,chapterShot,blendShots,studioLighting,blendLighting,legacyKey,lerp,easeTransition} from './scene/chapter-transition.js';
import {missingPresetAssignments,productionOverview,exportDiagnostic} from './project/production-prep.js';
import {interludeMotionTime} from './scene/interlude-motion.js';
import {voiceInventory,changedVoiceTasks} from './project/voice-provenance.js';
import {productionCheck,productionSummary} from './project/production-check.js';
import {createRevealHatch} from './scene/reveal-hatch.js';
import {hatchState,liftY,openingLighting,OPENING_HATCH_START,HATCH_TIMING} from './scene/reveal-motion.js';
import {engineeringBeats,engineeringSpeechMarks,finaleCitationEnd,finaleSpeechCuts,fitDuration,REASON_VOICE_CUE,introductionEnd} from './project/timing.js';
import {awardStory} from './project/editorial.js';
import {logoUrl} from './project/bundled-logos.js';
import {refreshAwardReasons} from './project/project.js';
import {configureTtsKey} from './project/tts.js';
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGenesis } from './scene/genesis.js';
import { createObelisk } from './scene/obelisk.js';
import { createCeremonyStage, openingShot, STAGE_VIEWS, PODIUM_TOP } from './scene/ceremony-stage.js';
import { SAMPLE, awardShot, drawLED, drawOverlay, drawPlaque, plaqueContent, awardPresentation, awardGraphicTime, reasonPages, CINEMA_REASON_LAYOUT, CINEMA_LOGO_START, cinemaAwardShot, cinemaOpeningShot, cinemaClosingShot } from './scene/ceremony-graphics.js';
import { ARCHIVED_NARRATION, BRANDS, defaultAwards, timeline, resolveFrame, clock, resolveAwardBrand } from './project/project.js';
import { readProject, saveAwards, saveLogos, decodeImage, normalizeLogo } from './project/store.js';
import { createCinemaVenue, createStudioEnvironment, CINEMA_VIEWS } from './scene/cinema-venue.js';
import { CeremonyAudio } from './project/audio.js';
import { PRESETS, DEFAULT_PRESETS, SCENE_PRESETS, EFFECT_PRESETS, presetUrl, fetchPreset } from './project/ceremony-presets.js';
import {PARTS,voiceSlots,ttsTasks,localStudio,ttsStatus,synthesize} from './project/tts.js';
import {encodeWav,creditsText,gitBlobHash} from './project/audio-delivery.js';
import { TRACKS, buildAudioPlan, stageOffset, musicStart } from './project/audio-plan.js';
import { readNarration, writeNarration, scriptFor, makeCues, captionPresentation, toSrt } from './project/narration.js';
import { createBackup, validateBackup } from './project/backup.js';
import { exportSpec, slicePlan, rangePlan, chapterJobs, safeFilename, remainingSeconds } from './project/export-plan.js';
import {openingState,closingState,interludeState,OPENING_DURATION} from './scene/opening-sequence.js';
import {createOpeningFX} from './scene/opening-fx.js';
import './style.css';
const $=id=>document.getElementById(id);
$('app-version').textContent='V'+__APP_VERSION__;document.documentElement.dataset.appVersion=__APP_VERSION__;
try { init(); } catch(e){$('error').textContent='3D 初始化失败：'+e.message;console.error(e);}
function init(){
const scene=new T.Scene(); scene.background=new T.Color(0x030711);scene.fog=new T.FogExp2(0x030711,.025);
const camera=new T.PerspectiveCamera(38,16/9,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.localClippingEnabled=true;renderer.setSize(1920,1080,false);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;$('stage').appendChild(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();const legacyEnv=pmrem.fromScene(room,.04);const studioEnv=createStudioEnvironment(pmrem);scene.environment=legacyEnv.texture;scene.environmentIntensity=.65;room.dispose();pmrem.dispose();
const baseBackground=scene.background,baseFog=scene.fog;
const composer=new EffectComposer(renderer);
const worldPass=new RenderPass(scene,camera);
const gl=renderer.getContext(),frameWidth=renderer.domElement.width,frameHeight=renderer.domElement.height;
const colorSamples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);
const depthSamples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES);
const samples=[4,2].find(count=>colorSamples.includes(count)&&depthSamples.includes(count))||0;
// Resolve the multisampled scene before bloom, whose additive pass needs
// to preserve its input framebuffer. Text overlays are composed afterwards.
const worldTarget=samples?new T.WebGLRenderTarget(frameWidth,frameHeight,{
 type:T.HalfFloatType,samples,resolveDepthBuffer:false
}):null;
composer.addPass(worldTarget?new TexturePass(worldTarget.texture):worldPass);
composer.addPass(new UnrealBloomPass(new T.Vector2(frameWidth,frameHeight),.12,.35,1.15));
composer.addPass(new OutputPass());
if(!worldTarget){
 const antialias=new ShaderPass(FXAAShader);
 antialias.uniforms.resolution.value.set(1/frameWidth,1/frameHeight);
 composer.addPass(antialias);
}
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2.2,0);controls.enableDamping=true;controls.minDistance=1.8;controls.maxDistance=35;controls.maxPolarAngle=Math.PI*.49;
// A paused inspection scene is static; redraw only on actual camera changes.
let inspectionDirty=true,renderCount=0;
controls.addEventListener('change',()=>{inspectionDirty=true;});
const gold=new T.MeshStandardMaterial({color:0xe0b575,metalness:.92,roughness:.30});
const dark=new T.MeshStandardMaterial({color:0x101827,metalness:.65,roughness:.28});
const trim=new T.MeshStandardMaterial({color:0xe0b76e,metalness:1,roughness:.25});
const brushed=new T.MeshStandardMaterial({color:0xc9a05f,metalness:.88,roughness:.38});
const glass=new T.MeshPhysicalMaterial({color:0x9edbff,metalness:.12,roughness:.16,clearcoat:1,emissive:0x144a8f,emissiveIntensity:.10});
const glow=new T.MeshStandardMaterial({color:0x77dfff,emissive:0x178dff,emissiveIntensity:.32,metalness:.2,roughness:.2});
const led=new T.MeshBasicMaterial({color:0x205df0});
function mesh(g,m,parent,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
function cyl(parent,r1,r2,h,y,m=gold){return mesh(new T.CylinderGeometry(r1,r2,h,80),m,parent,0,y,0);}
function ring(parent,r,t,y,m=gold){const o=mesh(new T.TorusGeometry(r,t,16,100),m,parent,0,y,0);o.rotation.x=Math.PI/2;return o;}
const floor=mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x020306,metalness:.03,roughness:.93,envMapIntensity:.04}),scene);floor.rotation.x=-Math.PI/2;floor.position.y=-.04;

const screenCanvas=document.createElement('canvas');screenCanvas.width=3200;screenCanvas.height=1280;const ctx=screenCanvas.getContext('2d');const screenTex=new T.CanvasTexture(screenCanvas);screenTex.colorSpace=T.SRGBColorSpace;screenTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const project=readProject();
let awards=project.awards,segments=timeline(awards),logoData=project.logos,logoImages={},logoRevision=0,lastLedKey='',lastOverlayKey='',selectedId='a15',activeSegment='',logoBusy=false;
let cachedReasonKey='',cachedReasonCount=1;
function reasonCount(award,look='stage'){
 const key=look+'|'+award.reason;
 if(key!==cachedReasonKey){
  cachedReasonKey=key;
  const layout=look==='cinema'?CINEMA_REASON_LAYOUT:null;
  cachedReasonCount=layout?reasonPages(overlayCtx,award.reason,layout.maxWidth,layout.fontSize,layout.maxRows).length:reasonPages(overlayCtx,award.reason).length;
 }
 return cachedReasonCount;
}
const currentAward=()=>awards.find(a=>a.id===selectedId)||awards[0];
function notify(message){$('project-status').textContent=message;}
if(project.warning)notify(project.warning);

const overlayCanvas=document.createElement('canvas');overlayCanvas.width=1920;overlayCanvas.height=1080;
const overlayCtx=overlayCanvas.getContext('2d');const overlayTex=new T.CanvasTexture(overlayCanvas);overlayTex.colorSpace=T.SRGBColorSpace;overlayTex.generateMipmaps=false;overlayTex.minFilter=T.LinearFilter;overlayTex.magFilter=T.LinearFilter;
const overlayScene=new T.Scene(),overlayCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);overlayCamera.position.z=1;
const overlayMaterial=new T.MeshBasicMaterial({map:overlayTex,transparent:true,opacity:1,depthTest:false,depthWrite:false,toneMapped:false});
const overlayPlane=new T.Mesh(new T.PlaneGeometry(2,2),overlayMaterial);
overlayScene.add(overlayPlane);
const openingFX=createOpeningFX();
const blackoutScene=new T.Scene(),blackoutMaterial=new T.MeshBasicMaterial({color:0x000000,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
blackoutScene.add(new T.Mesh(new T.PlaneGeometry(2,2),blackoutMaterial));
const evidenceMedia={};let evidenceRevision=0,evidenceBusy=false,h3Sample=null,h3Busy=false;
function getAward(){return currentAward();}
function screen(t,mode,award,theme,logo,look='stage',citationEnd=30,options={}){
 // High-resolution textures are uploaded only when their content changes.
 // The award background is static except for its short fade before reveal.
 const q=Math.floor(t*30)/30;
 const ledTime=mode==='award'||(mode==='opening'&&look==='cinema')?0:mode==='opening'?Math.floor(t*12)/12:0;
 const opening=mode==='opening'?openingState(t):null;
 const overlayTime=opening?.graphicTime??(mode==='award'?q:mode==='intro'?interludeState(mode,t).graphicTime:mode==='closing'?closingState(t).graphicTime:q);
 const ledKey=JSON.stringify([ledTime,mode,theme,award]);
 const evidenceId=mode==='award'&&awardEvidence(award)?award.id:null;
 const sampleFrame=evidenceId==='a03'&&h3Sample&&Number.isFinite(options.h3Elapsed)&&options.h3Elapsed>=0&&options.h3Elapsed<3?h3Sample.frames[frameIndex(options.h3Elapsed)]:null;
 const media=sampleFrame?{image:sampleFrame,record:{official:true,source:H3_SOURCE,date:'2026-12-11'}}:evidenceMedia[evidenceId];
 const overlayKey=JSON.stringify([overlayTime,mode,award,logoRevision,look,citationEnd,options,evidenceRevision,evidenceId,mode==='closing'?awards:null]);
 if(ledKey!==lastLedKey){lastLedKey=ledKey;ctx.setTransform(2,0,0,2,0,0);drawLED(ctx,ledTime,mode,theme,award,logo);screenTex.needsUpdate=true;}
 if(overlayKey!==lastOverlayKey){lastOverlayKey=overlayKey;overlayCtx.setTransform(2,0,0,2,0,0);const layout=drawOverlay(overlayCtx,overlayTime,mode,award,logo,awards,look,citationEnd,{...options,evidenceMedia:media});$('stage').dataset.winnerLayout=layout?JSON.stringify(layout):'';overlayTex.needsUpdate=true;}
}
screen(0,'stage',getAward(),'gold',null);
const venue=createCeremonyStage(screenTex);const stage=venue.root;scene.add(stage);venue.setTheme($('theme').value);
const cinemaVenue=createCinemaVenue();scene.add(cinemaVenue.root);cinemaVenue.root.visible=false;
const trophy=new T.Group();scene.add(trophy);
const hatch=createRevealHatch();scene.add(hatch.root);
const clipPlane=new T.Plane(new T.Vector3(0,1,0),0);
let trophyHeight=3,clipped=false;
function setTrophyClip(active){if(clipped===active)return;clipped=active;const seen=new Set();trophy.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.isMaterial&&!seen.has(m)){seen.add(m);m.clippingPlanes=active?[clipPlane]:[];m.needsUpdate=true;}});}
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
const PLAQUE_SCALE=2;
let plaqueCanvas=null,plaqueTexture=null,plaqueSurface=null,lastPlaqueKey='';
function build(kind){setTrophyClip(false);disposeTrophy(trophy);plaqueCanvas=null;plaqueTexture=null;lastPlaqueKey='';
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
plaqueCanvas=document.createElement('canvas');plaqueCanvas.width=1024*PLAQUE_SCALE;plaqueCanvas.height=256*PLAQUE_SCALE;
plaqueTexture=new T.CanvasTexture(plaqueCanvas);plaqueTexture.colorSpace=T.SRGBColorSpace;
plaqueTexture.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
const plaqueMaterial=plaqueSurface=new T.MeshBasicMaterial({map:plaqueTexture,toneMapped:false});
plaqueMaterial.userData.trophyOwned=true;
if(kind==='obelisk'){
 // A curved inscription wraps the real cylindrical pedestal, following its taper.
 mesh(new T.CylinderGeometry(.556,.575,.224,120,1,true,-1.02,2.04),plaqueMaterial,trophy,0,.23,0);
}else{
 mesh(new T.PlaneGeometry(.65,.16),plaqueMaterial,trophy,0,kind==='genesis'?.16:kind==='sculpture'?.16:.28,kind==='genesis'?.597:kind==='sculpture'?.426:.643);
}
trophy.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(trophy);trophyHeight=bounds.max.y-trophy.position.y;updatePlaque('stage',null,0);$('stage').dataset.trophy=kind;}
function updatePlaque(kind,item,t){
 const content=plaqueContent(kind,item,t),k=JSON.stringify(content);
 if(!plaqueCanvas||k===lastPlaqueKey)return;lastPlaqueKey=k;
 const context=plaqueCanvas.getContext('2d');
 context.setTransform(PLAQUE_SCALE,0,0,PLAQUE_SCALE,0,0);
 drawPlaque(context,content);plaqueTexture.needsUpdate=true;
 $('stage').dataset.plaqueTitle=content.title;$('stage').dataset.plaqueSubtitle=content.subtitle;
}
build('obelisk');
const key=new T.SpotLight(0xffdfaa,90,35,.45,.5,1.5);key.position.set(4,9,7);key.target.position.set(0,2,0);scene.add(key,key.target);const rim=new T.PointLight(0xffb54a,38,30,1.5);rim.position.set(-5,4,-3);scene.add(rim,new T.HemisphereLight(0xb8d9ff,0x19101b,.45));
const fill=new T.DirectionalLight(0xffecd4,.8);fill.position.set(-4,3,5);scene.add(fill);
const legacyHemi=scene.children.find(o=>o.isHemisphereLight);
let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const pos=new Float32Array(3600);for(let i=0;i<pos.length;i+=3){pos[i]=(rand()-.5)*24;pos[i+1]=rand()*8;pos[i+2]=-6+rand()*3;}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));const stars=new T.Points(pg,new T.PointsMaterial({color:0xd6ad68,size:.027,transparent:true,opacity:.45,depthWrite:false}));scene.add(stars);
let time=0,playing=false,recording=false,last=performance.now();
const audio=new CeremonyAudio();let audioBusy=false,backupBusy=false,exportBusy=false,exportAbort=null;
const engineeringMarksByTake=new WeakMap();
const finaleCutsByTake=new WeakMap();
let narration=readNarration(segments),captionCues=[],sampleCues=[],lastCaption='',lastCaptionKey='',captionVisible=false;
function resetCamera(){const mode=$('mode').value;if(mode!=='asset'){const v=$('look').value==='cinema'?CINEMA_VIEWS.wide:STAGE_VIEWS.wide;camera.position.set(...v.position);controls.target.set(...v.target);controls.update();return;}const genesis=['genesis','obelisk'].includes($('design').value);camera.position.set(mode==='asset'?3.1:8,mode==='asset'?2.6:5.2,mode==='asset'?(genesis?6.0:5.1):14);controls.target.set(0,mode==='asset'?(genesis?1.56:1.45):2.2,0);controls.update();}
resetCamera();
const sampleDuration=(mode=$('mode').value)=>{const base=mode==='opening'?OPENING_DURATION:30;if(!narration.settings.auto||!['opening','award'].includes(mode))return base;return fitDuration(base,mode,mode==='opening'?'opening':selectedId,audio.assets,t=>t,0);};
const duration=()=> $('mode').value==='full'?segments.at(-1).end:sampleDuration();
function audioPlan(){return buildAudioPlan({mode:$('mode').value,segments,awardId:selectedId,assets:audio.assets,sampleDuration:sampleDuration(),offsets:audio.mix.offsets});}
const DEFAULT_CITATION_END=24.5;
function citationEndFor(segment,fullMode=$('mode').value==='full'){
 const id=segment?.id||selectedId,assets=audio.assets;
 const duration=fullMode?segment.duration:sampleDuration('award');
 const split=voiceSlots({id,kind:'award'}).some(slot=>Number(assets[slot]?.duration)>0);
 let speechEnd;
 if(split){
  const length=Number(assets['voice:'+id+':reason']?.duration)||0;
  if(!length)return DEFAULT_CITATION_END;
  const offset=local=>fullMode?stageOffset(segments,segment,local):local*duration/30;
  const start=id==='a03'&&awardEvidence(segment.award)?h3VoiceStart(id,assets,offset):offset(REASON_VOICE_CUE);
  speechEnd=Math.min(duration,start+length);
 }else{
  const length=Number(assets['voice:'+id]?.duration)||0;
  if(!length)return DEFAULT_CITATION_END;
  const leadIn=fullMode&&segment?.start>0?1:0;
  speechEnd=Math.min(duration,leadIn+length);
 }
 const spokenEndLocal=fullMode
  ?speechEnd>=duration-.001?30:resolveFrame(segments,segment.start+speechEnd).local
  :speechEnd*30/duration;
 // Keep a short breath after the final spoken word before the card fades out.
 return introductionEnd(spokenEndLocal+.65,awardStory(segment.award)==='finale');
}
function pauseTransport(){playing=false;audio.stop();}
function playTransport(){playing=true;last=performance.now();try{audio.start(audioPlan(),time,()=>time).catch(e=>audioStatus('音频播放失败：'+e.message));}catch(e){audioStatus('音频播放失败：'+e.message);}}
function audioStatus(message){$('audio-status').textContent=message;}
function smoothAlpha(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function sameBrandNeighbor(segment,shift){
 if(segment?.kind!=='award')return false;
 const i=segments.findIndex(s=>s.id===segment.id);
 const brand=resolveAwardBrand(segment.award);
 return i>=0&&!!brand&&brand===resolveAwardBrand(segments[i+shift]?.award);
}
function matchingAwardTake(award,part){
 const segment={id:award.id,kind:'award',award},id='voice:'+award.id+':'+part;
 const asset=audio.assets[id];
 const defaults=scriptFor(segment,{})[part];
 const script=scriptFor(segment,narration.scripts)[part];
 if(asset&&script===defaults&&(!asset.provenance||asset.provenance.text===defaults))return audio.buffers[id];
}
function engineeringTiming(award,segment,full){
 const buffer=matchingAwardTake(award,'title');
 let marks;
 if(buffer){
  if(!engineeringMarksByTake.has(buffer))engineeringMarksByTake.set(buffer,engineeringSpeechMarks(buffer));
  marks=engineeringMarksByTake.get(buffer);
 }
 return engineeringBeats(segment?.duration??sampleDuration('award'),full?1:0,buffer?.duration??0,marks);
}
function finaleTiming(award,segment,full){
 const buffer=matchingAwardTake(award,'reason');
 if(!buffer)return;
 if(!finaleCutsByTake.has(buffer))finaleCutsByTake.set(buffer,finaleSpeechCuts(buffer));
 const duration=segment?.duration??sampleDuration('award');
 const start=full?stageOffset(segments,segment,REASON_VOICE_CUE):REASON_VOICE_CUE*duration/30;
 const offsets=finaleCutsByTake.get(buffer).map(mark=>start+buffer.duration*mark);
 if(offsets[1]>=duration)return;
 return offsets.map(offset=>full?resolveFrame(segments,segment.start+offset).local:offset*30/duration);
}
function cardOpacity(kind,local,segment,full,baseAlpha){
 let alpha=baseAlpha;
 if(full&&segment){
  const index=segments.findIndex(s=>s.id===segment.id),gap=index===0?0:1.0,fadeIn=.75,fadeOut=.8;
  const incoming=kind==='intro'?1:segment.elapsed<gap?0:segment.elapsed<gap+fadeIn?smoothAlpha((segment.elapsed-gap)/fadeIn):1;
  const remaining=segment.duration-segment.elapsed,outgoing=remaining<fadeOut?smoothAlpha(remaining/fadeOut):1;
  alpha*=incoming*outgoing;
 }
 return alpha;
}
function render(t,controlsUpdated=false){
 const mode=$('mode').value,full=mode==='full';
 const segment=full?resolveFrame(segments,t):null;
 const kind=segment?.kind||mode,local=segment?.local??t*(mode==='opening'?OPENING_DURATION:30)/sampleDuration(mode);
 const item=segment?.award||getAward(),theme=full?(segment?.award?.theme||'gold'):$('theme').value;
 const brand=kind==='award'?resolveAwardBrand(item):'';
 const logo=brand?logoImages[brand]||null:null;
 const opening=kind==='opening',award=kind==='award',cinematic=full||opening||award;
 const interludeMotion=full&&['intro','recap','rules'].includes(kind),motionTime=interludeMotion?interludeMotionTime(segments,segment):local;
 const look=$('look').value,photo=look==='cinema'&&kind!=='asset';
 const previousSameBrand=photo&&sameBrandNeighbor(segment,-1);
 const story=award&&photo?awardStory(item):null;
 const beats=story==='engineering'?engineeringTiming(item,segment,full):null;
 const finaleCuts=story==='finale'?finaleTiming(item,segment,full):undefined;
 const mechanical=opening&&local<OPENING_HATCH_START+HATCH_TIMING.liftEnd;
 const film=photo||opening;
 const transition=full?transitionAt(segments,t):null;
 const motionClock=full?t:local;
 const shotFns={cinemaOpeningShot,openingShot,cinemaAwardShot:(local,active)=>cinemaAwardShot(local,citationEndFor(active,full),{
  previousSameBrand:full&&sameBrandNeighbor(active,-1),nextSameBrand:full&&sameBrandNeighbor(active,1),story:awardStory(active.award),finaleCuts:active.id===item.id?finaleCuts:undefined
 }),awardShot,cinemaClosingShot};
 const getTheme=s=>s.award?.theme||'gold',stageTheme=s=>getTheme(s)==='red'?'gold':getTheme(s);
 const themeColor=x=>x==='blue'?0x286aff:x==='white'?0xffffff:x==='red'?0xa84454:0xffb54a;
 const u=transition?.weight??0;
 const lightFor=s=>studioLighting(s.local,s.kind,getTheme(s),awardStory(s.award));
 const light=transition?blendLighting(lightFor(transition.from),lightFor(transition.to),u):studioLighting(local,kind,theme,story);
 stage.visible=kind!=='asset'&&!film;cinemaVenue.root.visible=film;stars.visible=cinematic&&!film;floor.visible=!film;
 scene.background=film?cinemaVenue.background:baseBackground;scene.fog=film?null:baseFog;
 scene.environment=film?studioEnv.texture:legacyEnv.texture;scene.environmentIntensity=film?.76:.65;renderer.toneMappingExposure=film?(opening?openingLighting(local).exposure:.88):.86;
 key.visible=!film;rim.visible=!film;fill.visible=!film;legacyHemi.visible=!film;
 const reflection=opening?openingLighting(local).reflection:photo?.91:1;
 const surface=opening?openingLighting(local).roughness:photo?.36:.28;
 gold.roughness=film?surface:.30;trim.roughness=film?surface-.04:.25;brushed.roughness=film?surface+.07:.38;
 // Explicit per-material environment bypasses global scene intensity; the
 // trophy gets a brighter reflection without boosting the hatch or backdrop.
 for(const m of [gold,trim,brushed]){const map=film?studioEnv.texture:null;if(m.envMap!==map){m.envMap=map;m.needsUpdate=true;}m.envMapIntensity=reflection;}
 hatch.root.visible=opening;
 if(film)cinemaVenue.update(local,kind,theme,hatch.root.visible,light,motionClock);const mechanicalState=opening?hatch.update(Math.max(0,local-OPENING_HATCH_START),trophyHeight):null;
 setTrophyClip(mechanical);trophy.visible=opening?mechanicalState.visible:true;
 stars.position.y=.25*Math.sin(motionClock*.35);stars.rotation.z=.015*Math.sin(motionClock*.2);
 trophy.position.y=opening?liftY(mechanicalState.lift,trophyHeight):kind==='asset'||photo?0:PODIUM_TOP;trophy.rotation.y=kind==='asset'?local*.35:local*.095;
 controls.enabled=!cinematic&&!recording;if(transition){venue.setTheme(stageTheme(transition.from),stageTheme(transition.to),u);rim.color.set(themeColor(getTheme(transition.from))).lerp(new T.Color(themeColor(getTheme(transition.to))),u);}else{venue.setTheme(theme==='red'?'gold':theme);rim.color.set(themeColor(theme));}
 venue.update(motionClock,opening,local);
 venue.setScreenLight(transition?.textLight??1);if(plaqueSurface)plaqueSurface.color.setScalar(transition?.textLight??1);
 if(cinematic){
   const activeSegment=segment||{id:selectedId,kind,local,label:'',elapsed:local,start:0,duration:sampleDuration(mode),award:item};
   const shot=chapterShot(activeSegment,photo,segments,shotFns);
   let pose=shot;let intensity=legacyKey(kind,local,shot);
   if(transition){const a=chapterShot(transition.from,photo,segments,shotFns),b=chapterShot(transition.to,photo,segments,shotFns);pose=blendShots(a,b,u);intensity=lerp(legacyKey(transition.from.kind,transition.from.local,a),legacyKey(transition.to.kind,transition.to.local,b),u);}
   camera.position.set(...pose.position);camera.lookAt(...pose.target);trophy.rotation.y=pose.rotation;
   key.intensity=intensity;
   const exhibit=awardEvidence(item),end=award&&(photo||exhibit)?citationEndFor(activeSegment,full):30;
   const shotName=award&&exhibit&&local>=13&&local<end?(item.id==='a15'?((local-13)/Math.max(.1,end-13)<.18?'Opus 4.6 · Claude’s Cycles':(local-13)/Math.max(.1,end-13)<.35?'Opus 5.5 · 财报核对':'Fable 5.2 · 榜单第一'):exhibit.heading+' · 示意'):shot.name;
   $('shot').textContent=full?segment.label+' / '+shotName:shotName;
 }else{key.intensity=90;if(!controlsUpdated)controls.update();$('shot').textContent=kind==='asset'?'奖杯素材审核':'主舞台审核';}
 const citationEnd=award&&(photo||awardEvidence(item))?citationEndFor(segment||{id:selectedId,award:item,start:0,duration:sampleDuration(mode)},full):30;
 const exhibit=award?awardEvidence(item):null;
 const presentation=award?awardPresentation(local,exhibit?1:reasonCount(item,'stage'),citationEnd,story):null;
 const openingFade=opening?openingState(local):null;
 const introState=openingFade;
 const outroState=kind==='closing'?closingState(local):null;
 const interlude=['intro','recap','rules'].includes(kind)?interludeState(kind,local):null;
 const baseOverlayAlpha=presentation?.alpha??introState?.alpha??outroState?.alpha??interlude?.alpha??1;
 const currentAlpha=cardOpacity(kind,local,segment,full,baseOverlayAlpha);
 // Keep a continuous full-frame fade across the opening/intro boundary.
 const darkness=openingFade?.dark??outroState?.dark??interlude?.dark??0;
 // One texture and one opacity envelope: two text cards can never overlap.
 overlayMaterial.opacity=currentAlpha;
 // The documentary is a screen-space cutaway, not a panel attached to the award.
 const introduction=award&&local>=13&&local<citationEnd;
 overlayPlane.position.y=introduction?0:-.018*(1-currentAlpha);
 overlayPlane.scale.setScalar(introduction?1:.992+.008*currentAlpha);
 const sceneDuration=segment?.duration??sampleDuration(mode),sceneElapsed=segment?.elapsed??t;
 const h3Elapsed=award&&item.id==='a03'&&local>=13?sceneElapsed-(full?stageOffset(segments,segment,13):13*sceneDuration/30):null;
 updatePlaque(kind,item,local);screen(local,kind,item,theme,logo,photo?'cinema':'stage',citationEnd,{previousSameBrand,story,beats,finaleCuts,h3Elapsed});
 if(worldTarget){
  worldPass.render(renderer,null,worldTarget);
  renderer.setRenderTarget(null);
 }
 composer.render();
 if(cinematic){const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();if(introState){openingFX.update(local,'motion');renderer.render(openingFX.scene,overlayCamera);renderer.clearDepth();}renderer.render(overlayScene,overlayCamera);renderCaption(full?captionCues:sampleCues,t);if(narration.settings.subtitles&&captionVisible&&!opening){renderer.clearDepth();renderer.render(captionScene,overlayCamera);}if(darkness>0){blackoutMaterial.opacity=darkness;renderer.clearDepth();renderer.render(blackoutScene,overlayCamera);}renderer.autoClear=auto;}
 $('time').max=duration();$('time').value=t;$('clock').textContent=full?clock(t)+' / '+clock(duration()):t.toFixed(1)+' / '+duration()+'s';
 $('stage').dataset.look=photo?'cinema':kind==='asset'?'asset':'stage';
 if(photo&&award){const center=new T.Vector3(0,1.4,0).project(camera);$('stage').dataset.trophyScreenX=String((center.x+1)/2);$('stage').dataset.plaqueFacingError=String(Math.abs(trophy.rotation.y-Math.atan2(camera.position.x,camera.position.z)));}else{delete $('stage').dataset.trophyScreenX;delete $('stage').dataset.plaqueFacingError;}$('stage').dataset.mode=mode;$('stage').dataset.frame=t.toFixed(3);$('stage').dataset.segment=segment?.id||kind;
 $('stage').dataset.awardId=award?item.id:'';$('stage').dataset.logoReady=String(Boolean(logo));
 $('stage').dataset.awardPhase=presentation?.phase||'';
 $('stage').dataset.awardOpacity=String(presentation?.alpha??0);
 $('stage').dataset.cardOpacity=String(currentAlpha);
 $('stage').dataset.logoBrand=brand;
 $('stage').dataset.logoVisible=String(Boolean(presentation?.winnerVisible&&logo&&currentAlpha>.01&&(!photo||local>CINEMA_LOGO_START)));
 $('stage').dataset.reasonVisible=String(Boolean(presentation?.reasonVisible));
 const logoStatus=award?('当前播放：'+item.winner+' | 品牌：'+(brand||'不使用 Logo')+' | '+(logo?(presentation.phase==='winner'?'Logo 揭晓展示':'Logo 已加载'):(logoBusy?'Logo 正在加载':brand?'未上传或未解码 Logo':'仅文字'))):'';
 if($('render-logo-status').textContent!==logoStatus)$('render-logo-status').textContent=logoStatus;
 $('stage').dataset.caption=cinematic&&narration.settings.subtitles&&!opening?lastCaption:'';
 $('stage').dataset.interludeMotion=String(motionTime);$('stage').dataset.trophyYaw=String(trophy.rotation.y);
 $('stage').dataset.cameraPosition=JSON.stringify(camera.position.toArray());$('stage').dataset.chapterBlend=transition?String(u):'';$('stage').dataset.chapterTextLight=String(transition?.textLight??1);$('stage').dataset.keyLight=String(film?light.key:key.intensity);
 $('stage').dataset.openingChapter=introState?.chapter.id||'';$('stage').dataset.openingTitleVisible=String(Boolean(opening&&currentAlpha>.001));$('stage').dataset.evidence=award&&local>=13&&local<citationEnd&&awardEvidence(item)?item.id:'';$('stage').dataset.evidenceImage=String(Boolean(introduction&&exhibit&&evidenceMedia[item.id]&&item.id!=='a15'&&currentAlpha>.01));
 const sampleVisible=Boolean(introduction&&exhibit?.id==='a03'&&h3Sample&&Number.isFinite(h3Elapsed)&&h3Elapsed>=0&&h3Elapsed<3&&currentAlpha>.01);
 $('stage').dataset.introduction=String(Boolean(introduction&&currentAlpha>.01));$('stage').dataset.introductionKind=introduction&&currentAlpha>.01?(sampleVisible?'video':exhibit?'evidence':'custom'):'';
 const status=award?(introduction&&currentAlpha>.01?(sampleVisible?'官方样片 · 原声':exhibit?'专属介绍 · '+exhibit.heading:'自定义介绍 · 未关联定稿证据'):(local<7?'奖项登场':local<13?'获奖揭晓':'介绍结束 · 奖杯回场')):'';
 if($('intro-preview-status').textContent!==status)$('intro-preview-status').textContent=status;
 $('stage').dataset.openingReveal=opening?String(openingState(local).reveal):'';
 $('stage').dataset.hatchAperture=mechanicalState?String(mechanicalState.aperture):'';
 $('stage').dataset.hatchVisible=String(hatch.root.visible);$('stage').dataset.trophyReflection=String(reflection);
 $('stage').dataset.hatchPhase=mechanicalState?.phase||'';
 $('stage').dataset.trophyClipped=String(mechanical);$('stage').dataset.trophyVisible=String(trophy.visible);
 $('stage').dataset.trophyBaseY=String(trophy.position.y);
 $('stage').dataset.closingChapter=outroState?.chapter.id||'';
 $('stage').dataset.closingDark=String(outroState?.dark??0);
 $('stage').dataset.sceneDark=String(darkness);
 if(introState){const center=new T.Vector3(0,1.45,0).project(camera);$('stage').dataset.openingTrophyX=String((center.x+1)/2);}else delete $('stage').dataset.openingTrophyX;
 const id=segment?.id||'';if(id!==activeSegment){activeSegment=id;document.querySelectorAll('[data-segment]').forEach(b=>b.classList.toggle('active',b.dataset.segment===id));}
 inspectionDirty=false;$('stage').dataset.renderCount=String(++renderCount);
}
function frame(now){
 const dt=Math.max(0,(now-last)/1000);last=now;const wasPlaying=playing;
 if(playing){time=Math.min(duration(),audio.position()??time+dt);if(time>=duration()){pauseTransport();$('play').textContent='播放';}}
 const audioPlaying=String(Boolean(playing&&audio.position()!==null));
 if($('audio-panel').dataset.playing!==audioPlaying)$('audio-panel').dataset.playing=audioPlaying;
 if(!exportBusy&&!backupBusy){
  if(wasPlaying||recording)render(time);
  else if(controls.enabled){
   // OrbitControls emits change for user input and residual damping; the
   // listener also catches updates performed between animation frames.
   controls.update();
   if(inspectionDirty)render(time,true);
  }
 }
 requestAnimationFrame(frame);
}requestAnimationFrame(frame);
function startMode(mode){if(recording||backupBusy||exportBusy)return;if(audioBusy){audioStatus('音频素材正在读取，请稍后播放。');return;}$('mode').value=mode;time=0;refreshCues();playTransport();$('play').textContent='暂停';render(time);}
$('play-opening').onclick=()=>startMode('opening');$('play-award').onclick=()=>startMode('award');$('play-full').onclick=()=>startMode('full');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen();}catch(e){$('error').textContent='全屏不可用：'+e.message;}};
$('play').onclick=()=>{if(recording||backupBusy||exportBusy)return;if(!playing&&audioBusy){audioStatus('音频素材正在读取，请稍后播放。');return;}if(time>=duration())time=0;if(playing)pauseTransport();else playTransport();$('play').textContent=playing?'暂停':'播放';};
$('time').oninput=e=>{if(!recording){time=Number(e.target.value);pauseTransport();$('play').textContent='播放';render(time);}};
$('design').onchange=e=>{build(e.target.value);if($('mode').value==='asset'){time=0;pauseTransport();$('play').textContent='播放';resetCamera();}render(time);};$('mode').onchange=()=>{time=0;refreshCues();pauseTransport();$('play').textContent='播放';resetCamera();render(time);};$('look').onchange=()=>{if(recording)return;pauseTransport();$('play').textContent='播放';resetCamera();render(time);};$('theme').onchange=e=>{const v=e.target.value;rim.color.set(v==='gold'?0xffb54a:v==='white'?0xffffff:0x286aff);venue.setTheme(v);render(time);};
function saveProject(){
 try{saveAwards(awards);notify('奖项已保存至当前浏览器。');}catch(e){notify('本地保存失败：'+e.message);}
}
function refreshAwardList(){
 const sel=$('award-select');sel.replaceChildren();
 for(const [i,a] of awards.entries()){const opt=new Option(String(i+1).padStart(2,'0')+' · '+a.title+' / '+a.winner,a.id);sel.add(opt);}
 sel.value=selectedId;
}
function refreshTimeline(){
 if(playing){pauseTransport();$('play').textContent='播放';}
 segments=timeline(awards,{auto:narration.settings.auto,assets:audio.assets});time=Math.min(time,duration());$('program-title').textContent='节目时间轴 · '+clock(segments.at(-1).end);const list=$('program-list');list.replaceChildren();
 for(const s of segments){
  const b=document.createElement('button');b.type='button';b.dataset.segment=s.id;b.className='program-item';
  const label=document.createElement('span');label.textContent=s.label;
  const stamp=document.createElement('small');stamp.textContent=clock(s.start)+'–'+clock(s.end);
  b.append(stamp,label);b.onclick=()=>{if(recording)return;$('mode').value='full';time=s.start;pauseTransport();$('play').textContent='播放';render(time);};
  list.append(b);
 }
 activeSegment='__refresh__';
 refreshAudioChoices();refreshNarrationChoices();refreshCues();refreshExportInfo();
}
function refreshLibrary(preferred){
 const select=$('logo-brand'),prev=typeof preferred==='string'?preferred:select.value;select.replaceChildren();
 for(const brand of BRANDS)select.add(new Option(brand+(logoImages[brand]?(logoData[brand]?' · 自定义':' · 内置'):' · 缺少素材'),brand));
 select.value=BRANDS.includes(prev)?prev:(currentAward().brand||BRANDS[0]);
 const count=Object.keys(logoImages).length;$('logo-count').textContent=count+' / '+BRANDS.length+' 个品牌 Logo';$('logo-count').dataset.customCount=String(Object.keys(logoData).filter(b=>logoImages[b]).length);$('logo-count').dataset.ready=String(!logoBusy);
 const im=logoImages[select.value];$('logo-preview').hidden=!im;if(im)$('logo-preview').src=im.src;else $('logo-preview').removeAttribute('src');
}
function refreshEditor(){
 const a=currentAward();$('award-title').value=a.title;$('award-winner').value=a.winner;$('award-reason').value=a.reason;$('award-brand').value=a.brand;$('award-theme').value=a.theme;
 refreshLibrary(resolveAwardBrand(a));
 const e=awardEvidence(a);$('award-intro-status').textContent=e?'已启用专属介绍：'+e.heading+(a.id==='a03'?'（H3 样片需本地导入）':''):'自定义奖项或理由：使用全屏自定义介绍；不会误用其他型号的证据。';
}
for(const b of BRANDS)$('award-brand').add(new Option(b,b));
$('award-select').onchange=()=>{if($('mode').value==='award'&&playing){pauseTransport();$('play').textContent='播放';}selectedId=$('award-select').value;refreshEditor();refreshCues();refreshExportInfo();time=Math.min(time,duration());render(time);};
for(const [id,key,max] of [['award-title','title',36],['award-winner','winner',36],['award-reason','reason',240]]){
 $(id).addEventListener('change',()=>{
  const a=currentAward(),value=$(id).value.trim();if(!value||value.length>max){$(id).value=a[key];notify('字段不能为空或超长。');return;}
  a[key]=value;if(key==='winner')a.brand=resolveAwardBrand(a);refreshEditor();refreshAwardList();refreshTimeline();saveProject();render(time);
 });
}
$('award-brand').onchange=()=>{const a=currentAward(),requested=$('award-brand').value;a.brand=requested;a.brand=resolveAwardBrand(a);refreshEditor();saveProject();if(a.brand!==requested)notify('已按获奖者名称自动匹配正确品牌：'+a.brand);render(time);};
$('award-theme').onchange=()=>{currentAward().theme=$('award-theme').value;saveProject();render(time);};
function jumpSelected(reveal=false){
 if(recording)return;
 const segment=segments.find(s=>s.id===selectedId);
 $('mode').value='full';
 const target=reveal==='reason'?18:reveal?10:0;
 let lo=0,hi=segment.duration;
 for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(resolveFrame(segments,segment.start+mid).local<target)lo=mid;else hi=mid;}
 time=segment.start+(target?(lo+hi)/2:0);
 pauseTransport();$('play').textContent='播放';render(time);
}
$('jump-award').onclick=()=>jumpSelected();
$('jump-reveal').onclick=()=>jumpSelected(true);
$('jump-reason').onclick=()=>jumpSelected('reason');
$('logo-brand').onchange=refreshLibrary;
$('preview-logo').onclick=()=>{if(recording)return;const brand=$('logo-brand').value;const a=awards.find(a=>a.id===selectedId&&resolveAwardBrand(a)===brand)||awards.find(a=>resolveAwardBrand(a)===brand);if(!a){notify('该品牌尚未关联奖项，请先选择关联品牌。');return;}selectedId=a.id;refreshAwardList();refreshEditor();jumpSelected(true);};
function syncAssetControls(){for(const id of ['logo','clear','logo-brand','reload-logos','apply-bundled-logos'])$(id).disabled=logoBusy||recording;}
$('logo').onchange=async e=>{
 const f=e.target.files[0];if(!f||logoBusy||recording)return;
 const brand=$('logo-brand').value;logoBusy=true;syncAssetControls();
 try{
  const data=await normalizeLogo(f),im=await decodeImage(data),next={...logoData,[brand]:data};
  saveLogos(next);logoData=next;logoImages[brand]=im;logoRevision++;refreshLibrary();notify(brand+' Logo 已保存。'+(awards.some(a=>resolveAwardBrand(a)===brand)?'点击「检查获奖揭晓」查看关联奖项画面。':'尚无奖项关联该品牌，请在奖项管理中绑定。'));render(time);
 }catch(e){notify('Logo 保存失败：'+e.message);}finally{logoBusy=false;$('logo').value='';syncAssetControls();refreshLibrary();}
};
$('clear').onclick=async()=>{if(logoBusy||recording||backupBusy||exportBusy)return;const brand=$('logo-brand').value,next={...logoData};delete next[brand];try{saveLogos(next);logoData=next;await loadLogos();notify(brand+' 自定义 Logo 已移除，恢复内置素材。');}catch(e){notify('删除失败：'+e.message);}};
$('refresh-reasons').onclick=()=>{
 if(recording||backupBusy||exportBusy||audioBusy||!confirm('应用新版年度台本？仅迁移仍与旧默认稿相同的奖项字段；自定义文案与旁白保留。默认开场、闭幕旁白随新版变化，已有配音请检查并重新生成。'))return;
 pauseTransport();$('play').textContent='播放';
 const next=applyProductionBrief(awards);
 for(const [index,award] of next.entries()){
  const script=narration.scripts[award.id];
  // Explicitly edited narration is preserved; default scripts update automatically.
 }
 // Retain all explicitly saved scripts, including opening and closing.
 awards=next;saveProject();saveNarration();refreshAwardList();refreshEditor();refreshTimeline();render(time);notify('新版台本已应用，请重新生成对应旁白音频。');
};
$('export-evidence-register').onclick=()=>downloadText('2026-ai-awards-evidence-register.json',JSON.stringify(evidenceRegister(awards,evidenceMedia),null,2));
const evidenceSelect=$('evidence-award');for(const a of defaultAwards())evidenceSelect.add(new Option(a.id+' · '+a.winner,a.id));
function evidenceStatus(){const id=evidenceSelect.value,r=evidenceMedia[id]?.record,info=VERIFIED_SOURCES[id];$('evidence-status').textContent=(r?'已导入 '+r.name+' · '+r.date:'未导入截图，使用内置图解')+' | '+(info?.status||'')+' | '+(info?.missing||'');$('evidence-source-link').href=info?.urls[0]||'#';$('evidence-source-link').textContent='打开原始资料';$('evidence-source').value=r?.source||info?.urls[0]||'';$('evidence-date').value=r?.date||'2026-12-11';$('evidence-basis').value=r?.basis||'';}
evidenceSelect.onchange=evidenceStatus;
$('evidence-file').onchange=async e=>{const file=e.target.files[0],id=evidenceSelect.value;if(!file||evidenceBusy||exportBusy||backupBusy||recording){e.target.value='';return;}evidenceBusy=true;try{const record={id,name:file.name,source:$('evidence-source').value.trim(),date:$('evidence-date').value,basis:$('evidence-basis').value};const prepared=await decodeEvidence({...record,blob:file});await saveEvidence(record,file);evidenceMedia[id]=prepared;evidenceRevision++;evidenceStatus();render(time);refreshProductionOverview();}catch(err){$('evidence-status').textContent='导入失败：'+err.message;}finally{evidenceBusy=false;e.target.value='';}};
$('evidence-remove').onclick=async()=>{if(evidenceBusy||exportBusy||backupBusy||recording)return;const id=evidenceSelect.value;evidenceBusy=true;try{await deleteEvidence(id);delete evidenceMedia[id];evidenceRevision++;evidenceStatus();render(time);refreshProductionOverview();}catch(err){$('evidence-status').textContent='删除失败：'+err.message;}finally{evidenceBusy=false;}};
async function loadEvidence(){evidenceBusy=true;try{for(const r of await readEvidence()){try{evidenceMedia[r.id]=await decodeEvidence(r);}catch{}}evidenceRevision++;evidenceStatus();render(time);refreshProductionOverview();}catch(err){$('evidence-status').textContent='本地素材读取失败：'+err.message;}finally{evidenceBusy=false;}}
evidenceStatus();
function setH3(prepared){h3Sample?.frames.forEach(x=>x.close());h3Sample=prepared;if(prepared){audio.buffers[H3_ID]=prepared.buffer;audio.assets[H3_ID]={name:'MiniMax H3 官方样片（本地）',duration:prepared.buffer.duration};}else{delete audio.buffers[H3_ID];delete audio.assets[H3_ID];}evidenceRevision++;refreshTimeline();render(time);refreshProductionOverview();$('h3-status').textContent=prepared?'官方样片已就绪 · 3秒 · 24fps · 双声道；公开发布前核验使用权':'未导入官方样片，使用公开资料图解';}
$('h3-file').onchange=async e=>{const file=e.target.files[0];if(!file||h3Busy||exportBusy||backupBusy||recording){e.target.value='';return;}h3Busy=true;pauseTransport();$('play').textContent='播放';$('h3-status').textContent='正在解码本地样片…';try{if(file.size>12*1024*1024)throw Error('样片包超过12MB');const p=JSON.parse(await file.text()),prepared=await prepareH3Pack(p,audio.init());try{await writeH3(p);}catch(err){prepared.frames.forEach(x=>x.close());throw err;}setH3(prepared);}catch(err){$('h3-status').textContent='导入失败：'+err.message;}finally{h3Busy=false;e.target.value='';}};
$('h3-remove').onclick=async()=>{if(h3Busy||exportBusy||recording||backupBusy)return;h3Busy=true;try{await removeH3();setH3(null);}catch(err){$('h3-status').textContent=err.message;}finally{h3Busy=false;}};
async function loadH3(){h3Busy=true;try{const p=await readH3();if(p)setH3(await prepareH3Pack(p,audio.init()));}catch(err){$('h3-status').textContent='本地样片加载失败：'+err.message;}finally{h3Busy=false;}}
$('reset-awards').onclick=()=>{if(recording||!confirm('恢复16个默认奖项？已上传的 Logo 将保留。'))return;awards=defaultAwards();selectedId='a15';refreshAwardList();refreshEditor();refreshTimeline();saveProject();render(time);};
function refreshAudioChoices(){
 const sel=$('audio-slot'),old=sel.value;sel.replaceChildren();
 for(const [id,name] of Object.entries(TRACKS))sel.add(new Option(name,id));
 for(const s of segments){sel.add(new Option('旁白 · '+s.label,'voice:'+s.id));for(const id of voiceSlots(s))sel.add(new Option('旁白 · '+s.label+' / '+PARTS[id.split(':').at(-1)],id));}
 for(const [id,label] of Object.entries(ARCHIVED_NARRATION)){
  if(audio.assets['voice:'+id])sel.add(new Option('旧版旁白 · '+label,'voice:'+id));
 }
 if([...sel.options].some(o=>o.value===old))sel.value=old;
 refreshAudioInfo();
}
function refreshAudioInfo(){
 const id=$('audio-slot').value,a=audio.assets[id];
 $('audio-file-info').textContent=a?a.name+' · '+a.duration.toFixed(1)+' 秒':'未导入';
 const music=Boolean(a&&(id==='music'||id.startsWith('music:')));$('music-offset-controls').hidden=!music;$('music-offset').max=music?Math.max(0,a.duration-.25):0;$('music-offset').value=music?musicStart(id,audio.assets,audio.mix.offsets):0;
 $('audio-count').textContent=Object.keys(audio.assets).length+' 个音频素材';
 const warnings=buildAudioPlan({mode:'full',segments,awardId:selectedId,assets:audio.assets}).warnings;
 $('audio-warnings').textContent=warnings.length?warnings.map(w=>{const s=segments.find(s=>'voice:'+s.id===w.id||voiceSlots(s).includes(w.id));return (s?.label||w.id)+(PARTS[w.id.split(':')[2]]?' / '+PARTS[w.id.split(':')[2]]:'')+'：旁白 '+w.duration.toFixed(1)+' 秒，片段仅 '+w.available.toFixed(1)+' 秒（超出部分不会播放）';}).join('；'):'旁白时长检查：无超时素材';
 for(const k of ['music','voice','fx']){$('volume-'+k).value=audio.mix[k];$('volume-'+k+'-value').textContent=Math.round(audio.mix[k]*100)+'%';}
 $('audio-mute').checked=audio.mix.muted;
}
function audioControls(){
 for(const id of ['audio-file','audio-slot','audio-remove','ceremony-preset','ceremony-apply','ceremony-default','ceremony-scenes','ceremony-effects','music-offset','music-offset-save','music-offset-reset','mix-preview','mix-download','audio-credit-export'])$(id).disabled=audioBusy||recording;
}
$('audio-slot').onchange=refreshAudioInfo;
$('music-offset-save').onclick=()=>{if(audioBusy||recording||exportBusy||backupBusy)return;const id=$('audio-slot').value;if(!audio.assets[id]||!(id==='music'||id.startsWith('music:')))return;const n=Number($('music-offset').value);if(!Number.isFinite(n)||n<0||n>Math.max(0,audio.assets[id].duration-.25)){audioStatus('起始时间超出音频范围');return;}pauseTransport();$('play').textContent='播放';audio.setMix({...audio.mix,offsets:{...audio.mix.offsets,[id]:n}});refreshAudioInfo();audioStatus('配乐起始时间已保存');};
$('music-offset-reset').onclick=()=>{if(audioBusy||recording||exportBusy||backupBusy)return;pauseTransport();$('play').textContent='播放';const offsets={...audio.mix.offsets};delete offsets[$('audio-slot').value];audio.setMix({...audio.mix,offsets});refreshAudioInfo();};
const ceremonyBase=import.meta.env.BASE_URL;
function refreshCeremonyPreview(){
 $('ceremony-preview').src=presetUrl(ceremonyBase,$('ceremony-preset').value);
}
$('ceremony-credits').href=ceremonyBase+'audio/ceremony/index.html';
$('ceremony-preview').onloadedmetadata=()=>{const p=$('ceremony-preview');if($('ceremony-preset').value==='five-armies.ogg'&&p.duration>25)p.currentTime=20;};
$('ceremony-preset').onchange=refreshCeremonyPreview;
refreshCeremonyPreview();
async function applyCeremonyPresets(files,assignments=null,missingOnly=false){
 if(audioBusy||recording||backupBusy||exportBusy)return;
 const slots=assignments?assignments.map(x=>x[0]):files.map(file=>PRESETS[file].slot);
 if(slots.some(id=>audio.assets[id])&&!confirm('替换所选背景音乐或音效？旁白和其他素材保持不变。'))return;
 pauseTransport();$('play').textContent='播放';$('ceremony-preview').pause();
 audioBusy=true;audioControls();
 try{
  const unique=[...new Set(files)],loaded=await Promise.all(unique.map(file=>fetchPreset(ceremonyBase,file)));const records=files.map((file,i)=>({...loaded[unique.indexOf(file)],id:slots[i]}));
  const existing=await audio.records();
  const next=missingOnly?existing.concat(records.filter(r=>!existing.some(old=>old.id===r.id))):existing.filter(r=>!slots.includes(r.id)).concat(records);
  const prepared=await audio.prepareRecords(next);
  await audio.replaceRecords(next,prepared);
  $('audio-slot').value=slots[0];
  audioStatus('内置典礼音频已应用并保存，预览与正式导出均可使用。');
 }catch(e){audioStatus('应用内置音频失败：'+e.message);}
 finally{audioBusy=false;audioControls();refreshTimeline();render(time);}
}
$('ceremony-apply').onclick=()=>applyCeremonyPresets([$('ceremony-preset').value]);
$('ceremony-default').onclick=()=>applyCeremonyPresets(DEFAULT_PRESETS);
$('ceremony-scenes').onclick=()=>applyCeremonyPresets(SCENE_PRESETS.map(x=>x[1]),SCENE_PRESETS);
$('ceremony-effects').onclick=()=>applyCeremonyPresets(EFFECT_PRESETS);
const fullMixPlan=()=>buildAudioPlan({mode:'full',segments,awardId:selectedId,assets:audio.assets,offsets:audio.mix.offsets});
let mixUrl=null;
async function makeMix(){
 if(audioBusy||recording||exportBusy||backupBusy)return;
 pauseTransport();$('play').textContent='播放';$('mix-player').pause();audioBusy=true;audioControls();
 try{
  const plan=fullMixPlan();if(!plan.events.length||audio.mix.muted)throw Error('请先配置音轨并关闭静音');
  audioStatus('正在离线混音，无需逐帧渲染视频…');
  const buffer=await audio.renderOffline(plan,plan.duration);if(!buffer)throw Error('未生成音频');
  const blob=encodeWav(buffer);if(mixUrl)URL.revokeObjectURL(mixUrl);mixUrl=URL.createObjectURL(blob);
  $('mix-player').src=mixUrl;$('mix-player').hidden=false;$('mix-download').hidden=false;
  audioStatus('完整混音已生成，可试听或下载；修改设置后请重新生成。');
 }catch(e){audioStatus('混音失败：'+e.message);}
 finally{audioBusy=false;audioControls();}
}
$('mix-preview').onclick=makeMix;
$('mix-download').onclick=()=>{if(!mixUrl)return;const a=document.createElement('a');a.href=mixUrl;a.download='ai-awards-full-mix.wav';a.click();};
$('audio-credit-export').onclick=async()=>{
 if(audioBusy||recording||exportBusy||backupBusy)return;audioBusy=true;audioControls();
 try{const r=await fetch(import.meta.env.BASE_URL+'audio/ceremony/manifest.json');if(!r.ok)throw Error('素材清单读取失败');const manifest=await r.json(),verified={};const plan=fullMixPlan();
  const ids=new Set(plan.events.map(e=>e.id));for(const record of await audio.records()){if(!ids.has(record.id))continue;const m=manifest.find(x=>x.file===record.name);if(m)verified[record.id]=(await gitBlobHash(record.blob))===m.sha;}
  downloadText('ai-awards-audio-credits.txt',creditsText(plan,audio.assets,manifest,verified),'text/plain;charset=utf-8');
 }catch(e){audioStatus('版权清单导出失败：'+e.message);}finally{audioBusy=false;audioControls();}
};
$('audio-file').onchange=async e=>{
 const f=e.target.files[0],id=$('audio-slot').value;if(!f||audioBusy||recording)return;
 pauseTransport();$('play').textContent='播放';audioBusy=true;audioControls();
 try{await audio.upload(id,f);audioStatus('音频已保存至当前浏览器。');}
 catch(e){audioStatus('导入失败：'+e.message);}
 finally{audioBusy=false;e.target.value='';audioControls();refreshTimeline();render(time);}
};
$('audio-remove').onclick=async()=>{
 if(audioBusy||recording)return;pauseTransport();$('play').textContent='播放';
 audioBusy=true;audioControls();
 try{await audio.delete($('audio-slot').value);audioStatus('音频已移除。');}catch(e){audioStatus('删除失败：'+e.message);}
 finally{audioBusy=false;audioControls();refreshTimeline();render(time);}
};
for(const k of ['music','voice','fx'])$('volume-'+k).oninput=e=>{audio.setMix({...audio.mix,[k]:Number(e.target.value)});refreshAudioInfo();};
$('audio-mute').onchange=e=>audio.setMix({...audio.mix,muted:e.target.checked});
// Captions are composited into the exported WebGL image, independently of
// the main award card opacity. Cache each text cue, not each frame.
const captionCanvas=document.createElement('canvas');captionCanvas.width=1920;captionCanvas.height=1080;
const captionCtx=captionCanvas.getContext('2d'),captionTex=new T.CanvasTexture(captionCanvas);
captionTex.colorSpace=T.SRGBColorSpace;captionTex.generateMipmaps=false;captionTex.minFilter=T.LinearFilter;
const captionScene=new T.Scene(),captionMaterial=new T.MeshBasicMaterial({map:captionTex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
captionScene.add(new T.Mesh(new T.PlaneGeometry(2,2),captionMaterial));
function renderCaption(cues,t){
 const state=captionPresentation(narration.settings.subtitles?cues:[],t);
 const current=state.current?.text||'';
 const signature=[current,state.currentAlpha.toFixed(3)].join('|');
 lastCaption=current;captionVisible=state.currentAlpha>.001;
 if(signature===lastCaptionKey)return;lastCaptionKey=signature;
 captionCtx.clearRect(0,0,1920,1080);
 if(current&&state.currentAlpha>.001){
  const c=captionCtx;c.save();c.globalAlpha=state.currentAlpha;
  let size=42;c.font='500 '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';
  while(c.measureText(current).width>1670&&size>28){size-=2;c.font='500 '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';}
  const w=Math.min(1770,c.measureText(current).width+70),scale=.985+.015*state.currentAlpha;
  c.translate(960,1013+8*(1-state.currentAlpha));c.scale(scale,scale);
  c.fillStyle='rgba(0,0,0,.74)';c.beginPath();c.roundRect(-w/2,-35,w,70,12);c.fill();
  c.fillStyle='#fff6e6';c.fillText(current,0,14,1670);c.restore();
 }
 captionTex.needsUpdate=true;
}
function refreshCues(){
 captionCues=segments.flatMap(s=>makeCues(s,scriptFor(s,narration.scripts),local=>s.kind==='opening'?local*s.duration/OPENING_DURATION:stageOffset(segments,s,local),audio.assets));
 const mode=$('mode').value,s=segments.find(s=>s.id===(mode==='opening'?'opening':selectedId));
 sampleCues=s?makeCues({...s,start:0,duration:sampleDuration(mode)},scriptFor(s,narration.scripts),local=>local*sampleDuration(mode)/(mode==='opening'?OPENING_DURATION:30),audio.assets):[];
}
function refreshNarrationChoices(){
 const sel=$('narration-segment'),old=sel.value;sel.replaceChildren();
 for(const s of segments)sel.add(new Option(s.label,s.id));
 sel.value=segments.some(s=>s.id===old)?old:selectedId;refreshNarrationEditor();
}
function refreshNarrationEditor(){
 const s=segments.find(x=>x.id===$('narration-segment').value),script=scriptFor(s,narration.scripts);
 for(const k of ['title','winner','reason','text']){
  const field=$('narration-'+k);field.closest('label').hidden=!Object.hasOwn(script,k);field.value=script[k]||'';
 }
 $('auto-duration').checked=narration.settings.auto;$('show-subtitles').checked=narration.settings.subtitles;
 refreshTtsParts(s);
}
function saveNarration(){try{writeNarration(narration.scripts,narration.settings);}catch(e){audioStatus('旁白配置保存失败：'+e.message);}}
$('narration-segment').onchange=refreshNarrationEditor;
function saveCurrentScript(){
 const s=segments.find(x=>x.id===$('narration-segment').value),fields=s.kind==='award'?['title','winner','reason']:['text'];
 narration.scripts[s.id]=Object.fromEntries(fields.map(k=>[k,$('narration-'+k).value.trim()]));saveNarration();refreshCues();refreshVoiceOverview();
}
$('save-narration').onclick=()=>{saveCurrentScript();render(time);audioStatus('旁白稿已保存；修改稿件后请重新生成对应音频。');};
let ttsAbort=null,ttsPreviewUrl='';
function refreshVoiceOverview(){
 const inventory=voiceInventory(ttsTasks(segments,narration.scripts),audio.assets),counts={ready:0,missing:0,stale:0,unverified:0};for(const t of inventory)counts[t.state]++;
 $('voice-overview').textContent='已核对 '+counts.ready+' · 缺失 '+counts.missing+' · 过期 '+counts.stale+' · 未核对 '+counts.unverified+' / '+inventory.length+' 段';
 const labels={ready:'已核对',missing:'缺失',stale:'稿件已变更',unverified:'来源未核对'};
 $('voice-inventory').replaceChildren(...inventory.map(t=>{const li=document.createElement('li');li.textContent=t.label+' · '+labels[t.state];return li;}));
 return inventory;
}
function refreshTtsParts(s){
 const sel=$('tts-part'),old=sel.value;sel.replaceChildren();
 for(const part of s.kind==='award'?['title','winner','reason']:['text'])sel.add(new Option(PARTS[part],part));
 if([...sel.options].some(o=>o.value===old))sel.value=old;
 const inventory=refreshVoiceOverview();if(s.kind==='opening'){$('tts-assets').textContent='电影开场仅配乐与音效，旧旁白已保留但不参与播放和生成。';return;}const slots=s.kind==='award'?voiceSlots(s):['voice:'+s.id];
 $('tts-assets').textContent=slots.map(id=>{const asset=audio.assets[id];return (PARTS[id.split(':')[2]]||'片段旁白')+'：'+(asset?asset.duration.toFixed(1)+' 秒（'+({ready:'已核对',stale:'稿件已变更',unverified:'未核对'}[inventory.find(t=>t.id===id)?.state]||'已有素材')+'）':'未生成');}).join('；');
}
function ttsMessage(text,progress){$('tts-status').textContent=text;if(progress!==undefined)$('tts-progress').value=progress;}
$('tts-provider').onchange=()=>{$('tts-model').value=$('tts-provider').value==='token-plan'?'qwen-audio-3.0-tts-plus':'qwen-audio-3.1-tts-plus';};
$('tts-key-controls').hidden=!localStudio();
$('tts-save-key').onclick=async()=>{
 if(!localStudio()||ttsAbort)return;
 const input=$('tts-key'),key=input.value.trim();if(!key){ttsMessage('请输入 API Key');return;}
 $('tts-save-key').disabled=true;
 try{await configureTtsKey($('tts-provider').value,key);input.value='';ttsMessage('本次本地服务密钥已配置，可生成配音。');}catch(e){ttsMessage('配置失败：'+e.message);}finally{$('tts-save-key').disabled=false;}
};
$('tts-connect').onclick=async()=>{
 if(!localStudio()){ttsMessage('请从本地 Python 服务打开工作台；线上页面不会请求本机或保存密钥。');return;}
 try{const status=await ttsStatus();ttsMessage('本地服务已连接 · Token Plan '+(status.configured['token-plan']?'已配置':'未配置')+' · 普通 API '+(status.configured.payg?'已配置':'未配置'));}
 catch(e){ttsMessage('连接失败：'+e.message);}
};
async function runTts(scope){
 if(ttsAbort||audioBusy||backupBusy||exportBusy||recording||logoBusy)return;
 if(!localStudio()){ttsMessage('请先启动本地服务并打开 http://127.0.0.1:8765/');return;}
 saveCurrentScript();
 const current=$('narration-segment').value,part=$('tts-part').value,all=ttsTasks(segments,narration.scripts);
 const tasks=scope==='changed'?changedVoiceTasks(all,audio.assets):all.filter(x=>scope==='all'||x.segment===current&&(scope==='segment'||x.part===part));
 if(!tasks.length){ttsMessage(scope==='changed'?'没有缺失或过期旁白；未核对的旧配音不会自动替换。':'当前没有可合成的旁白文本');return;}
 const config={provider:$('tts-provider').value,model:$('tts-model').value.trim(),voice:$('tts-voice').value.trim()};
 if(!config.model||!config.voice){ttsMessage('请填写模型和音色 ID');return;}
 const chars=tasks.reduce((n,t)=>n+Array.from(t.text).length,0);
 if(!confirm('确认'+(scope==='preview'?'试听':'生成')+' '+tasks.length+' 段 / '+chars+' 字？未命中缓存的请求可能消耗额度。'+(scope==='preview'?'试听不会替换素材。':'对应已有音频将被替换。')))return;
 pauseTransport();$('play').textContent='播放';ttsAbort=new AbortController();const signal=ttsAbort.signal;audioBusy=true;backupLock(true);$('tts-cancel').disabled=false;
 let done=0,hits=0;ttsMessage('正在检查服务…',0);
 try{
  const status=await ttsStatus();if(!status.configured[config.provider])throw Error('该接口未配置密钥，请在本地工作台输入 API Key 或设置环境变量');
  for(const task of tasks){
   if(signal.aborted)break;
   ttsMessage('正在生成 '+(done+1)+' / '+tasks.length+'：'+task.label,done/tasks.length);
   const result=await synthesize(task,config,signal);if(signal.aborted)break;
   if(result.cached)hits++;
   if(scope==='preview'){
    if(ttsPreviewUrl)URL.revokeObjectURL(ttsPreviewUrl);ttsPreviewUrl=URL.createObjectURL(result.file);$('tts-player').src=ttsPreviewUrl;$('tts-player').hidden=false;
   }else await audio.upload(task.id,result.file,{text:task.text,...config});
   done++;ttsMessage('已完成 '+done+' / '+tasks.length+' · 缓存 '+hits,done/tasks.length);
  }
  if(signal.aborted)ttsMessage('已停止，保留已完成 '+done+' 段；已提交请求可能仍计费。',done/tasks.length);
  else ttsMessage('已完成 '+done+' / '+tasks.length+' 段 · 缓存 '+hits+(scope==='preview'?' · 点击播放器试听':' · 已保存至本地素材库'),1);
 }catch(e){ttsMessage((signal.aborted?'已停止':'生成中断：'+e.message)+'；已保留 '+done+' 段。',done/tasks.length);}
 finally{ttsAbort=null;audioBusy=false;backupLock(false);$('tts-cancel').disabled=true;audioControls();refreshTimeline();render(time);}
}
$('tts-preview').onclick=()=>runTts('preview');$('tts-one').onclick=()=>runTts('one');$('tts-segment').onclick=()=>runTts('segment');$('tts-all').onclick=()=>runTts('all');$('tts-changed').onclick=()=>runTts('changed');$('tts-cancel').onclick=()=>{ttsAbort?.abort();ttsMessage('正在停止后续任务…');};
if(!localStudio())ttsMessage('线上工作台仅支持手动导入音频，AI 配音请使用本地工作台。');

$('auto-duration').onchange=e=>{pauseTransport();$('play').textContent='播放';narration.settings.auto=e.target.checked;saveNarration();refreshTimeline();render(time);};
$('show-subtitles').onchange=e=>{narration.settings.subtitles=e.target.checked;saveNarration();refreshCues();render(time);};
function downloadText(name,text,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('export-srt').onclick=()=>downloadText('ai-awards-subtitles.srt',toSrt(captionCues),'text/plain;charset=utf-8');
$('export-narration').onclick=()=>downloadText('ai-awards-narration.txt',segments.map(s=>clock(s.start)+' '+s.label+'\n'+(s.kind==='opening'?'（纯音乐与音效，无旁白）':Object.values(scriptFor(s,narration.scripts)).join('\n'))).join('\n\n'),'text/plain;charset=utf-8');
function backupLock(value){
 backupBusy=value;$('stage').dataset.projectBusy=String(value);document.querySelectorAll('aside input,aside select,aside textarea,aside button,#audio-panel input,#audio-panel select,#audio-panel button,#narration-panel input,#narration-panel select,#narration-panel textarea,#narration-panel button,nav button,#time,#program-list button,#backup-panel input,#backup-panel button').forEach(e=>e.disabled=value);
 $('tts-cancel').disabled=!ttsAbort;
}
$('export-project').onclick=async()=>{
 if(backupBusy||recording||audioBusy||logoBusy)return;pauseTransport();$('play').textContent='播放';backupLock(true);
 try{const data=await createBackup({awards,logos:logoData,scripts:narration.scripts,settings:narration.settings,mix:audio.mix,visual:{look:$('look').value,design:$('design').value,theme:$('theme').value}},await audio.records());downloadText('ai-awards-project.json',JSON.stringify(data));$('backup-status').textContent='项目备份已生成。';}
 catch(e){$('backup-status').textContent='备份失败：'+e.message;}finally{backupLock(false);}
};
$('import-project').onchange=async e=>{
 const file=e.target.files[0];if(!file||backupBusy||recording||audioBusy||logoBusy)return;
 if(!confirm('导入将替换当前项目、Logo 和音频。请先备份现有项目，确认继续？')){e.target.value='';return;}
 pauseTransport();$('play').textContent='播放';backupLock(true);
 try{
  if(file.size>145*1024*1024)throw Error('备份文件过大');
  const next=validateBackup(JSON.parse(await file.text())),images={};next.awards=applyProductionBrief(next.awards);
  for(const [brand,data] of Object.entries(next.logos))images[brand]=await decodeImage(data);
  const prepared=await audio.prepareRecords(next.records);
  // Validate/decode everything before writing. Roll back localStorage if the
  // atomic IndexedDB replacement fails; do not touch in-memory state until then.
  const keys=['ai-awards-project-v1','ai-awards-logos-v1','ai-awards-narration-v1','ai-awards-audio-mix-v1'];
  const old=keys.map(k=>localStorage.getItem(k));
  try{saveAwards(next.awards);saveLogos(next.logos);writeNarration(next.scripts,next.settings);localStorage.setItem(keys[3],JSON.stringify(next.mix));await audio.replaceRecords(next.records,prepared);}
  catch(err){keys.forEach((k,i)=>{try{if(old[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[i]);}catch{}});throw err;}
  awards=next.awards;logoData=next.logos;logoImages=images;logoRevision++;narration={scripts:next.scripts,settings:next.settings};audio.setMix(next.mix);if(h3Sample){audio.buffers[H3_ID]=h3Sample.buffer;audio.assets[H3_ID]={name:'MiniMax H3 官方样片（本地）',duration:h3Sample.buffer.duration};}
  $('look').value=next.visual.look;$('theme').value=next.visual.theme;$('design').value=next.visual.design;build(next.visual.design);
  selectedId=awards[0].id;time=0;$('mode').value='stage';refreshAwardList();refreshEditor();refreshTimeline();resetCamera();render(time);
  await loadLogos();$('backup-status').textContent='项目、Logo、音频及旁白已恢复。';
 }catch(err){$('backup-status').textContent='恢复失败：'+err.message;}finally{e.target.value='';backupLock(false);}
};
refreshAwardList();refreshEditor();refreshTimeline();
async function loadAudio(){
 audioBusy=true;audioControls();
 try{const failed=await audio.load();if(failed.length)audioStatus('部分音频无法解码：'+failed.join('、'));}
 catch(e){audioStatus('本地音频读取失败：'+e.message);}
 finally{audioBusy=false;audioControls();refreshTimeline();render(time);$('audio-panel').dataset.ready='true';refreshProductionOverview();}
}
loadAudio();loadEvidence();loadH3();
async function loadLogos(){
 if(logoBusy)return;
 logoBusy=true;syncAssetControls();refreshLibrary();
 const failed=[],images={};
 try{
  await Promise.all(BRANDS.map(async brand=>{
   if(logoData[brand]){try{images[brand]=await decodeImage(logoData[brand]);return;}catch{}}
   try{const url=logoUrl(import.meta.env.BASE_URL,brand);if(!url)throw Error('缺少内置映射');images[brand]=await decodeImage(url);}
   catch(e){failed.push(brand);}
  }));
  logoImages=images;
  if(failed.length)notify('部分 Logo 未加载：'+failed.join('、')+'；可重新加载或手动上传。');
 }finally{logoBusy=false;syncAssetControls();logoRevision++;refreshLibrary();render(time);refreshProductionOverview();}
}
$('logo-credits').href=import.meta.env.BASE_URL+'logos/README.txt';
$('apply-bundled-logos').onclick=()=>{if(!logoBusy&&!recording&&!backupBusy&&!exportBusy)loadLogos();};
$('reload-logos').onclick=()=>{if(logoBusy||recording||backupBusy||exportBusy)return;logoData=readProject().logos;loadLogos();};
loadLogos();
const names={obelisk:'F · AI Monolith 智能方尖碑',genesis:'E · AI Genesis 智能之巅',sculpture:'D · AI 荣耀雕塑',classic:'A · 经典金杯',orbit:'B · 星核雕塑',chip:'C · 芯片纪念碑'};
const approvalKey='award-trophy-v014';
let approved=null;
try{approved=localStorage.getItem(approvalKey);}catch{}
const showApproval=()=>{$('approval').textContent=approved?'已确认：'+names[approved]+(approved!==$('design').value?'（当前预览不是已确认方案）':''):'尚未确认本版奖杯';};
$('approve').onclick=()=>{approved=$('design').value;try{localStorage.setItem(approvalKey,approved);}catch{$('error').textContent='浏览器限制本地保存，仅本次有效';}showApproval();};
$('design').addEventListener('change',showApproval);showApproval();
function inspectionView(v){if(recording)return;pauseTransport();time=0;$('play').textContent='播放';$('mode').value='asset';const genesis=['genesis','obelisk'].includes($('design').value);controls.target.set(0,genesis?1.56:1.45,0);const views=genesis?{front:[0,1.7,6.1],side:[6.1,1.7,0],detail:[1.1,2.85,2.6],hero:[3.1,2.6,6.0]}:{front:[0,1.65,5.9],side:[5.9,1.65,0],detail:[1.5,2.65,3.25],hero:[3.1,2.6,5.1]};camera.position.set(...views[v]);if(v==='detail')controls.target.set(0,genesis?2.5:2.12,0);controls.update();render(time);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>inspectionView(b.dataset.view));
document.querySelectorAll('[data-stage-view]').forEach(b=>b.onclick=()=>{
  if(recording)return;pauseTransport();time=0;$('play').textContent='播放';$('mode').value='stage';
  const v=($('look').value==='cinema'?CINEMA_VIEWS:STAGE_VIEWS)[b.dataset.stageView];camera.position.set(...v.position);controls.target.set(...v.target);controls.update();render(time);
});

$('snapshot').onclick=()=>{render(time);renderer.domElement.toBlob(blob=>{if(!blob){$('error').textContent='截图失败';return;}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-awards-'+$('design').value+'-'+$('mode').value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);},'image/png');};
window.__awardStudioReady=true;
function exportStatus(message,progress=null){
 $('export-status').textContent=message;$('quick-export-status').textContent=message;
 $('quick-export-feedback').hidden=false;
 if(progress!==null){$('export-progress').value=progress;$('quick-export-progress').value=progress;}
}
$('record').onclick=()=>{
 if(logoBusy||audioBusy||backupBusy||exportBusy){exportStatus('素材正在读取或导出中，请稍后再试。',0);return;}
 const current=$('mode').value;
 if(!['full','award','opening'].includes(current)){exportStatus('当前是静态审核画面。请先选择开场、颁奖或完整盛典再导出。',0);return;}
 $('stage').dataset.quickExportScope=current;
 startExport(current);
};
function exportSettings(scopeOverride=null){
 const mode=scopeOverride||$('export-scope').value,fps=Number($('export-fps').value),bitrate=Number($('export-bitrate').value)*1e6;
 const jobs=chapterJobs(segments,mode,$('export-chapter').value||selectedId);const length=jobs.length?jobs.reduce((sum,j)=>sum+j.length,0):mode==='full'?segments.at(-1).end:mode==='sample'?Math.min(3,sampleDuration('award')):sampleDuration(mode);
 return {mode,fps,bitrate,length,jobs,format:$('export-format').value,spec:exportSpec(length,fps,bitrate)};
}
function refreshExportInfo(){
 const select=$('export-chapter'),old=select.value;select.replaceChildren(...segments.map(s=>new Option(s.label,s.id)));select.value=segments.some(s=>s.id===old)?old:selectedId;$('export-chapter-label').hidden=$('export-scope').value!=='chapter';
 const s=exportSettings();$('export-info').textContent=(s.jobs.length?s.jobs.length+' 个文件 · ':'')+'1920×1080 · '+s.fps+' FPS · '+s.spec.frames.toLocaleString()+' 帧 · 预计 '+(s.spec.estimatedBytes/1e6).toFixed(0)+' MB（码率估算）';
}
for(const id of ['export-scope','export-chapter','export-fps','export-bitrate','export-format'])$(id).onchange=refreshExportInfo;
function exportLock(value){
 exportBusy=value;backupLock(value);
 document.querySelectorAll('#export-panel input,#export-panel select,#export-panel button').forEach(e=>e.disabled=value);
 $('cancel-export').disabled=!value;$('quick-export-cancel').disabled=!value;
}
function cancelExport(){if(exportAbort){exportAbort.abort();exportStatus('正在取消，释放编码资源…');}}
$('cancel-export').onclick=cancelExport;$('quick-export-cancel').onclick=cancelExport;
async function startExport(scopeOverride=null){
 if(exportBusy||recording||backupBusy||audioBusy||logoBusy||evidenceBusy||h3Busy){exportStatus('素材仍在读取，请稍后导出。');return;}
 if(h3Sample&&!confirm('导出包含 MiniMax H3 官方样片的本地剪辑。请确认已具备目标发布地区及用途的素材使用依据；如未确认请取消并移除样片。继续本地导出？'))return;
 const s=exportSettings(scopeOverride),name='ai-awards-'+s.mode+'-'+s.fps+'fps.'+s.format;
 if(s.jobs.length)return exportChapters(s);
 const oldMode=$('mode').value,oldTime=time;
 let handle=null;exportAbort=new AbortController();const signal=exportAbort.signal;
 pauseTransport();$('play').textContent='播放';exportLock(true);
 exportStatus('准备导出 '+s.format.toUpperCase()+' · 1080P / '+s.fps+' FPS · '+s.spec.frames.toLocaleString()+' 帧…',0);
 try{
  // File picker is invoked directly from the click gesture. Long files must
  // stream to disk; small files can also use a regular browser download.
  if($('export-disk').checked||s.spec.estimatedBytes>256*1024*1024){
   if(!window.showSaveFilePicker)throw Error('当前浏览器不支持直接写入文件。请用桌面 Chrome/Edge 或分段导出。');
   handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:s.format.toUpperCase()+' 视频',accept:{[s.format==='mp4'?'video/mp4':'video/webm']:['.'+s.format]}}]});
  }
  $('mode').value=s.mode==='sample'?'award':s.mode;time=0;refreshCues();
  const plan=slicePlan(audioPlan(),s.spec.duration);
  const {encodeMovie,checkCodecs}=await import('./project/movie-export.js');
  const hasAudio=plan.events.length>0&&!audio.mix.muted;
  exportStatus('检查编码器兼容性…');
  const codecs=await checkCodecs({format:s.format,width:1920,height:1080,fps:s.fps,bitrate:s.bitrate,hasAudio});
  exportStatus(hasAudio?'离线混合音轨…':'开始逐帧渲染…');
  const audioBuffer=await audio.renderOffline(plan,s.spec.duration,signal);
  const started=performance.now();
  const result=await encodeMovie({canvas:renderer.domElement,renderFrame:t=>{time=t;render(t);},seconds:s.length,fps:s.fps,bitrate:s.bitrate,format:s.format,audioBuffer,fileHandle:handle,signal,codecs,onProgress:(done,total,phase)=>{
   exportStatus(phase==='finalizing'?'正在封装视频…':'逐帧渲染 '+done.toLocaleString()+' / '+total.toLocaleString()+' · '+Math.floor(done/total*100)+'%'+etaText(done,total,started),done/total);
  }});
  if(result.blob){const url=URL.createObjectURL(result.blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  exportStatus('导出完成：'+result.spec.frames.toLocaleString()+' 帧 · '+s.fps+' FPS · '+name,1);
 }catch(e){exportStatus(signal.aborted||e.name==='AbortError'?'已取消导出':'导出失败：'+e.message+'。'+exportDiagnostic(e),0);}
 finally{exportAbort=null;$('mode').value=oldMode;refreshCues();time=Math.min(oldTime,duration());resetCamera();exportLock(false);render(time);}
}
function etaText(done,total,started){const n=remainingSeconds(done,total,(performance.now()-started)/1000);return n===null?'':' · 编码预计剩余 '+Math.ceil(n/60)+' 分钟';}
async function exportChapters(s){
 const batch=s.jobs.length>1,oldMode=$('mode').value,oldTime=time,completed=[];let directory=null,singleHandle=null;
 exportAbort=new AbortController();const signal=exportAbort.signal;pauseTransport();$('play').textContent='播放';exportLock(true);
 try{
  if(batch){if(!window.showDirectoryPicker)throw Error('批量导出需要桌面 Chrome/Edge 的目录写入权限');directory=await window.showDirectoryPicker({mode:'readwrite'});}
  else if($('export-disk').checked||s.spec.estimatedBytes>256*1024*1024){if(!window.showSaveFilePicker)throw Error('请使用支持直接写盘的浏览器');singleHandle=await window.showSaveFilePicker({suggestedName:'ai-awards-'+s.jobs[0].id+'.'+s.format});}
  $('mode').value='full';refreshCues();const fullPlan=audioPlan();const {encodeMovie,checkCodecs}=await import('./project/movie-export.js');
  const codecs=await checkCodecs({format:s.format,width:1920,height:1080,fps:s.fps,bitrate:s.bitrate,hasAudio:fullPlan.events.length>0&&!audio.mix.muted});
  const total=s.jobs.reduce((n,j)=>n+exportSpec(j.length,s.fps,s.bitrate).frames,0);let doneFrames=0;const started=performance.now();
  for(const job of s.jobs){if(signal.aborted)throw new DOMException('已取消','AbortError');const spec=exportSpec(job.length,s.fps,s.bitrate),name=safeFilename(job.id+'-'+job.label)+'.'+s.format;
   exportStatus('混音 '+(completed.length+1)+' / '+s.jobs.length+'：'+job.label,doneFrames/total);
   const plan=rangePlan(fullPlan,job.start,spec.duration);const buffer=await audio.renderOffline(plan,spec.duration,signal);
   let handle=singleHandle;if(directory){let candidate=name,i=1;for(;;){try{await directory.getFileHandle(candidate);candidate=safeFilename(job.id+'-'+job.label)+'-'+(++i)+'.'+s.format;}catch(e){if(e.name!=='NotFoundError')throw e;break;}}handle=await directory.getFileHandle(candidate,{create:true});}
   const result=await encodeMovie({canvas:renderer.domElement,renderFrame:t=>{time=job.start+Math.min(t,job.length-1e-7);render(time);},seconds:job.length,fps:s.fps,bitrate:s.bitrate,format:s.format,audioBuffer:buffer,fileHandle:handle,signal,codecs,onProgress:(n,count,phase)=>exportStatus((completed.length+1)+' / '+s.jobs.length+' · '+job.label+' · '+(phase==='finalizing'?'封装中':Math.floor(n/count*100)+'%')+etaText(doneFrames+n,total,started),(doneFrames+n)/total)});
   if(result.blob){const url=URL.createObjectURL(result.blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
   doneFrames+=spec.frames;completed.push(handle?.name||name);
  }
  exportStatus('导出完成 '+completed.length+' / '+s.jobs.length+' 个文件',1);
 }catch(e){exportStatus((signal.aborted||e.name==='AbortError'?'已取消':'导出失败：'+e.message+'。'+exportDiagnostic(e))+'；已完成 '+completed.length+' 个文件，保留已完成文件。');}
 finally{exportAbort=null;$('mode').value=oldMode;refreshCues();time=Math.min(oldTime,duration());resetCamera();exportLock(false);render(time);}
}
const checkProduction=()=>productionCheck({segments,awards,scripts:narration.scripts,assets:audio.assets,logos:logoImages,mix:audio.mix});
function refreshProductionOverview(){const r=checkProduction();$('production-overview').replaceChildren(...productionOverview(r,audio.assets).map(([name,state,detail])=>{const el=document.createElement('div');const heading=document.createElement('strong');heading.textContent=name+' · '+state;const desc=document.createElement('p');desc.textContent=detail;el.append(heading,desc);return el;}));return r;}
$('prepare-materials').onclick=async()=>{if(audioBusy||logoBusy||recording||backupBusy||exportBusy)return;const assignments=missingPresetAssignments(audio.assets);if(!confirm('自动补齐缺失的内置 Logo 和 '+assignments.length+' 个推荐音轨？保留已有自定义素材，不调用 TTS。'))return;await loadLogos();if(assignments.length)await applyCeremonyPresets(assignments.map(x=>x[1]),assignments,true);refreshProductionOverview();$('production-report').textContent=productionSummary(checkProduction());};
$('refresh-production').onclick=refreshProductionOverview;
$('production-report-download').onclick=()=>downloadText('ai-awards-production-check.txt',productionSummary(refreshProductionOverview()),'text/plain;charset=utf-8');
$('production-voice-link').onclick=()=>{$('narration-panel').open=true;$('narration-panel').scrollIntoView({block:'start'});};
$('production-logo-link').onclick=()=>$('logo-count').scrollIntoView({block:'center'});
$('production-check').onclick=()=>{$('production-report').textContent=productionSummary(refreshProductionOverview());};
$('start-export').onclick=()=>{if($('export-scope').value==='full'){const r=checkProduction();$('production-report').textContent=productionSummary(r);if((r.missingVoice.length||r.staleVoice.length||r.unverifiedVoice.length||r.missingLogos.length||r.warnings.length||r.muted||r.noMusic)&&!confirm('成片检查发现素材缺失、静音或旁白超时。详见检查报告，仍要导出？'))return;}startExport();};
refreshExportInfo();refreshProductionOverview();
// Small real-codec probe for CI: no full ceremony or heavyweight renderer.
window.__exportSmoke=async(format='webm')=>{
 const {encodeMovie}=await import('./project/movie-export.js');
 const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d');
 const a=new AudioBuffer({length:4800,numberOfChannels:2,sampleRate:48000});
 for(let ch=0;ch<2;ch++)for(let i=0;i<a.length;i++)a.getChannelData(ch)[i]=Math.sin(i*2*Math.PI*440/48000)*.08;
 const result=await encodeMovie({canvas:c,seconds:.1,fps:60,bitrate:500000,format,audioBuffer:a,renderFrame:t=>{x.fillStyle='black';x.fillRect(0,0,320,180);x.fillStyle='gold';x.fillRect(20+t*1000,20,60,60);}});
 const bytes=new Uint8Array(await result.blob.arrayBuffer());return {frames:result.spec.frames,bytes:Array.from(bytes),type:result.blob.type};
};
window.renderFrame=t=>{if(exportBusy)return;pauseTransport();$('play').textContent='播放';time=Math.max(0,Math.min(duration(),t));render(time);};
}
