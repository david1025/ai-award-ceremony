import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try {
  for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:4173')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173');
  await page.waitForFunction(()=>window.__awardStudioReady===true,{},{timeout:30000});
  await mkdir('review',{recursive:true});
  assert.equal(await page.locator('#look').inputValue(),'cinema');
  await page.selectOption('#look','stage');
  for(const kind of ['obelisk','genesis','sculpture','classic','orbit','chip']){
    await page.selectOption('#design',kind);
    assert.equal(await page.locator('#stage').getAttribute('data-trophy'),kind);
    assert.deepEqual(errors,[]);
    await page.click('[data-view=hero]');
    await page.waitForTimeout(400);
    await page.locator('#stage').screenshot({path:'review/'+kind+'.png',timeout:30000});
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
    await page.locator('#stage').screenshot({path:'review/obelisk-'+view+'.png',timeout:30000});
  }
  await page.click('#approve');
  assert.match(await page.locator('#approval').innerText(),/AI Monolith 智能方尖碑/);
  for(const view of ['wide','angle','low','screen']){
    await page.click('[data-stage-view='+view+']');
    assert.equal(await page.locator('#stage').getAttribute('data-mode'),'stage');
    await page.locator('#stage').screenshot({path:'review/stage-'+view+'.png',timeout:30000});
  }
  await page.selectOption('#theme','gold');
  await page.locator('#stage').screenshot({path:'review/stage-gold.png',timeout:30000});
  await page.selectOption('#theme','blue');
  await page.selectOption('#mode','opening');
  for(const [t,label] of [[3,'舞台启幕'],[10,'荣耀登场'],[17,'方尖碑特写'],[26,'盛典主标题']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#shot').innerText(),label);
    await page.locator('#stage').screenshot({path:'review/opening-'+t+'.png',timeout:30000});
  }
  await page.click('#play-opening');
  assert.equal(await page.locator('#mode').inputValue(),'opening');
  await page.click('#play');
  await page.click('#play-award');
  assert.equal(await page.locator('#mode').inputValue(),'award');
  await page.click('#play');
  await page.fill('#award-title','测试奖项');
  await page.fill('#award-winner','测试模型');
  await page.locator('#award-winner').blur();
  for(const [t,label] of [[2,'奖项登场'],[10,'获奖者揭晓'],[16,'获奖理由'],[26,'获奖理由']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#shot').innerText(),label);
    assert.equal(await page.locator('#stage').getAttribute('data-mode'),'award');
    await page.locator('#stage').screenshot({path:'review/award-'+t+'.png',timeout:30000});
  }
  await page.selectOption('#award-select','a08');
  assert.equal(await page.locator('#award-winner').inputValue(),'Qwen');
  // Small locally generated PNG; no external logo is fetched.
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=32;const x=c.getContext('2d');x.fillStyle='#6349ac';x.fillRect(0,0,32,32);return c.toDataURL().split(',')[1];});
  await page.locator('#logo').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#logo-count').textContent.startsWith('1 /'));
  await page.click('#jump-award');
  assert.equal(await page.locator('#stage').getAttribute('data-segment'),'a08');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-ready'),'true');
  await page.evaluate(()=>window.renderFrame(265));
  assert.equal(await page.locator('#stage').getAttribute('data-award-id'),'a09');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-ready'),'true');
  for(const [t,id] of [[1,'opening'],[31,'intro'],[56,'recap'],[76,'rules'],[86,'a01'],[398,'a15'],[446,'closing'],[480,'closing']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-segment'),id);
  }
  // Verify a real uploaded image in final composited pixels, not only storage state.
  await page.selectOption('#award-select','a15');
  await page.selectOption('#award-brand','Claude');
  await page.selectOption('#logo-brand','Claude');
  const fixture=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#ff00ff';x.fillRect(0,0,64,64);return c.toDataURL().split(',')[1];});
  await page.locator('#logo').setInputFiles({name:'claude-test.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
  await page.waitForFunction(()=>document.querySelector('#logo-count').textContent.startsWith('2 /'));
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
  await page.locator('#stage').screenshot({path:'review/full-finale-logo.png',timeout:30000});
  await page.evaluate(()=>window.renderFrame(401));
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-title'),'测试奖项');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-subtitle'),'2026 AI AWARDS');
  assert.ok(await logoPixels()<100,'Logo must not reveal prematurely');
  await page.click('#jump-reason');
  assert.equal(await page.locator('#stage').getAttribute('data-award-phase'),'reason');
  assert.equal(await page.locator('#stage').getAttribute('data-reason-visible'),'true');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-visible'),'false');
  assert.equal(await page.locator('#stage').getAttribute('data-plaque-subtitle'),'测试模型');
  assert.ok(await logoPixels()<100,'Winner card must disappear during citation');
  await page.fill('#award-reason','这是用于验证长段获奖理由完整分页的测试文字。'.repeat(10));
  await page.locator('#award-reason').blur();
  await page.click('#jump-reason');
  await page.locator('#stage').screenshot({path:'review/full-finale-reason.png',timeout:30000});
  await page.click('#jump-reveal');
  await page.locator('#stage').screenshot({path:'review/full-finale.png',timeout:30000});
  await page.evaluate(()=>window.renderFrame(455));
  await page.locator('#stage').screenshot({path:'review/full-closing.png',timeout:30000});
  await page.reload();await page.waitForFunction(()=>window.__awardStudioReady===true);
  await page.selectOption('#look','stage');
  await page.waitForFunction(()=>document.querySelector('#logo-count').textContent.startsWith('2 /'));
  await page.click('#preview-logo');
  assert.ok(await logoPixels()>3000,'Logo remains visible after reload');
  assert.equal(await page.locator('#award-winner').inputValue(),'测试模型');
  // Reproduce the reported screenshot: Claude winner, stale DeepSeek brand.
  await page.evaluate(()=>{const key='ai-awards-project-v1',a=JSON.parse(localStorage.getItem(key));a.find(x=>x.id==='a15').winner='Claude';a.find(x=>x.id==='a15').brand='DeepSeek';localStorage.setItem(key,JSON.stringify(a));});
  await page.reload();await page.waitForFunction(()=>window.__awardStudioReady===true);
  await page.selectOption('#look','stage');
  await page.waitForFunction(()=>document.querySelector('#logo-count').textContent.startsWith('2 /'));
  assert.equal(await page.locator('#award-brand').inputValue(),'Claude');
  await page.click('#jump-reveal');
  await page.selectOption('#award-select','a08');
  assert.equal(await page.locator('#stage').getAttribute('data-award-id'),'a15');
  assert.equal(await page.locator('#stage').getAttribute('data-logo-brand'),'Claude');
  assert.ok(await logoPixels()>3000,'Claude logo remains correct when another award is selected in editor');
  await page.selectOption('#award-select','a15');
  await page.selectOption('#mode','award');
  for(const [t,kind] of [[7,'zero'],[7.6,'partial'],[10,'full'],[12.5,'full'],[13,'zero'],[20,'full'],[29.4,'partial'],[30,'zero']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    const opacity=Number(await page.locator('#stage').getAttribute('data-award-opacity'));
    if(kind==='zero')assert.ok(opacity<.001);
    else if(kind==='full')assert.ok(opacity>.99);
    else assert.ok(opacity>0&&opacity<1);
  }
  // Award cards cross-fade with the outgoing card still visible underneath.
  for(const [t,expected] of [[7,[0,1]],[7.475,[.5,.5]],[8,[1,0]],[13,[0,1]],[13.475,[.5,.5]],[14,[1,0]]]){
    await page.evaluate(t=>window.renderFrame(t),t);
    const current=Number(await page.locator('#stage').getAttribute('data-card-current-alpha'));
    const previous=Number(await page.locator('#stage').getAttribute('data-card-previous-alpha'));
    assert.ok(Math.abs(current-expected[0])<.08,'current card opacity at '+t+': '+current);
    assert.ok(Math.abs(previous-expected[1])<.08,'previous card opacity at '+t+': '+previous);
    assert.ok(Math.abs(current+previous-1)<.01,'no empty flash at '+t);
  }
  // New photographic composition and actual uploaded logo pixels on the LEFT.
  await page.selectOption('#look','cinema');
  await page.selectOption('#mode','award');
  for(const [t,name] of [[3,'title'],[10,'winner'],[20,'reason']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-look'),'cinema');
    assert.equal(await page.locator('#stage').getAttribute('data-award-phase'),name);
    if(name==='winner'){
      const x=Number(await page.locator('#stage').getAttribute('data-trophy-screen-x'));
      assert.ok(x>.72&&x<.84,'Trophy is framed farther right: '+x);
      assert.ok(Number(await page.locator('#stage').getAttribute('data-plaque-facing-error'))<.001);
      const n=await page.evaluate(()=>{const src=document.querySelector('#stage canvas'),c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);const data=x.getImageData(336,300,368,248).data;let n=0;for(let i=0;i<data.length;i+=4)if(data[i]>180&&data[i+1]<100&&data[i+2]>180)n++;return n;});
      assert.ok(n>3000,'Cinema winner card must contain the uploaded logo');
    }
    await page.locator('#stage').screenshot({path:'review/cinema-'+name+'.png',timeout:30000});
  }
  await page.selectOption('#mode','opening');
  for(const [t,expected] of [[5,[0,1]],[5.42,[.5,.5]],[6,[1,0]]]){
    await page.evaluate(t=>window.renderFrame(t),t);
    const current=Number(await page.locator('#stage').getAttribute('data-card-current-alpha'));
    const previous=Number(await page.locator('#stage').getAttribute('data-card-previous-alpha'));
    assert.ok(Math.abs(current-expected[0])<.12&&Math.abs(previous-expected[1])<.12,'opening chapter crossfade at '+t);
  }
  for(const [t,id] of [[2.5,'signal'],[6,'reason'],[8,'vision'],[10,'agents'],[14,'craft'],[18.5,'hero'],[21.5,'honors'],[26,'title']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-opening-chapter'),id);
    const center=Number(await page.locator('#stage').getAttribute('data-opening-trophy-x'));
    if(id==='hero')assert.ok(center>.45&&center<.55,'clean hero composition '+center);
    if(id==='honors')assert.ok(center>.64&&center<.79,'single left title / right trophy '+center);
    await page.locator('#stage').screenshot({path:'review/cinema-opening-'+id+'.png',timeout:30000});
  }
  await page.selectOption('#look','stage');assert.equal(await page.locator('#stage').getAttribute('data-look'),'stage');
  await page.selectOption('#look','cinema');assert.equal(await page.locator('#stage').getAttribute('data-look'),'cinema');
  // Local audio import: real PCM WAV, persistence and Web Audio transport.
  await page.waitForFunction(()=>document.querySelector('#audio-panel').dataset.ready==='true');
  const wav=Buffer.alloc(44+8000*2);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000,40);
  for(let i=0;i<8000;i++)wav.writeInt16LE(Math.round(Math.sin(i*2*Math.PI*440/8000)*500),44+i*2);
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
  await page.check('#auto-duration');assert.match(await page.locator('#program-title').innerText(),/08:00/);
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
  assert.match(await page.locator('#export-info').innerText(),/28,800/);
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
  // Tests use the fixed 480-second timeline (no long narration assets).
  for(const [t,id] of [[450,'winners-1'],[460,'winners-2'],[468,'thanks'],[475,'farewell']]){
    await page.evaluate(t=>window.renderFrame(t),t);
    assert.equal(await page.locator('#stage').getAttribute('data-closing-chapter'),id);
    await page.locator('#stage').screenshot({path:'review/cinema-closing-'+id+'.png',timeout:30000});
  }
  await page.evaluate(()=>window.renderFrame(455));
  assert.equal(await page.locator('#stage').getAttribute('data-closing-chapter'),'winners-2');
  assert.equal(await page.locator('#stage').getAttribute('data-card-transition'),'true');
  assert.ok(Math.abs(Number(await page.locator('#stage').getAttribute('data-card-current-alpha')))<.001);
  assert.ok(Math.abs(Number(await page.locator('#stage').getAttribute('data-card-previous-alpha'))-1)<.001);
  await page.evaluate(()=>window.renderFrame(480));
  assert.equal(await page.locator('#stage').getAttribute('data-closing-dark'),'1');
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#error').innerText(),'');
} finally {await browser?.close();server.kill();}
