import {VERIFIED_SOURCES} from '../project/verified-sources.js';
import {claudeCycles,validateCycles} from '../project/claude-cycles.js';
// Original, deterministic editorial illustrations. No claim of actual product output.
const G='#d8b57c',W='#fff1d9',M='#a9977d',BG='#100e0c',P='#252017';
const clamp=x=>Math.max(0,Math.min(1,x));
function txt(c,s,x,y,size=26,color=W,max=840,weight=600){
 c.font=weight+' '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y,max);
}
function box(c,x,y,w,h,color=P){c.fillStyle=color;c.fillRect(x,y,w,h);c.strokeStyle='#6e5738';c.lineWidth=1;c.strokeRect(x,y,w,h);}
function line(c,x,y,x2,y2,color=G,w=2){c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
function base(c,title,model,source,disclaimer='示意 · 非实录 / 原始材料待核验'){
 c.save();c.fillStyle=BG;c.fillRect(0,0,960,540);
 txt(c,title,480,66,32,W,880,700);txt(c,model,480,106,22,G,880);
 line(c,72,122,888,122,'#5e492e',1);
 txt(c,disclaimer,480,474,17,G,850);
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
function office(c,p){
 txt(c,'+59.3%',480,250,84,W,840,700);txt(c,'AI Office Bench · K2.5 相较 K2 Thinking',480,300,25,G,850);
 steps(c,['文档','可编辑表格','演示文稿'],1,383);txt(c,'月之暗面内部评测 · 相对提升，非绝对得分',480,452,18,M,850);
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
 if(!second){txt(c,'1,487 Elo',480,293,78,W,850,700);txt(c,'QwenWebBench · 官方内部网页生成评测',480,349,24,G,850);txt(c,'Qwen3.5-27B：1,068 Elo（同一评测表）',480,405,21,M,850);}
 else{for(let i=0;i<10;i++){const x=160+(i%5)*135,y=230+Math.floor(i/5)*80;box(c,x,y,100,52,i===1||i===7?'#7d5930':P);}txt(c,'总参数约 35B · 每词元激活约 3B',480,432,25,G,850);}
}
const cycles=claudeCycles(3);
if(!validateCycles(cycles,3))throw Error('Invalid reconstructed Hamiltonian cycles');
function grid(c,p){
 txt(c,'Opus 4.6  /  Claude’s Cycles',480,165,30,W,820);
 const colors=['#edbd73','#76b9d3','#adca8e'];
 for(let n=0;n<3;n++){
  const cx=190+n*290,xy=([i,j,k])=>[cx+(i-1)*41+(k-1)*20,292+(j-1)*42-(k-1)*19];
  const progress=clamp(p*3-n);
  for(let k=0;k<3;k++)for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const [x,y]=xy([i,j,k]);c.fillStyle='#77664c';c.fillRect(x-2,y-2,4,4);
  }
  const path=cycles[n],count=Math.floor(progress*27);
  for(let k=0;k<count;k++){
   const u=path[k],v=path[k+1],from=xy(u),to=xy(v),wrap=v.some((x,j)=>x<u[j]);
   c.save();if(wrap)c.setLineDash([3,4]);line(c,...from,...to,colors[n],2);c.restore();
  }
  txt(c,'回路 '+(n+1)+'  ·  '+count+'/27',cx,394,19,colors[n],260);
 }
 txt(c,'3×3×3 原构造复现 · 每条回路 27 个点 · 共 81 条有向边',480,430,21,W,850);
 txt(c,'虚线为循环边；一般结论限每边点数为大于一的奇数',480,455,17,G,880);
}
function finance(c,p){txt(c,'Opus 5.5  /  Anthropic 内部测试',480,174,28,W,850);steps(c,['找到原始财报','核对数字与引文','交付报告'],p,292);txt(c,'流程示意：无虚构公司名、财务数字或评分',480,422,22,G,850);}
export function drawEvidence(c,e,t,end=24.5,media=null){
 const p=clamp((t-13)/Math.max(.1,end-13));
 const verified=VERIFIED_SOURCES[e.id];
 const source=({a01:'Amazon / Hugging Face',a05:'Kimi K2.5 官方技术博客',a07:'Tencent Hy4 模型卡',a10:'Google 发布评测',a14:'Meta LlamaCon 2025',a04:'Z.ai GLM-5.1 官方实验',a08:'Hugging Face 年中观察 / 社区模型卡',a11:'Statvero / OpenRouter · CC BY 4.0',a12:'DeepSeek / Hugging Face',a13:'OpenAI GPT-6.2 Astra/Sol System Card',a15:'Knuth / Anthropic'})[e.id]||e.source;
 base(c,e.title,e.model,source,verified?'公开资料已核对 · 自制图解，非原始录屏':'示意 · 非实录 / 原始材料待核验');
 if(media?.image&&e.id!=='a15'&&(e.id!=='a09'||p<.5)){drawImportedEvidence(c,media);finish(c);return;}
 switch(e.id){
 case 'a01':txt(c,'2026.12.01  ·  Amazon-FMR / Ergo',480,185,27,G,850);box(c,80,218,800,170);txt(c,'model-00001-of-00065.safetensors',480,282,30,W,750);txt(c,'Amazon Ergo Open-Weights License',480,342,25,G,750);txt(c,'开放权重 · 非开源许可等价声明',480,429,20,M,850);break;
 case 'a02':steps(c,['功能变更','跨文件修改','验证改动'],p);txt(c,'官方能力说明示意',480,420,22,G,830);break;
 case 'a03':sound(c,p);break;
 case 'a04':txt(c,'600+ 轮迭代  /  6,000+ 工具调用',480,175,29,G,850);txt(c,'21,500 QPS',480,280,82,W,840,700);txt(c,'SIFT-1M · Recall ≥ 95%',480,332,26,G,850);txt(c,'对照：50-turn 单次任务最好成绩 3,547 QPS',480,386,22,W,850);txt(c,'不同预算对照，非同一次运行的起始值',480,430,17,M,850);break;
 case 'a05':office(c,p);break;
 case 'a06':txt(c,'幽默 · 鲜明表达 · 不拘一格',480,244,39,W,850,700);steps(c,['产品个性','对话风格','编辑选择'],1,355);txt(c,'依据 X 官方产品介绍 · 不作统一能力排名',480,450,19,M,850);break;
 case 'a07':txt(c,'CountBenchQA · 4-shot',480,180,27,G,850);txt(c,'90.6',270,290,76,W,360,700);txt(c,'86.6',690,290,76,W,360,700);txt(c,'Hy4 Base',270,342,26,G,360);txt(c,'Hy4 flash Base',690,342,26,G,360);txt(c,'官方模型卡 · 视觉计数评测，不代表图表推理',480,430,22,M,850);break;
 case 'a08':txt(c,'180–210',480,228,76,W,840,700);txt(c,'个新衍生仓库／日 · 2026 年 1–7 月',480,278,26,G,840);box(c,60,308,840,130);txt(c,'Qwen3.6-27B → vvsotnikov / Qwen3.6-27B-GGUF（量化）',480,352,22,W,800);txt(c,'Qwen3.5-35B-A3B → pt-ml / FineVine（微调）',480,404,22,W,800);break;
 case 'a09':dual(c,p);break;
 case 'a10':txt(c,'76.2%',270,260,68,W,370,700);txt(c,'83.6%',690,260,68,W,370,700);txt(c,'Terminal-Bench 2.1',270,320,23,G,380);txt(c,'MCP Atlas',690,320,23,G,380);txt(c,'Google 官方发布评测 · 2026.05.19',480,422,22,M,850);break;
 case 'a11':txt(c,'6.10 亿次请求',480,254,69,W,850,700);txt(c,'2026.10.16–10.22 UTC｜OpenRouter',480,315,25,G,850);txt(c,'V4.1 Flash · 0910 版｜原始数 609,700,570 requests',480,367,21,W,850);break;
 case 'a12':txt(c,'MIT  /  2026.09.10',480,179,28,G,850);box(c,75,215,810,188);txt(c,'model-00035-of-00048.safetensors',480,260,26,W,760);txt(c,'Causal Encoder–Decoder (CED)',480,316,27,W,760);txt(c,'Pushing the Limits of KV Cache Compression',480,368,24,G,760);txt(c,'仓库提交 SHA 与报告原图待补',480,435,18,M,850);break;
 case 'a13':txt(c,'GPT-6.2 Astra / Sol · 2026.11.17',480,178,27,G,850);txt(c,'1,000 份历史报错对话',480,250,51,W,850,700);txt(c,'含至少一项重大错误的响应比例（越低越好）',480,325,23,W,850);txt(c,'样本来自历史用户报错，并非全量流量的错误率',480,382,22,G,850);txt(c,'编辑观点 · 不虚构具体分数',480,430,19,M,850);break;
 case 'a14':txt(c,'10 亿+',480,262,85,W,850,700);txt(c,'Llama 系列历史累计下载',480,325,29,G,850);txt(c,'Meta LlamaCon · 2025.04.29',480,380,23,W,850);txt(c,'非 2026 年下载量；非独立用户数',480,432,19,M,850);break;
 case 'a15':if(p<.52)grid(c,p);else finance(c,(p-.52)/.48);break;
 default:steps(c,e.steps,p);
 }
 finish(c);
}
function drawImportedEvidence(c,media){
 const {image,record}=media,w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,r=Math.min(830/w,315/h);
 c.fillStyle=BG;c.fillRect(60,135,840,326);c.drawImage(image,480-w*r/2,143+(315-h*r)/2,w*r,h*r);
 c.fillStyle=BG;c.fillRect(45,461,870,68);txt(c,record.official?'MiniMax H3 官方样片节选 · 本地预览':'用户提供截图 · '+record.date,480,478,17,G,850);txt(c,record.official?'T2VA · 4.5–7.5s · 来源 MiniMax 官方仓库 · 发布权利待确认':record.source,480,505,14,M,850,400);
}
export function drawOpeningExhibit(c,id,t,media=null){
 const baseId={table:'a05',test:'a04',sound:'a03'}[id];
 if(baseId){base(c,{table:'办公能力的进步',test:'一次又一次的测试',sound:'画面与立体声'}[id],{table:'Kimi Agent',test:'GLM-5.1',sound:'MiniMax H3'}[id],'制作交接稿');const p=clamp(id==='table'?t/4:id==='test'?(t-4)/3:(t-7)/3);if(media?.image)drawImportedEvidence(c,media);else if(id==='table')office(c,p);else if(id==='test')code(c,p);else sound(c,p);finish(c);return;}
 // Three objects, not claimed to be original recordings.
 base(c,'三件作品 · 三种进步','2026 / AI MODEL AWARDS','制作交接稿');
 steps(c,['办公评测','持续优化','一段带声音的画面'],clamp((t-10)/6));
 finish(c);
}
