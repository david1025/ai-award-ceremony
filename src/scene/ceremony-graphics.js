import {awardEvidence} from '../project/production-brief.js';
import {drawEvidence,drawOpeningExhibit} from './production-visuals.js';
// Deterministic opening and award packaging, drawn into the recorded canvas.
import {openingState,closingState,OPENING_DURATION,CLOSING_DURATION} from './opening-sequence.js';
import {engineeringBeats,ENGINEERING_PLAQUE_CUT,FINALE_REPORT_START,WINNER_CUE} from '../project/timing.js';
export const SAMPLE={title:'年度最佳综合性能奖',winner:'Claude',reason:'综合能力、复杂任务与稳定表现'};
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const AWARD_TIMING=Object.freeze({reveal:7,revealEnd:8.9,reason:13,end:30});
export const CINEMA_LOGO_START=8.75;
export function awardPhase(t){return t<7?'title':t<13?'winner':'reason';}
const fadeEase=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
// One continuous visual envelope per content card, including every citation page.
// Opacity is applied to the completed texture in WebGL, not to its individual
// shapes. This keeps text sharp and avoids expensive texture uploads on fades.
function cardAlpha(t,start,end,delay=0,fadeIn=.8,fadeOut=.9){
 const visibleStart=start+delay,available=Math.max(.12,end-visibleStart);
 const fi=Math.min(fadeIn,available*.22),fo=Math.min(fadeOut,available*.22);
 if(t<visibleStart||t>=end)return 0;
 if(t<visibleStart+fi)return fadeEase((t-visibleStart)/fi);
 if(t>=end-fo)return fadeEase((end-t)/fo);
 return 1;
}
export function awardPresentation(t,count=1,citationEnd=30,story=null){
 const phase=awardPhase(t),endOfCitation=Math.max(13.25,Math.min(30,citationEnd));
 const index=phase==='reason'?reasonPageIndex(t,count,endOfCitation):0;
 const span=phase==='reason'?(endOfCitation-13)/count:phase==='title'?7:story==='engineering'?ENGINEERING_PLAQUE_CUT-7:6;
 const start=phase==='title'?0:phase==='winner'?7:13;
 const end=phase==='reason'?endOfCitation:start+span;
 // The citation remains one continuous card while its body paginates. The
 // final fade is driven by the actual end of the spoken reason, not a fixed
 // 30-second deadline.
 const gap=phase==='winner'?WINNER_CUE-7:0;
 const fadeIn=phase==='winner'?(story==='tribute'?.48:.22):phase==='reason'?.45:.65;
 const fadeOut=phase==='winner'?.24:phase==='title'?.9:.72;
 const alpha=cardAlpha(t,start,end,gap,fadeIn,fadeOut);
 return {phase,index,alpha,winnerVisible:phase==='winner'&&alpha>.01,reasonVisible:phase==='reason'&&alpha>.01};
}
export const CINEMA_REASON_LAYOUT=Object.freeze({
 left:40,right:420,centerX:230,maxWidth:380,fontSize:24,maxRows:4,lineHeight:36,centerY:300
});
export function cinemaReasonLayout(lineCount=1){
 const rows=Math.max(1,Math.min(CINEMA_REASON_LAYOUT.maxRows,lineCount));
 return {...CINEMA_REASON_LAYOUT,rows,y:CINEMA_REASON_LAYOUT.centerY-(rows-1)*CINEMA_REASON_LAYOUT.lineHeight/2};
}
export function reasonPages(c,value,maxWidth=780,size=29,maxRows=6){
 const lines=wrapReason(c,value.replace(/\s+/g,' ').trim(),maxWidth,size);
 const pages=[];for(let i=0;i<lines.length;i+=maxRows)pages.push(lines.slice(i,i+maxRows));
 return pages.length?pages:[['']];
}
export function reasonPageIndex(t,count,citationEnd=30){
 const span=Math.max(.01,(citationEnd-13)/Math.max(1,count));
 return Math.max(0,Math.min(count-1,Math.floor((t-13)/span)));
}
// Stable representative frame for each card; its opacity is animated separately.
export function awardGraphicTime(t,count=1,citationEnd=30){
 const phase=awardPhase(t),index=phase==='reason'?reasonPageIndex(t,count,citationEnd):0;
 const span=phase==='reason'?(citationEnd-13)/count:phase==='title'?7:6;
 const start=phase==='title'?0:phase==='winner'?7:13+span*index;
 const gap=phase==='title'?0:Math.min(.25,span*.12);
 return start+gap+(span-gap)/2;
}

