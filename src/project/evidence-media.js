const DB='ai-awards-evidence-v1',STORE='images';
export function validateEvidenceRecord(r){
 if(!/^a(?:0[1-9]|1[0-6])$/.test(r?.id)||typeof r.name!=='string'||!r.name||r.name.length>255||!/^https?:\/\//i.test(r.source)||r.source.length>1000||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!['self','permission'].includes(r.basis))throw Error('请填写来源链接、日期和素材使用依据');
 return {id:r.id,name:r.name,source:r.source,date:r.date,basis:r.basis};
}
async function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function transaction(mode,fn){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,mode),req=fn(tx.objectStore(STORE));tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(tx.error||req.error||Error('素材存储失败'));});}finally{d.close();}}
export const readEvidence=()=>transaction('readonly',s=>s.getAll());
export const deleteEvidence=id=>transaction('readwrite',s=>s.delete(id));
export async function saveEvidence(record,file){
 const r=validateEvidenceRecord(record);
 if(!file||file.size>12*1024*1024||!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('请选择 12MB 以内 PNG/JPEG/WebP');
 return transaction('readwrite',s=>s.put({...r,blob:file}));
}
export function decodeEvidence(record){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(record.blob),image=new Image();image.onload=()=>{URL.revokeObjectURL(url);resolve({record:validateEvidenceRecord(record),image});};image.onerror=()=>{URL.revokeObjectURL(url);reject(Error('图片无法解码'));};image.src=url;});}
