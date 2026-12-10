import {validateMix,DEFAULT_MIX} from './audio-plan.js';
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
  for(const r of records){try{const buffer=await this.init().decodeAudioData(await r.blob.arrayBuffer());this.assets[r.id]={name:r.name,duration:buffer.duration};this.buffers[r.id]=buffer;}catch{failed.push(r.name);}}
  return failed;
 }
 async upload(id,file){
  if(!file||file.size>50*1024*1024)throw Error('单个音频不能超过 50MB');
  const buffer=await this.init().decodeAudioData(await file.arrayBuffer());
  const max=id==='music'?600:id.startsWith('voice:')?180:10;
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>max)throw Error('音频时长须大于0且不超过 '+max+' 秒');
  await put({id,name:file.name,blob:file});
  this.assets[id]={name:file.name,duration:buffer.duration};this.buffers[id]=buffer;
 }
 async delete(id){await remove(id);delete this.assets[id];delete this.buffers[id];}
 async records(){return readAll();}
 async prepareRecords(records){
  const assets={},buffers={};for(const r of records){const buffer=await this.init().decodeAudioData(await r.blob.arrayBuffer());const max=r.id==='music'?600:r.id.startsWith('voice:')?180:10;if(!buffer.duration||buffer.duration>max)throw Error('音频时长无效：'+r.name);assets[r.id]={name:r.name,duration:buffer.duration};buffers[r.id]=buffer;}return {assets,buffers};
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
    const src=ctx.createBufferSource();src.buffer=buffer;src.loop=e.loop;
    src.connect(this[e.track]);this.sources.push(src);
    src.start(when+delay,e.loop?sourceOffset%buffer.duration:sourceOffset);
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
 captureTrack(){return this.init()&&this.capture.stream.getAudioTracks()[0];}
}