// Single uninterrupted C1-continuous camera move per award.
const CAMERA_KEYS=[
 {t:0,p:[0,5.6,21],q:[0,3.4,-2]},
 {t:5,p:[-1.2,4.5,15.5],q:[0,3.05,-1]},
 {t:7,p:[-1.1,3.4,10.8],q:[.85,2.5,0]},
 {t:13,p:[.2,3.15,8.1],q:[1.55,2.35,0]},
 {t:17,p:[.6,3.1,7.6],q:[.8,2.35,0]},
 {t:22,p:[.9,3.2,8.2],q:[.2,2.55,0]},
 {t:30,p:[1.3,3.6,10.2],q:[0,2.65,0]}
];
function interpolatePath(t,field,k=CAMERA_KEYS){
 const i=Math.min(k.length-2,Math.max(0,k.findIndex(x=>x.t>t)-1));
 const index=t>=30?k.length-2:i,a=k[index],b=k[index+1],dt=b.t-a.t,v=clamp((t-a.t)/dt);
 const slope=(i,d)=>{if(i===0||i===k.length-1)return 0;return (k[i+1][field][d]-k[i-1][field][d])/(k[i+1].t-k[i-1].t);};
 return a[field].map((x,d)=>(2*v*v*v-3*v*v+1)*x+(v*v*v-2*v*v+v)*dt*slope(index,d)+(-2*v*v*v+3*v*v)*b[field][d]+(v*v*v-v*v)*dt*slope(index+1,d));
}
export function awardShot(t){
 t=30*clamp(t/30);
 return {name:({title:'奖项登场',winner:'获奖者揭晓',reason:'获奖理由'})[awardPhase(t)],
 position:interpolatePath(t,'p'),target:interpolatePath(t,'q'),rotation:.28*Math.sin(t/30*Math.PI)-.10*Math.sin(t/15*Math.PI)};
}
export function fitTextSize(c,value,maxWidth,size,minSize=18,weight='600'){
 const font=()=>weight+' '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
 c.font=font();while(c.measureText(value||'').width>maxWidth&&size>minSize){size=Math.max(minSize,size-2);c.font=font();}
 return size;
}
function text(c,value,x,y,max,size,color,weight='600',minSize=18){
 c.textAlign='center';c.fillStyle=color;
 size=fitTextSize(c,value,max,size,minSize,weight);
 c.fillText(value,x,y,max);return size;
}
// Keep name ink inside an explicit content box, independent of the logo.
export function winnerLayout(c,value,hasLogo,look='cinema'){
 const cinema=look==='cinema',x=cinema?260:708,maxWidth=cinema?300:360;
 const size=fitTextSize(c,value,maxWidth,cinema?78:72,18,'700');
 const width=Math.min(maxWidth,c.measureText(value||'').width);
 const baseline=cinema?233:(hasLogo?346:290);
 return {x,baseline,size,width,maxWidth,left:x-width/2,right:x+width/2,safeLeft:x-maxWidth/2,safeRight:x+maxWidth/2,laurelY:baseline-size*.34,hasLogo:Boolean(hasLogo)};
}
function drawWinnerName(c,value,hasLogo,look){
 const layout=winnerLayout(c,value,hasLogo,look);
 c.fillStyle=look==='cinema'?'#fff1da':'#fff0d4';c.textAlign='center';
 const names=value.split(' 与 ');if(names.length===2){for(const [i,name] of names.entries())text(c,name,layout.x,layout.baseline+(i-.5)*34,layout.maxWidth,30,'#fff1da','700');}else c.fillText(value,layout.x,layout.baseline,layout.maxWidth);
 return layout;
}
const logoContrastCache=new WeakMap();
export function logoBackdrop(pixels){
 let total=0,dark=0;for(let i=0;i<pixels.length;i+=4){const a=pixels[i+3]/255;if(a<.12)continue;const l=(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2])/255;total+=a;if(l<.28)dark+=a;}
 return total>0&&dark/total>.30;
}
function needsLogoBackdrop(im){
 if(!im)return false;if(logoContrastCache.has(im))return logoContrastCache.get(im);
 let result=false;try{const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d',{willReadFrequently:true});const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,r=64/Math.max(w,h);ctx.drawImage(im,(64-w*r)/2,(64-h*r)/2,w*r,h*r);result=logoBackdrop(ctx.getImageData(0,0,64,64).data);}catch{}logoContrastCache.set(im,result);return result;
}
function logoBounds(im,x,y,w,h){
 const iw=im?.naturalWidth||im?.width,ih=im?.naturalHeight||im?.height;
 if(!iw||!ih)return null;
 const r=Math.min(w/iw,h/ih),width=iw*r,height=ih*r;
 return {x:x+(w-width)/2,y:y+(h-height)/2,width,height};
}
function logoFit(c,im,x,y,w,h,padding=9){
 const bounds=logoBounds(im,x,y,w,h);if(!bounds)return false;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(needsLogoBackdrop(im)){
  c.save();c.fillStyle='#fffdf8';
  c.fillRect(bounds.x-padding,bounds.y-padding,bounds.width+padding*2,bounds.height+padding*2);
  c.restore();
 }
 c.drawImage(im,bounds.x,bounds.y,bounds.width,bounds.height);return true;
}
export function wrapReason(c,value,maxWidth,size=21){
 c.font='500 '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
 const lines=[];let line='';
 for(const ch of Array.from(value||'')){
  if(ch==='\n'){if(line)lines.push(line);line='';continue;}
  if(line&&c.measureText(line+ch).width>maxWidth){lines.push(line);line=ch;}else line+=ch;
 }
 if(line)lines.push(line);return lines;
}
function reasonBlock(c,value,x,y,width,maxRows=4,maxSize=22){
 let size=maxSize,lines=wrapReason(c,value,width,size);
 while(lines.length>maxRows&&size>16){size--;lines=wrapReason(c,value,width,size);}
 lines.forEach((line,i)=>text(c,line,x,y+i*(size+7),width,size,'#f1e4d0','500'));
}
// Two lines of engraved type on the pedestal.
export function plaqueContent(mode,award,t){
 if(mode==='opening'&&t<6)return {title:'',subtitle:''};
 if(mode!=='award'||!award)return {title:'AI MODEL AWARDS',subtitle:'2026'};
 return {title:award.title,subtitle:t>=AWARD_TIMING.revealEnd?award.winner:'2026 AI AWARDS'};
}
export function drawPlaque(c,content){
 c.clearRect(0,0,1024,256);
 const grad=c.createLinearGradient(0,0,0,256);
 grad.addColorStop(0,'#151619');grad.addColorStop(.5,'#08090c');grad.addColorStop(1,'#151619');
 c.fillStyle=grad;c.fillRect(0,0,1024,256);
 // Borderless engraved typography with breathing room on the black base.
 text(c,content.title,512,105,914,96,'#fff2d5','700');
 text(c,content.subtitle,512,209,880,92,'#f1d39c','600');
}
export function drawLED(c,t,mode,theme,award,logo){
 const W=1600,H=640,accent=theme==='red'?'#bd7380':theme==='blue'?'#527ec7':'#c9a063';
 const grad=c.createRadialGradient(800,340,30,800,340,930);
 grad.addColorStop(0,theme==='red'?'#381b23':theme==='blue'?'#142944':'#332416');grad.addColorStop(.5,'#10121b');grad.addColorStop(1,'#030509');
 c.fillStyle=grad;c.fillRect(0,0,W,H);c.save();
 const motion=mode==='award'?0:t;
 for(let i=0;i<15;i++){
  const x=i*135-160+35*Math.sin(motion*.32+i*.34);
  c.strokeStyle=theme==='blue'?'rgba(99,148,221,.18)':'rgba(218,175,99,.16)';c.lineWidth=i%4===0?2:1;
  c.beginPath();c.moveTo(x,0);c.lineTo(x+350,H);c.stroke();
 }
 for(let i=0;i<90;i++){const x=(i*173.137+motion*(6+i%7))%W,y=(i*93.173+motion*(3+i%5))%H;
 c.globalAlpha=.12+.22*(.5+.5*Math.sin(i+motion));c.fillStyle=accent;c.fillRect(x,y,1+i%3,1+i%2);}
 c.restore();c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(42,42,W-84,H-84);
 if(mode==='award'||(mode==='opening'&&t<6)){
  // Ambient LED only. All three content cards use crisp foreground typography.
 }else if(['intro','recap','rules'].includes(mode)){
  const headings={intro:'十五个奖项 · 一场年度盛典',recap:'2026 年度 AI 回顾',rules:'年度观察 · 娱乐向评选',closing:'感谢每一份探索'};
  text(c,headings[mode],800,340,1340,88,'#f8e8ca','700');
  text(c,'2026 AI MODEL AWARDS',800,440,1200,36,'#d6b781');
 }else{
  c.globalAlpha=mode==='opening'?.45+.55*ease(t/3):1;
  text(c,'2026',800,255,1100,150,'#f8e8ca','700');
  if(!logoFit(c,logo,540,278,520,110))text(c,'AI 大模型年度颁奖盛典',800,365,1330,91,'#fff2d8','700');
  text(c,'AI MODEL AWARDS',800,463,1300,43,'#d6b781','500');c.globalAlpha=1;
 }
 if(mode!=='award'&&!(mode==='opening'&&t<6)){c.fillStyle=accent;c.fillRect(740,535,120,2);
 text(c,'THE YEAR IN ARTIFICIAL INTELLIGENCE',800,582,1400,23,'#af9b7c','500');}
}

// Separate camera path for the photographic set. Identical timing and labels.
const CINEMA_KEYS=[
 {t:0,p:[0,2.8,9.6],q:[0,1.48,0]},
 {t:5,p:[.7,2.5,7.9],q:[-.65,1.49,0]},
 {t:7,p:[.65,2.25,6.9],q:[-1.12,1.49,0]},
 {t:13,p:[.3,2.15,6.15],q:[-1.16,1.48,0]},
 {t:17,p:[-.25,2.3,6.7],q:[-.68,1.48,0]},
 {t:22,p:[-.5,2.5,7.7],q:[-.20,1.48,0]},
 {t:30,p:[0,2.8,9.6],q:[0,1.48,0]}
];
// Shift the composition, not the physical award: the contact shadow and
// light pool stay directly under its base. The opening retains its own path.
const REVEAL_KEYS=[
 {t:0,p:[0,2.8,9.6],q:[0,1.48,0]},
 {t:7,p:[0,2.8,9.6],q:[0,1.48,0]},
 {t:8.1,p:[.25,1.83,6.9],q:[-1.94,1.49,0]},
 {t:13,p:[.12,1.74,6.15],q:[-1.92,1.48,0]},
 {t:17,p:[-.25,2.3,6.7],q:[-.68,1.48,0]},
 {t:22,p:[-.5,2.5,7.7],q:[-.20,1.48,0]},
 {t:30,p:[0,2.8,9.6],q:[0,1.48,0]}
];
const RESEARCH_SHOTS=['找到财报','核对数字与引文','交付报告'];
export function finaleResearch(t,citationEnd,cuts){
 const span=citationEnd-FINALE_REPORT_START;
 const first=Math.max(FINALE_REPORT_START+.8,Math.min(citationEnd-1.6,cuts?.[0]??FINALE_REPORT_START+span*.34));
 const second=Math.max(first+.8,Math.min(citationEnd-.8,cuts?.[1]??FINALE_REPORT_START+span*.65));
 const marks=[FINALE_REPORT_START,first,second,citationEnd];
 const index=t<marks[1]?0:t<marks[2]?1:2;
 return {index,name:RESEARCH_SHOTS[index],progress:clamp((t-marks[index])/(marks[index+1]-marks[index]))};
}
// The plaque is centered on the model's local +Z face.
export function cinemaAwardShot(t,citationEnd=24.5,{previousSameBrand=false,nextSameBrand=false,story=null,finaleCuts}={}){
 if(!Number.isFinite(citationEnd))citationEnd=24.5;
 t=30*clamp(t/30);
 const shot=awardShot(t),hold=REVEAL_KEYS[3],centre=REVEAL_KEYS.at(-1);
 if(story==='finale'&&t>=FINALE_REPORT_START){
  // Finish moving about one beat before the handoff to the closing list.
  const start=citationEnd-.48,u=ease((t-start)/(29-start));
  const hero=[-.22,2,6.35],point=[0,1.5,0];
  const position=hold.p.map((value,i)=>value+(hero[i]-value)*u);
  const target=hold.q.map((value,i)=>value+(point[i]-value)*u);
  return {name:t<citationEnd?finaleResearch(t,citationEnd,finaleCuts).name:'压轴奖杯',position,target,rotation:Math.atan2(position[0],position[2])};
 }
 if(story==='engineering'&&t>=ENGINEERING_PLAQUE_CUT&&t<13){
  const position=[.16,.50,2.03-.20*ease((t-ENGINEERING_PLAQUE_CUT)/(13-ENGINEERING_PLAQUE_CUT))];
  return {name:'铭牌特写',position,target:[0,.26,0],rotation:Math.atan2(position[0],position[2])};
 }
 const returnStart=Math.min(30,Math.max(13.15,citationEnd+.18));
 const returnEnd=Math.min(30,returnStart+3.6);
 let position,target;
 // A new winner starts centred. Consecutive awards for the same winner
 // share the right-hand composition across the boundary.
 if(t<=7){
  const start=previousSameBrand?hold:centre;
  position=start.p.slice();target=start.q.slice();
  if(story==='tribute'){
   const approach=ease((t-1.2)/5.8);
   position=[-.65*approach,2.8-.45*approach,9.6-.55*approach];
  }
 }else if(t<=13){
  const entrance=story==='tribute'?{...REVEAL_KEYS[1],p:[-.65,2.35,9.05]}:REVEAL_KEYS[1];
  const from=previousSameBrand?hold:t<=WINNER_CUE?entrance:REVEAL_KEYS[2];
  const to=previousSameBrand?hold:t<=WINNER_CUE?REVEAL_KEYS[2]:hold;
  const u=ease((t-from.t)/(to.t-from.t));
  position=from.p.map((v,i)=>v+(to.p[i]-v)*u);
  target=from.q.map((v,i)=>v+(to.q[i]-v)*u);
 }else if(t<=returnStart||nextSameBrand){
  position=hold.p;target=hold.q;
 }else if(returnEnd>returnStart){
  const u=ease((t-returnStart)/(returnEnd-returnStart));
  position=hold.p.map((v,i)=>v+(centre.p[i]-v)*u);
  target=hold.q.map((v,i)=>v+(centre.q[i]-v)*u);
 }else{
  position=centre.p;target=centre.q;
 }
 return {...shot,position,target,rotation:Math.atan2(position[0],position[2])};
}
// Dedicated opening path: concealed wide view -> macro detail -> hero -> title.
const INTRO_KEYS=[
 {t:0,p:[.15,7.3,2.9],q:[0,0,0]},
 {t:1.7,p:[.35,6.5,3.7],q:[0,0,0]},
 {t:3.0,p:[1.6,3.7,6.3],q:[0,.65,0]},
 {t:3.82,p:[.85,2.2,7.3],q:[0,1.45,0]},
 {t:4.8,p:[.35,2.0,7.0],q:[0,1.48,0]},
 {t:6,p:[.65,2.4,7.5],q:[-.65,1.52,0]},
 {t:8,p:[1.8,2.6,6.4],q:[-.75,1.75,0]},
 {t:11,p:[1.4,2.5,3.65],q:[.12,2.12,.08]},
 {t:14,p:[.55,2.25,2.25],q:[.12,1.94,.2]},
 {t:17,p:[-.52,1.86,5.85],q:[0,1.48,0]},
 {t:18.5,p:[-.34,1.77,5.75],q:[0,1.48,0]},
 {t:20,p:[-.13,1.75,5.78],q:[-.94,1.48,0]},
 {t:21.5,p:[.02,1.75,5.93],q:[-1.48,1.48,0]},
 {t:23,p:[.08,1.82,6.2],q:[-1.65,1.45,0]},
 {t:27,p:[.12,1.9,6.25],q:[-1.85,1.45,0]},
 {t:30,p:[.14,1.9,6.25],q:[-1.85,1.45,0]}
];
export function cinemaOpeningShot(t){
 const state=openingState(t),u=ease((t-10)/6),v=ease((t-16)/5);
 const a=[.45,2.25,3.4],b=[.14,1.9,6.25],end=[0,2.8,9.6];
 const position=a.map((n,i)=>n+(b[i]-n)*u+(end[i]-b[i])*v);
 const target=[-1.75*u*(1-v),1.48,0];
 return {name:state.chapter.name,position,target,rotation:Math.atan2(position[0],position[2]),rise:state.light};
}
// Stylized original laurel branches: gradient leaves, slender stems, no brand marks.
function laurel(c,x,y,side,scale=1){
 c.save();c.translate(x,y);c.scale(side*scale,scale);
 c.strokeStyle='#bd9356';c.lineWidth=1.7;c.beginPath();c.moveTo(48,102);c.quadraticCurveTo(-8,25,4,-91);c.stroke();
 for(let i=0;i<7;i++){
  const v=i/6,yy=82-v*162,xx=4+34*(1-v)*(1-v);
  for(const sign of [-1,1]){
   c.save();c.translate(xx,yy);c.rotate(sign*(.62+.28*v));
   const grad=c.createLinearGradient(-7,0,8,0);grad.addColorStop(0,'#82602d');grad.addColorStop(.45,'#f6d59a');grad.addColorStop(1,'#a47b40');c.fillStyle=grad;
   c.beginPath();c.moveTo(0,3);c.bezierCurveTo(-12,-7,-11,-22,0,-31);c.bezierCurveTo(12,-22,12,-7,0,3);c.fill();c.restore();
  }
 }
 c.restore();
}
function cinematicCard(c,t,award,logo,citationEnd,{previousSameBrand,story,beats,finaleCuts}){
 const phase=awardPhase(t);
 const clamp01=x=>Math.max(0,Math.min(1,x));
 const easeOut=x=>{x=clamp01(x);return 1-Math.pow(1-x,3);};
 if(phase==='title'){
  if(story==='engineering'){engineeringCard(c,t,award.title,beats);return;}
  if(story==='documents'){documentCard(c,t,award.title);return;}
  if(story==='tribute'){
   const gr=c.createLinearGradient(0,0,0,540);
   gr.addColorStop(0,'rgba(5,10,20,.78)');gr.addColorStop(.6,'rgba(5,10,20,.32)');gr.addColorStop(1,'rgba(5,10,20,0)');
   c.fillStyle=gr;c.fillRect(0,0,960,540);
   text(c,award.title,480,127,810,54,'#e6ecfa','600');
   return;
  }
  if(previousSameBrand){
   const shade=c.createLinearGradient(0,0,560,0);shade.addColorStop(0,'#100b08');shade.addColorStop(1,'#100b0800');
   c.fillStyle=shade;c.fillRect(0,0,560,540);
   text(c,award.winner,244,164,390,25,'#d9b57f','500');
   text(c,award.title,244,283,420,40,'#fff0d7','700',26);
   return;
  }
  const gr=c.createLinearGradient(0,0,960,0);gr.addColorStop(0,'rgba(10,7,5,.84)');gr.addColorStop(.58,'rgba(10,7,5,.60)');gr.addColorStop(1,'rgba(10,7,5,.06)');c.fillStyle=gr;c.fillRect(0,0,960,540);
  text(c,'0xAI  /  2026 AI MODEL AWARDS',480,144,780,21,'#e8c58a','500');
  laurel(c,84,271,1,.90);laurel(c,876,271,-1,.90);
  text(c,award.title,480,289,640,64,'#fff1da','700',30);
  c.fillStyle='#cba36b';c.fillRect(410,326,140,2);
 }else if(phase==='winner'){
  const gr=c.createLinearGradient(0,0,620,0);gr.addColorStop(0,'rgba(10,7,5,.84)');gr.addColorStop(.62,'rgba(10,7,5,.56)');gr.addColorStop(1,'rgba(10,7,5,0)');c.fillStyle=gr;c.fillRect(0,0,620,540);
  const x=260;
  text(c,'获奖者  /  AWARD WINNER',x,105,430,23,'#e6c28a','500');
  c.fillStyle='#d0a568';c.fillRect(77,126,366,1);
  // The winner's name gets the impact beat. The logo and laurels follow it,
  // so the brightest asset can never steal the first-read moment.
  const hasLogo=Boolean(logoBounds(logo,204,276,112,68));
  const reveal=clamp01((t-WINNER_CUE)/(story==='tribute'?.5:.20));
  const logoAlpha=easeOut((t-CINEMA_LOGO_START)/.35);
  const bump=story==='tribute'?1:1+.035*Math.sin(Math.PI*clamp01((t-WINNER_CUE)/.34))*(1-clamp01((t-WINNER_CUE)/.34));
  const layout=winnerLayout(c,award.winner,hasLogo,'cinema');
  c.save();c.translate(layout.x,layout.baseline);c.scale(bump,bump);c.translate(-layout.x,-layout.baseline);
  c.globalAlpha=reveal;drawWinnerName(c,award.winner,hasLogo,'cinema');c.restore();
  if(logoAlpha>0&&hasLogo){
   c.save();c.globalAlpha=logoAlpha;
   logoFit(c,logo,204,276,112,68,6);
   laurel(c,55,layout.laurelY,1,.42);laurel(c,465,layout.laurelY,-1,.42);
   c.fillStyle='#d0a568';c.fillRect(220,378,80,1);
   c.restore();
  }
  return layout;
 }else{
  if(story==='finale'){researchCard(c,t,citationEnd,finaleCuts);return;}
  const layout=CINEMA_REASON_LAYOUT;
  const pages=reasonPages(c,award.reason,layout.maxWidth,layout.fontSize,layout.maxRows),index=reasonPageIndex(t,pages.length,citationEnd);
  const pageSpan=(citationEnd-13)/pages.length,pageStart=13+pageSpan*index,pageEnd=pageStart+pageSpan;
  // Keep the citation inside the left editorial column. The vignette fades
  // to transparent before the trophy's safe area, so it cannot dim the award.
  const gr=c.createLinearGradient(0,0,460,0);
  gr.addColorStop(0,'rgba(10,7,5,.91)');gr.addColorStop(.58,'rgba(10,7,5,.66)');gr.addColorStop(1,'rgba(10,7,5,0)');
  c.fillStyle=gr;c.fillRect(0,0,460,540);
  // The winner was already announced and remains on the trophy plaque.
  // A single centred citation heading avoids competing titles.
  const sectionAlpha=easeOut((t-13)/.36);
  const pageAlpha=easeOut((t-pageStart)/.24)*easeOut((pageEnd-t)/.24);
  c.save();
  c.globalAlpha=sectionAlpha;
  text(c,'获奖理由  /  CITATION',layout.centerX,140,layout.maxWidth,25,'#e8c58a','600');
  c.fillStyle='#cba36b';c.fillRect(layout.centerX-55,161,110,1);
  const lines=pages[index],reasonLayout=cinemaReasonLayout(lines.length);
  // A hard clip is the final safety net for unusually long imported scripts.
  c.save();c.globalAlpha=pageAlpha;c.beginPath();c.rect(layout.left,205,layout.maxWidth,190);c.clip();
  lines.forEach((line,i)=>text(c,line,reasonLayout.centerX,reasonLayout.y+i*reasonLayout.lineHeight,reasonLayout.maxWidth,reasonLayout.fontSize,'#fff0d9','500',20));
  c.restore();
  if(pages.length>1){c.globalAlpha=pageAlpha;text(c,(index+1)+' / '+pages.length,layout.centerX,470,layout.maxWidth,17,'#e8c58a','500');}
  c.restore();
 }
}

function researchCard(c,t,citationEnd,cuts){
 const {index,name,progress}=finaleResearch(t,citationEnd,cuts);
 const gr=c.createLinearGradient(0,0,960,540);
 gr.addColorStop(0,'#110e0b');gr.addColorStop(1,'#281d12');
 c.fillStyle=gr;c.fillRect(0,0,960,540);
 text(c,'ANTHROPIC  /  公开测试',259,155,365,19,'#d9b57f','500');
 text(c,name,259,261,405,49,'#fff0d7','700');
 const copy=['在网页里找到原始季度财报','把报告逐项对照原始资料','把结果和出处一起交到读者手里'];
 text(c,copy[index],259,319,417,24,'#e0c79f','500');
 text(c,'测试流程示意',259,492,360,16,'#af9576','500');

 const paper='#e8d8bb',ink='#715634',gold='#dfb169';
 const sheet=(x,y,w,h,title,lines)=>{
  c.fillStyle='#090704';c.fillRect(x+7,y+9,w,h);
  c.fillStyle=paper;c.fillRect(x,y,w,h);
  text(c,title,x+w/2,y+32,w-28,17,'#3d2b17','700');
  c.fillStyle=ink;
  for(let i=0;i<lines;i++)c.fillRect(x+22,y+56+i*17,(w-44)*[1,.81,.92,.64][i%4],2);
 };
 const enter=ease(progress/.55);
 if(index===0){
  for(let row=0;row<5;row++){
   const y=133+56*row;
   c.fillStyle=row===2?'#715433':'#34291c';c.fillRect(518,y,183,40);
   c.fillStyle=row===2?gold:'#806d50';c.fillRect(534,y+16,78+(row%3)*22,2);
  }
  sheet(687+35*(1-enter),111,166,306,'季度财报',11);
 }else if(index===1){
  sheet(522,128,153,281,'原始财报',10);
  sheet(713,147,153,245,'报告草稿',8);
  c.strokeStyle=gold;c.lineWidth=2;
  for(let row=0;row<2;row++){
   const y=224+row*59,fill=ease(progress*2.8-row*.62);
   c.fillStyle='#aa793c';c.fillRect(542,y-7,110,12);c.fillRect(733,y+12,110,12);
   c.beginPath();c.moveTo(652,y);c.lineTo(652+81*fill,y+19*fill);c.stroke();
  }
 }else{
  const y=100+22*(1-enter);
  sheet(598,y,216,329,'季度表现报告',10);
  c.fillStyle=ink;c.fillRect(623,y+250,166,1);
  text(c,'原始资料与引文',706,y+281,172,18,'#52391f','600');
  c.strokeStyle=gold;c.lineWidth=1;c.strokeRect(580,y-16,252,362);
 }
}

function engineeringCard(c,t,title,beats=engineeringBeats(22,1,0)){
 const count=ease((t-beats.count)/.48);
 c.fillStyle='#100e0b';c.fillRect(0,0,960,540);
 text(c,title,480,111,820,38,'#fff0d7','600');
 text(c,'同一道数据库优化题',480,160,760,24,'#d9b57f','500');

 const steps=['修改','测试','找瓶颈'],reached=[beats.modify,beats.test,beats.count];
 for(const [i,step] of steps.entries()){
  const x=216+i*264;
  const lit=t>=reached[i];
  c.fillStyle=lit?'#49341d':'#1d1812';c.fillRect(x-83,216,166,74);
  text(c,step,x,263,160,27,lit?'#fff0d7':'#b29b7b','600');
  if(i<steps.length-1)text(c,'→',x+132,263,40,25,'#a68758','500');
 }

 c.save();c.globalAlpha=count;
 text(c,'数百轮',480,414,750,76,'#f9ddb0','700');
 text(c,'轮修改与测试',480,457,650,23,'#d9b57f','500');
 c.restore();
 text(c,'智谱公开实验 · 流程示意',480,510,650,15,'#b29b7b','500');
}

function documentCard(c,t,title){
 const organize=ease((t-1.9)/2.8);
 const paper='#e5d6b9',ink='#735936';
 c.fillStyle='#14110d';c.fillRect(0,0,960,540);
 text(c,title,480,110,760,39,'#fff0d7','600');

 // Notes straighten into a stack as the table takes shape.
 for(let i=0;i<3;i++){
  c.save();
  c.translate(241+(i-1)*31*(1-organize),288+(i-1)*21);
  c.rotate((i-1)*.18*(1-organize));
  c.fillStyle='#665338';c.fillRect(-62,-59,129,122);
  c.fillStyle=paper;c.fillRect(-62,-59,126,119);
  c.fillStyle=ink;
  for(let row=0;row<4;row++)c.fillRect(-44,-32+row*16,78-(row%2)*16,2);
  c.restore();
 }
 c.fillStyle='#453823';c.fillRect(390,284,154,2);
 c.fillStyle='#dbb77d';c.fillRect(390,284,154*organize,2);

 c.fillStyle='#262117';c.fillRect(574,205,219,157);
 c.save();c.globalAlpha=.25+.75*organize;
 c.fillStyle=paper;c.fillRect(582,212,203,143);
 c.fillStyle='#a1814f';c.fillRect(582,212,203,26);
 c.fillStyle=ink;
 for(let col=1;col<3;col++)c.fillRect(582+col*68,212,1,143);
 for(let row=1;row<=4;row++){
  c.fillRect(582,212+row*26,203,1);
  const fill=ease(organize*5-row);
  for(let col=0;col<3;col++)c.fillRect(592+col*68,224+row*26,(42-col*5)*fill,2);
 }
 c.restore();
 text(c,'中文材料',241,421,250,24,'#d9b57f','500');
 text(c,'可编辑的表格',685,421,295,24,'#fff0d7','600');
 text(c,'办公整理示意',480,501,500,15,'#b29b7b','500');
}

function geometryCard(c,t,chapter){
 const result=chapter.id==='reason',u=ease((t-chapter.start)/1.8);
 const nodes=[[599,197],[675,197],[751,197],[637,263],[713,263],[789,263],[599,329],[675,329],[751,329],[827,329],[637,395],[713,395],[789,395]];
 c.fillStyle='#11100e';c.fillRect(0,0,960,540);
 text(c,chapter.eyebrow,285,179,465,22,'#d9b57f','500');
 text(c,chapter.title,285,276,465,53,'#fff0d7','700');
 text(c,chapter.sub,285,329,455,22,'#d9b57f','500');

 c.save();c.globalAlpha=.28;
 for(let x=561;x<=865;x+=38)c.fillRect(x,159,1,274);
 for(let y=159;y<=433;y+=34)c.fillRect(561,y,304,1);
 c.restore();
 const edges=result?[[1,3],[1,4],[3,4],[3,7],[4,7],[4,8],[7,8]]:[[1,4]];
 c.strokeStyle='#dcb370';c.lineWidth=result?1.9:2.5;
 for(const [a,b] of edges){
  const [x,y]=nodes[a],[x2,y2]=nodes[b];
  c.beginPath();c.moveTo(x,y);c.lineTo(x+(x2-x)*u,y+(y2-y)*u);c.stroke();
 }
 for(const [i,[x,y]] of nodes.entries()){
  c.fillStyle=edges.some(edge=>edge.includes(i))?'#f2d39e':'#887759';
  c.beginPath();c.arc(x,y,edges.some(edge=>edge.includes(i))?4.2:2.4,0,Math.PI*2);c.fill();
 }
 if(!result)text(c,'1',722,223,40,23,'#fff0d7','600');
 text(c,'单位距离概念示意',713,468,300,15,'#b29b7b','500');
}

function openingCard(c,t,media=null){
 const {chapter:k}=openingState(t),W=960,H=540;
 const shade=(a,b,stop=.58)=>{const gr=c.createLinearGradient(0,0,W,0);gr.addColorStop(0,a);gr.addColorStop(stop,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,W,H);};
 const line=(x,y,w)=>{c.fillStyle='#c79b5b';c.fillRect(x,y,w,1.4);};
 if(!k.title)return;
 if(['table','test','sound','exhibits'].includes(k.id)){drawOpeningExhibit(c,k.id,t,media);return;}
 if(k.id==='honors'){
  const x=278;
  const gr=c.createLinearGradient(0,0,575,0);
  gr.addColorStop(0,'rgba(9,6,4,.72)');gr.addColorStop(.62,'rgba(9,6,4,.28)');gr.addColorStop(1,'rgba(9,6,4,0)');
  c.fillStyle=gr;c.fillRect(0,0,575,H);
  text(c,k.eyebrow,x,199,350,18,'#e8c58a','500');
  line(x-52,221,104);
  text(c,k.title,x,288,375,48,'#fff0d7','600');
 }else{
  shade('rgba(10,7,5,.82)','rgba(10,7,5,0)',.43);
  const x=269;
  text(c,'0xAI  /  PRESENTS',x,99,470,20,'#e8c58a','500');
  text(c,'2026',x,218,470,112,'#fff0d7','700');
  line(80,243,378);
  text(c,'AI 大模型',x,308,440,57,'#fff0d7','700');
  text(c,'年度颁奖盛典',x,374,440,56,'#fff0d7','700');
  text(c,'AI MODEL AWARDS',x,423,460,22,'#e8c58a','500');
  // No wreath overlapping the final title.
 }
}


// A slower reverse of the opening: from the editorial list to the award,
// followed by a restrained title lockup. Camera samples remain deterministic.
const OUTRO_KEYS=[
 {t:0,p:[.15,2.35,8.2],q:[0,1.48,0]},
 {t:10,p:[.35,2.15,7.8],q:[0,1.48,0]},
 {t:20,p:[-.12,1.85,6.5],q:[-.55,1.48,0]},
 {t:27,p:[.10,1.82,6.25],q:[-1.75,1.48,0]},
 {t:30,p:[.12,1.9,6.35],q:[-1.85,1.48,0]}
];
export function cinemaClosingShot(t){
 const normalized=30*clamp(t/CLOSING_DURATION),position=interpolatePath(normalized,'p',OUTRO_KEYS),target=interpolatePath(normalized,'q',OUTRO_KEYS);
 return {name:closingState(t).chapter.name,position,target,rotation:Math.atan2(position[0],position[2])};
}
function closingCard(c,t,awards,look){
 const {chapter:k}=closingState(t),W=960,H=540;
 const lists=k.id.startsWith('winners');
 const gradient=c.createLinearGradient(0,0,W,0);
 gradient.addColorStop(0,lists?'rgba(10,7,5,.96)':'rgba(10,7,5,.88)');
 gradient.addColorStop(.55,lists?'rgba(10,7,5,.92)':'rgba(10,7,5,.72)');
 gradient.addColorStop(1,lists?'rgba(10,7,5,.88)':look==='cinema'?'rgba(10,7,5,.02)':'rgba(10,7,5,.84)');
 c.fillStyle=gradient;c.fillRect(0,0,W,H);
 if(lists){
  const first=k.id==='winners-1',page=first?awards.slice(0,8):awards.slice(8);
  text(c,'2026  /  AI MODEL AWARDS',480,54,850,18,'#d9b57f','500');
  text(c,'年度获奖名单',480,105,850,37,'#fff0d7','700');
  c.fillStyle='#b48d56';c.fillRect(96,125,768,1);
  // Separate title and winner columns, with independent max widths.
  text(c,'奖项',330,152,380,17,'#c6a16d','500');
  text(c,'获奖者',730,152,230,17,'#c6a16d','500');
  page.forEach((award,i)=>{
   const y=190+i*38;
   text(c,String((first?1:9)+i).padStart(2,'0'),113,y,40,17,'#b48d56','500');
   text(c,award.title,330,y,376,24,'#f0e2cc','500');
   const names=award.winner.split(' 与 ');if(names.length===2){text(c,names[0],730,y-8,242,17,'#fff0d7','600');text(c,names[1],730,y+10,242,17,'#fff0d7','600');}else text(c,award.winner,730,y,242,24,'#fff0d7','600');
   c.fillStyle='rgba(180,141,86,.18)';c.fillRect(96,y+12,768,1);
  });
  text(c,first?'01 / 02':'02 / 02',480,510,850,17,'#cba36b','500');
 }else{
  const x=look==='cinema'?250:480,max=look==='cinema'?430:850;
  text(c,'0xAI  /  2026 AI MODEL AWARDS',x,130,max,19,'#e8c58a','500');
  c.fillStyle='#cba36b';c.fillRect(x-55,154,110,1.5);
  if(k.id==='thanks'){
   text(c,'致敬每一次推进',x,252,max,48,'#fff0d7','700');
   text(c,'开放权重 · 架构探索 · 智能新高度',x,319,max,26,'#e7c38b','500');
  }else{
   text(c,'2027',x,260,max,105,'#fff0d7','700');
   text(c,'我们明年再见',x,325,max,38,'#fff0d7','600');
   text(c,'SEE YOU IN 2027',x,369,max,20,'#e8c58a','500');
   text(c,'非官方 · 娱乐向年度盘点',x,445,max,16,'#c6a16d','500');
  }
 }
}

export function drawOverlay(c,t,mode,award,logo,awards=[],look='stage',citationEnd=30,options={}){
 const W=960,H=540;c.clearRect(0,0,W,H);
 if(mode==='opening'){openingCard(c,t,options.evidenceMedia);return;}
 if(mode==='closing'){closingCard(c,t,awards,look);return;}
 if(mode==='opening'&&t>=21){
  c.save();c.globalAlpha=ease((t-21)/1.2);const grad=c.createLinearGradient(0,320,0,H);
  grad.addColorStop(0,'rgba(3,5,9,0)');grad.addColorStop(1,'rgba(3,5,9,.87)');
  c.fillStyle=grad;c.fillRect(0,320,W,220);
  text(c,'2026 年度 AI 大模型颁奖盛典',480,475,880,39,'#fff0d4','700');
  text(c,'0xAI  /  2026 AI MODEL AWARDS',480,510,850,16,'#e0bd84','500');c.restore();
 }
 if(mode==='award'&&awardPhase(t)==='reason'&&awardEvidence(award)){drawEvidence(c,awardEvidence(award),t,citationEnd,options.evidenceMedia);return;}
 if(mode==='award'&&look==='cinema'){return cinematicCard(c,t,award,logo,citationEnd,options);}
 else if(mode==='award'){
  const state=awardPresentation(t),phase=state.phase;
  c.save();c.globalAlpha=1;
  if(phase==='title'){
   const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgba(4,6,10,.28)');grad.addColorStop(.42,'rgba(4,6,10,.88)');grad.addColorStop(1,'rgba(4,6,10,.25)');
   c.fillStyle=grad;c.fillRect(0,0,W,H);
   text(c,'2026  /  AI MODEL AWARDS',480,165,850,22,'#d7b681','500');
   c.fillStyle='#d7b681';c.fillRect(420,188,120,1);
   text(c,award.title,480,281,760,65,'#fff0d4','700',30);
   text(c,'年度荣誉',480,345,850,24,'#d7b681','500');
  }else if(phase==='winner'){
   const grad=c.createLinearGradient(370,0,960,0);grad.addColorStop(0,'rgba(3,5,9,0)');grad.addColorStop(.32,'rgba(3,5,9,.86)');grad.addColorStop(1,'rgba(3,5,9,.97)');
   c.fillStyle=grad;c.fillRect(370,0,590,540);
   const x=708;c.fillStyle='#d7b681';c.fillRect(510,102,396,1);
   text(c,'获奖者  /  AWARD WINNER',x,86,420,23,'#d7b681','500');
   const hasLogo=logoFit(c,logo,567,147,282,96,8);
   const layout=drawWinnerName(c,award.winner,hasLogo,'stage');
   c.fillStyle='#d7b681';c.fillRect(510,hasLogo?408:350,396,1);c.restore();return layout;
  }else{
   const pages=reasonPages(c,award.reason),index=reasonPageIndex(t,pages.length);
   // Give long reasons their own wide reading surface, without the winner card.
   c.fillStyle='rgba(4,6,10,.88)';c.fillRect(0,0,W,H);
   c.strokeStyle='#a98250';c.lineWidth=1;c.strokeRect(38,36,884,468);
   text(c,'获奖理由  /  CITATION',480,104,830,27,'#d7b681','600');
   c.fillStyle='#d7b681';c.fillRect(430,126,100,1);
   const lines=pages[index],y=282-(lines.length-1)*21;
   lines.forEach((line,i)=>text(c,line,480,y+i*42,780,29,'#f4e9d8','500'));
   if(pages.length>1)text(c,(index+1)+' / '+pages.length,480,466,830,18,'#d7b681','500');
  }
  c.restore();
 }
 if(['intro','recap','rules','closing'].includes(mode)){
  c.save();c.fillStyle='rgba(3,5,9,.9)';c.fillRect(0,0,W,H);
  c.fillStyle='#a98250';c.fillRect(425,110,110,1.5);
  text(c,'0xAI  /  2026 AI MODEL AWARDS',480,78,850,19,'#d7b681','500');
  if(mode==='intro'){
   text(c,'十五个值得记住的时刻',480,250,850,52,'#fff0d4','700');
   text(c,'依据公开记录的创作者年度观察',480,317,850,27,'#e0bd84');
  }else if(mode==='recap'){
   const topics=[['年初 · 办公','把资料整理成能编辑的文档'],['春天 · 工程','让模型反复测试、改进方案'],['夏天 · 创作','让生成的画面带上声音'],['年末 · 开放模型','给想自己部署的团队更多选择']];
   const topic=topics[Math.min(3,Math.floor(t/5))];
   text(c,'2026 年度回顾',480,156,850,26,'#d7b681');
   text(c,topic[0],480,264,850,65,'#fff0d4','700');text(c,topic[1],480,338,850,32,'#e0bd84');
  }else if(mode==='rules'){
   text(c,'创作者年度观察',480,217,850,52,'#fff0d4','700');
   text(c,'依据公开记录，也有我们的取舍',480,304,850,31,'#e0bd84');
   text(c,'娱乐向年度评选',480,357,850,23,'#c4b69d');
  }
  c.restore();
 }
 const boundaries=mode==='opening'&&look!=='cinema'?[7,14,21]:[];
 let fade=0;
 if(mode==='opening'){
  // Beginning and ending blackouts are applied to the whole scene by main.js.
  // Only retain the legacy stage's internal cut accents here.
  for(const cut of boundaries){const d=Math.abs(t-cut);if(d<.18)fade=Math.max(fade,.66*(1-d/.18));}
 }
 if(fade>0){c.fillStyle='rgba(0,0,0,'+fade+')';c.fillRect(0,0,W,H);}
}
