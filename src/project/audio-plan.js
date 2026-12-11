import {H3_ID,H3_SECONDS} from './h3-sample.js';
import {h3VoiceStart} from './timing.js';
import {awardEvidence} from './production-brief.js';
import {resolveFrame} from './project.js';
import {voiceSlots} from './tts.js';
import {OPENING_DURATION,OPENING_TITLE_START} from '../scene/opening-sequence.js';
import {OPENING_HATCH_START,HATCH_TIMING} from '../scene/reveal-motion.js';
import {awardStory} from './editorial.js';
import {ENGINEERING_PLAQUE_CUT,REASON_VOICE_CUE,WINNER_CUE} from './timing.js';
export const TRACKS={music:'通用背景音乐（备用）','music:opening':'片头配乐','music:intro':'评选视角配乐','music:recap':'旧版年度回顾与规则配乐','music:award':'普通奖项配乐','music:finale':'压轴奖项配乐','music:closing':'谢幕配乐',title:'奖项登场音效',winner:'获奖揭晓音效',reason:'理由登场音效','fx:hatch':'机械光圈开启','fx:lift':'奖杯升起','fx:suspense':'揭晓前鼓点','fx:applause':'揭晓后掌声'};
export const DEFAULT_MIX={music:.24,voice:.90,fx:.45,muted:false};
export function validateMix(value){
 const out={...DEFAULT_MIX};
 for(const k of ['music','voice','fx'])if(Number.isFinite(value?.[k]))out[k]=Math.max(0,Math.min(1,value[k]));
 if(typeof value?.muted==='boolean')out.muted=value.muted;
 const offsets={};for(const id of Object.keys(TRACKS).filter(k=>k==='music'||k.startsWith('music:'))){const n=value?.offsets?.[id];if(Number.isFinite(n)&&n>=0)offsets[id]=Math.min(599,n);}if(Object.keys(offsets).length)out.offsets=offsets;
 return out;
}
export function stageOffset(segments,segment,local){
 if(segment.kind!=='award')return 0;
 let lo=0,hi=segment.duration;
 for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(resolveFrame(segments,segment.start+mid).local<local)lo=mid;else hi=mid;}
 return local===0?0:(lo+hi)/2;
}
// Asset lengths are source seconds. No time-stretch or automatic truncation of files.
export function musicStart(id,assets,offsets={}){const a=assets[id];if(!a||!a.duration)return 0;const fallback=a.name==='five-armies.ogg'&&a.duration>25?20:0;return Math.max(0,Math.min(Math.max(0,a.duration-.25),Number.isFinite(offsets[id])?offsets[id]:fallback));}
export function buildAudioPlan({mode,segments,awardId,assets,sampleDuration=30,offsets={}}){
 if(!['full','opening','award'].includes(mode))return {duration:30,events:[],warnings:[]};
 const list=mode==='full'?segments:mode==='opening'?[{id:'opening',kind:'opening',start:0,duration:sampleDuration}]:[{id:awardId,kind:'award',start:0,duration:sampleDuration,award:segments.find(s=>s.id===awardId)?.award}];
 const duration=mode==='full'?segments.at(-1).end:sampleDuration,events=[],warnings=[];
 const length=id=>Number(assets[id]?.duration)||0;
 // Group consecutive scenes using the same track so music never restarts at each award.
 const groups=[];
 const musicCues=[];
 for(const s of list){
  const scene=s.kind==='award'?(s.id==='a15'?'finale':'award'):s.kind==='rules'?'recap':s.kind;
  const specific='music:'+scene,id=length(specific)>0?specific:length('music')>0?'music':null;
  const last=groups.at(-1),end=s.start+s.duration;
  if(last&&last.id===id&&last.end===s.start)last.end=end;
  else groups.push({id,start:s.start,end});
 }
 for(let i=0;i<groups.length;i++){
  const g=groups[i];if(!g.id)continue;
  const before=groups[i-1],after=groups[i+1],overlap=before?.id?Math.min(1.2,(g.end-g.start)/3,(before.end-before.start)/3):0;
  const outgoing=after?.id?Math.min(1.2,(g.end-g.start)/3,(after.end-after.start)/3):0;
  const skip=musicStart(g.id,assets,offsets);
  events.push({id:g.id,track:'music',start:g.start-overlap,end:g.end,loop:true,fadeIn:overlap||.8,fadeOut:outgoing||1.8,...(skip?{sourceStart:skip}:{})});
 }
 function event(id,track,start,limit){
  const len=length(id);if(len<=0)return;
  const end=Math.min(start+len,limit);
  if(end>start)events.push({id,track,start,end,loop:false});
  if(track==='voice'&&start+len>limit+.05)warnings.push({id,duration:len,available:limit-start});
 }
 for(const s of list){
  const end=s.start+s.duration,leadIn=mode==='full'&&s.start>0?1:0;
  const split=voiceSlots(s),hasSplit=split.some(id=>length(id)>0);
  const offset=local=>s.kind==='opening'?local*s.duration/OPENING_DURATION:mode==='full'?stageOffset(segments,s,local):local*sampleDuration/30;
  const story=awardStory(s.award);
  if(hasSplit){
   // Split voice clips take priority over legacy full-segment narration.
   const sample=length(H3_ID)>0&&s.id==='a03'&&awardEvidence(s.award);
   const points=[s.start+leadIn,s.start+offset(WINNER_CUE),s.start+(sample?h3VoiceStart(s.id,assets,offset):offset(REASON_VOICE_CUE)),end];
   for(let i=0;i<split.length;i++)event(split[i],'voice',points[i],Math.min(i===1&&sample?s.start+offset(13):points[i+1],end));
  }else if(s.kind!=='opening')event('voice:'+s.id,'voice',s.start+leadIn,end);
  if(s.kind==='opening'){
   event('fx:hatch','fx',s.start+offset(OPENING_HATCH_START+HATCH_TIMING.unlock),s.start+offset(OPENING_HATCH_START+HATCH_TIMING.liftStart));
   event('fx:lift','fx',s.start+offset(OPENING_HATCH_START+HATCH_TIMING.liftStart),s.start+offset(OPENING_HATCH_START+HATCH_TIMING.liftEnd));
   event('winner','fx',s.start+offset(OPENING_TITLE_START),s.start+offset(OPENING_TITLE_START+2));
  }
  if(s.id==='a03'&&awardEvidence(s.award)&&(hasSplit||!length('voice:'+s.id)))event(H3_ID,'voice',s.start+offset(13),Math.min(end,s.start+offset(13)+H3_SECONDS));
  if(s.kind==='award'&&s.id!=='a13'&&s.id!=='a14'){
   if(story==='engineering'){
    event('winner','fx',s.start+offset(WINNER_CUE),s.start+offset(ENGINEERING_PLAQUE_CUT));
    musicCues.push(...[[5.65,1],[6.85,.2],[WINNER_CUE,.2],[10.8,1]].map(([time,gain])=>[s.start+offset(time),gain]));
   }else{
    const previous=list[list.indexOf(s)-1];
    if(!previous?.award||previous.award.brand!==s.award?.brand)event('fx:suspense','fx',s.start+offset(5.7),s.start+offset(WINNER_CUE));
    event('fx:applause','fx',s.start+offset(10.6),s.start+offset(REASON_VOICE_CUE));
    event('title','fx',s.start+leadIn,end);
    event('winner','fx',s.start+offset(8.32),end);
    if(!(s.id==='a03'&&length(H3_ID)>0))event('reason','fx',s.start+offset(13.05),end);
   }
  }
  if(s.id==='a13')musicCues.push(...[[5,1],[7,.055],[12,.055],[15,.42]].map(([time,gain])=>[s.start+offset(time),gain]));
  if(story==='tribute')musicCues.push(...[[0,.42],[6,.42],[12,.68],[28,.8],[30,1]].map(([time,gain])=>[s.start+offset(time),gain]));
  else if(s.id==='a13'&&awardStory(list[list.indexOf(s)+1]?.award)!=='tribute')musicCues.push([end,1]);
  if(story==='finale'){
   const citationLength=length('voice:'+s.id+':reason');
   const spokenEnd=citationLength?offset(REASON_VOICE_CUE)+citationLength:offset(24.5);
   const hold=Math.min(s.duration-1.9,spokenEnd);
   musicCues.push([s.start+hold-.45,1],[s.start+hold,.35],[s.start+hold+.62,.35],[s.start+hold+1.85,1]);
  }
 }
 // One continuous music source can pass through several award moods.
 for(const e of events)if(e.track==='music'&&musicCues.length)e.gainPoints=musicCues;
 // Shared deterministic envelope metadata for preview and export.
 for(const e of events){if(e.track==='music'){e.fadeIn??=.8;e.fadeOut??=1.8;}if(e.track==='fx'){e.fadeIn=.02;e.fadeOut=.18;if(e.id==='fx:applause')e.gain=.34;else if(e.id==='fx:suspense')e.gain=.65;}}
 return {duration,events,warnings};
}
