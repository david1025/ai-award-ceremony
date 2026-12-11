// Original motion-title sequence. All motion is a pure function of time.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export const OPENING_CHAPTERS=[
 {id:'signal',start:0,end:5,name:'序章 · 智能初现',eyebrow:'0xAI  /  PRESENTS',title:'每一次突破',sub:'都在重塑可能'},
 {id:'reason',start:5,end:7,name:'时代脉搏 · 推理',eyebrow:'01  /  REASONING',title:'推理与编程',sub:'REASONING & CODE'},
 {id:'vision',start:7,end:9,name:'时代脉搏 · 多模态',eyebrow:'02  /  MULTIMODAL',title:'多模态',sub:'BEYOND WORDS'},
 {id:'agents',start:9,end:11,name:'时代脉搏 · 智能体',eyebrow:'03  /  AGENTS & OPENNESS',title:'智能体与开源',sub:'AGENTS & OPENNESS'},
 {id:'craft',start:11,end:17,name:'荣耀铸造 · 金属特写',eyebrow:'AI MONOLITH',title:'以探索，致敬突破',sub:'THE SYMBOL OF EXCELLENCE'},
 {id:'hero',start:17,end:20,name:'荣耀登场 · 方尖碑',eyebrow:'',title:'',sub:''},
 {id:'honors',start:20,end:23,name:'十五项年度荣誉',eyebrow:'2026 / THE YEAR IN AI',title:'15 项年度荣誉',sub:'15 ANNUAL AWARDS'},
 {id:'title',start:23,end:30,name:'盛典主标题',eyebrow:'0xAI  /  PRESENTS',title:'AI 大模型年度颁奖盛典',sub:'AI MODEL AWARDS'}
];
export function openingState(t){
 t=30*clamp(t/30);
 const chapter=OPENING_CHAPTERS.find(c=>t<c.end)||OPENING_CHAPTERS.at(-1),u=clamp((t-chapter.start)/(chapter.end-chapter.start));
 const fade=chapter.end-chapter.start===2?.32:chapter.id==='title'?.85:.75;
 const alpha=smooth((t-chapter.start)/fade)*(chapter.id==='title'?smooth((chapter.end-t)/.65):1);
 return {chapter,u,alpha,graphicTime:(chapter.start+chapter.end)/2,
  // Brief luminous sweeps are not black-frame cuts.
  sweep:[5,7,9,11,17,23].reduce((v,b)=>Math.max(v,Math.exp(-Math.pow((t-b)/.22,2))),0),
  light:smooth((t-10.3)/6.7),dark:Math.max(1-smooth(t/.8),smooth((t-29.4)/.6))};
}

export const CLOSING_CHAPTERS=[
 {id:'winners-1',start:0,end:10,name:'年度获奖名单 · 上篇'},
 {id:'winners-2',start:10,end:20,name:'年度获奖名单 · 下篇'},
 {id:'thanks',start:20,end:27,name:'致敬探索'},
 {id:'farewell',start:27,end:35,name:'盛典谢幕'}
];
export function closingState(t){
 t=35*clamp(t/35);
 const chapter=CLOSING_CHAPTERS.find(c=>t<c.end)||CLOSING_CHAPTERS.at(-1);
 const alpha=smooth((t-chapter.start)/.85)*(chapter.id==='farewell'?smooth((chapter.end-t)/.85):1);
 return {chapter,alpha,graphicTime:(chapter.start+chapter.end)/2,dark:smooth((t-33.5)/1.5)};
}
// Program interludes share the same smooth title envelope. Only foreground
// graphics fade, leaving the continuous set visible behind them.
export function interludeState(kind,t){
 const span=kind==='intro'?25:kind==='rules'?10:5;
 const start=kind==='recap'?Math.min(3,Math.floor(Math.max(0,t)/5))*5:0;
 const end=start+span;
 return {alpha:smooth((t-start)/.65),graphicTime:start+span/2};
}
