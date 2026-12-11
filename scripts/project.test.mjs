import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultAwards,validateAwards,timeline,resolveFrame,TOTAL,BRANDS,resolveAwardBrand} from '../src/project/project.js';
test('16 awards, 14 brands, 446 seconds and contiguous segments',()=>{
 const awards=defaultAwards(),s=timeline(awards);
 assert.equal(awards.length,16);assert.equal(BRANDS.length,14);assert.equal(new Set(awards.map(a=>a.brand)).size,14);
 assert.equal(s[0].start,0);assert.equal(s.at(-1).end,TOTAL);
 s.forEach((x,i)=>{assert.equal(x.end-x.start,x.duration);if(i)assert.equal(x.start,s[i-1].end);assert.equal(resolveFrame(s,x.start).id,x.id);});
 assert.equal(resolveFrame(s,TOTAL).id,'closing');assert.equal(TOTAL,446);assert.equal(resolveFrame(s,360).id,'a15');
 assert.equal(resolveFrame(s,226).id,'a09');assert.equal(resolveFrame(s,-1).id,'opening');
});
test('template time mapping and editable data validation',()=>{
 const a=defaultAwards(),s=timeline(a);assert.equal(resolveFrame(s,26).local,0);
 assert.equal(resolveFrame(s,380).local,17);
 a[0].title='测试奖项';assert.equal(validateAwards(a)[0].title,'测试奖项');
 assert.throws(()=>validateAwards(a.slice(1)));assert.throws(()=>validateAwards([...a.slice(0,14),a[0]]));
});

import {awardShot,wrapReason,plaqueContent,awardPresentation,reasonPages,reasonPageIndex,awardGraphicTime,cinemaAwardShot,cinemaOpeningShot,fitTextSize,winnerLayout,CINEMA_REASON_LAYOUT,cinemaReasonLayout} from '../src/scene/ceremony-graphics.js';
import {engineeringBeats,engineeringSpeechMarks,finaleCitationEnd,finaleSpeechCuts,fitDuration,REASON_VOICE_CUE,WINNER_CUE} from '../src/project/timing.js';
test('continuous camera position, look target and trophy rotation through award phases',()=>{
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 for(const t of [5,7,13,17,22]){
  const a=awardShot(t-.001),b=awardShot(t+.001),m=awardShot(t);
  assert.ok(distance(a.position,b.position)<.01);assert.ok(distance(a.target,b.target)<.01);
  assert.ok(Math.abs(a.rotation-b.rotation)<.001);
  for(const field of ['position','target'])assert.ok(distance(a[field].map((x,i)=>(m[field][i]-x)/.001),b[field].map((x,i)=>(x-m[field][i])/.001))<.02);
 }
});
test('winner names shrink to stay inside the laurel safe area',()=>{
 const c={font:'',measureText(value){const size=Number(this.font.match(/(\d+)px/)?.[1]||18);return {width:Array.from(value).length*size*.62};}};
 const claude=fitTextSize(c,'Claude',300,78,28,'700');
 const minimax=fitTextSize(c,'MiniMax',300,78,28,'700');
 const deepseek=fitTextSize(c,'DeepSeek',300,78,28,'700');
 const long=fitTextSize(c,'VeryLongModelName2026',300,78,28,'700');
 assert.equal(claude,78);assert.ok(minimax<78);assert.ok(deepseek<78);assert.ok(long>=28);
 assert.ok(Array.from('DeepSeek').length*deepseek*.62<=300);
 for(const a of [...defaultAwards(),{winner:'A very long custom model name 2026'}]){
  for(const logo of [false,true])for(const look of ['cinema','stage']){
   const l=winnerLayout(c,a.winner,logo,look);
   assert.ok(l.left>=l.safeLeft-.001&&l.right<=l.safeRight+.001);
   assert.equal(l.hasLogo,logo);assert.ok(l.laurelY<l.baseline);
  }
 }
});
test('wrap reason without losing characters',()=>{
 const c={measureText:s=>({width:Array.from(s).length*22})};
 const text='这是用于验证换行功能的获奖理由。'.repeat(3);
 const lines=wrapReason(c,text,220,22);
 assert.ok(lines.length>1);assert.equal(lines.join(''),text);assert.ok(lines.every(l=>c.measureText(l).width<=220));
});


test('cinema award citations wrap inside the left safe area and paginate without clipping',()=>{
 const c={font:'',measureText(value){const size=Number(this.font.match(/([0-9]+)px/)?.[1]||25);let width=0;for(const ch of Array.from(value))width+=ch.charCodeAt(0)<256?size*.56:size;return {width};}};
 const samples=[
  '二月登场，开放权重，给工程团队多一个能自己部署的选择。',
  '从 Muse Spark 到 Muse Wonder，Meta 再把重心推向长程工程任务。',
  '这是一段很长的获奖理由，用来验证导入新台本以后，无论中文、英文品牌名称还是混合文本，都不会越过左侧安全边界。'.repeat(3)
 ];
 for(const reason of samples){
  const pages=reasonPages(c,reason,CINEMA_REASON_LAYOUT.maxWidth,CINEMA_REASON_LAYOUT.fontSize,CINEMA_REASON_LAYOUT.maxRows);
  assert.equal(pages.flat().join(''),reason);
  assert.ok(pages.every(page=>page.length<=CINEMA_REASON_LAYOUT.maxRows));
  for(const line of pages.flat())assert.ok(c.measureText(line).width<=CINEMA_REASON_LAYOUT.maxWidth+1,line);
  const layout=cinemaReasonLayout(pages[0].length);
  assert.ok(layout.left>=32&&layout.right<=420);
  assert.equal(layout.maxWidth,380);assert.equal(layout.centerX,230);assert.equal(layout.left+layout.maxWidth,layout.right);
  assert.ok(layout.centerX-layout.maxWidth/2>=32);
  assert.ok(layout.centerX+layout.maxWidth/2<=420);
  assert.ok(layout.y>=layout.centerY-(layout.maxRows-1)*layout.lineHeight/2);
 }
});

test('plaque follows current award and does not leak winner before reveal',()=>{
 const awards=defaultAwards();const a=awards.find(a=>a.id==='a15');
 assert.deepEqual(plaqueContent('award',a,6),{title:a.title,subtitle:'2026 AI AWARDS'});
 assert.deepEqual(plaqueContent('award',a,8.5),{title:a.title,subtitle:'2026 AI AWARDS'});
 assert.deepEqual(plaqueContent('award',a,8.9),{title:a.title,subtitle:a.winner});
 assert.deepEqual(plaqueContent('award',a,20),{title:a.title,subtitle:a.winner});
 assert.equal(plaqueContent('award',awards[0],20).title,awards[0].title);
 assert.deepEqual(plaqueContent('stage',a,20),{title:'AI MODEL AWARDS',subtitle:'2026'});
});

