import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultAwards,validateAwards,timeline,resolveFrame,TOTAL,BRANDS,resolveAwardBrand} from '../src/project/project.js';
test('15 awards, 13 brands, 480 seconds and contiguous segments',()=>{
 const awards=defaultAwards(),s=timeline(awards);
 assert.equal(awards.length,15);assert.equal(BRANDS.length,13);assert.equal(new Set(awards.map(a=>a.brand)).size,13);
 assert.equal(s[0].start,0);assert.equal(s.at(-1).end,TOTAL);
 s.forEach((x,i)=>{assert.equal(x.end-x.start,x.duration);if(i)assert.equal(x.start,s[i-1].end);assert.equal(resolveFrame(s,x.start).id,x.id);});
 assert.equal(resolveFrame(s,480).id,'closing');assert.equal(resolveFrame(s,397).id,'a15');
 assert.equal(resolveFrame(s,265).id,'a09');assert.equal(resolveFrame(s,-1).id,'opening');
});
test('template time mapping and editable data validation',()=>{
 const a=defaultAwards(),s=timeline(a);assert.equal(resolveFrame(s,85).local,0);
 assert.equal(resolveFrame(s,417).local,17);
 a[0].title='测试奖项';assert.equal(validateAwards(a)[0].title,'测试奖项');
 assert.throws(()=>validateAwards(a.slice(1)));assert.throws(()=>validateAwards([...a.slice(0,14),a[0]]));
});

import {awardShot,wrapReason,plaqueContent,awardPresentation,reasonPages,reasonPageIndex,awardGraphicTime,cinemaAwardShot,cinemaOpeningShot} from '../src/scene/ceremony-graphics.js';
test('continuous camera position, look target and trophy rotation through award phases',()=>{
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 for(const t of [5,7,13,17,22]){
  const a=awardShot(t-.001),b=awardShot(t+.001),m=awardShot(t);
  assert.ok(distance(a.position,b.position)<.01);assert.ok(distance(a.target,b.target)<.01);
  assert.ok(Math.abs(a.rotation-b.rotation)<.001);
  for(const field of ['position','target'])assert.ok(distance(a[field].map((x,i)=>(m[field][i]-x)/.001),b[field].map((x,i)=>(x-m[field][i])/.001))<.02);
 }
});
test('wrap reason without losing characters',()=>{
 const c={measureText:s=>({width:Array.from(s).length*22})};
 const text='这是用于验证换行功能的获奖理由。'.repeat(3);
 const lines=wrapReason(c,text,220,22);
 assert.ok(lines.length>1);assert.equal(lines.join(''),text);assert.ok(lines.every(l=>c.measureText(l).width<=220));
});

test('plaque follows current award and does not leak winner before reveal',()=>{
 const awards=defaultAwards();const a=awards[14];
 assert.deepEqual(plaqueContent('award',a,6),{title:a.title,subtitle:'2026 AI AWARDS'});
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
 const awards=defaultAwards();awards[14].reason=reason;assert.equal(validateAwards(awards)[14].reason,reason);
});

test('canonical brand repairs persisted mismatch without overriding explicit text-only',()=>{
 const a=defaultAwards();a[14].brand='DeepSeek';
 assert.equal(resolveAwardBrand(a[14]),'Claude');assert.equal(validateAwards(a)[14].brand,'Claude');
 assert.equal(resolveAwardBrand({...a[14],brand:''}),'');
 assert.equal(resolveAwardBrand({winner:'Custom model',brand:'Qwen'}),'Qwen');
});
test('smooth opacity envelope for all cards and pagination, including final fade',()=>{
 for(const count of [1,2,3,4]){
  for(const boundary of [0,7,13,30,...Array.from({length:count-1},(_,i)=>13+17*(i+1)/count)]){
   if(boundary===0){assert.ok(awardPresentation(0,count).alpha<1e-8);assert.ok(awardPresentation(.001,count).alpha<.0001);}
   else if(boundary===30)assert.ok(awardPresentation(boundary,count).alpha<1e-8);
   else {assert.ok(awardPresentation(boundary,count).alpha<1e-8);assert.ok(awardPresentation(boundary-.001,count).alpha>.99);assert.ok(awardPresentation(boundary+.001,count).alpha<.0001);}
  }
 }
 assert.equal(awardPresentation(10).alpha,1);
 assert.equal(awardPresentation(2).alpha,1);
 assert.ok(awardPresentation(7.6).alpha>0&&awardPresentation(7.6).alpha<1);
 assert.equal(awardPresentation(12.5).alpha,1);
});

