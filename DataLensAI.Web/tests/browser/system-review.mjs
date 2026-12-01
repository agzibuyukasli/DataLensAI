// Run from DataLensAI.Web after starting API, Vite and the isolated review Chrome.
// Runs existing browser checks sequentially in one owned browser; never writes SQL.
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execute=promisify(execFile),profile=process.env.DATALENS_BROWSER_PROFILE??'.setup/system-review-chrome';
const scripts=['dashboard','quality-analysis','statistics-analysis','anomaly-analysis','multivariate-analysis','upload-review'];
const results=[];let passed=false;
try{
    for(const name of scripts){
        try{
            const {stdout,stderr}=await execute(process.execPath,[`tests/browser/${name}.mjs`],{
                windowsHide:true,timeout:180000,maxBuffer:1024*1024,
                env:{...process.env,DATALENS_BROWSER_PROFILE:profile,DATALENS_KEEP_BROWSER_OPEN:'1'}
            });
            await fs.writeFile(`.setup/step30-browser-${name}.log`,stdout+stderr);
            const report=JSON.parse(stdout);results.push({name,status:'passed',checks:report.checks.length});
            console.log(`${name}: passed (${report.checks.length} checks)`);
        }catch(error){
            await fs.writeFile(`.setup/step30-browser-${name}.log`,String(error.stdout??'')+String(error.stderr??error.message));
            results.push({name,status:'failed'});throw new Error(`Browser review failed: ${name}; inspect the local log`);
        }
    }
    passed=true;
}finally{
    await fs.writeFile('.setup/step30-system-review.json',JSON.stringify({passed,results,databaseWrites:0},null,2));
    if(passed){
        const[port]=(await fs.readFile(`${profile}/DevToolsActivePort`,'utf8')).trim().split('\n');
        const target=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
        const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));
        ws.send(JSON.stringify({id:1,method:'Browser.close'}));await new Promise(r=>ws.addEventListener('close',r));
    }
}
