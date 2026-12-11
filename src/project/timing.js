import {H3_ID,H3_SECONDS} from './h3-sample.js';
// Shared timing contract for audio, subtitles and visual retiming.
// Retained export for compatibility: opening has no spoken track.
export const OPENING_VOICE_START=22;
export const WINNER_CUE=8.1;
export const REASON_VOICE_CUE=14.1;
export const ENGINEERING_PLAQUE_CUT=11.5;
export const AWARD_VOICE_POINTS=[0,WINNER_CUE,REASON_VOICE_CUE,30];
export const FINALE_REPORT_START=13;
// A short or stale voice take must never erase the documentary scene.
export const INTRODUCTION_MIN_END=24.5;
export function introductionEnd(spokenEnd=INTRODUCTION_MIN_END,finale=false){
 const end=Math.max(INTRODUCTION_MIN_END,Number.isFinite(spokenEnd)?spokenEnd:INTRODUCTION_MIN_END);
 return finale?finaleCitationEnd(end):Math.min(30,end);
}
export function finaleCitationEnd(spokenEnd=24.5){
 return Math.max(23.3,Math.min(27,spokenEnd));
}
export const clipLength=(assets,id)=>Math.max(0,Number(assets[id]?.duration)||0);
export function requiredAwardDuration(id,base,assets,leadIn=1){
 const parts=['title','winner','reason'].map(p=>clipLength(assets,'voice:'+id+':'+p));
 if(!parts.some(Boolean))return Math.max(base,Math.ceil(clipLength(assets,'voice:'+id)+leadIn));
 // Uniformly slow the existing camera/card template. The finale's nonlinear
 // reveal is handled by measuring its actual normalized phase boundaries.
 return Math.max(base,Math.ceil(parts[0]+leadIn),Math.ceil(parts[1]),Math.ceil(parts[2]));
}
// The local official sample plays before the split citation voice; legacy one-file narration is never interrupted.
export function h3VoiceStart(id,assets,offset){return id==='a03'&&clipLength(assets,H3_ID)>0?Math.max(offset(REASON_VOICE_CUE),offset(13)+H3_SECONDS):offset(REASON_VOICE_CUE);}
export function fitDuration(base,kind,id,assets,offset,leadIn=1){
 if(kind==='opening')return base;
 if(kind!=='award')return Math.max(base,Math.ceil(clipLength(assets,'voice:'+id)+leadIn));
 const lengths=['title','winner','reason'].map(p=>clipLength(assets,'voice:'+id+':'+p));
 if(!lengths.some(Boolean)){
  const legacyLength=clipLength(assets,'voice:'+id);
  if(!legacyLength)return base;
  // Legacy single-file narration also needs to finish before the citation
  // fade and camera return, rather than consuming the entire award segment.
  return Math.max(base,Math.ceil((legacyLength+leadIn)*base/Math.max(.1,offset(24.85))));
 }
 const a=offset(WINNER_CUE),b=offset(REASON_VOICE_CUE),reasonDeadline=offset(24.85);
 // Leave the final 4.5 template seconds for the citation to clear and the
 // trophy to return to centre. The reason voice must finish by local 24.85;
 // the visual card then holds briefly before fading away.
 const reasonWindow=Math.max(.1,reasonDeadline-b);
 const sampleFit=id==='a03'&&clipLength(assets,H3_ID)>0?Math.ceil((lengths[2]+H3_SECONDS)*base/Math.max(.1,reasonDeadline-offset(13))):base;
 return Math.max(base,sampleFit,Math.ceil((lengths[0]+leadIn+.25)*base/a),Math.ceil((lengths[1]+.25)*base/(b-a)),Math.ceil(lengths[2]*base/reasonWindow));
}
export function voiceWindows(segment,offset,assets={}){
 if(segment.kind==='opening')return [];
 const lead=segment.start>0?1:0;
 const end=segment.duration;
 const windows=segment.kind==='award'?[
 {part:'title',id:'voice:'+segment.id+':title',start:lead,end:offset(WINNER_CUE)},
 {part:'winner',id:'voice:'+segment.id+':winner',start:offset(WINNER_CUE),end:segment.id==='a03'&&clipLength(assets,H3_ID)>0?Math.min(offset(REASON_VOICE_CUE),offset(13)):offset(REASON_VOICE_CUE)},
 {part:'reason',id:'voice:'+segment.id+':reason',start:h3VoiceStart(segment.id,assets,offset),end}
 ]:[{part:'text',id:'voice:'+segment.id,start:lead,end}];
 return windows.map(w=>({...w,end:Math.min(w.end,clipLength(assets,w.id)>0?w.start+clipLength(assets,w.id):w.end)}));
}

