// Original motion-title sequence. All motion is a pure function of time.
import {hatchState} from './reveal-motion.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export const OPENING_DURATION=37;
export const CLOSING_DURATION=38;
export const OPENING_CHAPTERS=[
 {id:'reveal',start:0,end:6,name:'奖杯首次亮相',eyebrow:'',title:'',sub:''},
 {id:'signal',start:6,end:9,name:'数学 · 厄尔多斯猜想',eyebrow:'0xAI  /  2026',title:'一道题，近八十年',sub:'平面单位距离猜想'},
 {id:'reason',start:10,end:12,name:'数学 · 反例',eyebrow:'01  /  MATHEMATICS',title:'模型找到了反例',sub:'数学家复核了论证'},
 {id:'vision',start:13,end:15,name:'医药 · 候选药',eyebrow:'02  /  DRUG DISCOVERY',title:'AI 辅助筛选候选药',sub:'从发现走向临床验证'},
 {id:'agents',start:16,end:18,name:'医药 · 二期数据',eyebrow:'02  /  CLINICAL RESEARCH',title:'二期临床数据公布',sub:'REC-4881'},
 {id:'craft',start:19,end:21.5,name:'数据分析 · 金属特写',eyebrow:'AI MONOLITH',title:'做分析，该用哪张表？',sub:'数据助手开始参与找表与查询'},
 {id:'hero',start:22.5,end:24.5,name:'荣耀登场 · 方尖碑',eyebrow:'',title:'',sub:''},
 {id:'honors',start:25.5,end:28.5,name:'年度观察',eyebrow:'2026 / THE YEAR IN AI',title:'哪些进步值得记住？',sub:''},
 {id:'title',start:29.5,end:37,name:'盛典主标题',eyebrow:'0xAI  /  PRESENTS',title:'AI 大模型年度颁奖盛典',sub:'AI MODEL AWARDS'}
];
function cardAlpha(t,start,end,delay=0,fadeIn=.7,fadeOut=.75){
 const visibleStart=start+delay,available=Math.max(.12,end-visibleStart);
 const fi=Math.min(fadeIn,available*.22),fo=Math.min(fadeOut,available*.22);
 if(t<visibleStart||t>=end)return 0;
 if(t<visibleStart+fi)return smooth((t-visibleStart)/fi);
 if(t>=end-fo)return smooth((end-t)/fo);
 return 1;
}
export function openingState(value){
 const t=OPENING_DURATION*clamp(value/OPENING_DURATION);
 const chapter=OPENING_CHAPTERS.find(c=>t>=c.start&&t<c.end);
 const next=OPENING_CHAPTERS.find(c=>c.start>t);
 const active=chapter||next||OPENING_CHAPTERS.at(-1);
 const alpha=chapter&&active.id!=='reveal'?cardAlpha(t,active.start,active.end,0,.9,.8):0;
 const u=chapter?clamp((t-active.start)/(active.end-active.start)):0;
 return {chapter:active,u,alpha,graphicTime:(active.start+active.end)/2,
  sweep:[3.4,6,10,13,16,19,22.5,25.5,29.5].reduce((v,b)=>Math.max(v,Math.exp(-Math.pow((t-b)/.22,2))),0),
  light:smooth((t-1.2)/3.5),reveal:hatchState(t).lift,dark:Math.max(1-smooth(t/.8),smooth((t-(OPENING_DURATION-1.5))/1.5))};
}
export const CLOSING_CHAPTERS=[
 {id:'winners-1',start:0,end:10,name:'年度获奖名单 · 上篇'},
 {id:'winners-2',start:11,end:21,name:'年度获奖名单 · 下篇'},
 {id:'thanks',start:22,end:29,name:'致敬探索'},
 {id:'farewell',start:30,end:38,name:'盛典谢幕'}
];
export function closingState(value){
 const t=CLOSING_DURATION*clamp(value/CLOSING_DURATION);
 const chapter=CLOSING_CHAPTERS.find(c=>t>=c.start&&t<c.end);
 const next=CLOSING_CHAPTERS.find(c=>c.start>t);
 const active=chapter||next||CLOSING_CHAPTERS.at(-1);
 const alpha=chapter?cardAlpha(t,active.start,active.end,0,.8,.85):0;
 return {chapter:active,alpha,graphicTime:(active.start+active.end)/2,dark:smooth((t-(CLOSING_DURATION-1.5))/1.5)};
}
// Fade through black at the ceremony handoff. Background appears first,
 // then the opening card fades in independently, with no overlapping title.
export function ceremonyEntrance(t){
 return {dark:1-smooth(t/2.4),alpha:smooth((t-1.2)/2.2)};
}
export function interludeState(kind,t){
 const span=kind==='intro'?25:kind==='rules'?10:20;
 if(kind==='intro'){
  const entrance=ceremonyEntrance(t);
  return {alpha:entrance.alpha*smooth((span-t)/1.1),dark:entrance.dark,graphicTime:span/2};
 }
 if(kind==='recap'){
  const index=Math.min(3,Math.floor(Math.max(0,t)/5)),start=index*5,end=start+5;
  const active=t>=start&&t<end;
  return {alpha:active?cardAlpha(t,start,end,index===0?0:1,.65,.65):0,graphicTime:start+2.5};
 }
 return {alpha:cardAlpha(t,0,span,0,.75,.8),graphicTime:span/2};
}
