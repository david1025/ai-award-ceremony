import {VERIFIED_SOURCES} from './verified-sources.js';
import {awardEvidence} from './production-brief.js';
import {buildAudioPlan} from './audio-plan.js';
import {voiceInventory} from './voice-provenance.js';
import {ttsTasks} from './tts.js';
import {resolveAwardBrand} from './project.js';
export function productionCheck({segments,awards,scripts,assets,logos,mix}){
 const plan=buildAudioPlan({mode:'full',segments,assets,offsets:mix?.offsets});
 const inventory=voiceInventory(ttsTasks(segments,scripts),assets),missingVoice=inventory.filter(t=>t.state==='missing'),staleVoice=inventory.filter(t=>t.state==='stale'),unverifiedVoice=inventory.filter(t=>t.state==='unverified'),readyVoice=inventory.filter(t=>t.state==='ready');
 const missingLogos=[...new Set(awards.map(resolveAwardBrand).filter(b=>b&&!logos[b]))];
 const music=plan.events.filter(e=>e.track==='music');
 const missingEffects=['fx:hatch','fx:lift','fx:suspense','winner','fx:applause'].filter(id=>!assets[id]?.duration);
 const evidencePending=awards.filter(a=>!awardEvidence(a)).map(a=>a.id),verifiedSources=awards.filter(a=>awardEvidence(a)&&VERIFIED_SOURCES[a.id]).length;
 return {evidencePending,verifiedSources,missingVoice,staleVoice,unverifiedVoice,readyVoice,missingLogos,missingEffects,warnings:plan.warnings,muted:!!mix?.muted,noMusic:!music.length,duration:plan.duration};
}
export function productionSummary(r){
 return ['节目时长：'+r.duration+' 秒','公开来源已核对：'+r.verifiedSources+' 项（不等于已取得真实录屏）','未匹配定稿证据（显示自定义介绍）：'+(r.evidencePending?.join('、')||'无，15奖专属介绍已启用'),'缺失旁白：'+r.missingVoice.length+' 段'+(r.missingVoice.length?'（'+r.missingVoice.map(t=>t.label).join('、')+'）':''),'已核对旁白：'+r.readyVoice.length+' 段','过期旁白：'+r.staleVoice.length+' 段'+(r.staleVoice.length?'（'+r.staleVoice.map(t=>t.label).join('、')+'）':''),'未核对旧配音或手动导入：'+r.unverifiedVoice.length+' 段','缺失 Logo：'+(r.missingLogos.join('、')||'无'),'缺失推荐音效：'+(r.missingEffects.join('、')||'无'),'超时旁白：'+r.warnings.length+' 段',r.muted?'警告：当前静音':r.noMusic?'提示：未配置背景音乐':'背景音乐已配置'].join('\n');
}