function speechPauses(buffer,minDuration){
 const samples=buffer.getChannelData(0);
 const blockSize=Math.max(1,Math.round(buffer.sampleRate*.01)),levels=[];
 let peak=0;
 for(let start=0;start<samples.length;start+=blockSize){
  let sum=0;
  const end=Math.min(samples.length,start+blockSize);
  for(let i=start;i<end;i++)sum+=samples[i]*samples[i];
  const level=Math.sqrt(sum/(end-start));
  peak=Math.max(peak,level);
  levels.push(level);
 }
 if(peak<.003)return [];
 const quietLevel=Math.max(.003,peak*.085),pauses=[];
 const minimumBlocks=Math.ceil(minDuration*buffer.sampleRate/blockSize);
 let quietStart=-1;
 for(const [i,level] of levels.entries()){
  if(level<quietLevel){
   if(quietStart<0)quietStart=i;
  }else if(quietStart>=0){
   if(i-quietStart>=minimumBlocks&&quietStart>0)pauses.push({start:quietStart/levels.length,end:i/levels.length});
   quietStart=-1;
  }
 }
 return pauses;
}

export function engineeringSpeechMarks(buffer){
 if(!buffer||buffer.duration<1||buffer.duration>12)return null;
 const pauses=speechPauses(buffer,.1).map(({end})=>end);
 // Match the two commas in the default GLM lead-in.
 const testPhrase=pauses.filter(at=>at>=.25&&at<=.58).sort((a,b)=>Math.abs(a-.40)-Math.abs(b-.40))[0];
 const count=pauses.filter(at=>at>=Math.max(.53,testPhrase+.13)&&at<=.88).sort((a,b)=>Math.abs(a-.71)-Math.abs(b-.71))[0];
 if(!testPhrase||!count)return null;
 return {modify:testPhrase+(count-testPhrase)*.17,test:testPhrase+(count-testPhrase)*.64,count};
}

export function finaleSpeechCuts(buffer){
 const expected=[.34,.60];
 if(!buffer||buffer.duration<3||buffer.duration>90)return expected;
 const pauses=speechPauses(buffer,.22).map(({start,end})=>({
  at:start+(end-start)*.65,hold:end-start
 }));
 // Prefer sentence breaks around the two expected transitions. Allow a
 // short picture lead before the voice begins the next sentence.
 return expected.map(fraction=>{
  const score=p=>Math.abs(p.at-fraction)-p.hold*.6;
  const pause=pauses.filter(p=>Math.abs(p.at-fraction)<=.10).sort((a,b)=>score(a)-score(b))[0];
  return pause?.at??fraction;
 });
}

// Fit the spoken marks into the picture edit, with a paced estimate for
// previewing the default script before recording.
export function engineeringBeats(duration,leadIn,voiceDuration,marks){
 const scale=30/duration;
 const start=leadIn*scale;
 const end=Math.min(start+(voiceDuration||3.9)*scale,WINNER_CUE);
 const at=fraction=>start+(end-start)*fraction;
 return {modify:Math.min(at(marks?.modify??.40),3.25),test:Math.min(at(marks?.test??.54),4.2),count:Math.min(at(marks?.count??.71),5.35)};
}
