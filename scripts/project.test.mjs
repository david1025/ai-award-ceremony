import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultAwards,validateAwards,timeline,resolveFrame,TOTAL,BRANDS} from '../src/project/project.js';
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
