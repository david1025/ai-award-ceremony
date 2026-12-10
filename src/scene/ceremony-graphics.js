// Deterministic opening and award packaging, drawn into the recorded canvas.
export const SAMPLE={title:'年度最佳综合性能奖',winner:'Claude',reason:'综合能力、复杂任务与稳定表现'};
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const AWARD_TIMING=Object.freeze({reveal:7,revealEnd:7.8,reason:13,end:30});
export function awardPhase(t){return t<7?'title':t<13?'winner':'reason';}
const fadeEase=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
// One continuous visual envelope per content card, including every citation page.
// Opacity is applied to the completed texture in WebGL, not to its individual
// shapes. This keeps text sharp and avoids expensive texture uploads on fades.
export function awardPresentation(t,count=1){
 const phase=awardPhase(t),index=phase==='reason'?reasonPageIndex(t,count):0;
 const span=17/count;
 const start=phase==='title'?0:phase==='winner'?7:13+span*index;
 const end=phase==='title'?7:phase==='winner'?13:13+span*(index+1);
 const fade=Math.min(1.45,(end-start)*.24);
 const alpha=fadeEase((t-start)/fade)*fadeEase((end-t)/fade);
 return {phase,index,alpha,winnerVisible:phase==='winner'&&alpha>.01,reasonVisible:phase==='reason'&&alpha>.01};
}
export function reasonPages(c,value){
 const lines=wrapReason(c,value.replace(/\s+/g,' ').trim(),780,29);
 const pages=[];for(let i=0;i<lines.length;i+=6)pages.push(lines.slice(i,i+6));
 return pages.length?pages:[['']];
}
export function reasonPageIndex(t,count){
 return Math.max(0,Math.min(count-1,Math.floor((t-13)/17*count)));
}
// Stable representative frame for each card; its opacity is animated separately.
export function awardGraphicTime(t,count=1){
 const phase=awardPhase(t);
 if(phase==='title')return 3.5;
 if(phase==='winner')return 10;
 return 13+(reasonPageIndex(t,count)+.5)*17/count;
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
function interpolatePath(t,field){
 const k=CAMERA_KEYS,i=Math.min(k.length-2,Math.max(0,k.findIndex(x=>x.t>t)-1));
 const index=t>=30?k.length-2:i,a=k[index],b=k[index+1],dt=b.t-a.t,v=clamp((t-a.t)/dt);
 const slope=(i,d)=>{if(i===0||i===k.length-1)return 0;return (k[i+1][field][d]-k[i-1][field][d])/(k[i+1].t-k[i-1].t);};
 return a[field].map((x,d)=>(2*v*v*v-3*v*v+1)*x+(v*v*v-2*v*v+v)*dt*slope(index,d)+(-2*v*v*v+3*v*v)*b[field][d]+(v*v*v-v*v)*dt*slope(index+1,d));
}
export function awardShot(t){
 t=30*clamp(t/30);
 return {name:({title:'奖项登场',winner:'获奖者揭晓',reason:'获奖理由'})[awardPhase(t)],
 position:interpolatePath(t,'p'),target:interpolatePath(t,'q'),rotation:.28*Math.sin(t/30*Math.PI)-.10*Math.sin(t/15*Math.PI)};
}
function text(c,value,x,y,max,size,color,weight='600'){
 c.textAlign='center';c.fillStyle=color;
 const font=()=>weight+' '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
 c.font=font();while(c.measureText(value).width>max&&size>18){size-=2;c.font=font();}
 c.fillText(value,x,y,max);
}
function logoFit(c,im,x,y,w,h){
 const iw=im?.naturalWidth||im?.width,ih=im?.naturalHeight||im?.height;
 if(!iw||!ih)return false;
 const r=Math.min(w/iw,h/ih);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,x+(w-iw*r)/2,y+(h-ih*r)/2,iw*r,ih*r);return true;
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
// Engraved two-line nameplate at original texture resolution.
export function plaqueContent(mode,award,t){
 if(mode!=='award'||!award)return {title:'AI MODEL AWARDS',subtitle:'2026'};
 return {title:award.title,subtitle:t>=AWARD_TIMING.revealEnd?award.winner:'2026 AI AWARDS'};
}
export function drawPlaque(c,content){
 c.clearRect(0,0,1024,256);
 const grad=c.createLinearGradient(0,0,0,256);
 grad.addColorStop(0,'#151619');grad.addColorStop(.5,'#08090c');grad.addColorStop(1,'#151619');
 c.fillStyle=grad;c.fillRect(0,0,1024,256);
 c.strokeStyle='#b89660';c.lineWidth=3;c.strokeRect(12,12,1000,232);
 text(c,content.title,512,111,940,72,'#ebc985','700');
 text(c,content.subtitle,512,199,930,54,'#e6c48b','600');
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
 if(mode==='award'){
  // Ambient LED only. All three content cards use crisp foreground typography.
 }else if(['intro','recap','rules','closing'].includes(mode)){
  const headings={intro:'十五个奖项 · 一场年度盛典',recap:'2026 年度 AI 回顾',rules:'年度观察 · 娱乐向评选',closing:'感谢每一份探索'};
  text(c,headings[mode],800,340,1340,88,'#f8e8ca','700');
  text(c,'2026 AI MODEL AWARDS',800,440,1200,36,'#d6b781');
 }else{
  c.globalAlpha=mode==='opening'?.45+.55*ease(t/3):1;
  text(c,'2026',800,255,1100,150,'#f8e8ca','700');
  if(!logoFit(c,logo,540,278,520,110))text(c,'AI 大模型年度颁奖盛典',800,365,1330,91,'#fff2d8','700');
  text(c,'AI MODEL AWARDS',800,463,1300,43,'#d6b781','500');c.globalAlpha=1;
 }
 if(mode!=='award'){c.fillStyle=accent;c.fillRect(740,535,120,2);
 text(c,'THE YEAR IN ARTIFICIAL INTELLIGENCE',800,582,1400,23,'#af9b7c','500');}
}
export function drawOverlay(c,t,mode,award,logo,awards=[]){
 const W=960,H=540;c.clearRect(0,0,W,H);
 if(mode==='opening'&&t>=21){
  c.save();c.globalAlpha=ease((t-21)/1.2);const grad=c.createLinearGradient(0,320,0,H);
  grad.addColorStop(0,'rgba(3,5,9,0)');grad.addColorStop(1,'rgba(3,5,9,.87)');
  c.fillStyle=grad;c.fillRect(0,320,W,220);
  text(c,'2026 年度 AI 大模型颁奖盛典',480,475,880,39,'#fff0d4','700');
  text(c,'0xAI  /  2026 AI MODEL AWARDS',480,510,850,16,'#e0bd84','500');c.restore();
 }
 if(mode==='award'){
  const state=awardPresentation(t),phase=state.phase;
  c.save();c.globalAlpha=1;
  if(phase==='title'){
   const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgba(4,6,10,.28)');grad.addColorStop(.42,'rgba(4,6,10,.88)');grad.addColorStop(1,'rgba(4,6,10,.25)');
   c.fillStyle=grad;c.fillRect(0,0,W,H);
   text(c,'2026  /  AI MODEL AWARDS',480,165,850,22,'#d7b681','500');
   c.fillStyle='#d7b681';c.fillRect(420,188,120,1);
   text(c,award.title,480,281,850,65,'#fff0d4','700');
   text(c,'年度荣誉',480,345,850,24,'#d7b681','500');
  }else if(phase==='winner'){
   const grad=c.createLinearGradient(370,0,960,0);grad.addColorStop(0,'rgba(3,5,9,0)');grad.addColorStop(.32,'rgba(3,5,9,.86)');grad.addColorStop(1,'rgba(3,5,9,.97)');
   c.fillStyle=grad;c.fillRect(370,0,590,540);
   const x=708;c.fillStyle='#d7b681';c.fillRect(510,102,396,1);
   text(c,'获奖者  /  AWARD WINNER',x,86,420,23,'#d7b681','500');
   // Neutral backing preserves dark and light official logo artwork.
   if(logo){c.fillStyle='#e9e4d9';c.beginPath();c.roundRect(555,139,306,112,12);c.fill();}
   const hasLogo=logoFit(c,logo,567,147,282,96);
   text(c,award.winner,x,hasLogo?346:290,420,72,'#fff0d4','700');
   c.fillStyle='#d7b681';c.fillRect(510,408,396,1);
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
  c.strokeStyle='#a98250';c.lineWidth=1;c.strokeRect(35,35,890,470);
  text(c,'0xAI  /  2026 AI MODEL AWARDS',480,78,850,19,'#d7b681','500');
  if(mode==='intro'){
   text(c,'十五个奖项',480,225,850,68,'#fff0d4','700');
   text(c,'记录这一年的高光、惊喜与争议',480,312,850,32,'#e0bd84');
  }else if(mode==='recap'){
   const topics=[['推理与编程','从模型能力到工程实践'],['多模态','文字、图像、声音与视频'],['开源生态','开放模型与开发者社区'],['智能体应用','从对话走向真实任务']];
   const topic=topics[Math.min(3,Math.floor(t/5))];
   text(c,'2026 年度回顾',480,156,850,26,'#d7b681');
   text(c,topic[0],480,264,850,65,'#fff0d4','700');text(c,topic[1],480,338,850,32,'#e0bd84');
  }else if(mode==='rules'){
   text(c,'创作者年度观察',480,217,850,52,'#fff0d4','700');
   text(c,'纯娱乐向评选 · 非官方排名',480,304,850,31,'#e0bd84');
   text(c,'不代表任何厂商背书或权威测评',480,357,850,23,'#c4b69d');
  }else if(t<25){
   text(c,'年度获奖名单',480,126,850,36,'#fff0d4','700');
   const page=t<12.5?awards.slice(0,8):awards.slice(8);
   page.forEach((a,i)=>{text(c,a.title+'  /  '+a.winner,480,172+i*38,850,24,'#e3c79d','500');});
  }else{
   text(c,'SEE YOU IN 2027',480,235,850,56,'#fff0d4','700');
   text(c,'AI 的故事，仍在继续',480,310,850,32,'#e0bd84');
   text(c,'0xAI · 非官方娱乐向年度盘点',480,403,850,19,'#c4b69d');
  }
  c.restore();
 }
 const boundaries=mode==='opening'?[7,14,21]:[];
 let fade=0;
 if(mode==='opening'){
  fade=Math.max(1-ease(t/.7),ease((t-29.4)/.6));
  for(const cut of boundaries){const d=Math.abs(t-cut);if(d<.18)fade=Math.max(fade,.66*(1-d/.18));}
 }
 if(fade>0){c.fillStyle='rgba(0,0,0,'+fade+')';c.fillRect(0,0,W,H);}
}