test('three exclusive award phases, long citation pages and cache consistency',()=>{
 const c={measureText:s=>({width:Array.from(s).length*29})};
 const reason='测试获奖理由'.repeat(40),pages=reasonPages(c,reason);
 assert.equal(pages.flat().join(''),reason);assert.ok(pages.length>1);
 for(let t=0;t<=30;t+=.01){
  const s=awardPresentation(t,pages.length),q=awardGraphicTime(t,pages.length);
  assert.equal(awardPresentation(q).phase,s.phase);
  assert.ok(!(s.winnerVisible&&s.reasonVisible));
  if(s.phase==='reason')assert.equal(reasonPageIndex(q,pages.length),reasonPageIndex(t,pages.length));
 }
 assert.equal(awardPresentation(2).phase,'title');assert.equal(awardPresentation(10).phase,'winner');assert.equal(awardPresentation(20).phase,'reason');
 const awards=defaultAwards();awards.find(a=>a.id==='a15').reason=reason;assert.equal(validateAwards(awards).find(a=>a.id==='a15').reason,reason);
});

test('canonical brand repairs persisted mismatch without overriding explicit text-only',()=>{
 const a=defaultAwards(),claude=a.find(x=>x.id==='a15');
 assert.equal(claude.winner,'Claude');claude.brand='DeepSeek';
 assert.equal(resolveAwardBrand(claude),'Claude');assert.equal(validateAwards(a).find(x=>x.id==='a15').brand,'Claude');
 assert.equal(resolveAwardBrand({...claude,brand:''}),'');
 assert.equal(resolveAwardBrand({winner:'Custom model',brand:'Qwen'}),'Qwen');
});
test('award reveal lands quickly and citation takes over without a second blank beat',()=>{
 for(const count of [1,2,3,4]){
  for(let i=0;i<count;i++){
   const boundary=13+17*i/count;
   assert.equal(awardPresentation(boundary,count).phase,'reason');
   assert.ok(awardPresentation(boundary+.18,count).alpha>0,'citation begins fading in immediately');
   assert.ok(awardPresentation(boundary+.55,count).alpha>0,'citation remains visible after handoff');
  }
 }
 assert.equal(awardPresentation(2).alpha,1);
 assert.equal(awardPresentation(7.6).alpha,0,'keep a deliberate suspense beat before the winner');
 assert.equal(awardPresentation(8.1).alpha,0,'name begins on the reveal frame');
 assert.ok(awardPresentation(8.2).alpha>0&&awardPresentation(8.2).alpha<1,'winner lands in a short reveal');
 assert.equal(awardPresentation(8.5).alpha,1,'winner is fully readable quickly');
 assert.ok(awardPresentation(12.8).alpha>0,'winner stays readable until the handoff');
 assert.equal(awardPresentation(13).phase,'reason');
 assert.ok(awardPresentation(13.2).alpha>0&&awardPresentation(13.2).alpha<1,'reason fades in without waiting through the old gap');
 assert.equal(awardPresentation(30).alpha,0);
});

test('cinema camera is continuous and places trophy on the right during reveal',()=>{
 for(const t of [5,7,13,17,22]){const a=cinemaAwardShot(t-.001),b=cinemaAwardShot(t+.001);assert.ok(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.01);assert.ok(Math.hypot(...a.target.map((x,i)=>x-b.target[i]))<.01);}
 assert.ok(cinemaAwardShot(10).target[0]<-.8);assert.equal(cinemaOpeningShot(33).name,'盛典主标题');
});

test('cinema award plaque tracks camera yaw continuously',()=>{for(let i=0;i<=3000;i++){const t=i/100,s=cinemaAwardShot(t);assert.ok(Math.abs(s.rotation-Math.atan2(s.position[0],s.position[2]))<1e-10);if(t>=8&&t<=12)assert.ok(s.target[0]<-1.8);} });
test('cinema citation stays visible through speech, then clears before the trophy returns to centre',()=>{
 const end=22,count=2;
 assert.equal(reasonPageIndex(13,count,end),0);
 assert.equal(reasonPageIndex(17.5,count,end),1);
 assert.ok(awardPresentation(21.2,count,end).alpha>0);
 assert.equal(awardPresentation(end,count,end).alpha,0);
 const holdA=cinemaAwardShot(end+.1,end),holdB=cinemaAwardShot(end+.17,end);
 assert.deepEqual(holdA.position,holdB.position,'camera holds the left composition while the citation fades');
 const moving=cinemaAwardShot(end+.5,end),returned=cinemaAwardShot(end+3.9,end);
 assert.notDeepEqual(moving.position,holdA.position,'camera begins its return only after the citation has cleared');
 assert.ok(Math.abs(returned.position[0])<.001&&Math.abs(returned.target[0])<.001,'trophy finishes centred');
 assert.ok(Math.abs(returned.position[2]-9.6)<.001);
});
test('automatic award duration reserves time for the citation fade and trophy return',()=>{
 const splitDuration=fitDuration(30,'award','a01',{'voice:a01:reason':{duration:12}},t=>t,0);
 assert.ok(splitDuration>30);
 const spokenEndLocal=14.1+12*30/splitDuration;
 assert.ok(spokenEndLocal+.65<=25.5+.01,'reason audio plus hold finishes before the camera return reserve');
 const legacyDuration=fitDuration(30,'award','a01',{'voice:a01':{duration:28}},t=>t,0);
 assert.ok(legacyDuration>30);
 assert.ok(28*30/legacyDuration<=24.85+.01,'legacy full-segment narration also leaves room for the camera return');
});

