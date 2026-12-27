import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {serveCheckout,SAMPLE_ANSWERS,fillMoney} from './scorecard-test-helpers.mjs';
const name=process.env.SCORECARD_BROWSER||'chromium';
const review=process.env.REVIEW_ROOT;
const extra=process.env.EDGE_CASES;
const output=process.cwd()+'/test-results/academy-'+(extra?'edge-':'')+(review?'review-':'')+name;
await mkdir(output,{recursive:true});
const browser=name==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined});
const results={name,version:browser.version(),cases:[],errors:[],axe:[]};
const cases=extra?[
 [1024,768,{needs:1500,wants:2950,savings:1600,extraDebtPayment:0,emergencyFundSaved:18000,totalDebtBalance:0,minimumDebtPayment:0,investmentsCurrentValue:80000},'turbulence',4],
 [640,450,{needs:3200,wants:1100,savings:950,extraDebtPayment:0,emergencyFundSaved:12000,totalDebtBalance:50000,minimumDebtPayment:1400,investmentsCurrentValue:80000},'cruise',9]
]:[
 [390,844,{},'cruise',8],
 [1440,900,{},'cruise',8],
 [320,568,{wants:2300},'turbulence',4],
 [768,1024,{needs:1500,savings:1600,extraDebtPayment:0,emergencyFundSaved:18000,totalDebtBalance:0,minimumDebtPayment:0,investmentsCurrentValue:80000},'flight',12],
 [430,932,{needs:5000,savings:0,wants:1300,investmentsCurrentValue:0,emergencyFundSaved:0,extraDebtPayment:0},'preflight',1],
 [844,390,{savings:1150},'cruise',7]
];
const correct=[null,1,2,0,2,1,0,1,2,0,1,2,0];
try{
for(const [width,height,changes,key,first] of cases){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'});
 const log=[];
 const dir=process.cwd();
 if(review) process.chdir(review);
 await serveCheckout(ctx,log);
 process.chdir(dir);

 const page=await ctx.newPage();
 page.setDefaultTimeout(6000);
 page.on('pageerror',e=>results.errors.push(e.message));
 page.on('popup',()=>results.errors.push('unexpected popup'));
 const q=s=>page.locator(s);
 const press=async s=>{
   await q(s).evaluate(n=>n.scrollIntoView({behavior:'instant',block:'center'}));
   if(width<500)await q(s).tap();else await q(s).click();
 };
 const shot=async(tag,s='#academy')=>{
   await q(s).evaluate(n=>n.scrollIntoView({behavior:'instant',block:'center'}));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag);
   await page.screenshot({path:output+'/'+width+'-'+tag+'.png'});
 };
 const scan=async label=>{
   if(review||![390,1440].includes(width))return;
   const audit=await new AxeBuilder({page}).include('#academy').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
   const issues=audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
   results.axe.push({width,label,issues});
   if(issues.length)console.log(JSON.stringify(issues));
 };
 const active=async()=>Number(await q('#ac-list [data-lesson]').getAttribute('data-lesson'));
 await page.goto('http://ffm.test/');
 await q('[data-start]').waitFor();
 await q('.ac-ready').waitFor();
 if(width===390 || width===1440) await page.screenshot({path:output+'/'+width+'-hero.png'});
 await shot('default');
 await press('[data-start]');
 const values={...SAMPLE_ANSWERS,...changes};
 for(const group of [['income'],['needs'],['wants'],['savings'],['extraDebtPayment'],['totalDebtBalance','minimumDebtPayment'],['emergencyFundSaved','emergencyFundGoal'],['investmentsCurrentValue']]){
   for(const f of group){
     if(f==='minimumDebtPayment' && !values.totalDebtBalance){
       assert.ok(await q('#minimumDebtPayment').isHidden());
       continue;
     }
     await fillMoney(page,f,values[f]);
   }
   await press('[data-next]');
 }
 await page.getByRole('button',{name:'Stable',exact:true}).click();
 await press('[data-next]');
 await q('.ac-result').waitFor();
 await shot('report','.ac-result');
 await press('.ac-result');
 assert.equal(await q('#ac-stage').inputValue(),key);
 assert.equal(await active(),first);
 await shot('path');
 await shot('lesson','#ac-work');
 console.log(width,key,first);
 await scan('path');
 await press('[data-pick="'+((correct[first]+1)%3)+'"]');
 assert.match(await q('#ac-feedback').textContent(),/Try again/);
 await press('[data-pick="'+correct[first]+'"]');
 await shot('solved','#ac-work');
 if(first===8){
   await press('.ac-lab summary');
   await q('#ac-deposit').focus();
   await page.keyboard.press('Home');
   assert.equal(await q('.ac-timeline i').count(),24);
   await page.keyboard.press('End');
   assert.equal(await q('.ac-timeline i').count(),2);
   await press('.ac-lab summary');
 }

 await scan('completed');
 assert.equal(await q('#ac-shop, #ac-pass, .ac-price, #ms-host, [data-act=unlock]').count(),0);
 await press('.ac-steps label:first-of-type input[data-step="'+(await q('.ac-steps input').first().getAttribute('data-step'))+'"]');
 await q('.ac-steps input').last().check();
 assert.match(await q('#ac-progress').textContent(),/3 of 3/);
 await press('#ac-work .ac-free');
 assert.equal(await q('#ms-week').evaluate(el=>el.open),true);
 await press('.ms-days label:first-child');
 assert.match(await q('#ms-count').textContent(),/1 of 7/);
 await press('.ms-map a[href="#academy"]');
 await press('#ac-work .ac-primary');
 assert.equal(new URL(page.url()).hash,'#flight-briefing-form');
 assert.equal(await q('#leadEmail').isEnabled(),!review);
 await press('.ms-kit summary');
 await press('.ms-presets button:last-child');
 assert.match(await q('#ms-workbook').textContent(),/250/);
 await press('.ms-switch');
 assert.match(await q('#path-bridge').textContent(),/180/);
 await press('.ms-choices button:first-child');
 assert.match(await q('.ms-explain').textContent(),/Needs/);
 const row={width,height,key,first,score:Number(await q('[data-report-score]').textContent()),completed:true,freeOnly:true};
 if(width===390 || width===1440){
   const download=page.waitForEvent('download');
   await press('#ac-sheet');
   const sheet=await download;
   assert.equal(sheet.suggestedFilename(),'FFM-Practice.txt');
   const text=await (await import('node:fs/promises')).readFile(await sheet.path(),'utf8');
   assert.ok(text.includes('Practice sheet')&&!text.includes('18120')&&!text.includes('6,000'));
   row.sheet=true;
   await page.setViewportSize({width:height,height:width});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.match(await q('#ac-progress').innerText(),/3 of 3/);
   await page.setViewportSize({width,height});
   await q('#ac-stage').selectOption('preflight');
   assert.equal(await active(),3);
   await press('#ac-score');
   assert.equal(await active(),first);
   await press('#ac-score');
   await press('[data-edit-report]');
   assert.match(await q('#ac-why').innerText(),/sample report/);
   assert.match(await q('#ac-progress').textContent(),/0 of 3/);
   row.reset=true;
 }
 const ext=log.filter(r=>r.method!=='GET'||(new URL(r.url).hostname!=='ffm.test' && /^https?:/.test(r.url)));
 assert.ok(ext.every(r=>!review && r.url.startsWith('https://www.googletagmanager.com/gtag/js?') && r.method==='GET'));
 row.blockedTagRequests=ext.length;
 results.cases.push(row);
 await ctx.close();
}
assert.deepEqual(results.errors,[]);
assert.ok(results.axe.every(t=>!t.issues.length));
results.pass=true;
}finally{await writeFile(output+'/checks.json',JSON.stringify(results,null,2));await browser.close()}
