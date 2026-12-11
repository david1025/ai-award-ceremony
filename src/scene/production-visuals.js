import {VERIFIED_SOURCES} from '../project/verified-sources.js';
import {claudeCycles,validateCycles} from '../project/claude-cycles.js';
// Original, deterministic editorial illustrations. No claim of actual product output.
const G='#d8b57c',W='#fff1d9',M='#a9977d',BG='#100e0c',P='#252017';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
function pill(c,label,x,y,w,h=40){box(c,x-w/2,y-h/2,w,h,'#34281b');txt(c,label,x,y+7,20,W,w-16);}
function bar(c,label,value,max,x,y,w,p,color=G){c.textAlign='left';c.font='600 22px sans-serif';c.fillStyle=W;c.fillText(label,x,y);c.fillStyle='#33291d';c.fillRect(x,y+14,w,17);c.fillStyle=color;c.fillRect(x,y+14,w*clamp(value/max)*smooth(p),17);}
function repository(c,p,name,lines,foot){box(c,85,161,790,278,'#191817');c.fillStyle='#342a20';c.fillRect(85,161,790,42);txt(c,name,480,190,22,G,750);for(const [i,label] of lines.entries()){const y=226+i*55;c.fillStyle=i===Math.min(lines.length-1,Math.floor(p*lines.length))?'#564024':'#28241e';c.fillRect(108,y,744,43);c.fillStyle=G;c.fillRect(126,y+12,18,18);txt(c,label,490,y+29,22,W,650);}txt(c,foot,480,429,18,M,760);}
function flowHub(c,p,hub,labels){const pts=[[190,220],[480,177],[770,220],[190,377],[480,421],[770,377]];for(const [i,label] of labels.entries()){const [x,y]=pts[i],q=smooth(p*labels.length-i+.45);line(c,480,299,480+(x-480)*q,299+(y-299)*q,'#a38450',2);pill(c,label,x,y,168,46);}box(c,365,268,230,62,'#60482c');txt(c,hub,480,307,24,W,218);}
function txt(c,s,x,y,size=26,color=W,max=840,weight=600){
 c.font=weight+' '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y,max);
}
function box(c,x,y,w,h,color=P){c.fillStyle=color;c.fillRect(x,y,w,h);c.strokeStyle='#6e5738';c.lineWidth=1;c.strokeRect(x,y,w,h);}
function line(c,x,y,x2,y2,color=G,w=2){c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
function base(c,title,model,source,disclaimer='示意 · 非实录 / 原始材料待核验'){
 c.save();c.fillStyle=BG;c.fillRect(0,0,960,540);
 txt(c,title,480,66,32,W,880,700);txt(c,model,480,106,22,G,880);
 line(c,72,122,888,122,'#5e492e',1);
 // Keep citation above the subtitle band (bottom 45 logical pixels).
 txt(c,disclaimer,480,462,15,G,850);
 txt(c,'来源：'+source+'  ｜  2026-12-11',480,482,14,M,880,400);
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
 box(c,85,166,790,252,'#1e1a15');txt(c,'开放权重综合智能榜',480,205,27,G,750);txt(c,'NO.1',247,305,76,W,300,700);txt(c,'Kimi K3.1 Pro',635,255,33,W,385);txt(c,'47 分',635,312,47,G,385,700);bar(c,'综合智能指数',47,65,480,348,350,p*1.5);txt(c,'AA · 2026.12.11 · 自有许可证',480,442,19,M,850);
}
function loopArchitecture(c,p){
 txt(c,'Loop Transformer',480,177,39,W,850,700);
 box(c,86,236,180,75);txt(c,'输入',176,281,26,G,165);
 box(c,338,216,284,115,'#49351f');txt(c,'共享 Transformer 层',480,264,26,W,260);txt(c,'权重复用 · 重复计算',480,302,20,G,260);
 box(c,694,236,180,75);txt(c,'输出',784,281,26,G,165);
 txt(c,'→',301,280,32,G,60);txt(c,'→',659,280,32,G,60);
 line(c,600,331,600,367,G,2);line(c,600,367,360,367,G,2);line(c,360,367,360,331,G,2);txt(c,'↑',360,351,23,G,40);const u=(p*3)%1,points=[[600,331],[600,367],[360,367],[360,331]],n=Math.min(2,Math.floor(u*3)),k=u*3-n;const [a,b]=[points[n],points[n+1]];c.fillStyle='#ffe1a3';c.beginPath();c.arc(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,6,0,Math.PI*2);c.fill();
 txt(c,'循环计算示意 · 非实际网络层数',480,428,22,M,850);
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
 txt(c,'35B',260,243,77,W,370,700);txt(c,'约 3B',700,243,77,W,370,700);
 txt(c,'总参数',260,293,26,G,370);txt(c,'每 Token 激活',700,293,26,G,370);
 txt(c,'1M 原生上下文 · Apache 2.0',480,359,26,W,850);
 txt(c,'AA Xhigh 25 分  /  同规模中位数 11',480,421,24,G,850);
 for(let n=0;n<10;n++){const x=251+n*46;c.fillStyle=n===Math.floor(p*9)||n===Math.floor(p*9+3)%10?'#d8b57c':'#3c3428';c.fillRect(x,311,35,20);}txt(c,'激活模块概念示意 · 非真实专家数量或显存需求',480,445,17,M,850);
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
 const source=({a01:'Amazon / Hugging Face',a05:'Artificial Analysis / Moonshot',a07:'Tencent Hy4 flash 发布说明',a10:'Google 发布评测',a14:'Meta LlamaCon 2025',a04:'Z.ai GLM-5.4 官方技术文章',a08:'Hugging Face 年中观察 / 社区模型卡',a11:'Artificial Analysis / Statvero / OpenRouter',a12:'DeepSeek / Hugging Face',a13:'OpenAI GPT-6.2 Astra/Sol System Card',a15:'Artificial Analysis / Knuth / Anthropic'})[e.id]||e.source;
 base(c,e.title,e.model,source,verified?'公开资料已核对 · 自制图解，非原始录屏':'示意 · 非实录 / 原始材料待核验');
 if(media?.image&&e.id!=='a15'&&(media.record.official?e.id==='a03':p<.42)){drawImportedEvidence(c,media);finish(c);return;}
 switch(e.id){
 case 'a01':repository(c,p,'Amazon-FMR / Ergo · 2026.12.01',['模型卡 · 软件工程','model-00001-of-00065.safetensors','Amazon Ergo Open-Weights License'],'根据公开仓库重绘 · 开放权重不等于标准开源许可');break;
 case 'a02':box(c,70,170,820,250,'#1b1b1b');for(const [i,label] of ['任务单','文件 A / B','测试验证'].entries()){const x=207+i*273;box(c,x-112,190,224,185,i<=Math.floor(p*3)?'#3a2e21':'#25231e');txt(c,label,x,230,24,G,210);for(let j=0;j<4;j++)line(c,x-77,257+j*23,x+45+(j%2)*31,257+j*23,i===1&&j===1?'#88ba93':'#86735b',3);}txt(c,'跨文件修改与验证 · 官方能力流程示意',480,439,22,M,850);break;
 case 'a03':if(p<.38)sound(c,p);else{txt(c,'MiniMax M4',480,182,40,W,840);txt(c,'2.74T',260,283,64,W,380,700);txt(c,'66B',700,283,64,W,380,700);txt(c,'总参数',260,329,25,G,380);txt(c,'激活参数',700,329,25,G,380);txt(c,'AA Max 47 · 1M 上下文',480,418,27,W,850);}break;
 case 'a04':loopArchitecture(c,p);break;
 case 'a05':office(c,p);break;
 case 'a06':box(c,85,175,790,240,'#1c1b1b');pill(c,'X 信息生态',250,235,260);pill(c,'Grok 产品系列',685,235,260);line(c,380,235,555,235,G,2);txt(c,'→',467,221,25,G,70);txt(c,'幽默 · 鲜明表达 · 不拘一格',480,335,35,W,750,700);txt(c,'产品定位与编辑选择 · 不虚构聊天回答',480,441,20,M,850);break;
 case 'a07':flowHub(c,p,'Hy4 flash',['WorkBuddy','元宝','企业微信','QQ','ima','TokenHub / Marvis']);break;
 case 'a08':txt(c,'180–210',480,216,66,W,840,700);txt(c,'个新衍生仓库／日 · 2026 年 1–7 月',480,258,24,G,840);pill(c,'Qwen 家族',480,301,250);line(c,480,321,480,338,G);line(c,250,338,710,338,G);line(c,250,338,250,355,G);line(c,710,338,710,355,G);pill(c,'Qwen3.6-27B → GGUF 量化',250,381,408,50);pill(c,'Qwen3.5-35B-A3B → FineVine 微调',710,381,408,50);txt(c,'真实社区仓库关系 · base_model · 非下载量',480,439,19,M,850);break;
 case 'a09':dual(c,p);break;
 case 'a10':line(c,170,260,790,260,'#695037',3);for(const [i,label] of ['3.5 Flash','4 Carbon','4 Neon'].entries()){const x=170+i*310,q=smooth(p*3-i+.3);c.fillStyle=q>.1?G:'#5c4932';c.beginPath();c.arc(x,260,8+q*5,0,Math.PI*2);c.fill();txt(c,label,x,218,27,W,280);txt(c,['05.19','10.28','11.18'][i],x,299,21,G,230);}txt(c,'62',480,397,84,W,840,700);txt(c,'Neon Xhigh · AA 综合智能指数 · 12月11日',480,442,21,G,850);break;
 case 'a11':if(p<.73){txt(c,'32',270,270,82,W,370,700);txt(c,'$0.60',690,270,70,W,380,700);txt(c,'AA 智能指数',270,320,24,G,370);txt(c,'平均评测任务成本',690,320,24,G,370);txt(c,'1017 Max · DeepSeek 官方 API · 12月11日',480,418,23,M,850);}else{txt(c,'6.10 亿次请求',480,254,69,W,850,700);txt(c,'0910 版 · OpenRouter · 10.16–10.22 UTC',480,320,24,G,850);txt(c,'独立历史周榜记录，非 1017 版',480,420,22,M,850);}break;
 case 'a12':repository(c,p,'DeepSeek V4.1 Flash · MIT · 2026.09.10',['model-00035-of-00048.safetensors','Causal Encoder–Decoder (CED)','Pushing the Limits of KV Cache Compression'],'依据公开权重、模型卡与报告标题重绘');break;
 case 'a13':box(c,75,174,385,236,'#211e19');box(c,500,174,385,236,'#28201c');txt(c,'62',267,272,70,W,350,700);txt(c,'GPT-6.2 Astra Max · AA',267,328,23,G,350);txt(c,'仍属第一梯队',267,365,22,W,350);txt(c,'期待与体验',692,247,32,W,350,700);txt(c,'事实核对仍值得改善',692,316,25,G,350);txt(c,'创作者年度观点',692,365,22,M,350);txt(c,'不代表 GPT 整体能力落后',480,442,20,M,850);break;
 case 'a14':txt(c,'10 亿+',480,266,85,W,850,700);txt(c,'Llama 系列历史累计下载',480,320,29,G,850);line(c,140,367,820,367,'#826540',2);for(const [x,label] of [[140,'历史开源生态'],[480,'2025.04.29'],[820,'十亿下载']]){c.fillStyle=G;c.beginPath();c.arc(x,367,5,0,Math.PI*2);c.fill();txt(c,label,x,403,20,W,220);}txt(c,'Meta LlamaCon · 非 2026 年下载量／独立用户数',480,442,19,M,850);break;
 case 'a16':{
 const part=p<.43?0:1;
 if(part===0){txt(c,'30秒',270,263,78,W,350,700);txt(c,'单次原生声画生成',270,310,24,G,350);for(let k=0;k<6;k++){const x=98+k*57;box(c,x,346,50,42,k<=Math.floor(p/.43*6)?'#6b5030':'#30281d');txt(c,String((k+1)*5),x+25,372,15,G,44);}txt(c,'50 个参考素材',692,208,33,W,355);for(const [n,label] of ['30 张图片','10 段视频','10 段音频'].entries())pill(c,label,692,260+n*63,285,49);txt(c,'专业运镜 · 多模态参考 · 精准编辑',480,440,23,G,850);}
 else{txt(c,'图生视频',270,194,29,G,350);txt(c,'NO.2',270,292,67,W,350,700);txt(c,'Elo 1156 ±13',270,342,23,G,350);txt(c,'视频编辑',690,194,29,G,350);txt(c,'NO.3',690,292,67,W,350,700);txt(c,'Elo 1169 ±10',690,342,23,G,350);txt(c,'AA 2026.12.11 快照 · 文生视频名义第6 · 非全榜第一',480,435,20,M,850);}
 break;}
 case 'a15':if(p<.18)grid(c,p/.18);else if(p<.35)finance(c,(p-.18)/.17);else{txt(c,'#1',480,224,100,W,850,700);txt(c,'Claude Fable 5.2',480,275,32,G,850);txt(c,'65',260,376,62,W,370,700);txt(c,'74.3%',700,376,57,W,370,700);txt(c,'AA 综合智能指数',260,420,22,G,370);txt(c,'HLE（AA run）',700,420,22,G,370);txt(c,'2026.12.11 · 两项榜单首位',480,451,18,M,850);}break;
 default:steps(c,e.steps,p);
 }
 finish(c);
}
function drawImportedEvidence(c,media){
 const {image,record}=media,w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(record.official){c.fillStyle='#000';c.fillRect(0,0,960,540);const r=Math.min(960/w,475/h);c.drawImage(image,480-w*r/2,(475-h*r)/2,w*r,h*r);txt(c,'MiniMax H3 官方样片 · 原声节选 / 4.5–7.5s',480,475,18,G,920);txt(c,'MiniMax 官方仓库 · 公开发布权利待确认',480,495,15,M,920,400);return;}
 const r=Math.min(880/w,316/h);c.fillStyle=BG;c.fillRect(40,132,880,325);c.drawImage(image,480-w*r/2,136+(316-h*r)/2,w*r,h*r);
 c.fillStyle=BG;c.fillRect(40,452,880,42);txt(c,'用户提供截图 · '+record.date,480,466,16,G,850);txt(c,record.source,480,485,13,M,850,400);
}
export function drawOpeningExhibit(c,id,t,media=null){
 const baseId={table:'a05',test:'a04',sound:'a03'}[id];
 if(baseId){base(c,{table:'开放权重的新高度',test:'循环计算的探索',sound:'画面与立体声'}[id],{table:'Kimi K3.1 Pro',test:'GLM-5.4',sound:'MiniMax H3'}[id],'制作交接稿');const p=clamp(id==='table'?t/4:id==='test'?(t-4)/3:(t-7)/3);if(media?.image)drawImportedEvidence(c,media);else if(id==='table')office(c,p);else if(id==='test')loopArchitecture(c,p);else sound(c,p);finish(c);return;}
 // Three objects, not claimed to be original recordings.
 base(c,'三件作品 · 三种进步','2026 / AI MODEL AWARDS','制作交接稿');
 steps(c,['开放权重','循环计算','原生声画'],clamp((t-10)/6));
 finish(c);
}

export function drawCustomIntroduction(c,award,lines,index,count){
 base(c,award.title,award.winner,'用户编辑文案','自定义介绍 · 未绑定定稿公开证据');
 const y=300-(lines.length-1)*23;lines.forEach((s,i)=>txt(c,s,480,y+i*46,32,W,790,500));if(count>1)txt(c,(index+1)+' / '+count,480,429,20,G,780);finish(c);
}