import {buildAudioPlan,stageOffset,validateMix} from '../src/project/audio-plan.js';
import {ttsTasks,voiceSlots} from '../src/project/tts.js';
test('TTS creates 50 independent clips and schedules award phases without overlap',()=>{
 const segments=timeline(defaultAwards()),tasks=ttsTasks(segments,{});assert.equal(tasks.length,50);assert.equal(new Set(tasks.map(t=>t.id)).size,50);
 const s=segments.find(s=>s.id==='a15'),ids=voiceSlots(s),assets=Object.fromEntries(ids.map(id=>[id,{duration:1}]));assets['voice:a15']={duration:40};
 const plan=buildAudioPlan({mode:'full',segments,awardId:s.id,assets});const clips=plan.events.filter(e=>e.track==='voice');assert.deepEqual(clips.map(e=>e.id),ids);assert.equal(clips[0].start,s.start+1);assert.ok(Math.abs(clips[1].start-s.start-stageOffset(segments,s,8.1))<1e-6);assert.ok(clips[0].end<=clips[1].start&&clips[1].end<=clips[2].start);
 const over=buildAudioPlan({mode:'award',segments,awardId:s.id,assets:{[ids[0]]:{duration:30}}});assert.equal(over.warnings[0].id,ids[0]);assert.equal(over.events[0].end,8.1);
});
test('audio cues follow award retiming; narration fits segment boundaries',()=>{
 const segments=timeline(defaultAwards()),assets={music:{duration:5},title:{duration:1},winner:{duration:1},reason:{duration:1},'voice:a15':{duration:60}};
 const p=buildAudioPlan({mode:'full',segments,awardId:'a15',assets});
 assert.equal(p.duration,TOTAL);assert.equal(p.events.filter(e=>e.id==='winner').length,15);assert.equal(p.warnings.length,1);
 const s=segments.find(s=>s.id==='a15'),cue=p.events.find(e=>e.id==='winner'&&e.start>s.start);
 assert.ok(Math.abs(resolveFrame(segments,cue.start).local-8.32)<.0001);
 assert.equal(p.events.find(e=>e.id==='voice:a15').start,s.start+1);assert.equal(p.events.find(e=>e.id==='voice:a15').end,s.end);
  assert.equal(p.events.filter(e=>e.id==='title').find(e=>e.start>=s.start).start,s.start+1);
 const sample=buildAudioPlan({mode:'award',segments,awardId:'a15',assets});
 assert.equal(sample.events.find(e=>e.id==='winner').start,8.32);assert.equal(sample.events.find(e=>e.id==='reason').start,13.05);
 assert.equal(sample.warnings[0].available,30);
 assert.deepEqual(buildAudioPlan({mode:'asset',segments,assets}).events,[]);
 assert.equal(validateMix({music:9,fx:-2}).music,1);assert.equal(validateMix({music:9,fx:-2}).fx,0);
});

import {scriptFor,makeCues,cueAt,toSrt,validateNarration,captionPresentation} from '../src/project/narration.js';
import {validateBackup} from '../src/project/backup.js';
test('prior project backups keep retired narration scripts and audio',()=>{
 const oldBackup={
  format:'ai-awards-project',version:1,awards:defaultAwards(),logos:{},
  scripts:{recap:{text:'旧版年度回顾'},rules:{text:'旧版评选说明'},a04:{winner:'自定义播报'}},
  audio:[{id:'voice:recap',name:'recap.wav',type:'audio/wav',data:btoa('audio')}]
 };
 const restored=validateBackup(oldBackup);
 assert.deepEqual(restored.scripts,oldBackup.scripts);
 assert.equal(restored.records[0].id,'voice:recap');
 const plan=buildAudioPlan({mode:'full',segments:timeline(restored.awards),assets:{'voice:recap':{duration:27}}});
 assert.equal(plan.events.length,0);
});
test('GLM prelude supplies its own lead-in and honours edited award text',()=>{
 const glm=timeline(defaultAwards()).find(s=>s.id==='a04');
 assert.equal(scriptFor(glm,{}).title,'年度最佳架构创新奖');
 assert.equal(scriptFor(glm,{}).winner,'获奖者，GLM-5.4。');
 const custom={...glm,award:{...glm.award,reason:'自定义理由'}};
 assert.equal(scriptFor(custom,{}).title,glm.award.title);
 assert.equal(scriptFor(custom,{}).reason,'自定义理由');
});
test('subtitles never overlap: fade out, short blank gap, then fade in',()=>{
 const cues=[{start:0,end:2,text:'上一句'},{start:2,end:4,text:'下一句'}];
 const start=captionPresentation(cues,0),middle=captionPresentation(cues,2.1),next=captionPresentation(cues,2.4),end=captionPresentation(cues,4.1);
 assert.equal(start.current.text,'上一句');assert.equal(start.currentAlpha,0);
 assert.equal(middle.current,null,'clean gap after the previous subtitle');
 assert.equal(next.current.text,'下一句');assert.equal(next.previous,null);
 assert.equal(next.previousAlpha,0);
 assert.ok(next.currentAlpha>0&&next.currentAlpha<1);
 assert.equal(end.current,null);
});
test('optional extended timing preserves phase order and avoids truncating narration',()=>{
 const a=defaultAwards(),assets={'voice:a15':{duration:65},'voice:opening':{duration:37}};
 const s=timeline(a,{auto:true,assets});assert.equal(s.at(-1).end,486,'legacy narration leaves time for the citation exit and camera return');
 const finale=s.find(x=>x.id==='a15');assert.equal(finale.duration,88);
 const cues=makeCues(finale,scriptFor(finale,{}),t=>stageOffset(s,finale,t));
 assert.ok(!cueAt(cues,finale.start+1).includes('Claude'));
 assert.ok(cueAt(cues,finale.start+stageOffset(s,finale,9)).includes('Claude'));
 assert.equal(buildAudioPlan({mode:'full',segments:s,assets}).warnings.length,0);
 assert.equal(buildAudioPlan({mode:'award',segments:s,awardId:'a15',assets,sampleDuration:66}).warnings.length,0);
 assert.match(toSrt(cues),/ --> /);assert.equal(resolveFrame(s,472).id,'closing');
 assert.throws(()=>validateNarration({bad:{text:'x'}},s));
});

import {exportSpec,frameTime,slicePlan} from '../src/project/export-plan.js';
test('1080p60 export schedules every frame at fixed time, independent of realtime',()=>{
 const s=exportSpec(490,60);assert.equal(s.frames,29400);assert.equal(s.duration,490);
 assert.equal(exportSpec(490,30).frames,14700);assert.equal(frameTime(29399,60),29399/60);
 assert.equal(exportSpec(.1,60).frames,6);assert.equal(exportSpec(3,60).frames,180);
 assert.throws(()=>exportSpec(30,24));
 const p=slicePlan({duration:30,events:[{start:0,end:30},{start:7,end:8}]},3);assert.deepEqual(p.events,[{start:0,end:3}]);
});

import {openingState,OPENING_CHAPTERS,closingState,CLOSING_CHAPTERS,interludeState,ceremonyEntrance} from '../src/scene/opening-sequence.js';

