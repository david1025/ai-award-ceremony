// Shared deterministic transition policy for preview, seek, and offline encoding.
// The 22-second opening hands off to the 4-second introduction.
import {resolveFrame} from '../project/project.js';
import {interludeMotionTime} from './interlude-motion.js';
import {revealLighting} from './reveal-motion.js';
import {openingState,OPENING_DURATION} from './opening-sequence.js';
import {WINNER_CUE} from '../project/timing.js';
export const easeTransition=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);};
export const lerp=(a,b,u)=>a+(b-a)*u;
export const blendVector=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
export function blendAngle(a,b,u){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;}
export function transitionAt(segments,t){
 for(let i=1;i<segments.length;i++){
  const from=segments[i-1],to=segments[i];
  if(from.kind==='opening'&&to.kind==='intro')continue;
  const boundary=to.start,span=Math.min(1.35,from.duration*.18,to.duration*.18),d=t-boundary;
  if(Math.abs(d)>span)continue;
  return {from:resolveFrame([from],Math.min(from.end,t)),to:resolveFrame([to],Math.max(to.start,t)),weight:easeTransition((d+span)/(2*span)),textLight:easeTransition(Math.abs(d)/span),boundary,span};
 }
 return null;
}
export function chapterShot(segment,photo,segments,shots){
 const {kind,local}=segment;
 if(kind==='opening')return photo||(local>=10&&local<16)?shots.cinemaOpeningShot(local):{...shots.openingShot(local*30/OPENING_DURATION),name:openingState(local).chapter.name};
 if(kind==='award')return photo?shots.cinemaAwardShot(local,segment):shots.awardShot(local);
 if(kind==='closing'&&photo)return shots.cinemaClosingShot(local);
 return {position:photo?[0,2.8,9.6]:[0,5.6,21],target:photo?[0,1.48,0]:[0,3.5,-2],rotation:interludeMotionTime(segments,segment)*.04,name:segment.label};
}
export function blendShots(a,b,u){return {...a,position:blendVector(a.position,b.position,u),target:blendVector(a.target,b.target,u),rotation:blendAngle(a.rotation,b.rotation,u)};}
export function studioLighting(t,kind,theme,story=null){
 const reveal=kind==='award'?Math.max(0,Math.min(1,(t-5)/3)):1;
 const tribute=story==='tribute';
 const rise=story==='engineering'?.23:.55;
 const sweep=kind==='award'&&!tribute?easeTransition((t-WINNER_CUE)/rise)*(1-easeTransition((t-WINNER_CUE-rise)/1.1)):0;
 const focus=kind==='opening'?Math.max(0,Math.min(1,(t-15)/2))*Math.max(0,Math.min(1,(25-t)/2)):kind==='closing'?.65:0;
 const opening=kind==='opening'?revealLighting(Math.max(0,t-10)):null;
 return {key:opening?.key??(tribute?58+8*reveal:80+12*reveal),rim:opening?.rim??20+8*reveal+9*focus+42*sweep,fill:opening?.fill??.74+.16*focus-.19*reveal,
 keyPosition:opening?[-2.4,5.2,4.8]:kind==='award'?[-3.0,5.4,4.5]:[-1,7,3.5],keyTarget:opening?[0,1.65,0]:kind==='award'?[0,1.45,0]:[0,1.2,0],
 rimPosition:[2.8-1.05*sweep,4+.45*sweep,-2.6+1.8*sweep],
 angle:.38-.05*focus,pool:(.8+.2*reveal)*(1-.30*focus),poolScale:1-.18*focus,
 dust:kind==='asset'?.25:kind==='opening'?.95-.35*focus:kind==='closing'?.40:.75,
 rimColor:theme==='blue'?0xc4d6ff:theme==='red'?0xe5a087:0xffba6d};
}
export function blendLighting(a,b,u){
 const result={};for(const k of Object.keys(a)){if(k==='rimColor')continue;result[k]=Array.isArray(a[k])?blendVector(a[k],b[k],u):lerp(a[k],b[k],u);}
 result.rimColor=a.rimColor;result.nextRimColor=b.rimColor;result.weight=u;return result;
}
export function legacyKey(kind,local,shot){return kind==='opening'?90*(.2+.8*shot.rise):kind==='award'?90+25*Math.min(1,Math.max(0,(local-6)/2)):90;}
