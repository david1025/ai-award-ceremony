// Shared timing contract for audio, subtitles and visual retiming.
export const OPENING_VOICE_START=6;
export const AWARD_VOICE_POINTS=[0,8.1,14.1,30];
export const clipLength=(assets,id)=>Math.max(0,Number(assets[id]?.duration)||0);
export function requiredAwardDuration(id,base,assets,leadIn=1){
 const parts=['title','winner','reason'].map(p=>clipLength(assets,'voice:'+id+':'+p));
 if(!parts.some(Boolean))return Math.max(base,Math.ceil(clipLength(assets,'voice:'+id)+leadIn));
 // Uniformly slow the existing camera/card template. The finale's nonlinear
 // reveal is handled by measuring its actual normalized phase boundaries.
 return Math.max(base,Math.ceil(parts[0]+leadIn),Math.ceil(parts[1]),Math.ceil(parts[2]));
}
export function fitDuration(base,kind,id,assets,offset,leadIn=1){
 if(kind!=='award')return Math.max(base,Math.ceil(kind==='opening'?clipLength(assets,'voice:'+id)*base/(base-OPENING_VOICE_START):clipLength(assets,'voice:'+id)+leadIn));
 const lengths=['title','winner','reason'].map(p=>clipLength(assets,'voice:'+id+':'+p));
 if(!lengths.some(Boolean)){
  const legacyLength=clipLength(assets,'voice:'+id);
  if(!legacyLength)return base;
  // Legacy single-file narration also needs to finish before the citation
  // fade and camera return, rather than consuming the entire award segment.
  return Math.max(base,Math.ceil((legacyLength+leadIn)*base/Math.max(.1,offset(24.85))));
 }
 const a=offset(8.1),b=offset(14.1),reasonDeadline=offset(24.85);
 // Leave the final 4.5 template seconds for the citation to clear and the
 // trophy to return to centre. The reason voice must finish by local 24.85;
 // the visual card then holds briefly before fading away.
 const reasonWindow=Math.max(.1,reasonDeadline-b);
 return Math.max(base,Math.ceil((lengths[0]+leadIn+.25)*base/a),Math.ceil((lengths[1]+.25)*base/(b-a)),Math.ceil(lengths[2]*base/reasonWindow));
}
export function voiceWindows(segment,offset,assets={}){
 const lead=segment.kind==='opening'?offset(6):segment.start>0?1:0;
 const end=segment.duration;
 const windows=segment.kind==='award'?[
 {part:'title',id:'voice:'+segment.id+':title',start:lead,end:offset(8.1)},
 {part:'winner',id:'voice:'+segment.id+':winner',start:offset(8.1),end:offset(14.1)},
 {part:'reason',id:'voice:'+segment.id+':reason',start:offset(14.1),end}
 ]:[{part:'text',id:'voice:'+segment.id,start:lead,end}];
 return windows.map(w=>({...w,end:Math.min(w.end,clipLength(assets,w.id)>0?w.start+clipLength(assets,w.id):w.end)}));
}
