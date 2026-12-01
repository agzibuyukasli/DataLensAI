// Safe system-review upload check: only invalid CSV reaches the real API.
// A valid upload is always intercepted and answered locally; no SQL INSERT occurs.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const [port]=(await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/system-review-chrome'}/DevToolsActivePort`,'utf8')).trim().split('\n');
const target=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve);ws.addEventListener('error',reject);});
let sequence=0,passed=false;
const pending=new Map(),checks=[],paused=[],exceptions=[],responses=[];
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
ws.addEventListener('message',event=>{
    const d=JSON.parse(event.data);if(d.id){const t=pending.get(d.id);pending.delete(d.id);if(t)d.error?t.reject(new Error(JSON.stringify(d.error))):t.resolve(d.result);}
    if(d.method==='Runtime.exceptionThrown')exceptions.push(d.params.exceptionDetails.text);
    if(d.method==='Fetch.requestPaused')paused.push(d.params.requestId);
    if(d.method==='Network.responseReceived'&&d.params.response.url.endsWith('/api/datasets/upload'))responses.push(d.params.response.status);
});
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(expression,label){for(let i=0;i<160;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error(`Timed out: ${label}`);}
const page='[data-testid="csv-upload-page"]',result='[data-testid="dataset-upload-result"]';
async function select(data,name='synthetic-review.csv'){
    await evaluate(`(()=>{const input=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([${JSON.stringify(data)}],${JSON.stringify(name)},{type:'text/csv'}));input.files=d.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
}
async function submit(){await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Yükle').click()`);}
async function pause(){for(let i=0;!paused.length&&i<160;i++)await sleep(50);assert.ok(paused.length);return paused.shift();}
async function fulfill(id,status,value){await call('Fetch.fulfillRequest',{requestId:id,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5173'}],body:Buffer.from(JSON.stringify(value)).toString('base64')});}
try{
    await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
    await call('Network.setBlockedURLs',{urls:['*://localhost:5108/api/health/database']});
    await call('Page.navigate',{url:'http://localhost:5173/datasets/upload'});await until(`!!document.querySelector('${page} input[type=file]')`,'upload input');
    // Real invalid content is rejected before DbContext.SaveChangesAsync in DatasetsController.
    await select('A,,B\n1,2,3\n');await submit();await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes('CSV dosyası doğrulanamadı')`,'real invalid CSV');
    assert.equal(responses.at(-1),400);checks.push('Invalid CSV rejected by real upload endpoint: HTTP 400 before database save');
    // From here on every upload is intercepted; valid data can never reach SQL Server.
    await call('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5108/api/datasets/upload'}]});
    await select('A,B\n1,2\n');await submit();let id=await pause();
    await until(`document.body.innerText.includes('Yükleniyor ve CSV doğrulanıyor')`,'loading');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b=>b.textContent.trim()==='Yükle').disabled`),true);
    await fulfill(id,201,{id:123,fileName:'synthetic-review.csv',rowCount:1,columnCount:2,uploadedAt:'2026-11-22T10:00:00Z',status:'Uploaded'});
    await until(`!!document.querySelector('${result}')`,'mocked metadata success');
    assert.ok(await evaluate(`document.querySelector('${result}').innerText.includes('Uploaded')`));
    checks.push('Valid upload UI loading/success verified with intercepted 201; no real INSERT');
    await select('A,B\n3,4\n');assert.equal(await evaluate(`!!document.querySelector('${result}')`),false);
    for(const[status,message]of [[413,'5 MB'],[201,'beklenen kayıt yanıtını'],[503,'Dosya bilgileri kaydedilemedi']]){
        await submit();id=await pause();await fulfill(id,status,{message:'PRIVATE_SERVER_DETAILS'});
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,'safe upload error');
        assert.equal(await evaluate(`document.body.innerText.includes('PRIVATE_SERVER_DETAILS')`),false);
    }
    await submit();id=await pause();await call('Fetch.failRequest',{requestId:id,errorReason:'Failed'});
    await until(`document.body.innerText.includes('Kayıt oluşmuş olabilir')`,'uncertain outcome');
    checks.push('File change clears metadata; 413, malformed 201, 503 and network error handled safely');
    for(const[name,data,message]of [['wrong.txt','x','.csv uzantılı'],['empty.csv','','Boş dosya']]){
        await select(data,name);await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`,name);assert.equal(paused.length,0);
    }
    await evaluate(`(()=>{const input=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([new Uint8Array(5242881)],'large.csv'));input.files=d.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes('5 MB')`,'oversized');assert.equal(paused.length,0);
    checks.push('Wrong extension, empty and >5MiB files rejected before upload');
    await call('Fetch.disable');assert.deepEqual(exceptions,[]);
    const report={checks,exceptions,databaseWrites:0,validUploadPersistence:'Mocked in browser; real controller persistence covered by RecordingDbContext tests'};
    await fs.writeFile('.setup/step30-upload-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));passed=true;
}finally{if(passed&&process.env.DATALENS_KEEP_BROWSER_OPEN!=='1')await call('Browser.close').catch(()=>{});ws.close();}
