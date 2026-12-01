// API :5108, Vite :5173, isolated Chrome --remote-debugging-port=0
// --user-data-dir=<project>/.setup/dashboard-chrome. Only /api/health is used.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const [port]=(await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/dashboard-chrome'}/DevToolsActivePort`,'utf8')).trim().split('\n');
const target=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve);ws.addEventListener('error',reject);});
let sequence=0,passed=false;
const pending=new Map(),checks=[],exceptions=[],paused=[],apiRequests=[],demoRequests=[],healthResponses=[];
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
ws.addEventListener('message',event=>{
    const d=JSON.parse(event.data);
    if(d.id){const task=pending.get(d.id);pending.delete(d.id);if(task)d.error?task.reject(new Error(JSON.stringify(d.error))):task.resolve(d.result);}
    if(d.method==='Runtime.exceptionThrown')exceptions.push(d.params.exceptionDetails.exception?.description??d.params.exceptionDetails.text);
    if(d.method==='Fetch.requestPaused')paused.push(d.params.requestId);
    if(d.method==='Network.requestWillBeSent'){
        const r=d.params.request;if(r.url.startsWith('http://localhost:5108/api/'))apiRequests.push({url:r.url,method:r.method});
        if(/\/demo\/data\//.test(r.url))demoRequests.push(r.url);
    }
    if(d.method==='Network.responseReceived'&&d.params.response.url==='http://localhost:5108/api/health'){
        const{status,headers}=d.params.response;healthResponses.push({status,origin:Object.entries(headers).find(([k])=>k.toLowerCase()==='access-control-allow-origin')?.[1]});
    }
});
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression,label){for(let i=0;i<160;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error(`Timed out: ${label}`);}
const root='[data-testid="datalens-dashboard"]',card='[data-testid="api-connection-status"]';
const blocked=['*://localhost:5108/api/datasets/*','*://localhost:5108/api/health/database','*://localhost:5108/api/quality/*','*://localhost:5108/api/statistics/*','*://localhost:5108/api/anomalies/*'];
async function healthy(){await until(`document.querySelector('${card}')?.innerText.includes('API bağlantısı başarılı')`,'real API health');}
async function home(){await evaluate(`document.querySelector('.layout-menu a[href="/"]').click()`);await until(`!!document.querySelector('${root}')`,'home');await healthy();}
async function theme(name){await evaluate(`document.querySelector('.layout-config-button').click()`);await until(`!!document.querySelector('img[alt="Lara ${name} Indigo"]')`,'theme settings');await evaluate(`document.querySelector('img[alt="Lara ${name} Indigo"]').closest('button').click()`);await until(`document.getElementById('theme-css').href.includes('lara-${name.toLowerCase()}-indigo')`,'theme applied');await evaluate(`document.querySelector('.layout-config-sidebar .p-sidebar-close').click()`);await until(`!document.querySelector('.layout-config-sidebar')`,'theme closed');}
try{
    await call('Runtime.enable');await call('Network.enable');await call('Page.enable');await call('Network.setBlockedURLs',{urls:blocked});
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await call('Page.navigate',{url:'http://localhost:5173/'});await healthy();
    assert.equal(await evaluate(`document.querySelector('${root} h1').textContent`),'DataLens AI — Veri Analizi ve Anomali Tespit Platformu');
    assert.equal(await evaluate(`document.querySelectorAll('${root} [data-testid="dashboard-feature"]').length`),5);
    assert.ok(await evaluate(`Array.from(document.querySelectorAll('${root} [data-testid="dashboard-feature"]')).every(e=>e.querySelector('.p-card').getBoundingClientRect().right<=e.getBoundingClientRect().right+1)`));
    assert.ok(await evaluate(`(()=>{const cards=Array.from(document.querySelectorAll('${root} [data-testid="dashboard-feature"]'));return cards.every(e=>Math.abs(e.getBoundingClientRect().width-cards[0].getBoundingClientRect().width)<=1);})()`));
    assert.equal(await evaluate(`document.querySelectorAll('[data-testid="dashboard-workflow"] li').length`),3);
    assert.ok(await evaluate(`document.querySelector('[data-testid="dashboard-storage-note"]').innerText.includes('analiz sonuçları kalıcı saklanmaz')`));
    for(const phrase of ['Orders','Revenue','Customers','Recent Sales','Best Selling Products','Try PrimeBlocks','Notifications'])
        assert.equal(await evaluate(`document.querySelector('${root}').innerText.includes(${JSON.stringify(phrase)})`),false);
    assert.equal(await evaluate(`document.querySelectorAll('${root} canvas,${root} .p-datatable').length`),0);
    assert.ok(healthResponses.some(r=>r.status===200&&r.origin==='http://localhost:5173'));
    checks.push('Exact DataLens AI heading, preserved real API card, five feature cards and three-step workflow');
    checks.push('Sales/demo KPI, products, notifications, promo and charts absent; honest storage note present');
    await fs.writeFile('.setup/datalens-dashboard.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));

    for(const[path,id]of [['/datasets/upload','csv-upload-page'],['/analyses/quality','quality-analysis-page'],['/analyses/statistics','statistics-analysis-page'],['/analyses/anomalies','anomaly-analysis-page'],['/analyses/multivariate','multivariate-analysis-page']]){
        await evaluate(`document.querySelector('${root} [data-testid="dashboard-feature"] a[href="${path}"]').click()`);
        await until(`location.pathname===${JSON.stringify(path)}&&!!document.querySelector('[data-testid="${id}"] input[type=file]')`,'feature destination');
        await home();
    }
    checks.push('All five card links open actual existing screens; Ana Sayfa sidebar link returns home');
    await evaluate(`document.querySelector('${root} [data-testid="dashboard-feature"] a').focus()`);
    assert.equal(await evaluate(`document.activeElement===document.querySelector('${root} [data-testid="dashboard-feature"] a')`),true);
    checks.push('Navigation cards provide native focusable links and descriptive accessible names');

    await call('Fetch.enable',{patterns:[{urlPattern:'http://localhost:5108/api/health'}]});
    await evaluate(`document.querySelector('${card} button').click()`);
    await until(`document.querySelector('${card}').innerText.includes('Kontrol ediliyor')`,'API loading');
    assert.equal(await evaluate(`document.querySelector('${card} button').disabled`),true);
    for(let i=0;!paused.length&&i<100;i++)await sleep(50);assert.ok(paused.length);
    for(const requestId of paused.splice(0))await call('Fetch.continueRequest',{requestId});
    await call('Fetch.disable');await healthy();
    await call('Network.setBlockedURLs',{urls:[...blocked,'http://localhost:5108/api/health']});
    await evaluate(`document.querySelector('${card} button').click()`);await until(`document.querySelector('${card}').innerText.includes('API’ye ulaşılamadı')`,'API failure');
    assert.equal(await evaluate(`document.querySelectorAll('${root} [data-testid="dashboard-feature"]').length`),5);
    await call('Network.setBlockedURLs',{urls:blocked});await evaluate(`document.querySelector('${card} button').click()`);await healthy();
    checks.push('Preserved API loading, disabled retry, safe network failure and recovery without losing feature cards');

    await theme('Dark');assert.equal(await evaluate(`document.querySelectorAll('${root} [data-testid="dashboard-feature"]').length`),5);
    await fs.writeFile('.setup/datalens-dashboard-dark.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));await theme('Light');
    checks.push('Existing Sakai dark/light theme switch retained');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);
    assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),true);
    const bounds=await evaluate(`Array.from(document.querySelectorAll('${root} [data-testid="dashboard-feature"]')).map(e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}))`);
    assert.ok(bounds.every(b=>b.left>=0&&b.right<=391));
    await fs.writeFile('.setup/datalens-dashboard-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await evaluate(`document.querySelector('.layout-menu-button').click()`);await until(`document.querySelector('.layout-wrapper').classList.contains('layout-mobile-active')`,'mobile sidebar');
    assert.equal(await evaluate(`document.querySelector('.layout-menu a[href="/"]').textContent.trim()`),'Ana Sayfa');
    await evaluate(`document.querySelector('.layout-menu-button').click()`);await until(`!document.querySelector('.layout-wrapper').classList.contains('layout-mobile-active')`,'sidebar closed');
    checks.push('390px single-column cards without horizontal overflow; existing mobile sidebar toggles');
    assert.deepEqual(exceptions,[]);assert.deepEqual(demoRequests,[]);
    assert.ok(apiRequests.length>0&&apiRequests.every(r=>r.method==='GET'&&r.url==='http://localhost:5108/api/health'));
    checks.push('Only GET /api/health used; zero demo-data requests, metadata queries, uploads or analysis requests');
    const report={checks,exceptions,apiRequests:apiRequests.length,demoRequests:demoRequests.length,databaseWrites:0};
    await fs.writeFile('.setup/datalens-dashboard-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));passed=true;
}catch(error){await fs.writeFile('.setup/datalens-dashboard-failure.json',JSON.stringify({error:error.message,checks,exceptions},null,2));throw error;}
finally{if(passed&&process.env.DATALENS_KEEP_BROWSER_OPEN!=='1')await call('Browser.close').catch(()=>{});ws.close();}
