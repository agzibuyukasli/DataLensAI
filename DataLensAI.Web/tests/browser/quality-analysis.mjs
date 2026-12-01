// Run after starting API :5108, Vite :5173 and an isolated headless Chrome with
// --remote-debugging-port=0 --user-data-dir=<project>/.setup/quality-chrome.
// Only the read-only quality endpoint is allowed; upload requests are blocked.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const [port] = (await fs.readFile(`${process.env.DATALENS_BROWSER_PROFILE ?? '.setup/quality-chrome'}/DevToolsActivePort`, 'utf8')).trim().split('\n');
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
let sequence = 0, passed = false;
const pending = new Map(), checks = [], exceptions = [], paused = [], responses = [], forbidden = [], liveResponses = [];
function call(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
    });
}
ws.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (data.id) {
        const task = pending.get(data.id); pending.delete(data.id);
        if (task) data.error ? task.reject(new Error(JSON.stringify(data.error))) : task.resolve(data.result);
    }
    if (data.method === 'Runtime.exceptionThrown') exceptions.push(data.params.exceptionDetails.exception?.description ?? data.params.exceptionDetails.text);
    if (data.method === 'Fetch.requestPaused') {
        const p = data.params;
        if (p.request.url.endsWith('/api/quality/analyze')) paused.push(p);
        else { forbidden.push(p.request.url); void call('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' }); }
    }
    if (data.method === 'Network.responseReceived' && data.params.response.url.endsWith('/api/quality/analyze')) {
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
const page = '[data-testid="quality-analysis-page"]';
const result = '[data-testid="quality-analysis-result"]';
const text = 'document.body.innerText';
async function navigate(path = '/analyses/quality') {
    await call('Page.navigate', { url: 'http://localhost:5173' + path });
    await until(`!!document.querySelector('${page} input[type=file]')`, 'quality file input');
}
async function select(bytes, name = 'quality-synthetic.csv') {
    const source = typeof bytes === 'string' ? JSON.stringify(bytes) : `new Uint8Array(${JSON.stringify([...bytes])})`;
    await evaluate(`(() => { const i = document.querySelector('${page} input[type=file]'); const d = new DataTransfer();
        d.items.add(new File([${source}], ${JSON.stringify(name)}, { type: 'text/csv' }));
        i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`);
}
async function submit() {
    await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b => b.textContent.trim() === 'Analiz Et').click()`);
}
async function waitResult() { await until(`!!document.querySelector('${result}')`, 'analysis result'); }
async function pausedRequest() {
    for (let i = 0; !paused.length && i < 160; i++) await sleep(50);
    assert.ok(paused.length, 'analysis request intercepted'); return paused.shift();
}
async function fulfill(requestId, code, payload) {
    await call('Fetch.fulfillRequest', { requestId, responseCode: code,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: 'http://localhost:5173' }],
        body: Buffer.from(JSON.stringify(payload)).toString('base64') });
}
const fixture = 'Name,Score\nAli,\nAyşe,   \nAli,\nVeli,90\n'; // existing backend synthetic test case
const expected = { rowCount: 4, columnCount: 2, totalCellCount: 8, missingCellCount: 3, missingCellPercentage: 37.5,
    duplicateRowCount: 1, missingByColumn: [{ columnName: 'Name', missingCellCount: 0 }, { columnName: 'Score', missingCellCount: 3 }] };
try {
    await call('Runtime.enable'); await call('Page.enable'); await call('Network.enable');
    await call('Network.setBlockedURLs', { urls: ['*://*/api/datasets/*', '*://*/api/health/database'] });
    await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: 'http://localhost:5173/' });
    await until(`${text}.includes('API bağlantısı başarılı')`, 'real health card');
    await evaluate(`document.querySelector('.layout-menu a[href="/analyses/quality"]').click()`);
    await until(`!!document.querySelector('${page} input[type=file]')`, 'sidebar route');
    checks.push('Existing health card and Analizler / Veri Kalitesi sidebar navigation');

    const existing = await fs.readFile('../Dataset/student-quality-test.csv');
    await select(existing, 'student-quality-test.csv'); await submit(); await waitResult();
    assert.equal(responses.at(-1).status, 200); assert.equal(responses.at(-1).origin, 'http://localhost:5173');
    checks.push('Existing synthetic CSV analyzed by real API: HTTP 200 and exact CORS origin');

    await select(fixture); assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
    await submit(); await waitResult();
    const payload = await call('Network.getResponseBody', { requestId: responses.at(-1).requestId });
    assert.deepEqual(JSON.parse(payload.body), expected);
    for (const key of ['rowCount', 'columnCount', 'totalCellCount', 'missingCellCount', 'duplicateRowCount']) {
        assert.equal(await evaluate(`document.querySelector('[data-testid="quality-${key}"]').innerText`), String(expected[key]));
    }
    assert.ok(await evaluate(`document.querySelector('[data-testid="quality-missingCellPercentage"]').innerText.includes('37,50')`));
    const cells = await evaluate(`Array.from(document.querySelectorAll('${result} tbody tr')).map(r => Array.from(r.querySelectorAll('td')).map(c => c.textContent))`);
    assert.deepEqual(cells, [['Name', '0'], ['Score', '3']]);
    await until(`document.querySelector('${result} canvas')?.toDataURL().length > 1000`, 'rendered PrimeReact chart');
    checks.push('Known real CSV: all five metrics, 37.50% missing, exact per-column table and chart render');
    await fs.writeFile('.setup/quality-analysis.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    await evaluate(`document.querySelector('.layout-config-button').click()`);
    await until(`!!document.querySelector('img[alt="Lara Dark Indigo"]')`, 'theme settings');
    await evaluate(`document.querySelector('img[alt="Lara Dark Indigo"]').closest('button').click()`);
    await until(`document.getElementById('theme-css').href.includes('lara-dark-indigo')`, 'dark theme');
    await sleep(500);
    assert.ok(await evaluate(`document.querySelector('${result} canvas').toDataURL().length > 1000`));
    await fs.writeFile('.setup/quality-analysis-dark.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await evaluate(`document.querySelector('img[alt="Lara Light Indigo"]').closest('button').click()`);
    await until(`document.getElementById('theme-css').href.includes('lara-light-indigo')`, 'light theme');
    await evaluate(`document.querySelector('.layout-config-sidebar .p-sidebar-close').click()`);
    await until(`!document.querySelector('.layout-config-sidebar')`, 'close settings');
    checks.push('Sakai light/dark theme retained with chart');

    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(300);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), true);
    await fs.writeFile('.setup/quality-analysis-mobile.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    checks.push('390px responsive layout without horizontal page overflow');
    await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

    await select('A;B\n1;\n2;3\n'); await submit(); await waitResult();
    assert.equal(await evaluate(`document.querySelector('[data-testid="quality-missingCellCount"]').innerText`), '1');
    checks.push('Real semicolon CSV accepted');
    await select('A,,B\n1,2,3\n'); await submit();
    await until(`${text}.includes('CSV doğrulanamadı')`, 'real invalid CSV');
    assert.equal(responses.at(-1).status, 400);
    assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
    checks.push('Real malformed CSV returns safe HTTP 400 without stale results');

    liveResponses.push(...responses.map(({ status, origin }) => ({ status, origin })));
    await call('Fetch.enable', { patterns: [{ urlPattern: '*://localhost:5108/api/quality/analyze' }] });
    await select(fixture); await submit(); const waiting = await pausedRequest();
    await until(`${text}.includes('Dosya gönderiliyor ve veri kalitesi analiz ediliyor')`, 'loading');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('${page} .p-fileupload-buttonbar button')).find(b => b.textContent.trim() === 'Analiz Et').disabled`), true);
    await fulfill(waiting.requestId, 200, expected); await waitResult();
    checks.push('Loading indicator and disabled submit while pending');

    for (const [status, message] of [[413, '5 MB'], [200, 'beklenen analiz yanıtını'], [500, 'analizi tamamlanamadı']]) {
        await select(fixture); assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
        await submit(); const p = await pausedRequest(); await fulfill(p.requestId, status, { message: 'PRIVATE_SERVER_DETAILS' });
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`, `safe ${status}`);
        assert.equal(await evaluate(`${text}.includes('PRIVATE_SERVER_DETAILS')`), false);
    }
    checks.push('HTTP 413, malformed HTTP 200 and HTTP 500 handled without leaking server details');
    await select(fixture); await submit(); const failure = await pausedRequest();
    await call('Fetch.failRequest', { requestId: failure.requestId, errorReason: 'Failed' });
    await until(`${text}.includes('API’ye ulaşılamadı')`, 'network failure');
    checks.push('Safe network failure message');

    await select(fixture); await submit(); const old = await pausedRequest();
    // Force a file change during a pending request to verify cancellation/revision guard.
    await select('A,B\n1,2\n');
    await fulfill(old.requestId, 200, expected).catch(() => {});
    await sleep(300);
    assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
    assert.equal(await evaluate(`!!document.querySelector('${page} [role="alert"]')`), false);
    await submit(); const latest = await pausedRequest();
    const fresh = { rowCount: 1, columnCount: 2, totalCellCount: 2, missingCellCount: 0, missingCellPercentage: 0,
        duplicateRowCount: 0, missingByColumn: [{ columnName: 'A', missingCellCount: 0 }, { columnName: 'B', missingCellCount: 0 }] };
    await fulfill(latest.requestId, 200, fresh); await waitResult();
    assert.equal(await evaluate(`document.querySelector('[data-testid="quality-rowCount"]').innerText`), '1');
    checks.push('New selection invalidates pending analysis; stale response ignored; fresh zero-missing result works');

    for (const [name, bytes, message] of [['wrong.txt', fixture, '.csv uzantılı'], ['empty.csv', '', 'Boş dosya'], ['large.csv', null, '5 MB']]) {
        if (bytes !== null) await select(bytes, name);
        else await evaluate(`(() => { const i=document.querySelector('${page} input[type=file]');const d=new DataTransfer();d.items.add(new File([new Uint8Array(5242881)],'large.csv'));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
        await until(`document.querySelector('${page} [role="alert"]')?.innerText.includes(${JSON.stringify(message)})`, name);
        assert.equal(await evaluate(`!!document.querySelector('${result}')`), false);
        assert.equal(paused.length, 0);
    }
    checks.push('Wrong extension, empty and >5MiB selections rejected locally; previous results cleared');
    await call('Fetch.disable');
    await evaluate(`document.querySelector('.layout-menu a[href="/datasets/upload"]').click()`);
    await until(`!!document.querySelector('[data-testid="csv-upload-page"]')`, 'preserved upload screen');
    checks.push('Existing CSV upload screen preserved; upload POST blocked throughout QA');
    assert.deepEqual(exceptions, []); assert.deepEqual(forbidden, []);
    const report = { checks, exceptions, liveResponses,
        databaseWrites: 0, note: 'Only read-only quality/health endpoints used. No CSV content logged or saved.' };
    await fs.writeFile('.setup/quality-analysis-check.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2)); passed = true;
} catch (error) {
    await fs.writeFile('.setup/quality-analysis-failure.json', JSON.stringify({ error: error.message, checks, exceptions }, null, 2));
    throw error;
} finally {
    if (passed && process.env.DATALENS_KEEP_BROWSER_OPEN !== '1') await call('Browser.close').catch(() => {});
    ws.close();
}
