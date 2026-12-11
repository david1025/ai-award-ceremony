// Editable narration and estimated subtitle cues. No external TTS or speech recognition.
import {voiceWindows} from './timing.js';
import {ARCHIVED_NARRATION,defaultAwardNarration} from './project.js';
import {awardStory,SEGMENT_NARRATION} from './editorial.js';
export const NARRATION_KEY='ai-awards-narration-v1';
export const DEFAULT_SETTINGS={auto:false,subtitles:false};
export function settings(value){return {auto:value?.auto===true,subtitles:value?.subtitles===true};}
export function scriptDefaults(segment){
 if(segment.kind==='award'){
  const a=segment.award,story=awardStory(a);
  const lead={engineering:'同一道数据库优化题，边改边测，数百轮。',documents:'一句周五交初稿，能不能变成一格真正能改的截止日期？'};
  return {
   title:lead[story]||a.title,
   winner:lead[story]?a.winner+'。':'获奖者，'+(a.id==='a09'&&a.winner.includes('Qwen3.6-27B 与 Qwen3.5-35B-A3B')?'千问三点六，二十七 B；千问三点五，三十五 B，A 三 B':a.winner)+'。',
   reason:defaultAwardNarration(a)
  };
 }
 return {text:SEGMENT_NARRATION[segment.id]||''};
}
export function validateNarration(value,segments){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('旁白配置无效');
 const out={};
 for(const [id,entry] of Object.entries(value)){
  const s=segments.find(x=>x.id===id);if((!s&&!Object.hasOwn(ARCHIVED_NARRATION,id))||!entry||typeof entry!=='object')throw Error('旁白片段无效');
  const fields=s?.kind==='award'?['title','winner','reason']:['text'];out[id]={};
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
export function makeCues(segment,script,offsetFor,assets={}){
 const sections=voiceWindows(segment,offsetFor,assets).map(w=>[w.start,w.end,script[w.part]]);
 const cues=[];
 for(const [a,b,text] of sections){
  if(b<=a)continue;
  const chunks=splitCaption(text||''),weight=chunks.reduce((s,x)=>s+x.length,0);let t=a;
  for(const chunk of chunks){const end=t+(b-a)*chunk.length/weight;cues.push({start:segment.start+t,end:segment.start+end,text:chunk});t=end;}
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
