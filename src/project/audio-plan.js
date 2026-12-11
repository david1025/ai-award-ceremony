import {resolveFrame} from './project.js';
import {voiceSlots} from './tts.js';
import {voiceWindows} from './timing.js';
export const TRACKS={music:'背景音乐',title:'奖项登场音效',winner:'获奖揭晓音效',reason:'理由登场音效'};
export const DEFAULT_MIX={music:.24,voice:.90,fx:.45,muted:false};
export function validateMix(value){
 const out={...DEFAULT_MIX};
 for(const k of ['music','voice','fx'])if(Number.isFinite(value?.[k]))out[k]=Math.max(0,Math.min(1,value[k]));
 if(typeof value?.muted==='boolean')out.muted=value.muted;
 return out;
}
export function stageOffset(segments,segment,local){
 if(segment.kind!=='award')return 0;
 let lo=0,hi=segment.duration;
 for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(resolveFrame(segments,segment.start+mid).local<local)lo=mid;else hi=mid;}
 return local===0?0:(lo+hi)/2;
}
// Asset lengths are source seconds. No time-stretch or automatic truncation of files.
export function buildAudioPlan({mode,segments,awardId,assets,sampleDuration=30}){
 if(!['full','opening','award'].includes(mode))return {duration:30,events:[],warnings:[]};
 const list=mode==='full'?segments:mode==='opening'?[{id:'opening',kind:'opening',start:0,duration:sampleDuration}]:[{id:awardId,kind:'award',start:0,duration:sampleDuration}];
 const duration=mode==='full'?segments.at(-1).end:sampleDuration,events=[],warnings=[];
 const length=id=>Number(assets[id]?.duration)||0;
 if(length('music')>0){const skip=assets.music?.name==='five-armies.ogg'&&length('music')>25?20:0;events.push({id:'music',track:'music',start:0,end:duration,loop:true,...(skip?{sourceStart:skip}:{})});}
 function event(id,track,start,limit){
  const len=length(id);if(len<=0)return;
  const end=Math.min(start+len,limit);
  if(end>start)events.push({id,track,start,end,loop:false});
  if(track==='voice'&&start+len>limit+.05)warnings.push({id,duration:len,available:limit-start});
 }
 for(const s of list){
  const end=s.start+s.duration,leadIn=mode==='full'&&s.start>0?1:0;
  const split=voiceSlots(s),hasSplit=split.some(id=>length(id)>0);
  const offset=local=>s.kind==='opening'?local*s.duration/37:mode==='full'?stageOffset(segments,s,local):local*sampleDuration/30;
  if(hasSplit){
   // Split voice clips take priority over legacy full-segment narration.
   const points=[s.start+leadIn,s.start+offset(8.1),s.start+offset(14.1),end];
   for(let i=0;i<split.length;i++)event(split[i],'voice',points[i],Math.min(points[i+1],end));
  }else event('voice:'+s.id,'voice',s.start+(s.kind==='opening'?offset(6):leadIn),end);
  if(s.kind==='award'){
   for(const [id,local] of [['title',0],['winner',8.1],['reason',14.1]]){
    const offset=(mode==='full'?stageOffset(segments,s,local):local*sampleDuration/30)+(id==='title'?leadIn:0);
    event(id,'fx',s.start+offset,end);
   }
  }
 }
 // Shared deterministic envelope metadata for preview and export.
 for(const e of events){if(e.track==='music'){e.fadeIn=.8;e.fadeOut=1.8;}if(e.track==='fx'){e.fadeIn=.02;e.fadeOut=.18;}}
 return {duration,events,warnings};
}
