import {resolveFrame} from './project.js';
import {voiceSlots} from './tts.js';
import {voiceWindows} from './timing.js';
export const TRACKS={music:'通用背景音乐（备用）','music:opening':'片头配乐','music:intro':'开幕配乐','music:recap':'年度回顾与规则配乐','music:award':'普通奖项配乐','music:finale':'压轴奖项配乐','music:closing':'谢幕配乐',title:'奖项登场音效',winner:'获奖揭晓音效',reason:'理由登场音效','fx:hatch':'机械光圈开启','fx:lift':'奖杯升起','fx:suspense':'揭晓前鼓点','fx:applause':'揭晓后掌声'};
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
 const list=mode==='full'?segments:mode==='opening'?[{id:'opening',kind:'opening',start:0,duration:sampleDuration}]:[{id:awardId,kind:'award',start:0,duration:sampleDuration}];
 const duration=mode==='full'?segments.at(-1).end:sampleDuration,events=[],warnings=[];
 const length=id=>Number(assets[id]?.duration)||0;
 // Group consecutive scenes using the same track so music never restarts at each award.
 const groups=[];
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
  const offset=local=>s.kind==='opening'?local*s.duration/37:mode==='full'?stageOffset(segments,s,local):local*sampleDuration/30;
  if(hasSplit){
   // Split voice clips take priority over legacy full-segment narration.
   const points=[s.start+leadIn,s.start+offset(8.1),s.start+offset(14.1),end];
   for(let i=0;i<split.length;i++)event(split[i],'voice',points[i],Math.min(points[i+1],end));
  }else event('voice:'+s.id,'voice',s.start+(s.kind==='opening'?offset(6):leadIn),end);
  if(s.kind==='opening'){
   event('fx:hatch','fx',s.start+offset(.55),s.start+offset(2.25));
   event('fx:lift','fx',s.start+offset(2.25),s.start+offset(4.7));
  }
  if(s.kind==='award'){
   event('fx:suspense','fx',s.start+offset(5.7),s.start+offset(8.1));
   event('fx:applause','fx',s.start+offset(10.6),Math.min(end,s.start+offset(14.1)));
   for(const [id,local] of [['title',0],['winner',8.32],['reason',13.05]]){
    const offset=(mode==='full'?stageOffset(segments,s,local):local*sampleDuration/30)+(id==='title'?leadIn:0);
    event(id,'fx',s.start+offset,end);
   }
  }
 }
 // Shared deterministic envelope metadata for preview and export.
 for(const e of events){if(e.track==='music'){e.fadeIn??=.8;e.fadeOut??=1.8;}if(e.track==='fx'){e.fadeIn=.02;e.fadeOut=.18;if(e.id==='fx:applause')e.gain=.34;else if(e.id==='fx:suspense')e.gain=.65;}}
 return {duration,events,warnings};
}