test('cinema camera is continuous and places trophy on the right during reveal',()=>{
 for(const t of [5,7,13,17,22]){const a=cinemaAwardShot(t-.001),b=cinemaAwardShot(t+.001);assert.ok(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.01);assert.ok(Math.hypot(...a.target.map((x,i)=>x-b.target[i]))<.01);}
 assert.ok(cinemaAwardShot(10).target[0]<-.8);assert.equal(cinemaOpeningShot(25).name,'盛典主标题');
});

test('cinema award plaque tracks camera yaw continuously',()=>{for(let i=0;i<=3000;i++){const t=i/100,s=cinemaAwardShot(t);assert.ok(Math.abs(s.rotation-Math.atan2(s.position[0],s.position[2]))<1e-10);if(t>=8&&t<=12)assert.ok(s.target[0]<-1.8);} });

import {buildAudioPlan,stageOffset,validateMix} from '../src/project/audio-plan.js';
test('audio cues follow award retiming; narration fits segment boundaries',()=>{
 const segments=timeline(defaultAwards()),assets={music:{duration:5},title:{duration:1},winner:{duration:1},reason:{duration:1},'voice:a15':{duration:60}};
 const p=buildAudioPlan({mode:'full',segments,awardId:'a15',assets});
 assert.equal(p.duration,480);assert.equal(p.events.filter(e=>e.id==='winner').length,15);assert.equal(p.warnings.length,1);
 const s=segments.find(s=>s.id==='a15'),cue=p.events.find(e=>e.id==='winner'&&e.start>s.start);
 assert.ok(Math.abs(resolveFrame(segments,cue.start).local-7)<.0001);
 assert.equal(p.events.find(e=>e.id==='voice:a15').end,s.end);
 const sample=buildAudioPlan({mode:'award',segments,awardId:'a15',assets});
 assert.equal(sample.events.find(e=>e.id==='winner').start,7);assert.equal(sample.events.find(e=>e.id==='reason').start,13);
 assert.equal(sample.warnings[0].available,30);
 assert.deepEqual(buildAudioPlan({mode:'asset',segments,assets}).events,[]);
 assert.equal(validateMix({music:9,fx:-2}).music,1);assert.equal(validateMix({music:9,fx:-2}).fx,0);
});

import {scriptFor,makeCues,cueAt,toSrt,validateNarration,captionPresentation} from '../src/project/narration.js';
test('subtitle cue text fades and cross-fades without a blank frame',()=>{
 const cues=[{start:0,end:1,text:'上一句'},{start:1,end:2,text:'下一句'}];
 const start=captionPresentation(cues,0),middle=captionPresentation(cues,1.11),end=captionPresentation(cues,2.22);
 assert.equal(start.current.text,'上一句');assert.equal(start.currentAlpha,0);
 assert.ok(Math.abs(middle.currentAlpha-.5)<.02);assert.ok(Math.abs(middle.previousAlpha-.5)<.02);
 assert.ok(Math.abs(middle.currentAlpha+middle.previousAlpha-1)<.001);
 assert.equal(end.current,null);assert.ok(end.previousAlpha<.01);
});
test('optional extended timing preserves phase order and avoids truncating narration',()=>{
 const a=defaultAwards(),assets={'voice:a15':{duration:65},'voice:opening':{duration:37}};
 const s=timeline(a,{auto:true,assets});assert.equal(s.at(-1).end,506);
 const finale=s.find(x=>x.id==='a15');assert.equal(finale.duration,66);
 const cues=makeCues(finale,scriptFor(finale,{}),t=>stageOffset(s,finale,t));
 assert.ok(!cueAt(cues,finale.start+1).includes('Claude'));
 assert.ok(cueAt(cues,finale.start+stageOffset(s,finale,10)).includes('Claude'));
 assert.equal(buildAudioPlan({mode:'full',segments:s,assets}).warnings.length,0);
 assert.equal(buildAudioPlan({mode:'award',segments:s,awardId:'a15',assets,sampleDuration:66}).warnings.length,0);
 assert.match(toSrt(cues),/ --> /);assert.equal(resolveFrame(s,506).id,'closing');
 assert.throws(()=>validateNarration({bad:{text:'x'}},s));
});

