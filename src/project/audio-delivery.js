// Deterministic stereo PCM delivery; no external service.
export function encodeWav(buffer){
 const channels=Math.min(2,buffer.numberOfChannels),frames=buffer.length,rate=buffer.sampleRate;
 if(!channels||!frames||frames*channels*2>0xffffffff-36)throw Error('音频长度超出 WAV 限制');
 const bytes=new ArrayBuffer(44+frames*channels*2),v=new DataView(bytes);
 const tag=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 tag(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,rate,true);v.setUint32(28,rate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,frames*channels*2,true);
 const data=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));
 for(let i=0;i<frames;i++)for(let c=0;c<channels;c++){const x=Math.max(-1,Math.min(1,data[c][i]||0));v.setInt16(44+(i*channels+c)*2,Math.round(x*(x<0?32768:32767)),true);}
 return new Blob([bytes],{type:'audio/wav'});
}
export function creditsText(plan,assets,manifest,verified={}){
 const ids=[...new Set(plan.events.map(e=>e.id))],lines=['2026 AI 大模型年度颁奖盛典 — 音频素材使用清单','仅列入当前完整时间轴实际使用的素材；非版权合规证明。',''];
 for(const id of ids){const a=assets[id];if(!a)continue;const m=verified[id]?manifest.find(x=>x.file===a.name):null;
 lines.push(id+' | '+a.name);
 if(m)lines.push(m.title+' — '+m.author,m.license+' '+m.licenseUrl,'来源：'+m.source,'修改：'+m.notes+'；节目内可能截取、循环、淡化和混音。');
 else lines.push('来源/授权：待使用者核实（包括自上传或生成的旁白）');
 lines.push('');
 }
 lines.push('品牌标志与商标：另行核实使用权；品牌标志不表示背书。');
 return lines.join('\n');
}
// Match actual Git blob content, not filenames alone.
export async function gitBlobHash(blob){
 const bytes=new Uint8Array(await blob.arrayBuffer()),header=new TextEncoder().encode('blob '+bytes.length+'\0'),data=new Uint8Array(header.length+bytes.length);data.set(header);data.set(bytes,header.length);
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',data)),b=>b.toString(16).padStart(2,'0')).join('');
}
