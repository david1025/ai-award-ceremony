import {buildAudioPlan} from './audio-plan.js';
import {ttsTasks} from './tts.js';
import {resolveAwardBrand} from './project.js';
export function productionCheck({segments,awards,scripts,assets,logos,mix}){
 const plan=buildAudioPlan({mode:'full',segments,assets,offsets:mix?.offsets});
 const missingVoice=ttsTasks(segments,scripts).filter(t=>!assets[t.id]?.duration&&!assets['voice:'+t.segment]?.duration);
 const missingLogos=[...new Set(awards.map(resolveAwardBrand).filter(b=>b&&!logos[b]))];
 const music=plan.events.filter(e=>e.track==='music');
 const missingEffects=['fx:hatch','fx:lift','fx:suspense','winner','fx:applause'].filter(id=>!assets[id]?.duration);
 return {missingVoice,missingLogos,missingEffects,warnings:plan.warnings,muted:!!mix?.muted,noMusic:!music.length,duration:plan.duration};
}
export function productionSummary(r){
 return ['节目时长：'+r.duration+' 秒','缺失旁白：'+r.missingVoice.length+' 段'+(r.missingVoice.length?'（'+r.missingVoice.map(t=>t.label).join('、')+'）':''),'缺失 Logo：'+(r.missingLogos.join('、')||'无'),'缺失推荐音效：'+(r.missingEffects.join('、')||'无'),'超时旁白：'+r.warnings.length+' 段',r.muted?'警告：当前静音':r.noMusic?'提示：未配置背景音乐':'背景音乐已配置'].join('\n');
}
