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
  await page.selectOption('#mode','opening');
  await page.evaluate(()=>window.renderFrame(15));
  await page.locator('#stage').screenshot({path:'review/opening.png',timeout:30000});
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#error').innerText(),'');
} finally {await browser?.close();server.kill();}
