import {BRANDS,defaultAwards,validateAwards} from './project.js';
const AWARD_KEY='ai-awards-project-v1',LOGO_KEY='ai-awards-logos-v1';
export function readProject(){
 let awards=defaultAwards(),logos={},warning='';
 try{const raw=localStorage.getItem(AWARD_KEY);if(raw){const saved=JSON.parse(raw);awards=validateAwards(saved);if(awards.some((a,i)=>a.brand!==saved[i].brand)){warning='已纠正历史奖项的品牌绑定；已保留 Logo 和文案。';try{localStorage.setItem(AWARD_KEY,JSON.stringify(awards));}catch{}}}}catch{warning='奖项本地配置无法读取，已使用默认草案。';}
 try{const raw=localStorage.getItem(LOGO_KEY);if(raw)logos=validateLogos(JSON.parse(raw));}catch{warning+=' Logo 本地配置无法读取。';}
 return {awards,logos,warning};
}
export function validateLogos(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Logo 素材格式无效');
 const result={};
 for(const [brand,data] of Object.entries(value)){
  if(!BRANDS.includes(brand)||typeof data!=='string'||data.length>350000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data))throw Error('Logo 素材无效：'+brand);
  result[brand]=data;
 }
 return result;
}
export function saveAwards(awards){localStorage.setItem(AWARD_KEY,JSON.stringify(validateAwards(awards)));}
export function saveLogos(logos){localStorage.setItem(LOGO_KEY,JSON.stringify(validateLogos(logos)));}
export function decodeImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('图片无法解码'));im.src=src;});}
export async function normalizeLogo(file){
 if(!file||file.size>15*1024*1024)throw Error('图片请控制在15MB以内');
 if(!/\.(png|jpe?g|webp|svg)$/i.test(file.name))throw Error('请选择 PNG、JPEG、WebP 或 SVG');
 const url=URL.createObjectURL(file);
 try{
  const im=await decodeImage(url),w=im.naturalWidth,h=im.naturalHeight;
  if(!w||!h)throw Error('图片尺寸无效');
  for(const size of [512,384,256]){
   const ratio=Math.min(1,size/Math.max(w,h)),c=document.createElement('canvas');
   c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);
   const data=c.toDataURL('image/png');if(data.length<=350000)return data;
  }
  throw Error('Logo 纹理过于复杂，请使用较小的图片');
 }finally{URL.revokeObjectURL(url);}
}
