// Editable editorial draft, not an authoritative ranking.
import {OPENING_DURATION,INTRO_DURATION,CLOSING_DURATION} from '../scene/opening-sequence.js';
import {fitDuration} from './timing.js';
export const BRANDS=['Amazon Ergo','Muse Wonder','MiniMax','GLM','Kimi','Grok','腾讯混元 Hy','Qwen','Gemini','DeepSeek','GPT','Llama','Claude','Seedance'];
import {PREVIOUS_BRIEF_FIELDS,V052_BRIEF_FIELDS} from './production-brief.js';
import { AWARD_SCRIPTS, LEGACY_AWARD_SCRIPTS } from './editorial.js';

const awardsCatalog = AWARD_SCRIPTS.map(([title, winner, reason, narration, brand, model], index) => ({
 id: 'a' + String(index + 1).padStart(2, '0'),
 title, winner, reason, narration, brand, model,
 theme: index === 12 ? 'red' : index === 13 ? 'blue' : 'gold',
 duration: index === 14 ? 48 : index === 12 || index === 13 ? 24 : 22
}));
// Stable a01–a15 IDs are never renumbered. a16 enters immediately after a03.
awardsCatalog.splice(3,0,awardsCatalog.pop());
export const TOTAL=OPENING_DURATION+INTRO_DURATION+CLOSING_DURATION+awardsCatalog.reduce((seconds,award)=>seconds+award.duration,0);
export const ARCHIVED_NARRATION={recap:'年度回顾',rules:'评选说明'};
// Known winner names have a canonical brand. Explicit no-logo selection is
// respected; a custom winner name can still use a manually associated brand.
export function resolveAwardBrand(award){
 if(!award||award.brand==='')return '';
 const winner=String(award.winner||'').trim().toLowerCase();
 return BRANDS.find(b=>b.toLowerCase()===winner)||awardsCatalog.find(a=>a.winner.toLowerCase()===winner)?.brand||(BRANDS.includes(award.brand)?award.brand:'');
}
export function defaultAwards(){return awardsCatalog.map(({narration,...award})=>award);}

export function defaultAwardNarration(award) {
 const entry = awardsCatalog.find(item => item.id === award.id);
 if (entry?.title === award.title && entry.winner === award.winner && entry.reason === award.reason) {
  return entry.narration;
 }
 return award.reason;
}
export function validateAwards(data){
 const defaults=defaultAwards();
 if(!Array.isArray(data)||![defaults.length,defaults.length-1].includes(data.length))throw Error('奖项配置必须包含16项，或完整的历史15项');
 const seen=new Set();
 const validated=data.map(a=>{
  const d=defaults.find(x=>x.id===a?.id);
  if(!d||seen.has(d.id))throw Error('奖项编号无效或重复');
  seen.add(d.id);
  for(const [k,max] of [['title',36],['winner',36],['reason',240]])if(typeof a[k]!=='string'||!a[k].trim()||a[k].length>max)throw Error('奖项字段无效：'+k);
  if(!BRANDS.includes(a.brand)&&a.brand!=='')throw Error('Logo 绑定无效');
  if(!['gold','blue','red','white'].includes(a.theme))throw Error('灯光主题无效');
  return {...d,title:a.title.trim(),winner:a.winner.trim(),reason:a.reason.trim(),brand:resolveAwardBrand(a),theme:a.theme,model:a.winner.trim()===d.winner?d.model:''};
 });
 if(validated.length===defaults.length-1){if(seen.has('a16')||!defaults.filter(a=>a.id!=='a16').every(a=>seen.has(a.id)))throw Error('历史奖项配置不完整');const pos=validated.findIndex(a=>a.id==='a03');validated.splice(pos+1,0,defaults.find(a=>a.id==='a16'));}
 return validated;
}
export function timeline(awards,{auto=false,assets={}}={}){
 let time=0;const segments=[];
 const add=(id,kind,label,baseDuration,award=null)=>{
  const duration=auto?fitDuration(baseDuration,kind,id,assets,local=>baseOffset(baseDuration,local),kind==='opening'?0:1):baseDuration;
  segments.push({id,kind,label,start:time,end:time+duration,duration,baseDuration,award});time+=duration;
 };
 add('opening','opening','电影开场',OPENING_DURATION);
 add('intro','intro','评选视角',INTRO_DURATION);
 for(const a of awards)add(a.id,'award',a.title+' · '+a.winner,a.duration,a);
 add('closing','closing','盛典闭幕',CLOSING_DURATION);
 if(!auto&&time!==TOTAL)throw Error('时间轴总长度不正确');
 return segments;
}
// Continuous-speed retiming through the extended finale reveal.
function finaleTime(t){
 const first=t<20,a=first?0:20,b=first?20:48,y0=first?0:17,y1=first?17:30;
 const m0=first?.85:.60,m1=first?.60:13/28,h=b-a,v=(t-a)/h;
 return (2*v*v*v-3*v*v+1)*y0+(v*v*v-2*v*v+v)*h*m0+(-2*v*v*v+3*v*v)*y1+(v*v*v-v*v)*h*m1;
}
export function baseOffset(base,local){
 if(base!==48)return local*base/30;
 let lo=0,hi=base;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(finaleTime(m)<local)lo=m;else hi=m;}return (lo+hi)/2;
}
export function resolveFrame(segments,t){
 const value=Math.max(0,Math.min(segments.at(-1).end,Number.isFinite(t)?t:0));
 const seg=segments.find(s=>value<s.end)||segments.at(-1);
 const elapsed=value-seg.start;
 // 30s template is normalized for standard awards; the finale deliberately
 // holds longer on the reveal without slowing every camera move.
 const base=seg.baseDuration||seg.duration,normalized=elapsed*base/seg.duration;
 const local=seg.kind==='award'?(base===48?finaleTime(normalized):normalized*30/base):normalized;
 return {...seg,elapsed,local};
}
export const clock=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0');

export function refreshAwardReasons(awards){const defaults=defaultAwards();return awards.map(a=>{const d=defaults.find(x=>x.id===a.id&&x.title===a.title&&x.winner===a.winner);return d?{...a,reason:d.reason}:a;});}

// Explicit migration: replace only fields which still match the legacy defaults.
export function applyProductionBrief(awards){
 return awards.map(a=>{
  const d=defaultAwards().find(x=>x.id===a.id),old=LEGACY_AWARD_SCRIPTS[Number(a.id.slice(1))-1];
  if(!d||!old)return a;
  const next={...a};
  for(const [key,index] of [['title',0],['winner',1],['reason',2]])if(a[key]===old[index]||a[key]===PREVIOUS_BRIEF_FIELDS[a.id]?.[key]||a[key]===V052_BRIEF_FIELDS[a.id]?.[key])next[key]=d[key];
  if(next.winner===d.winner)next.model=d.model;
  next.brand=resolveAwardBrand(next);
  return ['title','winner','reason','brand','model'].some(k=>next[k]!==a[k])?next:a;
 });
}