test('opening uses a 22 second five-beat sequence and four-second handoff',()=>{
 assert.deepEqual(OPENING_CHAPTERS.map(x=>[x.id,x.start,x.end]),[['dark',0,3],['lights',3,7],['lift',7,12],['detail',12,16],['title',16,22]]);
 assert.equal(openingState(0).dark,1);assert.equal(openingState(22).dark,1);
 assert.equal(interludeState('intro',0).alpha,0);assert.equal(interludeState('intro',2).alpha,1);assert.equal(interludeState('intro',4).alpha,0);
 for(let i=1;i<2200;i++){const t=i/100,s=openingState(t),a=cinemaOpeningShot(t-.001),b=cinemaOpeningShot(t+.001);assert.ok(s.alpha>=0&&s.alpha<=1.000001);assert.ok(Math.hypot(...a.position.map((x,j)=>x-b.position[j]))<.02);assert.ok(Math.hypot(...a.target.map((x,j)=>x-b.target[j]))<.02);}
 assert.equal(openingState(18).chapter.id,'title');
});
test('archived recap still has a clean card gap',()=>{assert.equal(interludeState('recap',5).alpha,0);assert.equal(interludeState('recap',5.5).alpha,0);assert.ok(interludeState('recap',6.2).alpha>0);});
test('closing chapters fade out, leave gaps, and reveal the next card sequentially',()=>{
 assert.equal(CLOSING_CHAPTERS.at(-1).end,38);
 for(const c of CLOSING_CHAPTERS){assert.equal(closingState(c.start).alpha,0);assert.equal(closingState((c.start+c.end)/2).alpha,1);}
 assert.equal(closingState(38).dark,1);assert.equal(closingState(30).dark,0);
 assert.equal(interludeState('recap',5).alpha,0);
 assert.equal(interludeState('recap',20).alpha,0);
 assert.equal(interludeState('intro',2).alpha,1);
});

// Preset mapping, subpath compatibility and failed downloads.
import {PRESETS,DEFAULT_PRESETS,presetUrl,fetchPreset} from '../src/project/ceremony-presets.js';
import {test as presetTest} from 'node:test';
import presetAssert from 'node:assert/strict';
presetTest('ceremony presets resolve under Pages and preserve voice slots',async()=>{
 presetAssert.deepEqual(DEFAULT_PRESETS.map(file=>PRESETS[file].slot),['music','winner']);
 presetAssert.equal(presetUrl('/ai-award-ceremony/','award-fanfare.ogg'),'/ai-award-ceremony/audio/ceremony/award-fanfare.ogg');
 presetAssert.throws(()=>presetUrl('/','../secret'));
 const record=await fetchPreset('/','award-fanfare.ogg',async()=>({ok:true,blob:async()=>new Blob(['audio'])}));
 presetAssert.equal(record.id,'winner');
 await presetAssert.rejects(fetchPreset('/','five-armies.ogg',async()=>({ok:false})));
});

import {refreshAwardReasons} from '../src/project/project.js';
presetTest('updated award citations separate screen copy from narration and retain custom winners',()=>{
 const awards=defaultAwards();
 presetAssert.equal(awards.length,16);
 for(const award of awards){
  const reason=scriptFor({kind:'award',id:award.id,award},{}).reason;
  presetAssert.ok(award.reason.length>0&&award.reason.length<reason.length);
 }
 const changed=awards.map(a=>({...a,reason:'自定义',winner:a.id==='a01'?'自定义品牌':a.winner}));
 const [custom,updated]=refreshAwardReasons(changed);
 presetAssert.equal(custom.reason,'自定义');
 presetAssert.equal(scriptFor({kind:'award',id:custom.id,award:custom},{}).reason,'自定义');
 presetAssert.equal(updated.reason,awards[1].reason);
});

import {BUNDLED_LOGOS,logoUrl} from '../src/project/bundled-logos.js';
presetTest('all default brands have bundled logo mappings',()=>{presetAssert.ok(defaultAwards().every(a=>logoUrl('./',a.brand)));presetAssert.equal(Object.keys(BUNDLED_LOGOS).length,14);presetAssert.equal(logoUrl('./','unknown'),null);});

test('opening trophy reveal is reserved for the later exhibit handoff',()=>{assert.equal(openingState(0).reveal,0);assert.equal(openingState(9.2).reveal,0);assert.equal(openingState(11.7).reveal,1);assert.equal(openingState(18).chapter.id,'title');});

test('archived opening narration does not play or extend film; split narration expands award',()=>{const assets={'voice:opening':{duration:40},'voice:a01:title':{duration:12},'voice:a01:winner':{duration:9},'voice:a01:reason':{duration:35}};const s=timeline(defaultAwards(),{auto:true,assets});const p=buildAudioPlan({mode:'full',segments:s,assets});assert.ok(!p.events.some(e=>e.id==='voice:opening'));assert.equal(s[0].duration,22);assert.equal(p.warnings.length,0);assert.ok(s.find(x=>x.id==='a01').duration>22);});

import {SCENE_PRESETS} from '../src/project/ceremony-presets.js';
test('scene music crossfades, coalesces consecutive awards and falls back',()=>{const segments=timeline(defaultAwards());const assets={music:{duration:60},'music:opening':{duration:80},'music:award':{duration:70},'music:finale':{duration:90}};const plan=buildAudioPlan({mode:'full',segments,assets});const music=plan.events.filter(e=>e.track==='music');assert.equal(music[0].id,'music:opening');assert.equal(music.filter(e=>e.id==='music:award').length,1);assert.ok(music[1].start<music[0].end);assert.equal(music[1].fadeIn,music[0].fadeOut);assert.equal(music.at(-1).end,TOTAL);const sample=buildAudioPlan({mode:'award',segments,awardId:'a15',assets});assert.equal(sample.events[0].id,'music:finale');assert.equal(SCENE_PRESETS.length,6);});

import {hatchState,liftY,HATCH_TIMING} from '../src/scene/reveal-motion.js';
test('mechanical aperture opens before lift and base stays below lip until complete',()=>{assert.equal(hatchState(0).aperture,0);assert.equal(hatchState(2.15).aperture,1);assert.equal(hatchState(2.2).lift,0);assert.equal(hatchState(2.2).visible,false);for(let t=2.25;t<4.7;t+=.025){const s=hatchState(t);assert.equal(s.aperture,1);assert.ok(liftY(s.lift,3)<0);assert.equal(openingState(t).reveal,0);}assert.equal(liftY(1,3),0);assert.equal(hatchState(4.7).lift,1);assert.ok(HATCH_TIMING.holdEnd>HATCH_TIMING.liftEnd);});

import {revealLighting} from '../src/scene/reveal-motion.js';
test('reveal lighting stays subdued until lift then illuminates hero',()=>{const a=revealLighting(1),b=revealLighting(2.25),c=revealLighting(4.7);assert.deepEqual(a,b);assert.ok(c.key>a.key*4);assert.ok(c.fill>a.fill&&c.reflection>a.reflection);assert.deepEqual(c,revealLighting(6));});

