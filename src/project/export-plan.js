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
