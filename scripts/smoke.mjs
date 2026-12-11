import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile as fsWriteFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import {baseOffset,defaultAwards,timeline,TOTAL} from '../src/project/project.js';
const segments=timeline(defaultAwards());
const start=id=>segments.find(s=>s.id===id).start;
const {version:appVersion}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try {
  for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:4173')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173');
  await page.waitForFunction(()=>window.__awardStudioReady===true,{},{timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.ready==='true'&&document.querySelector('#logo-count').textContent.startsWith('14 /'));
  assert.equal(await page.locator('#logo-count').getAttribute('data-custom-count'),'0');
  await mkdir('review',{recursive:true});
  const saveStage=async path=>{
    const data=await page.locator('#stage canvas').evaluate(c=>c.toDataURL('image/png'));
    await fsWriteFile(path,Buffer.from(data.slice(data.indexOf(',')+1),'base64'));
  };
  assert.equal(await page.locator('#look').inputValue(),'cinema');
  assert.equal(await page.locator('#app-version').innerText(),'V'+appVersion);
  assert.equal(await page.locator('html').getAttribute('data-app-version'),appVersion);
  await page.selectOption('#look','stage');
  for(const kind of ['obelisk','genesis','sculpture','classic','orbit','chip']){
    await page.selectOption('#design',kind);
    assert.equal(await page.locator('#stage').getAttribute('data-trophy'),kind);
    assert.deepEqual(errors,[]);
    await page.click('[data-view=hero]');
    await page.waitForTimeout(400);
    await saveStage('review/'+kind+'.png');
  }
  // Multi-material cleanup regression: switch away from and back to F repeatedly.
  for(const kind of ['obelisk','classic','obelisk','genesis','obelisk']){
    await page.selectOption('#design',kind);
    assert.equal(await page.locator('#stage').getAttribute('data-trophy'),kind);
    assert.deepEqual(errors,[]);
  }
  await page.selectOption('#design','obelisk');
  for(const view of ['front','side','detail']){
    await page.click('[data-view='+view+']');
    await saveStage('review/obelisk-'+view+'.png');
  }
  await page.click('#approve');
  assert.match(await page.locator('#approval').innerText(),/AI Monolith 智能方尖碑/);
  for(const view of ['wide','angle','low','screen']){
    await page.click('[data-stage-view='+view+']');
    assert.equal(await page.locator('#stage').getAttribute('data-mode'),'stage');
    await saveStage('review/stage-'+view+'.png');
  }
  await page.selectOption('#theme','gold');
  await saveStage('review/stage-gold.png');
  await page.selectOption('#theme','blue');
  await page.selectOption('#mode','opening');
  for(const [t,label] of [[2,'黑场渐亮'],[5,'舞台灯光亮起'],[10,'奖杯升起'],[13,'奖杯电影特写'],[19,'盛典主标题']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#shot').innerText(),label);
    if(t<16)assert.equal(await page.locator('#stage').getAttribute('data-card-opacity'),'0');
    await saveStage('review/opening-'+t+'.png');
  }
  await page.click('#play-opening');
  assert.equal(await page.locator('#mode').inputValue(),'opening');
  await page.click('#play');
  await page.click('#play-award');
  assert.equal(await page.locator('#mode').inputValue(),'award');
  await page.click('#play');
  // Uploaded brand logos are normalized, retained, and rendered on the winner card.
  await page.selectOption('#logo-brand','Claude');
  await page.locator('#logo').setInputFiles({name:'claude-logo.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80"><rect width="160" height="80" rx="12" fill="#fff"/><circle cx="40" cy="40" r="22" fill="#c9a063"/><text x="72" y="48" font-size="20" fill="#111">CLAUDE</text></svg>')});
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.customCount==='1'&&document.querySelector('#logo-count').dataset.ready==='true');
  await page.evaluate(()=>window.renderFrame(10));
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'true');
  await saveStage('review/winner-logo.png');
  // Quick export now routes through the same deterministic 60 FPS exporter.
  await page.selectOption('#export-format','webm');
  await page.click('#record');
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.quickExportScope==='award'&&!document.querySelector('#cancel-export').disabled);
  assert.equal(await page.locator('#quick-export-feedback').isVisible(),true);
  assert.equal(await page.locator('#quick-export-cancel').isEnabled(),true);
  await page.click('#quick-export-cancel');
  await page.waitForFunction(()=>document.querySelector('#export-status').textContent==='已取消导出'&&document.querySelector('#cancel-export').disabled);
  assert.equal(await page.locator('#quick-export-status').innerText(),'已取消导出');
  assert.equal(await page.locator('#quick-export-cancel').isEnabled(),false);
  // Real browser font measurements from the actual rendered overlay, every award.
  await page.selectOption('#look','cinema');
  for(let i=1;i<=16;i++){
   const id='a'+String(i).padStart(2,'0');
   await page.selectOption('#award-select',id);
   await page.evaluate(()=>window.renderFrame(10));
   const layout=JSON.parse(await page.locator('#stage').getAttribute('data-winner-layout'));
   assert.ok(layout.size>=18&&layout.size<=78,id+' font size');
   assert.ok(layout.left>=layout.safeLeft-.001&&layout.right<=layout.safeRight+.001,id+' winner exceeds safe box');
   assert.equal(layout.hasLogo,true,id+' logo presence');
   if(['a03','a16','a11','a12','a15'].includes(id))await saveStage('review/winner-fit-'+id+'.png');
  }
  await page.selectOption('#award-select','a15');
  await page.selectOption('#mode','full');
  for(const [local,name] of [[14.6,'Opus 4.6 · Claude’s Cycles'],[18,'Fable 5.2 · 榜单第一'],[22,'Fable 5.2 · 榜单第一'],[28.6,'压轴奖杯']]){
   await page.evaluate(t=>window.renderFrame(t),start('a15')+baseOffset(48,local));
   assert.ok((await page.locator('#shot').innerText()).endsWith(name));
   if(local<24.5)assert.equal(await page.locator('#stage').getAttribute('data-evidence'),'a15');
   await saveStage('review/cinema-finale-'+local+'.png');
  }
  await page.selectOption('#look','stage');
  await page.selectOption('#mode','award');
  await page.fill('#award-title','测试奖项');
  await page.fill('#award-winner','测试模型');
  await page.locator('#award-winner').blur();
  for(const [t,label] of [[2,'奖项登场'],[10,'获奖者揭晓'],[16,'获奖理由'],[26,'获奖理由']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#shot').innerText(),label);
    assert.equal(await page.locator('#stage').getAttribute('data-mode'),'award');
    await saveStage('review/award-'+t+'.png');
  }
  await page.selectOption('#award-select','a08');
  assert.equal(await page.locator('#award-winner').inputValue(),'Qwen 家族');
  // Small locally generated PNG; no external logo is fetched.
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=32;const x=c.getContext('2d');x.fillStyle='#6349ac';x.fillRect(0,0,32,32);return c.toDataURL().split(',')[1];});
  await page.locator('#logo').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.customCount==='2'&&document.querySelector('#logo-count').dataset.ready==='true');
  await page.click('#jump-award');
  assert.equal(await page.locator('#stage').getAttribute('data-segment'),'a08');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-ready'),'true');
  await page.evaluate(t=>window.renderFrame(t),start('a09')+2);
  assert.equal(await page.locator('#stage').getAttribute('data-award-id'),'a09');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-ready'),'true');
  for(const [t,id] of segments.map(s=>[s.start+1,s.id])){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-segment'),id);
  }
  // Seek both sides of every real chapter boundary in cinema mode; no scene jump.
  await page.selectOption('#look','cinema');
  await page.evaluate(t=>window.renderFrame(t),start('a04')+4);
  await saveStage('review/cinema-glm-prelude.png');
  await page.evaluate(t=>window.renderFrame(t),start('a04')+12*22/30);
  assert.equal(await page.locator('#stage').getAttribute('data-award-phase'),'winner');
  await saveStage('review/cinema-glm-plaque.png');
  await page.evaluate(t=>window.renderFrame(t),start('a05')+4);
  await saveStage('review/cinema-kimi-documents.png');
  await page.evaluate(t=>window.renderFrame(t),start('a14')+4);
  await saveStage('review/cinema-llama-tribute.png');
  for(const id of ['a09','a12']){
   await page.evaluate(t=>window.renderFrame(t),start(id)+2);
   const x=Number(await page.locator('#stage').getAttribute('data-trophy-screen-x'));
   assert.ok(x>.72&&x<.84,'same winner keeps the right-hand composition: '+id);
  }
  await page.evaluate(t=>window.renderFrame(t),start('a01')+8.6*22/30);
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false','winner name gets the first beat');
  await page.evaluate(t=>window.renderFrame(t),start('a01')+9.2*22/30);
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'true');
  await saveStage('review/cinema-first-winner.png');
  for(const boundary of segments.slice(2).map(s=>s.start)){
   const states=[];for(const t of [boundary-.001,boundary+.001]){await page.evaluate(t=>window.renderFrame(t),t);states.push(await page.locator('#stage').evaluate(e=>({position:JSON.parse(e.dataset.cameraPosition),yaw:Number(e.dataset.trophyYaw),key:Number(e.dataset.keyLight),text:Number(e.dataset.chapterTextLight)})));}
   assert.ok(Math.hypot(...states[0].position.map((v,i)=>v-states[1].position[i]))<.05,'camera boundary '+boundary);
   assert.ok(Math.abs(states[0].yaw-states[1].yaw)<.01,'trophy boundary '+boundary);
   assert.ok(Math.abs(states[0].key-states[1].key)<1,'light boundary '+boundary);
  }
  // The revised title is held until the four-second editorial handoff.
  for(const look of ['stage','cinema']){
   await page.selectOption('#look',look);
   await page.evaluate(()=>window.renderFrame(19));
   assert.equal(await page.locator('#stage').getAttribute('data-opening-chapter'),'title');
   await page.evaluate(()=>window.renderFrame(24));
   assert.equal(await page.locator('#stage').getAttribute('data-segment'),'intro');
   assert.ok(Number(await page.locator('#stage').getAttribute('data-card-opacity'))>.9);
   await page.evaluate(()=>window.renderFrame(26));
   assert.equal(await page.locator('#stage').getAttribute('data-segment'),'a01');
  }
  for(const look of ['cinema','stage']){
   await page.selectOption('#look',look);
   for(const s of segments.filter(x=>x.kind==='award')){
    await page.evaluate(t=>window.renderFrame(t),s.start+baseOffset(s.baseDuration,18));
    if(s.id!=='a15')assert.equal(await page.locator('#stage').getAttribute('data-evidence'),s.id); // a15 is intentionally customized earlier
    assert.equal(await page.locator('#stage').getAttribute('data-introduction'),'true');
    assert.ok(Number(await page.locator('#stage').getAttribute('data-card-opacity'))>.99);
    const pixels=await page.locator('#stage canvas').evaluate(src=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);const a=[20,1900].flatMap(px=>[20,1040].map(py=>Array.from(x.getImageData(px,py,1,1).data.slice(0,3))));const d=x.getImageData(100,220,1720,650).data;let bright=0;for(let i=0;i<d.length;i+=4)if(d[i]>140&&d[i+1]>100&&d[i+2]>60)bright++;return {a,bright};});
    assert.ok(pixels.a.every(rgb=>rgb.every(v=>v<55)),s.id+' documentary fills entire frame');assert.ok(pixels.bright>2000,s.id+' actual composited graphic is visible');
    await saveStage('review/evidence-'+look+'-'+s.id+'.png');
   }
  }
  await page.selectOption('#evidence-award','a01');
  await page.fill('#evidence-source','https://example.com/source');await page.selectOption('#evidence-basis','self');
  await page.locator('#evidence-file').setInputFiles({name:'test-evidence.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#evidence-status').textContent.includes('已导入 test-evidence.png'));
  await page.evaluate(t=>window.renderFrame(t),start('a01')+baseOffset(22,16));
  assert.equal(await page.locator('#stage').getAttribute('data-evidence-image'),'true');
  await page.click('#evidence-remove');await page.waitForFunction(()=>document.querySelector('#evidence-status').textContent.includes('未导入截图'));
  await page.selectOption('#look','stage');
  // Verify a real uploaded image in final composited pixels, not only storage state.
  await page.selectOption('#award-select','a15');
  await page.selectOption('#award-brand','Claude');
  await page.selectOption('#logo-brand','Claude');
  const fixture=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#ff00ff';x.fillRect(0,0,64,64);return c.toDataURL().split(',')[1];});
  await page.locator('#logo').setInputFiles({name:'claude-test.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.customCount==='2'&&document.querySelector('#logo-count').dataset.ready==='true');
  await page.click('#jump-reveal');
  assert.equal(await page.locator('#stage').getAttribute('data-award-id'),'a15');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'true');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-title'),'测试奖项');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-subtitle'),'测试模型');
  async function logoPixels(){
    return page.evaluate(()=>{
      const src=document.querySelector('#stage canvas'),c=document.createElement('canvas');c.width=src.width;c.height=src.height;
      const ctx=c.getContext('2d');ctx.drawImage(src,0,0);
      const data=ctx.getImageData(1100,280,620,224).data;let n=0;
      for(let i=0;i<data.length;i+=4)if(data[i]>180&&data[i+1]<100&&data[i+2]>180)n++;
      return n;
    });
  }
  assert.ok(await logoPixels()>3000,'Logo must be visible in final rendered pixels');
  await saveStage('review/full-finale-logo.png');
  await page.evaluate(t=>window.renderFrame(t),start('a15')+4);
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-title'),'测试奖项');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-subtitle'),'2026 AI AWARDS');
  assert.ok(await logoPixels()<100,'Logo must not reveal prematurely');
  await page.click('#jump-reason');
  assert.equal(await page.locator('#stage').getAttribute('data-introduction-kind'),'custom');
  assert.equal(await page.locator('#stage').getAttribute('data-award-phase'),'reason');
  assert.equal(await page.locator('#stage').getAttribute('data-reason-visible'),'true');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-subtitle'),'测试模型');
  assert.ok(await logoPixels()<100,'Winner card must disappear during citation');
  await page.fill('#award-reason','这是用于验证长段获奖理由完整分页的测试文字。'.repeat(10));
  await page.locator('#award-reason').blur();
  await page.click('#jump-reason');
  await saveStage('review/full-finale-reason.png');
  await page.click('#jump-reveal');
  await saveStage('review/full-finale.png');
  await page.evaluate(t=>window.renderFrame(t),start('closing')+3);
  await saveStage('review/full-closing.png');
  await page.reload();await page.waitForFunction(()=>window.__awardStudioReady===true);
  await page.selectOption('#look','stage');
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.customCount==='2'&&document.querySelector('#logo-count').dataset.ready==='true');
  await page.click('#preview-logo');
  assert.ok(await logoPixels()>3000,'Logo remains visible after reload');
  assert.equal(await page.locator('#award-winner').inputValue(),'测试模型');
  // Reproduce the reported screenshot: Claude winner, stale DeepSeek brand.
  await page.evaluate(()=>{const key='ai-awards-project-v1',a=JSON.parse(localStorage.getItem(key));a.find(x=>x.id==='a15').winner='Claude';a.find(x=>x.id==='a15').brand='DeepSeek';localStorage.setItem(key,JSON.stringify(a));});
  await page.reload();await page.waitForFunction(()=>window.__awardStudioReady===true);
  await page.selectOption('#look','stage');
  await page.waitForFunction(()=>document.querySelector('#logo-count').dataset.customCount==='2'&&document.querySelector('#logo-count').dataset.ready==='true');
  assert.equal(await page.locator('#award-brand').inputValue(),'Claude');
  await page.click('#jump-reveal');
  await page.selectOption('#award-select','a08');
  assert.equal(await page.locator('#stage').getAttribute('data-award-id'),'a15');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-brand'),'Claude');
  assert.ok(await logoPixels()>3000,'Claude logo remains correct when another award is selected in editor');
  await page.selectOption('#award-select','a15');
  await page.selectOption('#mode','award');
  for(const [t,kind] of [[6.2,'partial'],[7,'zero'],[7.6,'zero'],[8.1,'zero'],[8.2,'partial'],[8.5,'full'],[9,'full'],[12.8,'partial'],[13,'zero'],[13.2,'partial'],[13.6,'full'],[15,'full'],[29.5,'partial'],[30,'zero']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    const opacity=Number(await page.locator('#stage').getAttribute('data-award-opacity'));
    if(kind==='zero')assert.ok(opacity<.001,'expected a blank gap at '+t+': '+opacity);
    else if(kind==='full')assert.ok(opacity>.99,'expected readable hold at '+t+': '+opacity);
    else assert.ok(opacity>0&&opacity<1,'expected a slow fade at '+t+': '+opacity);
  }
  // The overlay now draws one text card only; the winner-to-citation handoff has no second dead-air gap.
  // New photographic composition and actual uploaded logo pixels on the LEFT.
  await page.selectOption('#look','cinema');
  await page.selectOption('#mode','award');
  for(const t of [2,5,6.2,6.99,7,7.5,8.1]){
    await page.evaluate(t=>window.renderFrame(t),t);
    const stage=page.locator('#stage'),x=Number(await stage.getAttribute('data-trophy-screen-x'));
    if(t<=7)assert.ok(Math.abs(x-.5)<.025,'title must keep trophy centred: '+t+' '+x);
    if(t===7)assert.ok(Number(await stage.getAttribute('data-award-opacity'))<.001);
    if(t===7.5)assert.ok(x>.57&&x<.82,'trophy moves only in the reveal gap: '+x);
    if(t===8.1)assert.ok(x>.72,'trophy is right before winner reveal: '+x);
  }
  for(const [t,name] of [[3,'title'],[10,'winner'],[20,'reason']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-look'),'cinema');
    assert.equal(await page.locator('#stage').getAttribute('data-award-phase'),name);
    if(name==='winner'){
      const x=Number(await page.locator('#stage').getAttribute('data-trophy-screen-x'));
      assert.ok(x>.72&&x<.84,'Trophy is framed farther right: '+x);
      assert.ok(Number(await page.locator('#stage').getAttribute('data-plaque-facing-error'))<.001);
      const n=await page.evaluate(()=>{const src=document.querySelector('#stage canvas'),c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);const data=x.getImageData(380,528,280,184).data;let n=0;for(let i=0;i<data.length;i+=4)if(data[i]>180&&data[i+1]<100&&data[i+2]>180)n++;return n;});
      assert.ok(n>3000,'Cinema winner card must contain the uploaded logo');
    }
    await saveStage('review/cinema-'+name+'.png');
  }
  await page.selectOption('#mode','opening');
  for(const [t,id] of [[2,'dark'],[5,'lights'],[10,'lift'],[13,'detail'],[19,'title']]){
   await page.evaluate(t=>window.renderFrame(t),t);
   assert.equal(await page.locator('#stage').getAttribute('data-opening-chapter'),id);
   assert.equal(await page.locator('#stage').getAttribute('data-opening-title-visible'),String(t>=16));
   assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false');
   assert.equal(await page.locator('#stage').getAttribute('data-plaque-title'),'');
   if(t<16)assert.equal(await page.locator('#stage').getAttribute('data-card-opacity'),'0');
   await saveStage('review/cinema-opening-'+id+'.png');
  }
  for(const [t,visible] of [[2,false],[7.5,false],[9.2,false],[10,true],[12,true],[15.5,true],[19,true]]){
   await page.evaluate(t=>window.renderFrame(t),t);
   assert.equal(await page.locator('#stage').getAttribute('data-trophy-visible'),String(visible));
  }
  await page.selectOption('#look','stage');assert.equal(await page.locator('#stage').getAttribute('data-look'),'stage');
  await page.selectOption('#look','cinema');assert.equal(await page.locator('#stage').getAttribute('data-look'),'cinema');
  // Local audio import: real PCM WAV, persistence and Web Audio transport.
  await page.waitForFunction(()=>document.querySelector('#audio-panel').dataset.ready==='true');
  const wav=Buffer.alloc(44+8000*2);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000,40);
  for(let i=0;i<8000;i++)wav.writeInt16LE(Math.round(Math.sin(i*2*Math.PI*440/8000)*500),44+i*2);
  // Mock the local TTS protocol; no external calls or billing in CI.
  let ttsCalls=0;
  await page.route('**/api/tts/status',r=>r.fulfill({json:{configured:{'token-plan':true,payg:false}}}));
  await page.route('**/api/tts/synthesize',r=>{const body=r.request().postDataJSON();assert.equal(body.provider,'token-plan');assert.equal(body.model,'qwen-audio-3.0-tts-plus');assert.ok(body.text);ttsCalls++;return r.fulfill({body:wav,contentType:'audio/wav',headers:{'X-TTS-Cache':'hit'}});});
  await page.click('#tts-connect');await page.waitForFunction(()=>document.querySelector('#tts-status').textContent.includes('已连接'));
  await page.selectOption('#narration-segment','a15');await page.selectOption('#tts-part','winner');
  page.once('dialog',d=>d.accept());await page.click('#tts-one');
  await page.waitForFunction(()=>document.querySelector('#tts-status').textContent.includes('已完成 1 / 1')&&document.querySelector('#stage').dataset.projectBusy==='false');
  assert.equal(ttsCalls,1);await page.selectOption('#audio-slot','voice:a15:winner');assert.match(await page.locator('#audio-file-info').innerText(),/voice-a15-winner.wav/);
  await page.click('#audio-remove');await page.waitForFunction(()=>document.querySelector('#audio-count').textContent.startsWith('0 '));
  await page.unroute('**/api/tts/status');await page.unroute('**/api/tts/synthesize');
  await page.selectOption('#audio-slot','music');
  await page.locator('#audio-file').setInputFiles({name:'test-music.wav',mimeType:'audio/wav',buffer:wav});
  await page.waitForFunction(()=>document.querySelector('#audio-count').textContent.startsWith('1 '));
  await page.selectOption('#audio-slot','voice:a15');
  await page.locator('#audio-file').setInputFiles({name:'test-voice.wav',mimeType:'audio/wav',buffer:wav});
  await page.waitForFunction(()=>document.querySelector('#audio-count').textContent.startsWith('2 '));
  await page.click('#play-award');
  await page.waitForFunction(()=>document.querySelector('#audio-panel').dataset.playing==='true');
  await page.click('#play');
  await page.waitForFunction(()=>document.querySelector('#audio-panel').dataset.playing==='false');
  await page.reload();await page.waitForFunction(()=>window.__awardStudioReady===true);
  await page.waitForFunction(()=>document.querySelector('#audio-panel').dataset.ready==='true');
  assert.match(await page.locator('#audio-count').innerText(),/^2 /);
  await page.selectOption('#audio-slot','voice:a15');assert.match(await page.locator('#audio-file-info').innerText(),/test-voice.wav/);
  await page.click('#audio-remove');await page.waitForFunction(()=>document.querySelector('#audio-count').textContent.startsWith('1 '));
  await page.selectOption('#narration-segment','a15');
  await page.fill('#narration-winner','Claude 字幕测试');
  await page.click('#save-narration');
  await page.check('#show-subtitles');
  await page.selectOption('#mode','award');
  await page.evaluate(()=>window.renderFrame(10));
  assert.match(await page.locator('#stage').getAttribute('data-caption'),/Claude 字幕测试/);
  await page.evaluate(()=>window.renderFrame(2));
  assert.ok(!(await page.locator('#stage').getAttribute('data-caption')).includes('Claude'));
  await page.check('#auto-duration');assert.match(await page.locator('#program-title').innerText(),/07:26/);
  await page.locator('#backup-panel summary').click();
  const downloaded=page.waitForEvent('download');await page.click('#export-project');
  const file=await (await downloaded).path();assert.ok(file);
  page.once('dialog',d=>d.accept());
  await page.locator('#import-project').setInputFiles(file);
  await page.waitForFunction(()=>document.querySelector('#backup-status').textContent.includes('已恢复')&&document.querySelector('#stage').dataset.projectBusy==='false');
  assert.equal(await page.locator('#mode').isEnabled(),true,'Preview mode must unlock after restore');
  assert.match(await page.locator('#audio-count').innerText(),/^1 /);
  await page.selectOption('#narration-segment','a15');assert.equal(await page.locator('#narration-winner').inputValue(),'Claude 字幕测试');
  assert.equal(await page.locator('#export-fps').inputValue(),'60');
  assert.match(await page.locator('#export-info').innerText(),/26,760/);
  await page.selectOption('#export-scope','sample');assert.match(await page.locator('#export-info').innerText(),/180/);
  // Static review must not continuously redraw 1080p via software WebGL.
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.mode==='stage');
  const idleFrames=await page.evaluate(async()=>{
    const next=()=>new Promise(r=>requestAnimationFrame(r));
    await next();await next();
    const before=Number(document.querySelector('#stage').dataset.renderCount);
    for(let i=0;i<6;i++)await next();
    return Number(document.querySelector('#stage').dataset.renderCount)-before;
  });
  assert.equal(idleFrames,0,'Paused static review must stop rendering when camera is still');
  // Verify inspection still responds to an explicit camera change.
  const beforeView=Number(await page.locator('#stage').getAttribute('data-render-count'));
  await page.click('[data-stage-view=angle]');
  assert.ok(Number(await page.locator('#stage').getAttribute('data-render-count'))>beforeView,'Camera inspection must still redraw');
  // Test actual fixed-rate encode + mux with a tiny canvas and stereo audio.
  // Chromium in Linux CI may lack licensed AVC/AAC; WebM must work.
  const encoded=await page.evaluate(()=>window.__exportSmoke('webm'));
  assert.equal(encoded.frames,6);assert.equal(encoded.type,'video/webm');
  assert.deepEqual(encoded.bytes.slice(0,4),[0x1a,0x45,0xdf,0xa3]);assert.ok(encoded.bytes.length>100);
  const {writeFile}=await import('node:fs/promises');
  await writeFile('review/export-60fps.webm',Buffer.from(encoded.bytes));
  if(await page.locator('#look').inputValue()!=='cinema')await page.selectOption('#look','cinema');
  // Preserve the exact post-restore/post-encode UI transition that failed in CI.
  const mode=page.locator('#mode');
  try{
    await mode.scrollIntoViewIfNeeded();
    await mode.selectOption('full');
  }catch(err){
    console.error('Closing preview transition diagnostics:',await page.evaluate(()=>{const e=document.querySelector('#mode'),r=e.getBoundingClientRect();return {disabled:e.disabled,display:getComputedStyle(e).display,visibility:getComputedStyle(e).visibility,rect:[r.x,r.y,r.width,r.height],projectBusy:document.querySelector('#stage').dataset.projectBusy,mode:e.value,renderCount:document.querySelector('#stage').dataset.renderCount};}));
    throw err;
  }
  assert.equal(await mode.inputValue(),'full');
  // Tests use the fixed default timeline (no long narration assets).
  for(const [t,id] of [[5,'winners-1'],[16,'winners-2'],[25,'thanks'],[34,'farewell']].map(([t,id])=>[start('closing')+t,id])){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-closing-chapter'),id);
    await saveStage('review/cinema-closing-'+id+'.png');
  }
  await page.evaluate(t=>window.renderFrame(t),start('closing')+11);
  assert.equal(await page.locator('#stage').getAttribute('data-closing-chapter'),'winners-2');
  assert.ok(Number(await page.locator('#stage').getAttribute('data-card-opacity'))<.001,'closing chapter begins with a clean gap');
  await page.evaluate(t=>window.renderFrame(t),TOTAL);
  assert.equal(await page.locator('#stage').getAttribute('data-closing-dark'),'1');
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#error').innerText(),'');
} finally {await browser?.close();server.kill();}
