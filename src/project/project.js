// Editable editorial draft, not an authoritative ranking.
import {OPENING_DURATION,CLOSING_DURATION} from '../scene/opening-sequence.js';
export const BRANDS=['Amazon Ergo','Muse Wonder','MiniMax','GLM','Kimi','Grok','腾讯混元 Hy','Qwen','Gemini','DeepSeek','GPT','Llama','Claude'];
const seeds=[
 ['年度开源新面孔奖','Amazon Ergo','开源世界的新面孔与技术探索'],
 ['年度旗舰新势力奖','Muse Wonder','旗舰模型竞争中的新选择'],
 ['年度多模态创新奖','MiniMax','文字、声音、图像与视频的融合'],
 ['年度代码与工程能力奖','GLM','代码生成、工程理解与复杂开发任务'],
 ['年度中文之光奖','Kimi','中文语境与复杂信息处理'],
 ['年度幽默敢说奖','Grok','不拘一格的对话风格'],
 ['年度稳步进取奖','腾讯混元 Hy','持续迭代与产品打磨'],
 ['年度最佳开源生态奖','Qwen','模型、开发者与部署生态'],
 ['年度最强中小模型奖','Qwen','小体量与灵活部署'],
 ['年度最大黑马奖','Gemini','年度竞争格局中的突出变化'],
 ['年度性价比之王奖','DeepSeek','能力与使用成本的平衡'],
 ['年度开源先锋奖','DeepSeek','开放研究、使用与部署'],
 ['年度最失望奖','GPT','用户预期与实际体验的落差'],
 ['年度时代的眼泪奖','Llama','曾经推动开源模型发展的代表'],
 ['年度最佳综合性能奖','Claude','综合能力、复杂任务与稳定表现']
];
export const TOTAL=490;
// Known winner names have a canonical brand. Explicit no-logo selection is
// respected; a custom winner name can still use a manually associated brand.
export function resolveAwardBrand(award){
 if(!award||award.brand==='')return '';
 const winner=String(award.winner||'').trim().toLowerCase();
 return BRANDS.find(b=>b.toLowerCase()===winner)|| (BRANDS.includes(award.brand)?award.brand:'');
}
export function defaultAwards(){return seeds.map(([title,winner,reason],i)=>({id:'a'+String(i+1).padStart(2,'0'),title,winner,reason,brand:winner,theme:i<12?'gold':i===12?'red':i===13?'blue':'gold',duration:i<12?22:i<14?24:48}));}
export function validateAwards(data){
 const defaults=defaultAwards();
 if(!Array.isArray(data)||data.length!==15)throw Error('奖项配置必须包含15项');
 const seen=new Set();
 return data.map(a=>{
  const d=defaults.find(x=>x.id===a?.id);
  if(!d||seen.has(d.id))throw Error('奖项编号无效或重复');
  seen.add(d.id);
  for(const [k,max] of [['title',36],['winner',36],['reason',240]])if(typeof a[k]!=='string'||!a[k].trim()||a[k].length>max)throw Error('奖项字段无效：'+k);
  if(!BRANDS.includes(a.brand)&&a.brand!=='')throw Error('Logo 绑定无效');
  if(!['gold','blue','red','white'].includes(a.theme))throw Error('灯光主题无效');
  return {...d,title:a.title.trim(),winner:a.winner.trim(),reason:a.reason.trim(),brand:resolveAwardBrand(a),theme:a.theme};
 });
}
export function timeline(awards,{auto=false,assets={}}={}){
 let time=0;const segments=[];
 const add=(id,kind,label,baseDuration,award=null)=>{
  const voice=Number(assets['voice:'+id]?.duration)||0;
  const duration=auto?Math.max(baseDuration,Math.ceil(voice+1)):baseDuration;
  segments.push({id,kind,label,start:time,end:time+duration,duration,baseDuration,award});time+=duration;
 };
 add('opening','opening','电影开场',OPENING_DURATION);
 add('intro','intro','盛典正式开幕',25);
 add('recap','recap','年度回顾',20);
 add('rules','rules','评选说明',10);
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