test('metal close-up limits highlights without dimming first reveal',()=>{const hero=revealLighting(5),detail=revealLighting(19),rest=revealLighting(29);assert.ok(hero.reflection>=1.4);assert.ok(detail.reflection<1.15&&detail.key<150&&detail.exposure<hero.exposure&&detail.roughness>hero.roughness);assert.deepEqual(rest,hero);for(let t=0;t<37;t+=.02){const a=revealLighting(t),b=revealLighting(t+.02);assert.ok(Math.abs(a.reflection-b.reflection)<.02);assert.ok(Math.abs(a.exposure-b.exposure)<.01);}});

import {musicStart} from '../src/project/audio-plan.js';
import {encodeWav,creditsText,gitBlobHash} from '../src/project/audio-delivery.js';
test('music offsets persist in mix and override built-in default safely',()=>{const assets={music:{name:'five-armies.ogg',duration:80}};assert.equal(musicStart('music',assets),20);assert.equal(musicStart('music',assets,{music:0}),0);assert.equal(musicStart('music',assets,{music:900}),79.75);const mix=validateMix({offsets:{music:12,'music:award':4,bad:1}});assert.deepEqual(mix.offsets,{music:12,'music:award':4});const p=buildAudioPlan({mode:'full',segments:timeline(defaultAwards()),assets,offsets:mix.offsets});assert.equal(p.events[0].sourceStart,12);});
test('WAV header and credits distinguish verified assets from matching names',async()=>{const blob=encodeWav({numberOfChannels:2,length:2,sampleRate:48000,getChannelData:()=>new Float32Array([-1,1])});const v=new DataView(await blob.arrayBuffer());assert.equal(v.getUint32(40,true),8);assert.equal(v.getInt16(44,true),-32768);assert.equal(v.getInt16(48,true),32767);const p={events:[{id:'music'},{id:'music'},{id:'voice:a01'}]},a={music:{name:'x.ogg'},'voice:a01':{name:'voice.wav'}},m=[{file:'x.ogg',title:'Song',author:'Author',license:'CC-BY',licenseUrl:'url',source:'src',notes:'edited'}];assert.match(creditsText(p,a,m,{music:true}),/Song — Author/);assert.doesNotMatch(creditsText(p,a,m),/Song — Author/);assert.match(creditsText(p,a,m),/待使用者核实/);});

import {productionCheck} from '../src/project/production-check.js';
import {EFFECT_PRESETS} from '../src/project/ceremony-presets.js';
test('mechanical effects follow opening and suspense precedes reveal',()=>{const segments=timeline(defaultAwards()),assets={'fx:hatch':{duration:1.65},'fx:lift':{duration:2.4},'fx:suspense':{duration:2.35},'fx:applause':{duration:3.4},winner:{duration:2.4}};const p=buildAudioPlan({mode:'full',segments,assets});assert.equal(p.events.find(e=>e.id==='fx:hatch').start,7.55);assert.equal(p.events.find(e=>e.id==='fx:lift').start,9.25);const a=segments.find(s=>s.id==='a01'),fx=p.events.filter(e=>e.start>=a.start&&e.end<=a.end);assert.ok(fx.find(e=>e.id==='fx:suspense').end<=fx.find(e=>e.id==='winner').start);assert.ok(fx.find(e=>e.id==='fx:applause').start>fx.find(e=>e.id==='winner').start);assert.equal(EFFECT_PRESETS.length,4);const r=productionCheck({segments,awards:defaultAwards(),scripts:{},assets,logos:{},mix:{}});assert.equal(r.missingVoice.length,50);assert.equal(r.missingEffects.length,0);assert.ok(r.noMusic);});

import {rangePlan,chapterJobs,safeFilename,remainingSeconds} from '../src/project/export-plan.js';
test('chapter ranges preserve source position and envelope across cuts',()=>{const p=rangePlan({events:[{id:'music',start:0,end:40,loop:true,sourceStart:20,fadeIn:2,fadeOut:2},{id:'voice',start:9,end:12}]},10,5);assert.deepEqual(p.events[0],{id:'music',start:0,end:5,loop:true,sourceStart:20,fadeIn:2,fadeOut:2,envelopeStart:-10,envelopeEnd:30,sourceElapsed:10});assert.equal(p.events[1].sourceElapsed,1);assert.equal(p.events[1].end,2);const s=timeline(defaultAwards());assert.equal(chapterJobs(s,'batch-awards').length,16);assert.equal(chapterJobs(s,'batch-chapters').length,19);assert.equal(chapterJobs(s,'chapter','opening')[0].length,22);assert.equal(remainingSeconds(10,100,5),45);assert.equal(remainingSeconds(0,100,5),null);assert.equal(safeFilename('a/b:c'),'a-b-c');});

import {voiceInventory,changedVoiceTasks,voiceMetadata} from '../src/project/voice-provenance.js';
test('voice provenance distinguishes changed, legacy and missing; no automatic legacy replacement',()=>{const tasks=ttsTasks(timeline(defaultAwards()),{}),a=tasks[0],b=tasks[1],c=tasks[2];const assets={[a.id]:{duration:1,provenance:voiceMetadata({text:a.text})},[b.id]:{duration:2,provenance:{text:'old'}},[c.id]:{duration:3}};assert.deepEqual(voiceInventory(tasks.slice(0,4),assets).map(t=>t.state),['ready','stale','unverified','missing']);assert.deepEqual(changedVoiceTasks(tasks.slice(0,4),assets).map(t=>t.id),[b.id,tasks[3].id]);assert.equal(voiceMetadata({text:'a',apiKey:'secret'}).apiKey,undefined);});

import {missingPresetAssignments,productionOverview,exportDiagnostic} from '../src/project/production-prep.js';
test('production preparation fills missing slots without replacing custom assets',()=>{const a=missingPresetAssignments({});assert.equal(a.length,10);assert.equal(missingPresetAssignments({'music:opening':{duration:3},winner:{duration:2}}).length,8);assert.ok(!missingPresetAssignments({winner:{duration:2}}).some(([id])=>id==='winner'));assert.match(exportDiagnostic(new Error('256MB')),/分章节/);const r=productionCheck({segments:timeline(defaultAwards()),awards:defaultAwards(),scripts:{},assets:{},logos:{},mix:{}});assert.equal(productionOverview(r,{}).length,4);});