import {exportSpec,frameTime,slicePlan} from '../src/project/export-plan.js';
test('1080p60 export schedules every frame at fixed time, independent of realtime',()=>{
 const s=exportSpec(480,60);assert.equal(s.frames,28800);assert.equal(s.duration,480);
 assert.equal(exportSpec(480,30).frames,14400);assert.equal(frameTime(28799,60),28799/60);
 assert.equal(exportSpec(.1,60).frames,6);assert.equal(exportSpec(3,60).frames,180);
 assert.throws(()=>exportSpec(30,24));
 const p=slicePlan({duration:30,events:[{start:0,end:30},{start:7,end:8}]},3);assert.deepEqual(p.events,[{start:0,end:3}]);
});

import {openingState,OPENING_CHAPTERS,closingState,CLOSING_CHAPTERS,interludeState} from '../src/scene/opening-sequence.js';
import {awardTransition,openingTransition,closingTransition,interludeTransition} from '../src/scene/ceremony-graphics.js';
test('opening chapters span 30 seconds, cache plates, and preserve continuous camera',()=>{
 assert.equal(OPENING_CHAPTERS[0].start,0);assert.equal(OPENING_CHAPTERS.at(-1).end,30);
 for(const c of OPENING_CHAPTERS){const s=openingState((c.start+c.end)/2);assert.equal(s.chapter.id,c.id);assert.equal(s.alpha,1);assert.equal(openingState(c.start).alpha,0);assert.equal(openingState(s.graphicTime).chapter.id,c.id);}
 for(let i=1;i<3000;i++){const t=i/100,s=openingState(t),a=cinemaOpeningShot(t-.001),b=cinemaOpeningShot(t+.001);assert.ok(s.alpha>=0&&s.alpha<=1.000001);assert.ok(Math.hypot(...a.position.map((x,j)=>x-b.position[j]))<.02);assert.ok(Math.hypot(...a.target.map((x,j)=>x-b.target[j]))<.02);}
 assert.equal(openingState(30).dark,1);assert.equal(openingState(0).dark,1);
});

test('award, opening, recap and closing cards cross-fade with no blank gap',()=>{
 for(const [fn,t] of [[awardTransition,7],[awardTransition,13],[openingTransition,5],[closingTransition,10]]){
  const state=fn(t);assert.ok(state);assert.equal(state.currentAlpha,0);assert.equal(state.previousAlpha,1);
  const mid=fn(t+state.duration/2);assert.ok(mid);assert.ok(Math.abs(mid.currentAlpha-.5)<.02);assert.ok(Math.abs(mid.currentAlpha+mid.previousAlpha-1)<.001);
  assert.equal(fn(t+state.duration),null);
 }
 const recap=interludeTransition('recap',5);assert.ok(recap);assert.equal(recap.previousTime,2.5);
 assert.equal(interludeTransition('intro',5),null);
});
test('clean hero reveal and single honor title with camera-facing engraving',()=>{
 assert.equal(openingState(18.5).chapter.title,'');
 assert.equal(openingState(20.3).chapter.id,'honors');
 assert.equal(openingState(21.5).chapter.title,'15 项年度荣誉');
 for(let i=1700;i<=3000;i++){const t=i/100,s=cinemaOpeningShot(t);assert.ok(Math.abs(s.rotation-Math.atan2(s.position[0],s.position[2]))<1e-8);}
});
test('closing beats fade in; recap holds its final card for the next segment cross-fade',()=>{
 assert.equal(CLOSING_CHAPTERS.at(-1).end,35);
 for(const c of CLOSING_CHAPTERS){assert.equal(closingState(c.start).alpha,0);assert.equal(closingState((c.start+c.end)/2).alpha,1);}
 assert.equal(closingState(35).dark,1);assert.equal(closingState(30).dark,0);
 assert.equal(interludeState('recap',5).alpha,0);
 assert.equal(interludeState('recap',20).alpha,1,'outgoing recap card must remain visible at the hand-off');
 assert.equal(interludeState('intro',12).alpha,1);
});
