import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeDatasetResponse } from '../src/api/dataset-response.ts';
import { MAX_CSV_BYTES, uploadErrorMessage, validateCsvFile } from '../src/features/datasets/upload-validation.ts';

const metadata = { id: 7, fileName: 'sample.csv', rowCount: 2, columnCount: 2,
    uploadedAt: '2026-11-14T10:30:00Z', status: 'Uploaded' };
const form = () => {
    const body = new FormData();
    body.append('file', new File(['Name,Age\nA,20\nB,30'], 'sample.csv', { type: 'text/csv' }));
    return body;
};

test('upload sends file as multipart POST, omits credentials and lets browser choose boundary', async () => {
    const body = form();
    const fetcher: typeof fetch = async (input, options) => {
        assert.equal(input.toString(), 'https://api.example.test/api/datasets/upload');
        assert.equal(options?.method, 'POST');
        assert.equal(options?.body, body);
        assert.equal(options?.credentials, 'omit');
        assert.equal(new Headers(options?.headers).has('Content-Type'), false);
        const request = new Request(input, options);
        assert.match(request.headers.get('Content-Type')!, /^multipart\/form-data; boundary=/);
        const sent = await request.formData();
        assert.equal((sent.get('file') as File).name, 'sample.csv');
        assert.equal([...sent.keys()].length, 1);
        return Response.json(metadata, { status: 201 });
    };
    assert.deepEqual(await createApiClient('https://api.example.test', fetcher)
        .postForm('api/datasets/upload', body, decodeDatasetResponse, { expectedStatus: 201 }), metadata);
});

test('upload requires HTTP 201 even when body looks successful', async () => {
    const fetcher: typeof fetch = async () => Response.json(metadata);
    await assert.rejects(createApiClient('https://api.example.test', fetcher)
        .postForm('api/datasets/upload', form(), decodeDatasetResponse, { expectedStatus: 201 }),
        (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response');
});

test('metadata decoder rejects malformed responses and preserves only known fields', () => {
    for (const bad of [null, {}, { ...metadata, id: 0 }, { ...metadata, fileName: '' },
        { ...metadata, rowCount: -1 }, { ...metadata, columnCount: 1.5 },
        { ...metadata, uploadedAt: 'invalid' }, { ...metadata, uploadedAt: '2026-11-14T10:30:00' },
        { ...metadata, status: 'Other' }]) assert.throws(() => decodeDatasetResponse(bad));
    assert.deepEqual(decodeDatasetResponse({ ...metadata, secret: 'PRIVATE' }), metadata);
});

test('CSV selection accepts .csv case insensitively and exactly 5 MiB', () => {
    assert.equal(validateCsvFile({ name: 'dataset.CSV', size: MAX_CSV_BYTES }), null);
    assert.equal(validateCsvFile({ name: 'dataset.csv', size: 1 }), null);
});

test('CSV selection rejects empty, oversized and wrong-extension files', () => {
    assert.match(validateCsvFile({ name: 'dataset.csv', size: 0 })!, /Boş/);
    assert.match(validateCsvFile({ name: 'dataset.csv', size: MAX_CSV_BYTES + 1 })!, /5 MB/);
    for (const name of ['dataset.csv.exe', 'dataset.txt', 'dataset'])
        assert.match(validateCsvFile({ name, size: 10 })!, /\.csv/);
});

for (const [status, pattern] of [[400, /CSV.*doğrulanamadı/], [413, /5 MB/], [503, /kaydedilemedi/]] as const) {
    test(`HTTP ${status} has a safe Turkish upload message`, async () => {
        const fetcher: typeof fetch = async () => Response.json({ message: 'PRIVATE_DETAILS' }, { status });
        try {
            await createApiClient('https://api.example.test', fetcher)
                .postForm('api/datasets/upload', form(), decodeDatasetResponse, { expectedStatus: 201 });
            assert.fail('should reject');
        } catch (error) {
            const message = uploadErrorMessage(error);
            assert.match(message, pattern);
            assert.equal(message.includes('PRIVATE'), false);
        }
    });
}

test('uncertain POST outcome warns before retry and never automatically resends', async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () => { calls++; throw new TypeError('PRIVATE'); };
    try {
        await createApiClient('https://api.example.test', fetcher)
            .postForm('api/datasets/upload', form(), decodeDatasetResponse);
        assert.fail('should reject');
    } catch (error) {
        assert.match(uploadErrorMessage(error), /Kayıt oluşmuş olabilir/);
        assert.equal(calls, 1);
    }
    for (const kind of ['timeout', 'cancelled', 'invalid-response'])
        assert.match(uploadErrorMessage({ kind }), /Kayıt oluşmuş olabilir/);
});

test('unexpected upload responses and unknown failures show safe messages', async () => {
    const fetcher: typeof fetch = async () => Response.json({ message: 'PRIVATE' }, { status: 201 });
    await assert.rejects(createApiClient('https://api.example.test', fetcher)
        .postForm('api/datasets/upload', form(), decodeDatasetResponse),
        (error: unknown) => error instanceof ApiError && /beklenen kayıt/.test(uploadErrorMessage(error)));
    assert.equal(uploadErrorMessage(new Error('PRIVATE')).includes('PRIVATE'), false);
});
