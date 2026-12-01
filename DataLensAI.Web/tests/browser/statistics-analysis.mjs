// API :5108 + Vite :5173; isolated Chrome --remote-debugging-port=0
// --user-data-dir=<project>/.setup/statistics-chrome. No database-writing endpoints.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { formatStatistic } from '../../src/features/statistics/statistics-view.ts';

const [port] = (await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/statistics-chrome'}/DevToolsActivePort`, 'utf8')).trim().split('\n');
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
let sequence = 0, passed = false;
const pending = new Map(), checks = [], exceptions = [], paused = [], responses = [], liveResponses = [];
function call(method, params = {}) {
    return new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
ws.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (data.id) { const task = pending.get(data.id); pending.delete(data.id); if (task) data.error ? task.reject(new Error(JSON.stringify(data.error))) : task.resolve(data.result); }
    if (data.method === 'Runtime.exceptionThrown') exceptions.push(data.params.exceptionDetails.exception?.description ?? data.params.exceptionDetails.text);
    if (data.method === 'Fetch.requestPaused') paused.push(data.params);
    if (data.method === 'Network.responseReceived' && data.params.response.url.endsWith('/api/statistics/analyze')) {
        const { status, headers } = data.params.response;
        responses.push({ requestId: data.params.requestId, status,
            origin: Object.entries(headers).find(([k]) => k.toLowerCase() === 'access-control-allow-origin')?.[1] });
    }
});
async function evaluate(expression) {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(expression, label) {
    for (let i = 0; i < 160; i++) { if (await evaluate(expression)) return; await sleep(100); }
    throw new Error(`Timed out: ${label}`);
}
const page = '[data-testid="statistics-analysis-page"]', result = '[data-testid="statistics-analysis-result"]';
const text = 'document.body.innerText';
async function select(bytes, name = 'statistics-synthetic.csv') {
    const source = typeof bytes === 'string' ? JSON.stringify(bytes) : `new Uint8Array(${JSON.stringify([...bytes])})`;
    await evaluate(`(() => { const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();
        d.items.add(new File([${source}],${JSON.stringify(name)},{type:'text/csv'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true})); })()`);
}
async function submit() { await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Analiz Et').click()`); }
async function waitResult() { await until(`!!document.querySelector('${result}')`, 'statistics result'); }
async function payload() { return JSON.parse((await call('Network.getResponseBody', { requestId: responses.at(-1).requestId })).body); }
async function pausedRequest() {
    for (let i = 0; !paused.length && i < 160; i++) await sleep(50);
    assert.ok(paused.length, 'intercepted analysis'); return paused.shift();
}
async function fulfill(requestId, status, value) {
    await call('Fetch.fulfillRequest', { requestId, responseCode: status,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: 'http://localhost:5173' }],
        body: Buffer.from(JSON.stringify(value)).toString('base64') });
}
async function theme(name) {
    await evaluate(`document.querySelector('.layout-config-button').click()`);
    await until(`!!document.querySelector('img[alt="Lara ${name} Indigo"]')`, 'theme settings');
    await evaluate(`document.querySelector('img[alt="Lara ${name} Indigo"]').closest('button').click()`);
    await until(`document.getElementById('theme-css').href.includes('lara-${name.toLowerCase()}-indigo')`, 'theme applied');
    await evaluate(`document.querySelector('.layout-config-sidebar .p-sidebar-close').click()`);
    await until(`!document.querySelector('.layout-config-sidebar')`, 'settings closed');
}
const fixture = 'Score;Label;Empty;Mixed\n10;A;;1\n20;B;;x\n;C;;\n30;D;;3\n';
try {
    await call('Runtime.enable'); await call('Page.enable'); await call('Network.enable');
    await call('Network.setBlockedURLs', { urls: ['*://*/api/datasets/*', '*://*/api/health/database'] });
    await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: 'http://localhost:5173/' });
    await until(`${text}.includes('API bağlantısı başarılı')`, 'health card');
    await evaluate(`document.querySelector('.layout-menu a[href="/analyses/statistics"]').click()`);
    await until(`!!document.querySelector('${page} input[type=file]')`, 'statistics route');
    checks.push('Existing health card and Analizler / İstatistiksel Analiz menu');

    await select(await fs.readFile('../Dataset/student-performance.csv'), 'student-performance.csv'); await submit(); await waitResult();
    assert.equal(responses.at(-1).status, 200); assert.equal(responses.at(-1).origin, 'http://localhost:5173');
    const original = await payload();
    assert.ok(original.columns.some(c => c.detectedType === 'numeric'));
    assert.equal(await evaluate(`document.querySelectorAll('[data-testid="numeric-statistics-card"]').length`), original.columns.filter(c=>c.detectedType==='numeric').length);
    checks.push('Existing student-performance.csv: real HTTP 200, exact CORS and numeric summary cards');

    await select(fixture); assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
    await submit(); await waitResult(); const known = await payload();
    assert.equal(known.rowCount, 4); assert.equal(known.columnCount, 4);
    assert.equal(known.columns[0].statistics.mean, 20);
    assert.ok(Math.abs(known.columns[0].statistics.standardDeviation - Math.sqrt(200/3)) < 1e-12);
    const rows = await evaluate(`Array.from(document.querySelectorAll('[data-testid="statistics-table"] tbody tr')).map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent))`);
    const typeNames = { numeric:'Sayısal', text:'Metin', empty:'Boş' };
    for (const [i,c] of known.columns.entries()) {
        assert.deepEqual(rows[i].slice(0,5), [c.columnName,typeNames[c.detectedType],String(c.validValueCount),String(c.missingValueCount),String(c.nonNumericValueCount)]);
        assert.deepEqual(rows[i].slice(5,10), ['mean','median','minimum','maximum','standardDeviation'].map(key=>formatStatistic(c.statistics?.[key])));
        assert.equal(rows[i][10], c.reason ?? '—');
    }
    assert.equal(await evaluate(`document.querySelectorAll('[data-testid="numeric-statistics-card"]').length`), 1);
    assert.equal(await evaluate(`document.querySelector('[data-testid="statistics-table"] tbody tr td:nth-child(10) span').title`), String(known.columns[0].statistics.standardDeviation));
    assert.equal(await evaluate(`${text}.includes('Pending')`), false);
    checks.push('Real semicolon CSV: all 10 requested fields, mixed numeric counts, empty/text reasons and original precision tooltip');
    await fs.writeFile('.setup/statistics-analysis.png', Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await theme('Dark');
    await fs.writeFile('.setup/statistics-analysis-dark.png', Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await theme('Light'); checks.push('Sakai light/dark theme preserved');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'),true);
    await fs.writeFile('.setup/statistics-analysis-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    checks.push('390px responsive layout; wide table scrolls inside its container');

    await select('Label,Empty\nA,\nB,\n');await submit();await waitResult();
    assert.equal(await evaluate(`document.querySelectorAll('[data-testid="numeric-statistics-card"]').length`),0);
    assert.equal(await evaluate(`${text}.includes('sayısal sütun bulunamadı')`),true);
    checks.push('Text/empty-only data shows backend reasons and no fabricated statistics');
    await select('Small,Huge,Single\n1e-12,1e308,7\n1e-12,-1e308,\n');await submit();await waitResult();
    assert.equal(await evaluate(`document.querySelectorAll('[data-testid="numeric-statistics-card"]').length`),3);
    assert.equal(await evaluate(`document.querySelector('[data-testid="statistics-table"]').innerText.includes('1E-12')`),true);
    checks.push('Real very small/large values and single-value column safely displayed');
    await select('A,,B\n1,2,3\n');await submit();
    await until(`${text}.includes('CSV doğrulanamadı')`,'real HTTP 400');
    assert.equal(responses.at(-1).status,400);assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    checks.push('Real invalid CSV returns HTTP 400 and clears previous result');

    liveResponses.push(...responses.map(({status,origin})=>({status,origin})));
    await call('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5108/api/statistics/analyze'}]});
    await select(fixture);await submit();const waiting=await pausedRequest();
    await until(`${text}.includes('Dosya gönderiliyor ve istatistikler hesaplanıyor')`,'loading');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Analiz Et').disabled`),true);
    await fulfill(waiting.requestId,200,known);await waitResult();checks.push('Loading indicator and disabled submit');
    for(const [status,message] of [[413,'5 MB'],[200,'beklenen istatistik yanıtını'],[500,'analiz tamamlanamadı']]) {
        await select(fixture);await submit();const p=await pausedRequest();await fulfill(p.requestId,status,{message:'PRIVATE_DETAILS'});
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,'safe HTTP error');
        assert.equal(await evaluate(`${text}.includes('PRIVATE_DETAILS')`),false);
    }
    checks.push('HTTP 413, malformed 200 and 500 handled without server-detail leaks');
    await select(fixture);await submit();const p=await pausedRequest();await call('Fetch.failRequest',{requestId:p.requestId,errorReason:'Failed'});
    await until(`${text}.includes('API’ye ulaşılamadı')`,'network failure');checks.push('Safe network failure message');
    await select(fixture);await submit();const old=await pausedRequest();await select('A\n7\n');
    await fulfill(old.requestId,200,known).catch(()=>{});await sleep(300);
    assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    await submit();const fresh=await pausedRequest();
    await fulfill(fresh.requestId,200,{rowCount:1,columnCount:1,columns:[{columnName:'A',detectedType:'numeric',validValueCount:1,missingValueCount:0,nonNumericValueCount:0,reason:null,
        statistics:{mean:7,median:7,minimum:7,maximum:7,standardDeviation:0}}]});await waitResult();
    assert.ok(await evaluate(`document.querySelector('[data-testid="statistics-dimensions"]').innerText.startsWith('1 veri satırı')`));
    checks.push('File change cancels pending request and prevents stale response; new analysis succeeds');
    for(const [name,bytes,message] of [['wrong.txt',fixture,'.csv uzantılı'],['empty.csv','','Boş dosya'],['large.csv',null,'5 MB']]) {
        if(bytes!==null)await select(bytes,name);
        else await evaluate(`(()=>{const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([new Uint8Array(5242881)],'large.csv'));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,name);
        assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);assert.equal(paused.length,0);
    }
    checks.push('Wrong extension, empty file and >5MiB rejected; old results cleared');await call('Fetch.disable');
    for(const [path,id] of [['/analyses/quality','quality-analysis-page'],['/datasets/upload','csv-upload-page']]) {
        await evaluate(`document.querySelector('.layout-menu a[href="${path}"]').click()`);await until(`!!document.querySelector('[data-testid="${id}"]')`,'existing screen');
    }
    checks.push('Existing quality/upload screens preserved; upload endpoint blocked throughout');
    assert.deepEqual(exceptions,[]);
    const report={checks,exceptions,liveResponses,databaseWrites:0,note:'Synthetic CSV read in memory; no CSV content logged or persisted.'};
    await fs.writeFile('.setup/statistics-analysis-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));passed=true;
} catch(error) {
    await fs.writeFile('.setup/statistics-analysis-failure.json',JSON.stringify({error:error.message,checks,exceptions},null,2));throw error;
} finally {if(passed&&process.env.DATALENS_KEEP_BROWSER_OPEN!=='1')await call('Browser.close').catch(()=>{});ws.close();}
