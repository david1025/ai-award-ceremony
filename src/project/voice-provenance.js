// Store provenance with the audio bytes, not in a separate fragile settings cache.
export function voiceMetadata(value){
 if(!value||typeof value.text!=='string'||value.text.length>1200)return undefined;
 const out={text:value.text.trim()};
 for(const k of ['provider','model','voice'])if(typeof value[k]==='string'&&value[k].length<=100)out[k]=value[k];
 return out;
}
export function voiceState(task,assets,tasks=[]){
 const a=assets[task.id];
 if(!a?.duration){
  const legacy=assets['voice:'+task.segment];
  const split=tasks.some(t=>t.segment===task.segment&&t.id!=='voice:'+task.segment&&assets[t.id]?.duration);
  return legacy?.duration&&!split?'unverified':'missing';
 }
 if(!a.provenance)return 'unverified';
 return a.provenance.text===task.text.trim()?'ready':'stale';
}
export function voiceInventory(tasks,assets){return tasks.map(t=>({...t,state:voiceState(t,assets,tasks)}));}
export function changedVoiceTasks(tasks,assets){return voiceInventory(tasks,assets).filter(t=>['missing','stale'].includes(t.state));}
