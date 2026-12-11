// Editable editorial draft, not an authoritative ranking.
import {OPENING_DURATION,CLOSING_DURATION} from '../scene/opening-sequence.js';
import {fitDuration} from './timing.js';
export const BRANDS=['Amazon Ergo','Muse Wonder','MiniMax','GLM','Kimi','Grok','腾讯混元 Hy','Qwen','Gemini','DeepSeek','GPT','Llama','Claude'];
const seeds=[
 ['年度开源新面孔奖','Amazon Ergo',"从云服务走向开放权重，为开发者带来新的模型选择。速度、成本与开放性，让这位新面孔值得期待。"],
 ['年度旗舰新势力奖','Muse Wonder',"Meta 重返旗舰模型竞争，为行业格局带来新的变量，也让我们对下一代智能体有了更多期待。"],
 ['年度多模态创新奖','MiniMax',"从文字到语音、图像和视频，让多模态不再只是单项能力，而是贯穿创作与交互的完整体验。"],
 ['年度代码与工程能力奖','GLM',"从代码理解到复杂工程任务，持续打磨开发者体验，让国产模型在实际软件开发中多了一份可靠选择。"],
 ['年度中文之光奖','Kimi',"面对中文长文、复杂资料和真实办公场景，把语言理解与信息处理变成用户能够感知的实用能力。"],
 ['年度幽默敢说奖','Grok',"鲜明的个性与幽默表达，让严肃的 AI 对话多了几分意外，以独特风格赢得了自己的舞台。"],
 ['年度稳步进取奖','腾讯混元 Hy',"持续推进模型、应用与生态建设，不靠单次热度定义自己，而以长期迭代积累竞争力。"],
 ['年度最佳开源生态奖','Qwen',"从不同尺寸的模型到开放部署和开发者工具，把开源做成了生态，让更多人能够使用和改造 AI。"],
 ['年度最强中小模型奖','Qwen',"让更小的模型承担更多实际任务，在模型能力与部署成本之间寻找新的平衡，让本地 AI 更具可行性。"],
 ['年度最大黑马奖','Gemini',"从多模态体验到推理与智能体应用，不断刷新我们对行业竞争格局的判断，成为年度黑马。"],
 ['年度性价比之王奖','DeepSeek',"让强模型与低成本不再是非此即彼的选择，改变了开发者对 AI 普及门槛的期待。"],
 ['年度开源先锋奖','DeepSeek',"开放模型权重与技术成果，让更多团队能够研究、部署和二次开发。开放带来的可能性值得肯定。"],
 ['年度最失望奖','GPT',"曾经定义行业期待的 GPT，依然拥有出色能力，却也承受着更高的用户预期。这个奖记录的是期待与体验之间的落差。"],
 ['年度时代的眼泪奖','Llama',"Llama 曾经让开放模型走进更多开发者的视野。当行业竞争迈向新阶段，先行者的贡献依然值得被记住。"],
 ['年度最佳综合性能奖','Claude',"从复杂推理、代码工程到长任务协作，Claude 在我们关注的多个场景中展现出均衡而稳定的表现。年度综合性能奖，献给这份兼顾能力与可靠性的答卷。"]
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
  const duration=auto?fitDuration(baseDuration,kind,id,assets,local=>baseOffset(baseDuration,local),kind==='opening'?0:1):baseDuration;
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
