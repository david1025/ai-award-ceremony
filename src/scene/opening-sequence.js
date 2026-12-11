// Original motion-title sequence. All motion is a pure function of time.
import {hatchState,OPENING_HATCH_START,HATCH_TIMING} from './reveal-motion.js';
export const OPENING_TITLE_START=16,OPENING_TITLE_END=21;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export const OPENING_DURATION=22;
export const INTRO_DURATION=4;
export const CLOSING_DURATION=38;
export const OPENING_CHAPTERS=[
 {id:'dark',start:0,end:3,name:'黑场渐亮'},
 {id:'lights',start:3,end:7,name:'舞台灯光亮起'},
 {id:'lift',start:7,end:12,name:'奖杯升起'},
 {id:'detail',start:12,end:16,name:'奖杯电影特写'},
 {id:'title',start:16,end:22,name:'盛典主标题',title:'2026 AI 大模型年度颁奖盛典',eyebrow:'0xAI / PRESENTS',sub:'AI MODEL AWARDS'}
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
 const alpha=chapter?.id==='title'?cardAlpha(t,OPENING_TITLE_START,OPENING_TITLE_END,0,1.05,.85):0;
 const u=chapter?clamp((t-active.start)/(active.end-active.start)):0;
 return {chapter:active,u,alpha,graphicTime:(active.start+active.end)/2,
  sweep:[3,7,12,16].reduce((v,b)=>Math.max(v,Math.exp(-Math.pow((t-b)/.48,2))),0),
  light:smooth((t-2)/5),reveal:t>=OPENING_HATCH_START+HATCH_TIMING.liftEnd-1e-9?1:hatchState(Math.max(0,t-OPENING_HATCH_START)).lift,dark:Math.max(1-smooth(t/3),smooth((t-21.65)/.35))};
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
 const span=kind==='intro'?INTRO_DURATION:kind==='rules'?10:20;
 if(kind==='intro'){
  return {alpha:cardAlpha(t,0,span,.35,.55,.55),dark:1-smooth(t/.45),graphicTime:span/2};
 }
 if(kind==='recap'){
  const index=Math.min(3,Math.floor(Math.max(0,t)/5)),start=index*5,end=start+5;
  const active=t>=start&&t<end;
  return {alpha:active?cardAlpha(t,start,end,index===0?0:1,.65,.65):0,graphicTime:start+2.5};
 }
 return {alpha:cardAlpha(t,0,span,0,.75,.8),graphicTime:span/2};
}
