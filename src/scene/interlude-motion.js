// Shared scene clock across consecutive interludes. Use global elapsed
// programme time, not normalized segment local time, so retiming is safe.
export function interludeMotionTime(segments,segment){
 if(!segment||!['intro','recap','rules'].includes(segment.kind))return segment?.local??0;
 const first=segments.find(s=>s.kind==='intro');
 return first?segment.start-first.start+segment.elapsed:segment.local;
}
