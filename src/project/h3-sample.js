export const H3_SOURCE='https://github.com/MiniMax-AI/MiniMax-H3/blob/main/assets/t2va.mp4';
export const H3_ID='sample:h3',H3_SECONDS=3,H3_FPS=24;
export const H3_HASH='d66903241362e224085cc93f7a5e70fba6ab378d0ac6ff6af83acf2559849a42';
export function validateH3Pack(p){
 if(p?.schema!=='ai-awards-h3-sample-v1'||p.source!==H3_SOURCE||p.sourceSha256!==H3_HASH||p.sourceStart!==4.5||p.duration!==3||p.fps!==24||!Array.isArray(p.frames)||p.frames.length!==72||p.frames.some(x=>typeof x!=='string'||x.length>400000||!(/^[A-Za-z0-9+/]+={0,2}$/).test(x))||typeof p.audio!=='string'||p.audio.length>1000000||!(/^[A-Za-z0-9+/]+={0,2}$/).test(p.audio))throw Error('无效 H3 样片包');
 return p;
}
export const frameIndex=t=>Math.max(0,Math.min(71,Math.floor(Math.max(0,t)*24)));
function bytes(s){const v=atob(s),out=new Uint8Array(v.length);for(let i=0;i<v.length;i++)out[i]=v.charCodeAt(i);return out;}
export async function prepareH3Pack(p,ctx){
 validateH3Pack(p);const frames=[];try{
 for(const encoded of p.frames){const image=await createImageBitmap(new Blob([bytes(encoded)],{type:'image/jpeg'}));if(image.width>1920||image.height>1080){image.close();throw Error('样片帧尺寸异常');}frames.push(image);}
 const buffer=await ctx.decodeAudioData(bytes(p.audio).buffer);
 if(buffer.numberOfChannels!==2||Math.abs(buffer.duration-3)>.06)throw Error('样片音轨不匹配');
 return {frames,buffer};
 }catch(e){frames.forEach(x=>x.close());throw e;}
}
async function access(mode,fn){const db=await new Promise((ok,fail)=>{const r=indexedDB.open('ai-awards-h3-local-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('sample');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});try{return await new Promise((ok,fail)=>{const tx=db.transaction('sample',mode),r=fn(tx.objectStore('sample'));tx.oncomplete=()=>ok(r.result);tx.onabort=tx.onerror=()=>fail(tx.error||Error('样片存储失败'));});}finally{db.close();}}
export const readH3=()=>access('readonly',s=>s.get('h3'));
export const writeH3=p=>access('readwrite',s=>s.put(validateH3Pack(p),'h3'));
export const removeH3=()=>access('readwrite',s=>s.delete('h3'));
