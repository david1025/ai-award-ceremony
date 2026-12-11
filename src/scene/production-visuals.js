// Original, deterministic editorial illustrations. No claim of actual product output.
const G='#d8b57c',W='#fff1d9',M='#a9977d',BG='#100e0c',P='#252017';
const clamp=x=>Math.max(0,Math.min(1,x));
function txt(c,s,x,y,size=26,color=W,max=840,weight=600){
 c.font=weight+' '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y,max);
}
function box(c,x,y,w,h,color=P){c.fillStyle=color;c.fillRect(x,y,w,h);c.strokeStyle='#6e5738';c.lineWidth=1;c.strokeRect(x,y,w,h);}
function line(c,x,y,x2,y2,color=G,w=2){c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
function base(c,title,model,source){
 c.save();c.fillStyle=BG;c.fillRect(0,0,960,540);
 txt(c,title,480,66,32,W,880,700);txt(c,model,480,106,22,G,880);
 line(c,72,122,888,122,'#5e492e',1);
 txt(c,'示意 · 非实录 / 原始材料待核验',480,474,17,G,850);
 txt(c,'来源：'+source+'  ｜  交接稿 2026-12-11',480,503,14,M,880,400);
}
function finish(c){c.restore();}
function steps(c,items,p,y=278){
 for(const [i,s] of items.entries()){
  const x=192+i*288,on=p>=i/items.length;
  box(c,x-118,y-51,236,102,on?'#49351f':P);txt(c,s,x,y+9,24,on?W:M,214);
  if(i<items.length-1)txt(c,'→',x+144,y+9,26,G,40);
 }
}
function table(c,p){
 box(c,72,185,345,204,'#dfd0b3');txt(c,'会议纪要（自制示例）',244,220,20,'#493a25',300);
 txt(c,'周五交初稿',244,286,33,'#473620',300);
 line(c,155,303,332,303,'#916c38',2);txt(c,'→',460,283,34,G,60);
 box(c,505,185,384,204,'#e8d9bc');c.fillStyle='#aa8854';c.fillRect(505,185,384,43);
 txt(c,'任务',593,215,20,'#22180c',150);txt(c,'截止日期',785,215,20,'#22180c',150);
 line(c,694,185,694,389,'#977647',1);line(c,505,275,889,275,'#977647',1);line(c,505,326,889,326,'#977647',1);
 txt(c,'交初稿',593,260,23,'#483a26',160);if(p>.2){c.fillStyle='#c7aa76';c.fillRect(696,230,190,44);txt(c,'周五',790,260,26,'#342510',170);}
 txt(c,'可编辑单元格（示意）',698,423,20,G,390);
}
function sound(c,p){
 box(c,86,176,788,246,'#191819');
 txt(c,'场景提示 → 原生声画生成',480,219,27,W,700);
 txt(c,'画面',243,282,32,G,300);txt(c,'立体声',673,282,32,G,300);line(c,480,236,480,376,'#5a4a34',1);
 for(let i=0;i<24;i++){const a=8+34*Math.abs(Math.sin(i*.69+p*4));c.fillStyle=i%2?'#7a6645':G;c.fillRect(545+i*11,330-a,7,a*2);}
 txt(c,'L / R 声道概念示意 · 无原声样片',673,390,16,M,360);
}
function code(c,p){steps(c,['修改','测试','找瓶颈'],p);txt(c,'数百轮',480,421,50,G,600,700);}
function dual(c,p){
 const second=p>=.5;
 txt(c,second?'Qwen3.5-35B-A3B':'Qwen3.6-27B',480,180,41,W,850);
 if(!second){box(c,110,225,320,180);box(c,530,225,320,180);txt(c,'自制界面草图',270,276,24,G,285);for(let i=0;i<3;i++)line(c,160,310+i*24,380-(i%2)*55,310+i*24);txt(c,'代码／页面输出待实测',690,318,24,W,285);txt(c,'→',480,318,32,G,70);}
 else{for(let i=0;i<10;i++){const x=160+(i%5)*135,y=230+Math.floor(i/5)*80;box(c,x,y,100,52,i===1||i===7?'#7d5930':P);}txt(c,'总参数约 35B · 每词元激活约 3B',480,432,25,G,850);}
}
function grid(c,p){
 txt(c,'Opus 4.6  /  Claude’s Cycles',480,165,30,W,820);
 const points=[];for(let z=0;z<3;z++)for(let y=0;y<3;y++)for(let x=0;x<3;x++)points.push([360+x*65+z*26,230+y*58-z*24]);
 for(const [i,[x,y]] of points.entries()){if(i%3<2)line(c,x,y,...points[i+1],'#655437',1);if(Math.floor(i/3)%3<2)line(c,x,y,...points[i+3],'#655437',1);if(i<18)line(c,x,y,...points[i+9],'#655437',1);c.fillStyle=G;c.fillRect(x-3,y-3,6,6);}
 txt(c,'路径概念示意 · 非构造复现',480,408,19,G,800);
 txt(c,'每边点数为大于一的奇数 · 三条回路各遍历所有点一次',480,441,20,W,880);
}
function finance(c,p){txt(c,'Opus 5.5  /  Anthropic 内部测试',480,174,28,W,850);steps(c,['找到原始财报','核对数字与引文','交付报告'],p,292);txt(c,'流程示意：无虚构公司名、财务数字或评分',480,422,22,G,850);}
export function drawEvidence(c,e,t,end=24.5){
 const p=clamp((t-13)/Math.max(.1,end-13));
 base(c,e.title,e.model,e.source);
 switch(e.id){
 case 'a01':steps(c,['发布说明','权重入口','模型卡与文件清单'],p);txt(c,'开放权重 · 不等同开源许可',480,420,23,G,830);break;
 case 'a02':steps(c,['功能变更','跨文件修改','验证改动'],p);txt(c,'官方能力说明示意',480,420,22,G,830);break;
 case 'a03':sound(c,p);break;
 case 'a04':code(c,p);break;
 case 'a05':table(c,p);break;
 case 'a06':box(c,96,178,768,224);txt(c,'用一句话安慰刚把周一当成周五的人',480,246,27,W,700);txt(c,'真实回答与所用版本待录制',480,346,25,G,700);break;
 case 'a07':box(c,104,165,752,250);line(c,158,365,803,365);line(c,158,365,158,205);line(c,174,243,365,267,'#d7b379',4);line(c,365,267,566,346,'#d7b379',4);line(c,566,346,784,320,'#d7b379',4);txt(c,'自制折线题 · 哪一段下降最快？',480,397,19,G,690);break;
 case 'a08':txt(c,'180–210',480,228,76,W,840,700);txt(c,'个新衍生仓库／日 · 2026 年 1–7 月',480,278,26,G,840);steps(c,['Qwen 底座','base_model','社区衍生仓库'],1,370);break;
 case 'a09':dual(c,p);break;
 case 'a10':steps(c,['定位异常行','调用工具核算','交回复查行'],p);txt(c,'同一行编号贯穿任务 · 无耗时实测',480,420,22,G,830);break;
 case 'a11':txt(c,'6.10 亿次请求',480,254,69,W,850,700);txt(c,'2026.10.16–10.22 UTC｜OpenRouter',480,315,25,G,850);txt(c,'V4.1 Flash · 0910 版｜原始数 609,700,570 requests',480,367,21,W,850);break;
 case 'a12':steps(c,['权重分片','模型卡架构','技术资料'],p);txt(c,'仓库版本与许可证待实拍核验',480,420,22,G,830);break;
 case 'a13':box(c,88,180,370,210);box(c,502,180,370,210);txt(c,'对应版本公开评估',273,240,24,G,340);txt(c,'任务 / 分母 / 指标方向',273,308,22,W,340);txt(c,'原始资料',687,240,24,G,340);txt(c,'逐项核对 · 不虚构分数',687,308,22,W,340);break;
 case 'a14':box(c,100,182,760,234,'#101b29');txt(c,'历史发布 → 本地运行',480,238,29,'#c0d7ff',690);txt(c,'等待第一行回复…',480,339,32,W,690);break;
 case 'a15':if(p<.52)grid(c,p);else finance(c,(p-.52)/.48);break;
 default:steps(c,e.steps,p);
 }
 finish(c);
}
export function drawOpeningExhibit(c,id,t){
 const baseId={table:'a05',test:'a04',sound:'a03'}[id];
 if(baseId){base(c,{table:'从会议记录到表格',test:'一次又一次的测试',sound:'画面与立体声'}[id],{table:'Kimi Agent',test:'GLM-5.1',sound:'MiniMax H3'}[id],'制作交接稿');const p=clamp(id==='table'?t/4:id==='test'?(t-4)/3:(t-7)/3);if(id==='table')table(c,p);else if(id==='test')code(c,p);else sound(c,p);finish(c);return;}
 // Three objects, not claimed to be original recordings.
 base(c,'三件作品 · 三种进步','2026 / AI MODEL AWARDS','制作交接稿');
 steps(c,['一张可编辑的表','一次又一次的测试','一段带声音的画面'],clamp((t-10)/6));
 finish(c);
}