import {transitionAt,blendShots,chapterShot,studioLighting,blendLighting,blendAngle} from '../src/scene/chapter-transition.js';
import {cinemaClosingShot} from '../src/scene/ceremony-graphics.js';
test('non-black chapter transitions preserve a continuous camera, yaw and studio lighting',()=>{const shots={awardShot,cinemaAwardShot,cinemaOpeningShot,cinemaClosingShot};for(const segments of [timeline(defaultAwards()),timeline(defaultAwards(),{auto:true,assets:{'voice:intro':{duration:12},'voice:a15':{duration:70}}})]){assert.equal(transitionAt(segments,segments[1].start),null);for(const s of segments.slice(2)){const sample=t=>{const p=transitionAt(segments,t);assert.ok(p);const a=chapterShot(p.from,true,segments,shots),b=chapterShot(p.to,true,segments,shots);return {p,pose:blendShots(a,b,p.weight),light:blendLighting(studioLighting(p.from.local,p.from.kind,p.from.award?.theme),studioLighting(p.to.local,p.to.kind,p.to.award?.theme),p.weight)};};const a=sample(s.start-.001),b=sample(s.start+.001),c=sample(s.start);assert.ok(Math.hypot(...a.pose.position.map((x,i)=>x-b.pose.position[i]))<.05,s.id);assert.ok(Math.hypot(...a.pose.target.map((x,i)=>x-b.pose.target[i]))<.05,s.id);assert.ok(Math.abs(a.pose.rotation-b.pose.rotation)<.01,s.id);assert.ok(Math.abs(a.light.key-b.light.key)<1,s.id);assert.equal(c.p.textLight,0);assert.equal(c.p.weight,.5);assert.ok(a.p.textLight<.001&&b.p.textLight<.001);}}assert.ok(Math.abs(blendAngle(3.13,-3.13,.5)-Math.PI)<.001);});

import {logoBackdrop} from '../src/scene/ceremony-graphics.js';
test('logo contrast selection ignores transparent pixels and preserves light artwork',()=>{assert.equal(logoBackdrop(new Uint8Array([0,0,0,0,255,255,255,255])),false);assert.equal(logoBackdrop(new Uint8Array([0,0,0,255,0,0,0,0])),true);assert.equal(logoBackdrop(new Uint8Array([255,170,90,255,30,160,255,255])),false);assert.equal(logoBackdrop(new Uint8Array([0,0,0,0])),false);});

test('cinematic award shot receives its own segment timing during transitions',()=>{
 let received=null;
 const shots={cinemaAwardShot:(local,segment)=>{received=segment;return {position:[0,0,1],target:[0,0,0],rotation:0};},awardShot:()=>({position:[0,0,1],target:[0,0,0],rotation:0})};
 chapterShot({kind:'award',id:'a03',local:18},true,[],shots);
 assert.equal(received.id,'a03');
});

import {drawOverlay} from '../src/scene/ceremony-graphics.js';
test('cinema trophy stays centred until the entire award title has faded',()=>{
 const centre=cinemaAwardShot(0);
 for(let t=0;t<7;t+=.025){assert.deepEqual(cinemaAwardShot(t).position,centre.position);assert.deepEqual(cinemaAwardShot(t).target,centre.target);}
 assert.equal(awardPresentation(7).alpha,0);assert.deepEqual(cinemaAwardShot(7).target,centre.target);
 assert.ok(cinemaAwardShot(7.5).target[0]<-.5);assert.ok(cinemaAwardShot(8.1).target[0]<-1.8);
 assert.ok(cinemaAwardShot(10).target[0]<-1.8);
});
test('consecutive wins hold the trophy in the same pose and lighting settles after reveal',()=>{
 const first=cinemaAwardShot(30,24.5,{nextSameBrand:true}),second=cinemaAwardShot(0,24.5,{previousSameBrand:true});
 const reveal=cinemaAwardShot(8.1,24.5,{previousSameBrand:true});
 assert.deepEqual(first.position,second.position);
 assert.deepEqual(first.target,second.target);
 assert.deepEqual(reveal.target,second.target);
 const earlier=studioLighting(8.1,'award','gold'),glint=studioLighting(8.65,'award','gold'),later=studioLighting(12,'award','gold');
 assert.ok(glint.rim>earlier.rim);
 assert.notDeepEqual(glint.rimPosition,earlier.rimPosition);
 assert.deepEqual(later.rimPosition,earlier.rimPosition);
});
test('GLM reveals with the winner voice, clears the card for the plaque, and restores the reason framing',()=>{
 const story='engineering';
 const brief=engineeringBeats(22,1,2.5),longer=engineeringBeats(22,1,4.5);
 assert.ok(brief.modify<brief.test&&brief.test<brief.count);
 assert.ok(brief.count<longer.count&&longer.count<=5.35);
 assert.ok(awardPresentation(10.5,1,24.5,story).winnerVisible);
 assert.equal(awardPresentation(11.5,1,24.5,story).alpha,0);
 assert.equal(cinemaAwardShot(12,24.5,{story}).name,'铭牌特写');
 assert.ok(cinemaAwardShot(13,24.5,{story}).target[0]<-1.8);

 const segments=timeline(defaultAwards()),glm=segments.find(s=>s.id==='a04'),llama=segments.find(s=>s.id==='a14');
 const assets={music:{duration:15},winner:{duration:4},'voice:a04:winner':{duration:1}};
 const plan=buildAudioPlan({mode:'full',segments,assets});
 const chapter=rangePlan(plan,glm.start,glm.duration);
 const impact=chapter.events.find(e=>e.id==='winner'),voice=chapter.events.find(e=>e.id==='voice:a04:winner');
 assert.ok(Math.abs(impact.start-8.32*22/30)<1e-6);
 assert.ok(impact.start>=voice.start);
 const cues=plan.events.find(e=>e.track==='music').gainPoints;
 assert.ok(cues.every(([t],i)=>!i||t>cues[i-1][0]));
 assert.deepEqual(cues.find(([t])=>t===llama.start),[llama.start,.42]);
});
test('GLM timing detects the two spoken pauses and falls back for an uninterrupted voice clip',()=>{
 const sampleRate=1000,duration=4,samples=new Float32Array(duration*sampleRate);
 samples.fill(.3,50,1260);
 samples.fill(.3,1530,2480);
 samples.fill(.3,2800,3600);
 const buffer={sampleRate,duration,getChannelData:()=>samples};
 const marks=engineeringSpeechMarks(buffer);
 assert.equal(marks.count,.7);
 assert.ok(marks.modify<marks.test&&marks.test<marks.count);
 assert.ok(engineeringBeats(22,1,4,marks).count<engineeringBeats(22,1,4).count);
 samples.fill(.3);
 assert.equal(engineeringSpeechMarks(buffer),null);
});
test('Claude research progresses through three shots and leaves a clean final trophy hold',()=>{
 for(const speechEnd of [16,24.5,30]){
  const story='finale',end=finaleCitationEnd(speechEnd);
  const names=[13.2,17.9,22.8].map(t=>cinemaAwardShot(t,end,{story}).name);
  assert.deepEqual(names,['找到财报','核对数字与引文','交付报告']);
  const landing=cinemaAwardShot(29,end,{story}),closing=cinemaAwardShot(30,end,{story});
  assert.equal(landing.name,'压轴奖杯');
  assert.deepEqual(landing.position,closing.position);
  assert.deepEqual(landing.target,closing.target);
  assert.equal(landing.target[0],0);
  assert.equal(awardPresentation(end,1,end,story).alpha,0);
 }
});
test('Claude follows the sentence breaks and holds the score under the end of the narration',()=>{
 const sampleRate=1000,duration=20,samples=new Float32Array(duration*sampleRate);
 samples.fill(.25,50,6340);
 samples.fill(.25,7140,11620);
 samples.fill(.25,12420,19700);
 const buffer={sampleRate,duration,getChannelData:()=>samples};
 const cuts=finaleSpeechCuts(buffer);
 assert.ok(Math.abs(cuts[0]-.343)<.002&&Math.abs(cuts[1]-.607)<.002);
 assert.deepEqual(finaleSpeechCuts(null),[.34,.6]);
 assert.equal(cinemaAwardShot(17.99,25,{story:'finale',finaleCuts:[18,21]}).name,'找到财报');
 assert.equal(cinemaAwardShot(18,25,{story:'finale',finaleCuts:[18,21]}).name,'核对数字与引文');
 assert.equal(cinemaAwardShot(21,25,{story:'finale',finaleCuts:[18,21]}).name,'交付报告');

 const segments=timeline(defaultAwards()),finale=segments.find(s=>s.id==='a15');
 const assets={'music:finale':{duration:60},'voice:a15:reason':{duration}};
 const plan=buildAudioPlan({mode:'full',segments,assets});
 const end=finale.start+stageOffset(segments,finale,REASON_VOICE_CUE)+duration;
 const points=plan.events.find(e=>e.id==='music:finale').gainPoints;
 assert.ok(points.some(([time,gain])=>Math.abs(time-end)<1e-6&&gain===.35));
 assert.ok(points.some(([time,gain])=>Math.abs(time-end-.62)<1e-6&&gain===.35));
});
test('cinema citation renders only one heading, with centred body and visible page number',()=>{
 const drawn=[],rects=[],ctx=new Proxy({font:'',measureText(s){return {width:Array.from(s).length*24};},fillText(s,x,y){drawn.push({s,x,y});},fillRect(x,y,w,h){rects.push({x,y,w,h});},createLinearGradient(){return {addColorStop(){}};}},{get(target,key){return key in target?target[key]:()=>{};}});
 drawOverlay(ctx,18,'award',{winner:'Claude',reason:'测试获奖理由'.repeat(30)},null,[],'cinema',24.5);
 assert.equal(drawn.filter(d=>d.s.includes('CITATION')).length,1);
 assert.ok(!drawn.some(d=>d.s.includes('获奖者')||d.s.includes('Claude')));
 assert.ok(drawn.every(d=>d.x===CINEMA_REASON_LAYOUT.centerX));
 assert.ok(drawn.some(d=>d.y===470),'page number is outside the body clipping area');
 assert.deepEqual(rects.find(r=>r.y===161),{x:CINEMA_REASON_LAYOUT.centerX-55,y:161,w:110,h:1});
});

