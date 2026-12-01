// Start API :5108, Vite :5173 and isolated Chrome --remote-debugging-port=0
// --user-data-dir=<project>/.setup/anomaly-chrome. Only synthetic/read-only analysis.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { formatStatistic } from '../../src/features/statistics/statistics-view.ts';

const [port] = (await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/anomaly-chrome'}/DevToolsActivePort`,'utf8')).trim().split('\n');
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve);ws.addEventListener('error',reject);});
let sequence=0, passed=false;
const pending=new Map(), checks=[], exceptions=[], paused=[], responses=[], liveResponses=[];
function call(method,params={}) {return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data);
    if(data.id){const task=pending.get(data.id);pending.delete(data.id);if(task)data.error?task.reject(new Error(JSON.stringify(data.error))):task.resolve(data.result);}
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.exception?.description??data.params.exceptionDetails.text);
    if(data.method==='Fetch.requestPaused')paused.push(data.params);
    if(data.method==='Network.responseReceived'&&data.params.response.url.endsWith('/api/anomalies/detect')){
        const{status,headers}=data.params.response;responses.push({requestId:data.params.requestId,status,
            origin:Object.entries(headers).find(([k])=>k.toLowerCase()==='access-control-allow-origin')?.[1]});
    }
});
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression,label){for(let i=0;i<160;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error(`Timed out: ${label}`);}
const page='[data-testid="anomaly-analysis-page"]', result='[data-testid="anomaly-analysis-result"]', text='document.body.innerText';
async function column(value){await evaluate(`(()=>{const i=document.getElementById('anomaly-column');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify(value)});i.dispatchEvent(new Event('input',{bubbles:true}));})()`);}
async function select(bytes,name='mad-synthetic.csv'){
    const source=typeof bytes==='string'?JSON.stringify(bytes):`new Uint8Array(${JSON.stringify([...bytes])})`;
    await evaluate(`(()=>{const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([${source}],${JSON.stringify(name)},{type:'text/csv'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
}
async function submit(){await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Analiz Et').click()`);}
async function waitResult(){await until(`!!document.querySelector('${result}')`,'analysis result');}
async function payload(){return JSON.parse((await call('Network.getResponseBody',{requestId:responses.at(-1).requestId})).body);}
async function pause(){for(let i=0;!paused.length&&i<160;i++)await sleep(50);assert.ok(paused.length,'intercepted request');return paused.shift();}
async function fulfill(id,status,value){await call('Fetch.fulfillRequest',{requestId:id,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5173'}],body:Buffer.from(JSON.stringify(value)).toString('base64')});}
const csv=values=>'Score\n'+values.join('\n')+'\n';
const fixture='Score;Text\n1;note\n2;note\n;note\n3;note\n4;note\n5;note\n6;note\n7;note\n8;note\n9;note\n100;note\n';
async function run(bytes,col='Score'){await select(bytes);await column(col);await submit();await waitResult();return payload();}
async function theme(name){await evaluate(`document.querySelector('.layout-config-button').click()`);await until(`!!document.querySelector('img[alt="Lara ${name} Indigo"]')`,'theme settings');await evaluate(`document.querySelector('img[alt="Lara ${name} Indigo"]').closest('button').click()`);await until(`document.getElementById('theme-css').href.includes('lara-${name.toLowerCase()}-indigo')`,'theme applied');await evaluate(`document.querySelector('.layout-config-sidebar .p-sidebar-close').click()`);await until(`!document.querySelector('.layout-config-sidebar')`,'settings closed');}
try{
    await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
    await call('Network.setBlockedURLs',{urls:['*://*/api/datasets/*','*://*/api/health/database','*://*/api/anomalies/multivariate']});
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await call('Page.navigate',{url:'http://localhost:5173/'});await until(`${text}.includes('API bağlantısı başarılı')`,'health card');
    await evaluate(`document.querySelector('.layout-menu a[href="/analyses/anomalies"]').click()`);
    await until(`!!document.querySelector('${page} input[type=file]')`,'anomaly menu');
    checks.push('Existing dashboard health and Tek Değişkenli Anomali sidebar route');

    // Discover a suitable header using the existing backend parser, never an ad-hoc CSV parser.
    const bytes=await fs.readFile('../Dataset/anomaly-test.csv');const form=new FormData();form.append('file',new File([bytes],'anomaly-test.csv'));
    const metadataResponse=await fetch('http://localhost:5108/api/statistics/analyze',{method:'POST',body:form});
    assert.equal(metadataResponse.status,200);const metadata=await metadataResponse.json();
    const selected=metadata.columns.find(c=>c.detectedType==='numeric'&&c.validValueCount>=10&&c.statistics.standardDeviation>0)??metadata.columns.find(c=>c.detectedType==='numeric'&&c.validValueCount>=10);
    assert.ok(selected,'existing fixture needs a numeric column with at least 10 records');
    await select(bytes,'anomaly-test.csv');await column(selected.columnName);await submit();await waitResult();
    assert.equal(responses.at(-1).status,200);assert.equal(responses.at(-1).origin,'http://localhost:5173');
    checks.push('Existing anomaly-test.csv: real file + columnName multipart request, HTTP 200 and exact CORS');

    const known=await run(fixture,' Score ');
    assert.equal(known.analyzedRecordCount,10);assert.equal(known.anomalyCount,1);assert.equal(known.missingValueCount,1);
    assert.equal(known.median,5.5);assert.equal(known.mad,2.5);assert.equal(known.threshold,3.5);
    for(const key of ['analyzedRecordCount','anomalyCount','missingValueCount','median','mad','threshold']){
        assert.equal(await evaluate(`document.querySelector('[data-testid="anomaly-${key}"]').innerText`),formatStatistic(known[key]));
    }
    const table=await evaluate(`Array.from(document.querySelectorAll('[data-testid="anomaly-records-table"] tbody tr')).map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent))`);
    assert.deepEqual(table,known.records.map(r=>[String(r.rowNumber),formatStatistic(r.value),r.isAnomaly?'Anomali adayı':'Normal',formatStatistic(r.score)]));
    assert.equal(known.records.at(-1).rowNumber,12);
    await until(`document.querySelector('${result} canvas')?.toDataURL().length>1000`,'rendered scatter chart');
    assert.equal(await evaluate(`${text}.includes('Skor olasılık değildir')`),true);
    checks.push('Real semicolon CSV: six cards, missing-value row gaps, candidate tag, scores and scatter chart');
    await fs.writeFile('.setup/anomaly-analysis.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await theme('Dark');await fs.writeFile('.setup/anomaly-analysis-dark.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));await theme('Light');
    checks.push('Sakai light/dark theme preserved');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);
    assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),true);
    await fs.writeFile('.setup/anomaly-analysis-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});checks.push('390px responsive cards/chart and table container');

    const zero=await run(csv([...Array(9).fill(7),100]));assert.equal(zero.mad,0);assert.equal(zero.threshold,null);assert.equal(zero.anomalyCount,1);
    assert.equal(await evaluate(`document.querySelector('[data-testid="anomaly-threshold"]').innerText`),'Tanımsız (null)');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-testid="anomaly-records-table"] tbody tr td:last-child')).every(c=>c.textContent==='Tanımsız (null)')`),true);
    assert.equal(await evaluate(`document.querySelector('[data-testid="anomaly-warning"]').innerText`),zero.warning);
    checks.push('Real zero MAD: null scores/threshold displayed distinctly, backend warning and minority candidate retained');
    const constant=await run(csv(Array(10).fill(7)));assert.equal(constant.anomalyCount,0);assert.equal(constant.threshold,null);
    assert.equal(await evaluate(`document.querySelector('[data-testid="anomaly-warning"]').innerText`),constant.warning);
    checks.push('Real constant data: warning and null scores without invented zero scores');
    const normal=await run(csv(Array.from({length:11},(_,i)=>i+1)));assert.equal(normal.anomalyCount,0);checks.push('Ordinary numeric data yields no candidates');
    const overflow=await run(csv([...Array.from({length:9},(_,i)=>(i+1)*1e-300),1e308]));
    assert.ok(overflow.mad>0);assert.equal(overflow.records.at(-1).score,null);assert.equal(overflow.records.at(-1).isAnomaly,true);
    await until(`document.querySelector('${result} canvas')?.toDataURL().length>1000`,'extreme-value chart');
    checks.push('Real score overflow: null score warning; extreme-value chart remains finite');

    for(const [data,col,message] of [[fixture,'Missing','başlıklarında bulunamadı'],[fixture,'Text','sonlu sayı olmayan'],[csv([1,2,3]),'Score','Yeterli sayısal kayıt yok'],['A,,B\n1,2,3\n','A','CSV veya sütun doğrulanamadı']]){
        await select(data);await column(col);await submit();await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,'specific real HTTP 400');
        assert.equal(responses.at(-1).status,400);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    }
    checks.push('Actual HTTP 400: invalid column, text column, insufficient records and malformed CSV have safe explanations');
    const before=responses.length;await select(fixture);await column('   ');await submit();
    await until(`document.getElementById('anomaly-column-error')?.innerText.includes('sütun adını')`,'empty-column validation');
    assert.equal(responses.length,before);checks.push('Blank column rejected locally before network request');

    liveResponses.push(...responses.map(({status,origin})=>({status,origin})));
    await call('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5108/api/anomalies/detect'}]});
    await select(fixture);await column('Score');await submit();const waiting=await pause();
    await until(`${text}.includes('Dosya gönderiliyor ve anomali adayları analiz ediliyor')`,'loading');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Analiz Et').disabled`),true);
    await fulfill(waiting.requestId,200,known);await waitResult();checks.push('Loading and disabled submit while request is pending');
    await column('Other');assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await column('Score');await submit();const old=await pause();await column('Changed');
    await fulfill(old.requestId,200,known).catch(()=>{});await sleep(200);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    checks.push('Column changes clear results, cancel pending requests and ignore stale responses');
    for(const [status,message] of [[413,'5 MB'],[200,'beklenen anomali yanıtını'],[500,'analizi tamamlanamadı']]){
        await column('Score');await submit();const r=await pause();await fulfill(r.requestId,status,{message:'PRIVATE_DETAILS'});
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,'safe HTTP error');
        assert.equal(await evaluate(`${text}.includes('PRIVATE_DETAILS')`),false);
    }
    await column('Score');await submit();const failed=await pause();await call('Fetch.failRequest',{requestId:failed.requestId,errorReason:'Failed'});
    await until(`${text}.includes('API’ye ulaşılamadı')`,'network error');checks.push('HTTP 413, malformed 200, server error and network failure handled safely');
    await column('Score');await submit();const pendingFile=await pause();await select(csv(Array(10).fill(7)));await fulfill(pendingFile.requestId,200,known).catch(()=>{});await sleep(200);
    assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await column('Score');await submit();const fresh=await pause();await fulfill(fresh.requestId,200,constant);await waitResult();
    assert.equal(await evaluate(`document.querySelector('[data-testid="anomaly-mad"]').innerText`),'0');checks.push('File changes invalidate old requests and accept a fresh result');
    for(const [name,data,message]of [['wrong.txt',fixture,'.csv uzantılı'],['empty.csv','','Boş dosya'],['large.csv',null,'5 MB']]){
        if(data!==null)await select(data,name);else await evaluate(`(()=>{const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([new Uint8Array(5242881)],'large.csv'));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,name);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);assert.equal(paused.length,0);
    }
    checks.push('Wrong extension, empty and oversized files rejected locally; old results cleared');await call('Fetch.disable');
    for(const[path,id]of [['/analyses/statistics','statistics-analysis-page'],['/analyses/quality','quality-analysis-page'],['/datasets/upload','csv-upload-page']]){
        await evaluate(`document.querySelector('.layout-menu a[href="${path}"]').click()`);await until(`!!document.querySelector('[data-testid="${id}"]')`,'existing screen');
    }
    checks.push('Existing upload/quality/statistics screens preserved; no multivariate screen added');assert.deepEqual(exceptions,[]);
    const report={checks,exceptions,liveResponses,databaseWrites:0,note:'Read-only synthetic analysis; no CSV content logged or saved.'};
    await fs.writeFile('.setup/anomaly-analysis-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));passed=true;
}catch(error){await fs.writeFile('.setup/anomaly-analysis-failure.json',JSON.stringify({error:error.message,checks,exceptions},null,2));throw error;}
finally{if(passed&&process.env.DATALENS_KEEP_BROWSER_OPEN!=='1')await call('Browser.close').catch(()=>{});ws.close();}
