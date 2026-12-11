// Local-only TTS client; secrets never enter the browser.
import {scriptFor} from './narration.js';
export const PARTS={title:'奖项名称',winner:'获奖者',reason:'获奖理由',text:'片段旁白'};
export const voiceSlots=s=>s.kind==='award'?['title','winner','reason'].map(part=>'voice:'+s.id+':'+part):[];
export function ttsTasks(segments,scripts){
 return segments.filter(s=>s.kind!=='opening').flatMap(s=>Object.entries(scriptFor(s,scripts)).map(([part,text])=>({
  id:s.kind==='award'?'voice:'+s.id+':'+part:'voice:'+s.id,segment:s.id,part,label:s.label+' / '+PARTS[part],text:text.trim()
 })).filter(t=>t.text));
}
export const localStudio=()=>['127.0.0.1','localhost'].includes(location.hostname);
async function request(path,options){
 const r=await fetch('/api/tts/'+path,{...options,cache:'no-store'});
 if(!r.ok){let error;try{error=(await r.json()).error;}catch{}throw Error(error||'本地 TTS 服务返回 HTTP '+r.status);}
 return r;
}
export async function ttsStatus(){return (await request('status')).json();}
export async function synthesize(task,config,signal){
 const r=await request('synthesize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...config,text:task.text}),signal});
 const blob=await r.blob();if(!blob.size||!blob.type.startsWith('audio/'))throw Error('服务没有返回有效音频');
 return {file:new File([blob],task.id.replaceAll(':','-')+(blob.type==='audio/wav'?'.wav':'.mp3'),{type:blob.type}),cached:r.headers.get('X-TTS-Cache')==='hit'};
}

export async function configureTtsKey(provider,key){if(!localStudio())throw Error('仅允许本地工作台配置密钥');return (await request('configure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider,key})})).json();}
