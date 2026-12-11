// Editable narration and estimated subtitle cues. No external TTS or speech recognition.
export const NARRATION_KEY='ai-awards-narration-v1';
export const DEFAULT_SETTINGS={auto:false,subtitles:false};
export function settings(value){return {auto:value?.auto===true,subtitles:value?.subtitles===true};}
export function scriptDefaults(segment){
 if(segment.kind==='award'){const a=segment.award;return {title:a.title,winner:'获奖者，'+a.winner+'。',reason:a.reason};}
 const texts={opening:'2026，AI 大模型年度颁奖盛典。',intro:'欢迎来到年度盛典。本次共设置十五个奖项。',recap:'这一年，我们关注推理与编程、多模态、开源生态和智能体应用。',rules:'本次评选是创作者的年度观察，纯娱乐向，并非官方排名。',closing:'感谢每一份探索。AI 的故事仍在继续，我们明年再见。'};
 return {text:texts[segment.id]||''};
}
export function validateNarration(value,segments){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('旁白配置无效');
 const out={};
 for(const [id,entry] of Object.entries(value)){
  const s=segments.find(x=>x.id===id);if(!s||!entry||typeof entry!=='object')throw Error('旁白片段无效');
  const fields=s.kind==='award'?['title','winner','reason']:['text'];out[id]={};
  for(const k of fields)if(Object.hasOwn(entry,k)){if(typeof entry[k]!=='string'||entry[k].length>1200)throw Error('旁白文字不能超过1200字');out[id][k]=entry[k];}
 }
 return out;
}
export function readNarration(segments){
 try{const raw=JSON.parse(localStorage.getItem(NARRATION_KEY)||'{}');return {scripts:validateNarration(raw.scripts||{},segments),settings:settings(raw.settings)};}
 catch{return {scripts:{},settings:{...DEFAULT_SETTINGS}};}
}
export function writeNarration(scripts,opts){localStorage.setItem(NARRATION_KEY,JSON.stringify({scripts,settings:opts}));}
export function scriptFor(segment,scripts){return {...scriptDefaults(segment),...scripts[segment.id]};}
export function splitCaption(text,max=32){
 const out=[];let line='';
 for(const c of Array.from(text.trim().replace(/\s+/g,' '))){
  line+=c;if(line.length>=max||(/[。！？；!?;]/.test(c)&&line.length>=12)){out.push(line);line='';}
 }
 if(line)out.push(line);return out;
}
export function makeCues(segment,script,offsetFor){
 const leadIn=segment.start>0?1:0;
 const sections=segment.kind==='award'?[
  [0,offsetFor(6.1),script.title],
  [offsetFor(8.1),offsetFor(12.1),script.winner],
  [offsetFor(14.1),offsetFor(29.2),script.reason]
 ]:[[0,segment.duration,script.text]];
 const cues=[];
 for(const [a,b,text] of sections){
  const chunks=splitCaption(text||''),weight=chunks.reduce((s,x)=>s+x.length,0);let t=a;
  for(const chunk of chunks){const end=t+(b-a)*chunk.length/weight;cues.push({start:segment.start+leadIn+t,end:segment.start+leadIn+end,text:chunk});t=end;}
 }
 return cues;
}
export function cueAt(cues,t){return cues.find(c=>t>=c.start&&t<c.end)?.text||'';}
const clamp01=x=>Math.max(0,Math.min(1,x));
const smooth01=x=>{x=clamp01(x);return x*x*(3-2*x);};
// One subtitle at a time: fade out, leave a short clean gap, then fade in.
export function captionPresentation(cues,t,fade=.22,gap=.35){
 for(let i=0;i<cues.length;i++){
  const cue=cues[i],duration=Math.max(.08,cue.end-cue.start);
  const delay=i===0?0:Math.min(gap,duration*.18);
  const start=cue.start+delay,end=cue.end;
  if(t<start||t>=end)continue;
  const available=Math.max(.08,end-start),fi=Math.min(fade,available*.22),fo=Math.min(fade,available*.22);
  const alpha=t<start+fi?smooth01((t-start)/fi):t>=end-fo?smooth01((end-t)/fo):1;
  return {current:cue,previous:null,currentAlpha:alpha,previousAlpha:0};
 }
 return {current:null,previous:null,currentAlpha:0,previousAlpha:0};
}
function stamp(t){const n=Math.max(0,Math.round(t*1000)),pad=(x,l=2)=>String(x).padStart(l,'0');return pad(Math.floor(n/3600000))+':'+pad(Math.floor(n/60000)%60)+':'+pad(Math.floor(n/1000)%60)+','+pad(n%1000,3);}
export function toSrt(cues){return cues.map((c,i)=>(i+1)+'\n'+stamp(c.start)+' --> '+stamp(c.end)+'\n'+c.text+'\n').join('\n');}
