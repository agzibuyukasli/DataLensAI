import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeHealthResponse } from '../src/api/health-response.ts';

const baseUrl = 'https://api.example.test/';
const health = { status: 'ok', application: 'DataLens AI' };
const success = () => Response.json(health);

test('uses configured URL, JSON Accept, no credentials and validated health response', async () => {
    const fetcher: typeof fetch = async (input, options) => {
        assert.equal(input.toString(), baseUrl + 'api/health');
        assert.equal(options?.method, 'GET');
        assert.equal(options?.credentials, 'omit');
        assert.equal(new Headers(options?.headers).get('Accept'), 'application/json');
        return success();
    };
    assert.deepEqual(await createApiClient(baseUrl, fetcher).get('api/health', decodeHealthResponse), health);
});

test('missing/invalid base URLs fail before making any network request', async () => {
    for (const invalid of [undefined, '', 'not-a-url', 'file:///tmp/api', 'https://name:secret@example.test', 'https://api.example.test/?secret=value']) {
        const fetcher: typeof fetch = async () => { assert.fail('network request must not happen'); };
        await assert.rejects(createApiClient(invalid, fetcher).get('api/health', decodeHealthResponse),
            (error: unknown) => error instanceof ApiError && error.kind === 'configuration');
    }
});

test('absolute request URLs cannot bypass configured API destination', async () => {
    await assert.rejects(createApiClient(baseUrl).get('https://other.example.test', decodeHealthResponse),
        (error: unknown) => error instanceof ApiError && error.kind === 'configuration');
});

test('backslash network paths cannot bypass the configured API origin', async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () => { calls++; return success(); };
    for (const path of [String.fromCharCode(92, 92) + 'other.example/api', '/' + String.fromCharCode(92, 92) + 'other.example/api']) {
        await assert.rejects(createApiClient(baseUrl, fetcher).get(path, decodeHealthResponse),
            (error: unknown) => error instanceof ApiError && error.kind === 'configuration');
    }
    assert.equal(calls, 0);
});

test('HTTP errors expose status but never echo server details', async () => {
    const fetcher: typeof fetch = async () => new Response('PRIVATE_DATABASE_DETAILS', { status: 503 });
    await assert.rejects(createApiClient(baseUrl, fetcher).get('api/health', decodeHealthResponse),
        (error: unknown) => error instanceof ApiError && error.status === 503 && error.kind === 'http' && !error.message.includes('PRIVATE'));
});

test('network failures return safe Turkish messages', async () => {
    const fetcher: typeof fetch = async () => { throw new TypeError('PRIVATE_NETWORK_DETAILS'); };
    await assert.rejects(createApiClient(baseUrl, fetcher).get('api/health', decodeHealthResponse),
        (error: unknown) => error instanceof ApiError && error.kind === 'network' && error.message.includes('ulaşılamadı') && !error.message.includes('PRIVATE'));
});

test('HTML, invalid JSON and unexpected health payloads are rejected', async () => {
    const responses = [
        new Response('<html>PRIVATE_HTML</html>', { headers: { 'Content-Type': 'text/html' } }),
        new Response('PRIVATE_INVALID_JSON', { headers: { 'Content-Type': 'application/json' } }),
        Response.json({ status: 'error', application: 'DataLens AI' }),
        Response.json({ status: 'ok', application: 'Other app' }),
        Response.json(null)
    ];
    for (const response of responses) {
        const fetcher: typeof fetch = async () => response;
        await assert.rejects(createApiClient(baseUrl, fetcher).get('api/health', decodeHealthResponse),
            (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response' && !error.message.includes('PRIVATE'));
    }
});

const abortedFetch: typeof fetch = async (_input, options) => new Promise<Response>((_resolve, reject) => {
    const abort = () => reject(new DOMException('Aborted', 'AbortError'));
    if (options?.signal?.aborted) abort();
    else options?.signal?.addEventListener('abort', abort, { once: true });
});

test('slow API requests time out', async () => {
    await assert.rejects(createApiClient(baseUrl, abortedFetch).get('api/health', decodeHealthResponse, { timeoutMs: 10 }),
        (error: unknown) => error instanceof ApiError && error.kind === 'timeout');
});

test('caller cancellation is distinguished from timeout', async () => {
    const controller = new AbortController();
    const request = createApiClient(baseUrl, abortedFetch).get('api/health', decodeHealthResponse, { signal: controller.signal });
    controller.abort();
    await assert.rejects(request, (error: unknown) => error instanceof ApiError && error.kind === 'cancelled');
});
