import {voiceMetadata} from './voice-provenance.js';
import {validateMix,DEFAULT_MIX} from './audio-plan.js';
function scheduleMusicCues(gain,points,at,when,end){
 const next=points.findIndex(([t])=>t>at);
 const previous=next<0?points.at(-1):points[next-1];
 const upcoming=points[next];
 let value=previous?.[1]??1;
 if(previous&&upcoming){
  value+=(upcoming[1]-value)*(at-previous[0])/(upcoming[0]-previous[0]);
 }
 gain.setValueAtTime(value,when);
 if(next<0)return;
 for(const [t,level] of points.slice(next)){
  gain.linearRampToValueAtTime(level,when+t-at);
  if(t>=end)break;
 }
}
// Identical event gain envelope for realtime playback and offline rendering.
function connectEvent(ctx,src,target,e,at,when,end){
 const node=ctx.createGain(),g=node.gain,a=e.envelopeStart??e.start,b=e.envelopeEnd??e.end,span=b-a,fi=Math.min(e.fadeIn||0,span/2),fo=Math.min(e.fadeOut||0,span/2);
 const value=t=>(e.gain??1)*Math.min(1,fi?Math.max(0,(t-a)/fi):1,fo?Math.max(0,(b-t)/fo):1);
 g.setValueAtTime(value(at),when);for(const t of [a+fi,b-fo,b].sort((a,b)=>a-b))if(t>at&&t<end)g.linearRampToValueAtTime(value(t),when+t-at);g.linearRampToValueAtTime(value(end),when+end-at);src.connect(node);
 if(e.gainPoints?.length){
  const editorial=ctx.createGain();
  scheduleMusicCues(editorial.gain,e.gainPoints,at,when,end);
  node.connect(editorial).connect(target);
 }else node.connect(target);
 return node;
}
const DB='ai-awards-audio-v1',STORE='assets',MIX='ai-awards-audio-mix-v1';
let database;
function openDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(Error('浏览器不支持本地音频存储'));return;}
  const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
 return database;
}
async function transaction(mode,action){
 const db=await openDB();
 return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),r=action(tx.objectStore(STORE));tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('音频保存中断'));});
}
const readAll=()=>transaction('readonly',s=>s.getAll());
const put=record=>transaction('readwrite',s=>s.put(record));
const remove=id=>transaction('readwrite',s=>s.delete(id));
function readMix(){try{return validateMix(JSON.parse(localStorage.getItem(MIX)));}catch{return {...DEFAULT_MIX};}}
export class CeremonyAudio{
 constructor(){this.assets={};this.buffers={};this.mix=readMix();this.sources=[];this.generation=0;this.anchor=null;this.ctx=null;}
 init(){
  if(this.ctx)return this.ctx;
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!AC)throw Error('浏览器不支持 Web Audio');
  const ctx=this.ctx=new AC();
  this.master=ctx.createGain();this.music=ctx.createGain();this.voice=ctx.createGain();this.fx=ctx.createGain();this.duck=ctx.createGain();
  this.music.connect(this.duck).connect(this.master);this.voice.connect(this.master);this.fx.connect(this.master);
  this.limiter=ctx.createDynamicsCompressor();this.master.connect(this.limiter);
  this.limiter.connect(ctx.destination);this.capture=ctx.createMediaStreamDestination();this.limiter.connect(this.capture);
  this.applyMix();return ctx;
 }
 applyMix(){
  if(!this.ctx)return;
  for(const k of ['music','voice','fx'])this[k].gain.setValueAtTime(this.mix[k],this.ctx.currentTime);
  this.master.gain.setValueAtTime(this.mix.muted?0:1,this.ctx.currentTime);
 }
 setMix(value){this.mix=validateMix(value);this.applyMix();try{localStorage.setItem(MIX,JSON.stringify(this.mix));}catch{}}
 async load(){
  const records=await readAll(),failed=[];
  for(const r of records){try{const buffer=await this.init().decodeAudioData(await r.blob.arrayBuffer());this.assets[r.id]={name:r.name,duration:buffer.duration,...(r.id.startsWith('voice:')&&voiceMetadata(r.provenance)?{provenance:voiceMetadata(r.provenance)}:{})};this.buffers[r.id]=buffer;}catch{failed.push(r.name);}}
  return failed;
 }
 async upload(id,file,provenance){
  if(!file||file.size>50*1024*1024)throw Error('单个音频不能超过 50MB');
  const buffer=await this.init().decodeAudioData(await file.arrayBuffer());
  const max=(id==='music'||id.startsWith('music:'))?600:id.startsWith('voice:')?180:10;
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>max)throw Error('音频时长须大于0且不超过 '+max+' 秒');
  const meta=id.startsWith('voice:')?voiceMetadata(provenance):undefined;
  await put({id,name:file.name,blob:file,...(meta?{provenance:meta}:{})});
  this.assets[id]={name:file.name,duration:buffer.duration,...(meta?{provenance:meta}:{})};this.buffers[id]=buffer;
 }
 async delete(id){await remove(id);delete this.assets[id];delete this.buffers[id];}
 async records(){return readAll();}
 async prepareRecords(records){
  const assets={},buffers={};for(const r of records){const buffer=await this.init().decodeAudioData(await r.blob.arrayBuffer());const max=(r.id==='music'||r.id.startsWith('music:'))?600:r.id.startsWith('voice:')?180:10;if(!buffer.duration||buffer.duration>max)throw Error('音频时长无效：'+r.name);assets[r.id]={name:r.name,duration:buffer.duration,...(r.id.startsWith('voice:')&&voiceMetadata(r.provenance)?{provenance:voiceMetadata(r.provenance)}:{})};buffers[r.id]=buffer;}return {assets,buffers};
 }
 async replaceRecords(records,prepared){
  const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite'),s=tx.objectStore(STORE);s.clear();for(const r of records)s.put(r);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('备份恢复中断'));});
  this.stop();this.assets=prepared.assets;this.buffers=prepared.buffers;
 }
 stop(){
  this.generation++;this.anchor=null;
  for(const s of this.sources){try{s.stop();}catch{}try{s.disconnect();}catch{}}
  this.sources=[];
  if(this.ctx){const t=this.ctx.currentTime;this.duck.gain.cancelScheduledValues(t);this.duck.gain.setValueAtTime(1,t);}
 }
 position(){return this.anchor&&this.ctx?.state==='running'?this.anchor.offset+Math.max(0,this.ctx.currentTime-this.anchor.when):null;}
 // Called by user gestures. Resume may take time; use the then-current visual
 // playhead so activation does not restart a paused / sought timeline.
 start(plan,offset,getOffset=()=>offset){
  this.stop();
  if(!plan.events.length)return Promise.resolve(false);
  const ctx=this.init(),gen=this.generation;
  return ctx.resume().then(()=>{
   if(gen!==this.generation)return false;
   const start=Math.max(0,Math.min(plan.duration,getOffset())),when=ctx.currentTime+.025;
   this.anchor={offset:start,when};
   const duckIntervals=[];
   for(const e of plan.events){
    const buffer=this.buffers[e.id];if(!buffer||e.end<=start)continue;
    const at=Math.max(start,e.start),delay=at-start,sourceOffset=at-e.start;
    if(!e.loop&&sourceOffset>=buffer.duration)continue;
    const src=ctx.createBufferSource();src.buffer=buffer;src.loop=e.loop;const skip=e.sourceStart||0;if(e.loop&&skip)src.loopStart=skip;
    connectEvent(ctx,src,this[e.track],e,at,when+delay,e.end);this.sources.push(src);
    src.start(when+delay,e.loop?skip+sourceOffset%(buffer.duration-skip):sourceOffset);
    src.stop(when+Math.max(0,e.end-start));
    if(e.track==='voice')duckIntervals.push([when+delay,when+e.end-start]);
   }
   // Merge adjacent voice intervals to avoid an audible music pump at cuts.
   duckIntervals.sort((a,b)=>a[0]-b[0]);const merged=[];
   for(const v of duckIntervals){const last=merged.at(-1);if(last&&v[0]<=last[1]+.3)last[1]=Math.max(last[1],v[1]);else merged.push([...v]);}
   const gain=this.duck.gain;gain.cancelScheduledValues(ctx.currentTime);gain.setValueAtTime(1,ctx.currentTime);
   for(const [a,b] of merged){const lead=Math.max(ctx.currentTime,a-.12);gain.setValueAtTime(1,lead);gain.linearRampToValueAtTime(.28,Math.max(lead+.001,a));gain.setValueAtTime(.28,Math.max(a+.001,b));gain.linearRampToValueAtTime(1,b+.25);}
   return true;
  });
 }
 async renderOffline(plan,seconds,signal){
  if(!plan.events.length||this.mix.muted)return null;
  if(seconds>900)throw Error('带音轨的单次导出暂限15分钟，请分段导出。');
  if(signal?.aborted)throw new DOMException('已取消导出','AbortError');
  const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
  if(!Offline)throw Error('浏览器不支持离线音频混音');
  const rate=48000,ctx=new Offline(2,Math.ceil(seconds*rate),rate);
  const music=ctx.createGain(),voice=ctx.createGain(),fx=ctx.createGain(),duck=ctx.createGain(),master=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
  const tracks={music,voice,fx};
  music.gain.value=this.mix.music;voice.gain.value=this.mix.voice;fx.gain.value=this.mix.fx;
  music.connect(duck).connect(master);voice.connect(master);fx.connect(master);master.connect(limiter).connect(ctx.destination);
  const intervals=[];
  for(const e of plan.events){
   const buffer=this.buffers[e.id];if(!buffer)throw Error('音频未解码：'+e.id);
   const end=Math.min(seconds,e.end);if(end<=e.start)continue;
   const src=ctx.createBufferSource();src.buffer=buffer;src.loop=e.loop;const skip=e.sourceStart||0;if(e.loop&&skip)src.loopStart=skip;connectEvent(ctx,src,tracks[e.track],e,e.start,e.start,end);const elapsed=e.sourceElapsed||0;const offset=e.loop?skip+elapsed%(buffer.duration-skip):skip+elapsed;if(offset>=buffer.duration)continue;src.start(e.start,offset);src.stop(end);
   if(e.track==='voice')intervals.push([e.start,end]);
  }
  intervals.sort((a,b)=>a[0]-b[0]);const merged=[];
  for(const v of intervals){const last=merged.at(-1);if(last&&v[0]<=last[1]+.3)last[1]=Math.max(last[1],v[1]);else merged.push([...v]);}
  duck.gain.setValueAtTime(1,0);
  for(const [a,b] of merged){const lead=Math.max(0,a-.12);duck.gain.setValueAtTime(1,lead);duck.gain.linearRampToValueAtTime(.28,Math.max(lead+.001,a));duck.gain.setValueAtTime(.28,Math.max(a+.001,b));duck.gain.linearRampToValueAtTime(1,b+.25);}
  const result=await ctx.startRendering();
  if(signal?.aborted)throw new DOMException('已取消导出','AbortError');
  return result;
 }
 captureTrack(){return this.init()&&this.capture.stream.getAudioTracks()[0];}
}
