// Deterministic opening and award packaging, drawn into the recorded canvas.
export const SAMPLE={title:'年度最佳综合性能奖',winner:'Claude',reason:'综合能力、复杂任务与稳定表现'};
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
export function awardShot(t){
 const phases=[
 {a:0,b:5,name:'奖项登场',pos:[0,5.6,21],end:[0,4.9,18],target:[0,3.4,-2]},
 {a:5,b:13,name:'颁奖理由',pos:[-3.4,4.3,15],end:[-1.7,4.2,13],target:[0,3.3,-2]},
 {a:13,b:17,name:'悬念揭晓',pos:[2.8,2.9,8.1],end:[1.4,3,6.8],target:[0,2.25,0]},
 {a:17,b:30,name:'获奖者荣耀',pos:[1.7,3.2,8],end:[.8,3.1,7.1],target:[1.7,2.35,0]}];
 const p=phases.find(x=>t<x.b)||phases.at(-1);
 return {name:p.name,position:mix(p.pos,p.end,ease((t-p.a)/(p.b-p.a))),target:p.target,rotation:t<17?t*.07:.25+(t-17)*.035};
}
function text(c,value,x,y,max,size,color,weight='600'){
 c.textAlign='center';c.fillStyle=color;
 const font=()=>weight+' '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
 c.font=font();while(c.measureText(value).width>max&&size>18){size-=2;c.font=font();}
 c.fillText(value,x,y,max);
}
function logoFit(c,im,x,y,w,h){
 if(!im||!im.width||!im.height)return false;
 const r=Math.min(w/im.width,h/im.height);
 c.drawImage(im,x+(w-im.width*r)/2,y+(h-im.height*r)/2,im.width*r,im.height*r);return true;
}
export function drawLED(c,t,mode,theme,award,logo){
 const W=1600,H=640,accent=theme==='red'?'#bd7380':theme==='blue'?'#527ec7':'#c9a063';
 const grad=c.createRadialGradient(800,340,30,800,340,930);
 grad.addColorStop(0,theme==='red'?'#381b23':theme==='blue'?'#142944':'#332416');grad.addColorStop(.5,'#10121b');grad.addColorStop(1,'#030509');
 c.fillStyle=grad;c.fillRect(0,0,W,H);c.save();
 for(let i=0;i<15;i++){
  const x=i*135-160+35*Math.sin(t*.32+i*.34);
  c.strokeStyle=theme==='blue'?'rgba(99,148,221,.18)':'rgba(218,175,99,.16)';c.lineWidth=i%4===0?2:1;
  c.beginPath();c.moveTo(x,0);c.lineTo(x+350,H);c.stroke();
 }
 for(let i=0;i<90;i++){const x=(i*173.137+t*(6+i%7))%W,y=(i*93.173+t*(3+i%5))%H;
 c.globalAlpha=.12+.22*(.5+.5*Math.sin(i+t));c.fillStyle=accent;c.fillRect(x,y,1+i%3,1+i%2);}
 c.restore();c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(42,42,W-84,H-84);
 text(c,'0xAI   /   ANNUAL CEREMONY',800,105,1200,30,'#d7b681','500');
 if(mode==='award'){
  if(t<5){text(c,award.title,800,330,1330,94,'#f8e8ca','700');text(c,'2026 AI MODEL AWARDS',800,425,1200,34,'#d6b781');}
  else if(t<13){text(c,award.title,800,250,1330,70,'#f8e8ca','700');text(c,award.reason,800,365,1300,48,'#eadcca','500');}
  else if(t<17){text(c,'即将揭晓',800,285,1200,84,'#f8e8ca','700');text(c,'THE AWARD GOES TO',800,395,1200,36,'#d6b781');}
  else{text(c,'2026  /  HONOREE',800,230,1200,46,'#d7b681');text(c,award.title,800,370,1330,73,'#f8e8ca','700');}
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
 c.fillStyle=accent;c.fillRect(740,535,120,2);
 text(c,'THE YEAR IN ARTIFICIAL INTELLIGENCE',800,582,1400,23,'#af9b7c','500');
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
 if(mode==='award'&&t>=17){
  c.save();c.globalAlpha=ease((t-17)/.85);
  const grad=c.createLinearGradient(400,0,960,0);
  grad.addColorStop(0,'rgba(3,5,9,0)');grad.addColorStop(.38,'rgba(3,5,9,.76)');grad.addColorStop(1,'rgba(3,5,9,.94)');
  c.fillStyle=grad;c.fillRect(400,0,560,540);
  const x=710;c.fillStyle='#d7b681';c.fillRect(540,132,340,1);
  text(c,'2026  /  AWARD WINNER',x,118,360,18,'#d7b681','500');
  text(c,award.title,x,179,380,30,'#f1dfc2','600');
  const hasLogo=logoFit(c,logo,570,200,280,100);
  text(c,award.winner,x,hasLogo?355:310,390,68,'#fff0d4','700');
  text(c,award.reason,x,hasLogo?405:365,380,20,'#d9c7ac','500');
  c.fillStyle='#d7b681';c.fillRect(540,438,340,1);c.restore();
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
 const boundaries=mode==='opening'?[7,14,21]:mode==='award'?[5,13,17]:[];
 let fade=0;
 if(mode==='opening'||mode==='award'){
  fade=Math.max(1-ease(t/.7),ease((t-29.4)/.6));
  for(const cut of boundaries){const d=Math.abs(t-cut);if(d<.18)fade=Math.max(fade,.66*(1-d/.18));}
 }
 if(fade>0){c.fillStyle='rgba(0,0,0,'+fade+')';c.fillRect(0,0,W,H);}
}
