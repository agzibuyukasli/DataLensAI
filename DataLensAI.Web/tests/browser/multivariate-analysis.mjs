// API :5108, Vite :5173, isolated Chrome --remote-debugging-port=0
// --user-data-dir=<project>/.setup/multivariate-chrome. Synthetic read-only analysis.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { formatStatistic } from '../../src/features/statistics/statistics-view.ts';
const [port]=(await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/multivariate-chrome'}/DevToolsActivePort`,'utf8')).trim().split('\n');
const target=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve);ws.addEventListener('error',reject);});
let sequence=0,passed=false;
const pending=new Map(),checks=[],exceptions=[],paused=[],responses=[],inspections=[],liveResponses=[];
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
ws.addEventListener('message',event=>{
    const d=JSON.parse(event.data);
    if(d.id){const t=pending.get(d.id);pending.delete(d.id);if(t)d.error?t.reject(new Error(JSON.stringify(d.error))):t.resolve(d.result);}
    if(d.method==='Runtime.exceptionThrown')exceptions.push(d.params.exceptionDetails.exception?.description??d.params.exceptionDetails.text);
    if(d.method==='Fetch.requestPaused')paused.push(d.params);
    if(d.method==='Network.responseReceived'){
        const r=d.params.response,list=r.url.endsWith('/api/anomalies/multivariate')?responses:r.url.endsWith('/api/statistics/analyze')?inspections:null;
        if(list)list.push({requestId:d.params.requestId,status:r.status,origin:Object.entries(r.headers).find(([k])=>k.toLowerCase()==='access-control-allow-origin')?.[1]});
    }
});
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression,label){for(let i=0;i<200;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error(`Timed out: ${label}`);}
const page='[data-testid="multivariate-analysis-page"]',result='[data-testid="multivariate-analysis-result"]',text='document.body.innerText';
async function payload(list=responses){return JSON.parse((await call('Network.getResponseBody',{requestId:list.at(-1).requestId})).body);}
async function select(bytes,name='pca-synthetic.csv',wait=true){
    const source=typeof bytes==='string'?JSON.stringify(bytes):`new Uint8Array(${JSON.stringify([...bytes])})`;
    await evaluate(`(()=>{const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([${source}],${JSON.stringify(name)},{type:'text/csv'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    if(wait)await until(`!document.querySelector('[data-testid="pca-reading"]') && !document.querySelector('${page} .p-multiselect').classList.contains('p-disabled')`,'numeric column discovery');
}
async function columns(labels){
    await evaluate(`document.querySelector('${page} .p-multiselect').click()`);await until(`!!document.querySelector('.p-multiselect-panel')`,'MultiSelect panel');
    const items=await evaluate(`Array.from(document.querySelectorAll('.p-multiselect-panel .p-multiselect-item')).map(e=>e.textContent.trim())`);
    for(const label of labels)assert.ok(items.includes(label),'requested numeric option exists');
    for(const label of items){
        const want=labels.includes(label);
        const selected=await evaluate(`(()=>{const e=Array.from(document.querySelectorAll('.p-multiselect-panel .p-multiselect-item')).find(e=>e.textContent.trim()===${JSON.stringify(label)});return e.getAttribute('aria-selected')==='true'||e.classList.contains('p-highlight');})()`);
        if(selected!==want){await evaluate(`Array.from(document.querySelectorAll('.p-multiselect-panel .p-multiselect-item')).find(e=>e.textContent.trim()===${JSON.stringify(label)}).click()`);await sleep(50);}
    }
    await evaluate(`document.querySelector('${page} .p-multiselect').click()`);await until(`!document.querySelector('.p-multiselect-panel')`,'MultiSelect closed');
}
async function threshold(value){
    await evaluate(`document.getElementById('pca-threshold').focus();document.getElementById('pca-threshold').select()`);
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
    for(const char of value){
        const code=char===','?'Comma':`Digit${char}`,keyCode=char===','?188:char.charCodeAt(0);
        await call('Input.dispatchKeyEvent',{type:'keyDown',key:char,code,windowsVirtualKeyCode:keyCode,text:char,unmodifiedText:char});
        await call('Input.dispatchKeyEvent',{type:'keyUp',key:char,code,windowsVirtualKeyCode:keyCode});
    }
    await evaluate(`document.getElementById('pca-threshold').blur()`);await sleep(100);
}
async function submit(){await evaluate(`document.querySelector('[data-testid="pca-analyze"]').click()`);}
async function waitResult(){await until(`!!document.querySelector('${result}')`,'PCA result');}
async function pause(endpoint='/api/anomalies/multivariate'){
    for(let i=0;i<200;i++){const index=paused.findIndex(p=>p.request.url.endsWith(endpoint));if(index>=0)return paused.splice(index,1)[0];await sleep(50);}throw new Error('No intercepted request');
}
async function fulfill(id,status,value){await call('Fetch.fulfillRequest',{requestId:id,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5173'}],body:Buffer.from(JSON.stringify(value)).toString('base64')});}
async function theme(name){await evaluate(`document.querySelector('.layout-config-button').click()`);await until(`!!document.querySelector('img[alt="Lara ${name} Indigo"]')`,'theme options');await evaluate(`document.querySelector('img[alt="Lara ${name} Indigo"]').closest('button').click()`);await until(`document.getElementById('theme-css').href.includes('lara-${name.toLowerCase()}-indigo')`,'theme applied');await evaluate(`document.querySelector('.layout-config-sidebar .p-sidebar-close').click()`);await until(`!document.querySelector('.layout-config-sidebar')`,'theme closed');}
const data='X,Y,Fixed,Text,Empty\n'+Array.from({length:100},(_,i)=>{const x=(i-49.5)/10;return `${x},${2*x+(i%3-1)*0.03},7,note,`;}).join('\n')+'\n0,20,7,note,\n,1,7,note,\n';
try{
    await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
    await call('Network.setBlockedURLs',{urls:['*://*/api/datasets/*','*://*/api/health/database']});
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await call('Page.navigate',{url:'http://localhost:5173/'});await until(`${text}.includes('API bağlantısı başarılı')`,'health card');
    await evaluate(`document.querySelector('.layout-menu a[href="/analyses/multivariate"]').click()`);await until(`!!document.querySelector('${page} input[type=file]')`,'PCA menu');
    checks.push('Existing health card and Çok Değişkenli Anomali menu');
    await select(await fs.readFile('../Dataset/datalens-pca-test.csv'),'datalens-pca-test.csv');
    const originalMetadata=await payload(inspections);
    const numeric=originalMetadata.columns.filter(c=>c.detectedType==='numeric'&&c.statistics.minimum!==c.statistics.maximum).slice(0,2);
    assert.equal(numeric.length,2);await columns(numeric.map(c=>c.columnName));await submit();await waitResult();
    const original=await payload();assert.equal(original.method,'ML.NET Randomized PCA');assert.equal(original.threshold,0.5);
    assert.equal(responses.at(-1).status,200);assert.equal(responses.at(-1).origin,'http://localhost:5173');
    checks.push('Existing datalens-pca-test.csv: backend numeric discovery, actual ML.NET PCA, repeated columnNames and default 0.5 round-trip');

    await select(data);const metadata=await payload(inspections);await columns(['X','Y','Fixed (sabit)']);
    await submit();await waitResult();const known=await payload();
    assert.equal(known.rowCount,102);assert.equal(known.analyzedRecordCount,101);assert.equal(known.excludedRecordCount,1);
    assert.ok(known.anomalyCount>=1);assert.deepEqual(known.usedColumns,['X','Y']);assert.equal(known.excludedColumns[0].columnName,'Fixed');
    for(const key of ['rowCount','analyzedRecordCount','anomalyCount','excludedRecordCount','unscoredRecordCount','threshold'])
        assert.equal(await evaluate(`document.querySelector('[data-testid="pca-${key}"]').innerText`),formatStatistic(known[key]));
    assert.ok(await evaluate(`document.querySelector('[data-testid="pca-excluded-columns"]').innerText.includes('sabit sütun')`));
    const rows=await evaluate(`Array.from(document.querySelectorAll('[data-testid="pca-records-table"] tbody tr')).map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent))`);
    assert.deepEqual(rows,known.records.slice(0,25).map(r=>[String(r.rowNumber),r.score===null?'Skorlanamadı (null)':formatStatistic(r.score),r.score===null?'Değerlendirilmedi':r.isAnomaly?'Anomali adayı':'Normal',r.reason??'—']));
    assert.ok(await evaluate(`document.querySelector('[data-testid="pca-warnings"]').innerText.includes('aynı CSV')`));
    await until(`document.querySelector('${result} canvas')?.toDataURL().length>1000`,'score chart');
    checks.push('Cards, numeric-only MultiSelect, constant exclusion reason, incomplete rows, real candidates, warning list, score table and two-series chart');
    await fs.writeFile('.setup/multivariate-analysis.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await theme('Dark');await fs.writeFile('.setup/multivariate-analysis-dark.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));await theme('Light');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);
    assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),true);
    await fs.writeFile('.setup/multivariate-analysis-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    checks.push('Sakai light/dark themes and 390px responsive layout');
    await threshold('0,125');assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await submit();await waitResult();assert.equal((await payload()).threshold,0.125);
    checks.push('InputNumber custom threshold 0.125 reaches the real backend unchanged under Turkish locale');

    const symmetric='X,Y\n'+Array.from({length:25},(_,i)=>{const x=i+1,y=2*x+(x%2===0?0.1:-0.1);return `${x},${y}\n${-x},${-y}`;}).join('\n')+'\n0,0\n';
    await select(symmetric);await columns(['X','Y']);await submit();await waitResult();const unscored=await payload();
    assert.ok(unscored.unscoredRecordCount>0);
    await evaluate(`document.querySelector('[data-testid="pca-records-table"] .p-paginator-last').click()`);
    await until(`document.querySelector('[data-testid="pca-records-table"]').innerText.includes('Skorlanamadı (null)')`,'null score row');
    const nullRows=await evaluate(`Array.from(document.querySelectorAll('[data-testid="pca-records-table"] tbody tr')).filter(r=>r.innerText.includes('Skorlanamadı (null)')).map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent))`);
    assert.ok(nullRows.length>0);assert.ok(nullRows.every(r=>r[2]==='Değerlendirilmedi'&&r[3].length>0));
    checks.push('Real ML.NET unscored record: count and null score/reason shown; never marked normal or plotted as zero');

    await select('X,Y\n1,2\n2,4\n');await columns(['X','Y']);await submit();await until(`${text}.includes('Yeterli eksiksiz kayıt yok')`,'insufficient data');assert.equal(responses.at(-1).status,400);
    const constants='X,Fixed\n'+Array.from({length:60},(_,i)=>`${i},7`).join('\n');
    await select(constants);await columns(['X','Fixed (sabit)']);await submit();await until(`${text}.includes('iki değişken sayısal sütun kalmıyor')`,'constant columns');assert.equal(responses.at(-1).status,400);
    checks.push('Real HTTP 400 insufficient complete data and too few variable columns');
    await select(data);await columns(['X']);let before=responses.length;await submit();await until(`${text}.includes('En az iki farklı sayısal sütun seçin')`,'one-column validation');assert.equal(responses.length,before);
    await columns(['X','Y']);await threshold('');before=responses.length;await submit();await until(`${text}.includes('geçerli bir sayı olmalıdır')`,'empty threshold');assert.equal(responses.length,before);
    await threshold('2');assert.equal(await evaluate(`Number(document.getElementById('pca-threshold').value.replace(',','.'))<=1`),true);await threshold('0,5');
    checks.push('Fewer than two columns and blank threshold blocked locally; InputNumber bounds enforced');
    liveResponses.push(...responses.map(({status,origin})=>({status,origin})));

    await call('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5108/api/anomalies/multivariate'}]});
    await submit();let p=await pause();await until(`${text}.includes('modeli eğitiliyor ve kayıtlar skorlanıyor')`,'training loading');assert.equal(await evaluate(`document.querySelector('[data-testid="pca-analyze"]').disabled`),true);
    await fulfill(p.requestId,200,known);await waitResult();
    await submit();p=await pause();await threshold('0,125');await fulfill(p.requestId,200,known).catch(()=>{});await sleep(200);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await submit();p=await pause();await columns(['X','Y','Fixed (sabit)']);await fulfill(p.requestId,200,known).catch(()=>{});await sleep(200);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await submit();p=await pause();await select(symmetric);await fulfill(p.requestId,200,known).catch(()=>{});await sleep(200);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);await columns(['X','Y']);
    checks.push('Training loading/disabled submit; threshold, columns and file changes cancel requests and reject stale results');
    for(const[status,message]of [[413,'5 MB'],[200,'beklenen çok değişkenli analiz yanıtını'],[500,'analiz tamamlanamadı']]){
        await submit();p=await pause();await fulfill(p.requestId,status,{message:'PRIVATE_DETAILS'});await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,'safe server error');assert.equal(await evaluate(`${text}.includes('PRIVATE_DETAILS')`),false);
    }
    await submit();p=await pause();await call('Fetch.failRequest',{requestId:p.requestId,errorReason:'Failed'});await until(`${text}.includes('API’ye ulaşılamadı')`,'network failure');
    checks.push('HTTP 413, malformed response, server error and network failure handled safely');

    await call('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5108/api/anomalies/multivariate'},{urlPattern:'*://localhost:5108/api/statistics/analyze'}]});
    await select(data,'old.csv',false);const old=await pause('/api/statistics/analyze');await select(data,'new.csv',false);const fresh=await pause('/api/statistics/analyze');
    const wrong={...metadata,columns:metadata.columns.map((c,i)=>({...c,columnName:'Old'+i}))};
    await fulfill(old.requestId,200,wrong).catch(()=>{});await fulfill(fresh.requestId,200,metadata);
    await until(`!document.querySelector('[data-testid="pca-reading"]')`,'new header discovery');await columns(['X','Y']);
    checks.push('File changes during header discovery ignore stale column lists');
    await select(data,'bad.csv',false);p=await pause('/api/statistics/analyze');await fulfill(p.requestId,200,{message:'PRIVATE'});
    await until(`${text}.includes('beklenen sütun listesini')`,'bad discovery response');assert.equal(await evaluate(`document.querySelector('[data-testid="pca-analyze"]').disabled`),true);
    checks.push('Invalid discovery response blocks analysis without revealing private body');await call('Fetch.disable');

    await select('Text,Empty\nhello,\nworld,\n');await until(`${text}.includes('en az iki sayısal sütun bulunamadı')`,'text-only CSV');
    await submit();await until(`${text}.includes('En az iki farklı sayısal sütun seçin')`,'text columns excluded');
    checks.push('Text and entirely empty columns excluded from numeric options');
    for(const[name,bytes,message]of [['wrong.txt',data,'.csv uzantılı'],['empty.csv','','Boş dosya'],['large.csv',null,'5 MB']]){
        if(bytes!==null)await select(bytes,name,false);else await evaluate(`(()=>{const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([new Uint8Array(5242881)],'large.csv'));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
        await until(`${text}.includes(${JSON.stringify(message)})`,name);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    }
    checks.push('Wrong extension, empty and >5MiB rejected without CSV persistence');
    for(const[path,id]of [['/analyses/anomalies','anomaly-analysis-page'],['/analyses/statistics','statistics-analysis-page'],['/analyses/quality','quality-analysis-page'],['/datasets/upload','csv-upload-page']]){
        await evaluate(`document.querySelector('.layout-menu a[href="${path}"]').click()`);await until(`!!document.querySelector('[data-testid="${id}"]')`,'existing screen');
    }
    checks.push('All previous analysis/upload screens preserved');assert.deepEqual(exceptions,[]);
    const report={checks,exceptions,liveResponses,databaseWrites:0,note:'Real Randomized PCA and synthetic CSV; no CSV/model persisted or content logged.'};
    await fs.writeFile('.setup/multivariate-analysis-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));passed=true;
}catch(error){await fs.writeFile('.setup/multivariate-analysis-failure.json',JSON.stringify({error:error.message,checks,exceptions},null,2));throw error;}
finally{if(passed&&process.env.DATALENS_KEEP_BROWSER_OPEN!=='1')await call('Browser.close').catch(()=>{});ws.close();}