import {PRODUCTION_BRIEF,awardEvidence,evidenceRegister} from '../src/project/production-brief.js';
import {applyProductionBrief} from '../src/project/project.js';
import {LEGACY_AWARD_SCRIPTS} from '../src/project/editorial.js';
test('production brief preserves canonical ids and brands, migrates only untouched legacy fields',()=>{
 const awards=defaultAwards();assert.equal(PRODUCTION_BRIEF.length,16);assert.ok(awards.every(a=>awardEvidence(a)));
 const legacy=awards.map(a=>{const row=LEGACY_AWARD_SCRIPTS[Number(a.id.slice(1))-1];return row?{...a,title:row[0],winner:row[1],reason:row[2]}:a;});legacy[0].reason='自定义保留';const migrated=applyProductionBrief(legacy);
 assert.equal(migrated[0].reason,'自定义保留');assert.equal(migrated[1].title,awards[1].title);assert.equal(migrated.find(a=>a.id==='a09').brand,'Qwen');assert.equal(migrated.find(a=>a.id==='a15').winner,'Claude');assert.equal(evidenceRegister(awards).filter(e=>e.mode==='示意'&&!e.mediaFile).length,16);
 assert.match(awards.find(a=>a.id==='a11').reason,/0.60/);assert.equal(awards.find(a=>a.id==='a09').winner,'Qwen4-35B-A3B');
});

import {VERIFIED_SOURCES} from '../src/project/verified-sources.js';
import {claudeCycles,validateCycles} from '../src/project/claude-cycles.js';
import {validateEvidenceRecord} from '../src/project/evidence-media.js';
test('source snapshots preserve exact claims and the math construction is checked',()=>{assert.equal(Object.keys(VERIFIED_SOURCES).length,16);assert.ok(VERIFIED_SOURCES.a11.facts.some(x=>x.includes('609700570 requests')));assert.ok(VERIFIED_SOURCES.a04.facts.some(x=>x.includes('21.5k QPS')));for(const m of [3,5,7,9])assert.ok(validateCycles(claudeCycles(m),m));assert.throws(()=>claudeCycles(4));assert.equal(claudeCycles(3).flatMap(c=>c.slice(0,-1)).length,81);assert.throws(()=>validateEvidenceRecord({id:'a01',source:'javascript:alert(1)'}));assert.equal(validateEvidenceRecord({id:'a01',name:'sample.png',source:'https://example.com',date:'2026-12-11',basis:'self'}).basis,'self');});

