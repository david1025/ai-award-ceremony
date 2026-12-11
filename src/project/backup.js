import {voiceMetadata} from './voice-provenance.js';
import {ARCHIVED_NARRATION,validateAwards,timeline} from './project.js';
import {validateLogos} from './store.js';
import {validateNarration,settings} from './narration.js';
import {TRACKS,validateMix} from './audio-plan.js';
import {voiceSlots} from './tts.js';
export const BACKUP_LIMIT=100*1024*1024;
function encode(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
export async function createBackup(data,records){
 const total=records.reduce((sum,r)=>sum+r.blob.size,0);
 if(total>BACKUP_LIMIT)throw Error('音频总量超过100MB，暂不支持打包');
 const audio=[];for(const r of records)audio.push({id:r.id,name:r.name,type:r.blob.type,...(r.id.startsWith('voice:')&&voiceMetadata(r.provenance)?{provenance:voiceMetadata(r.provenance)}:{}),data:encode(new Uint8Array(await r.blob.arrayBuffer()))});
 return {format:'ai-awards-project',version:1,createdAt:new Date().toISOString(),...data,audio};
}
export function validateBackup(value){
 if(value?.format!=='ai-awards-project'||value.version!==1)throw Error('不支持的项目备份格式');
 const awards=validateAwards(value.awards),logos=validateLogos(value.logos),segments=timeline(awards);
 const scripts=validateNarration(value.scripts||{},segments),opts=settings(value.settings),mix=validateMix(value.mix);
 const allowed=new Set([...Object.keys(TRACKS),...segments.map(s=>'voice:'+s.id),...segments.flatMap(voiceSlots),...Object.keys(ARCHIVED_NARRATION).map(id=>'voice:'+id)]);
 if(!Array.isArray(value.audio)||value.audio.length>allowed.size)throw Error('音频列表无效');
 const seen=new Set();let total=0;
 const records=value.audio.map(r=>{
  if(!r||!allowed.has(r.id)||seen.has(r.id)||typeof r.name!=='string'||r.name.length>255||typeof r.data!=='string'||r.data.length>70*1024*1024)throw Error('音频记录无效');
  seen.add(r.id);const str=atob(r.data);total+=str.length;if(!str.length||str.length>50*1024*1024||total>BACKUP_LIMIT)throw Error('音频备份体积超限');
  const bytes=Uint8Array.from(str,c=>c.charCodeAt(0));return {id:r.id,name:r.name,...(r.id.startsWith('voice:')&&voiceMetadata(r.provenance)?{provenance:voiceMetadata(r.provenance)}:{}),blob:new Blob([bytes],{type:typeof r.type==='string'&&r.type.length<100?r.type:''})};
 });
 const visual={look:value.visual?.look==='stage'?'stage':'cinema',design:['obelisk','genesis','sculpture','classic','orbit','chip'].includes(value.visual?.design)?value.visual.design:'obelisk',theme:['blue','gold','white'].includes(value.visual?.theme)?value.visual.theme:'gold'};
 return {awards,logos,scripts,settings:opts,mix,records,visual};
}
