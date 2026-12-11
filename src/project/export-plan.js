export const FPS=[30,60];
export function exportSpec(seconds,fps=60,bitrate=16000000){
 if(!FPS.includes(fps)||!Number.isFinite(seconds)||seconds<=0||!Number.isFinite(bitrate)||bitrate<=0)throw Error('导出参数无效');
 const frames=Math.ceil(seconds*fps-1e-8),duration=frames/fps;
 return {fps,frames,duration,bitrate,estimatedBytes:Math.ceil(duration*(bitrate+192000)/8)};
}
export function frameTime(index,fps){return index/fps;}
export function slicePlan(plan,seconds){
 return {...plan,duration:seconds,events:plan.events.filter(e=>e.start<seconds).map(e=>({...e,end:Math.min(e.end,seconds)}))};
}

 // Retain original envelope boundaries and source offsets when cutting a
 // chapter out of the full programme, including ongoing looping music.
export function rangePlan(plan,start,seconds){
 if(!Number.isFinite(start)||start<0||!Number.isFinite(seconds)||seconds<=0)throw Error('无效导出范围');
 return {...plan,duration:seconds,events:plan.events.filter(e=>e.end>start&&e.start<start+seconds).map(e=>{
  const a=Math.max(start,e.start),b=Math.min(start+seconds,e.end);
  const result={...e,start:a-start,end:b-start,envelopeStart:e.start-start,envelopeEnd:e.end-start,sourceElapsed:(e.sourceElapsed||0)+a-e.start};
  if(e.gainPoints)result.gainPoints=e.gainPoints.map(([time,gain])=>[time-start,gain]);
  return result;
 })};
}
export function chapterJobs(segments,scope,chapterId){
 const list=scope==='batch-awards'?segments.filter(s=>s.kind==='award'):scope==='batch-chapters'?segments:scope==='chapter'?segments.filter(s=>s.id===chapterId):[];
 return list.map(s=>({id:s.id,label:s.label,start:s.start,length:s.duration}));
}
export function safeFilename(value){return String(value).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/[. ]+$/g,'').slice(0,80)||'chapter';}
export function remainingSeconds(done,total,elapsed){return done>0&&done<total&&elapsed>=2?Math.max(0,(total-done)*elapsed/done):null;}