import {PREVIOUS_BRIEF_FIELDS} from '../src/project/production-brief.js';
import {frameIndex,H3_SECONDS,H3_ID,validateH3Pack} from '../src/project/h3-sample.js';
import {h3VoiceStart} from '../src/project/timing.js';
test('public-evidence revision migrates previous untouched default fields but preserves edits',()=>{const awards=defaultAwards(),prev=awards.map(a=>PREVIOUS_BRIEF_FIELDS[a.id]?{...a,...PREVIOUS_BRIEF_FIELDS[a.id]}:a);prev.find(a=>a.id==='a05').reason='自定义';const next=applyProductionBrief(prev);assert.equal(next.find(a=>a.id==='a07').title,'年度AI应用落地奖');assert.equal(next.find(a=>a.id==='a05').reason,'自定义');assert.equal(next.find(a=>a.id==='a10').reason,awards.find(a=>a.id==='a10').reason);});
test('H3 local sample frame selection and citation voice scheduling are deterministic',()=>{assert.equal(frameIndex(0),0);assert.equal(frameIndex(1),24);assert.equal(frameIndex(3),71);assert.equal(frameIndex(-1),0);assert.equal(h3VoiceStart('a03',{[H3_ID]:{duration:H3_SECONDS}},t=>t),16);assert.equal(h3VoiceStart('a03',{},t=>t),14.1);assert.throws(()=>validateH3Pack({}));});

import {V052_BRIEF_FIELDS} from '../src/project/production-brief.js';
test('December final awards migrate all V0.5.2 defaults and keep canonical logos',()=>{const awards=defaultAwards(),prev=awards.map(a=>({...a,...V052_BRIEF_FIELDS[a.id]}));const migrated=applyProductionBrief(prev);assert.ok(migrated.every(a=>awardEvidence(a)));assert.equal(migrated.find(a=>a.id==='a05').winner,'Kimi K3.1 Pro');assert.equal(migrated.find(a=>a.id==='a15').title,'2026年度最强大模型奖');assert.equal(migrated.find(a=>a.id==='a09').brand,'Qwen');assert.equal(migrated.find(a=>a.id==='a12').brand,'DeepSeek');assert.equal(timeline(migrated).at(-1).end,446);});

import {drawLED} from '../src/scene/ceremony-graphics.js';
import {openingLighting} from '../src/scene/reveal-motion.js';
test('opening is text-free until title and remains free of legacy narration and H3',()=>{
 const rendered=[],ctx=new Proxy({font:'',fillText(s){rendered.push(s);},measureText(s){return {width:String(s).length*15};},createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};}},{get(target,k){return k in target?target[k]:()=>{};}});
 const awards=defaultAwards(),segments=timeline(awards);
 for(let t=0;t<16;t+=.125){assert.equal(openingState(t).alpha,0);assert.deepEqual(plaqueContent('opening',awards[0],t),{title:'',subtitle:''});drawOverlay(ctx,t,'opening',awards[0],null,awards,'cinema');drawLED(ctx,t,'opening','gold',awards[0],null);}
 assert.deepEqual(rendered,[]);drawOverlay(ctx,19,'opening',awards[0],null,awards,'cinema');assert.ok(rendered.some(s=>s.includes('年度颁奖盛典')));assert.ok(!rendered.some(s=>/Kimi|MiniMax|GLM/.test(s)));
 assert.ok(openingState(19).alpha>.99);assert.equal(openingState(21).alpha,0);
 assert.deepEqual(cinemaOpeningShot(16).target,cinemaOpeningShot(20.99).target);assert.ok(openingLighting(7).key>openingLighting(0).key*4);
 const assets={'voice:opening':{duration:37},[H3_ID]:{duration:H3_SECONDS},'voice:a03:reason':{duration:1}};
 const plan=buildAudioPlan({mode:'full',segments,assets});
 assert.ok(!plan.events.some(e=>e.start<22&&e.track==='voice'));assert.ok(plan.events.some(e=>e.id===H3_ID&&e.start>=segments.find(s=>s.id==='a03').start));
 assert.equal(ttsTasks(segments,{opening:{text:'旧稿'}}).length,50);assert.deepEqual(makeCues(segments[0],{text:'旧稿'},t=>t,assets),[]);
});

import {introductionEnd} from '../src/project/timing.js';
import {readProject} from '../src/project/store.js';
test('old default projects regain every documentary scene while custom edits survive',()=>{const original=globalThis.localStorage,store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};try{const old=defaultAwards().map(a=>({...a,...V052_BRIEF_FIELDS[a.id]}));old.find(a=>a.id==='a15').reason='自定义保留';store.set('ai-awards-project-v1',JSON.stringify(old));const p=readProject();assert.equal(p.awards.filter(a=>awardEvidence(a)).length,15);assert.equal(p.awards.find(a=>a.id==='a15').reason,'自定义保留');assert.match(p.warning,/旧默认奖项同步/);assert.equal(readProject().warning,'');}finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;}});
test('short narration never collapses a documentary into a flash',()=>{assert.equal(introductionEnd(14.5),24.5);assert.equal(introductionEnd(13,true),24.5);assert.equal(introductionEnd(26),26);assert.equal(introductionEnd(30,true),27);});
test('all award introductions draw an opaque full-screen background and model-specific contents',()=>{for(const a of defaultAwards()){const labels=[],rects=[],ctx=new Proxy({font:'',fillText(s){labels.push(String(s));},fillRect(x,y,w,h){rects.push([x,y,w,h]);},measureText(s){return {width:String(s).length*16};},createLinearGradient(){return {addColorStop(){}};}},{get(t,k){return k in t?t[k]:()=>{};}});for(const look of ['stage','cinema']){labels.length=0;rects.length=0;drawOverlay(ctx,18,'award',a,null,[] ,look,24.5);assert.ok(rects.some(r=>r.join()==='0,0,960,540'),a.id);assert.ok(labels.includes(a.title),a.id);assert.ok(labels.some(s=>s.includes('来源：')),a.id);assert.ok(labels.length>=5,a.id);}}});

test('Seedance is fourth while all old IDs and Claude finale survive 15-award project migration',()=>{const current=defaultAwards(),legacy=current.filter(a=>a.id!=='a16');legacy.find(a=>a.id==='a04').reason='保留原文';const migrated=validateAwards(legacy);assert.deepEqual(migrated.map(a=>a.id),current.map(a=>a.id));assert.equal(migrated[3].id,'a16');assert.equal(migrated.find(a=>a.id==='a04').reason,'保留原文');assert.equal(migrated.at(-1).id,'a15');assert.equal(timeline(migrated).find(s=>s.id==='a16').start,92);assert.equal(timeline(migrated).at(-1).end,446);assert.equal(ttsTasks(timeline(migrated),{}).filter(t=>t.id.startsWith('voice:a16:')).length,3);assert.equal(validateEvidenceRecord({id:'a16',name:'seed.png',source:'https://example.com',date:'2026-12-11',basis:'permission'}).id,'a16');const backup=validateBackup({format:'ai-awards-project',version:1,awards:legacy,logos:{},scripts:{a04:{reason:'旧旁白'}},audio:[]});assert.equal(backup.awards.length,16);assert.equal(backup.scripts.a04.reason,'旧旁白');});
