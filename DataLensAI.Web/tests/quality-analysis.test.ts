import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeQualityAnalysisResponse } from '../src/api/quality-response.ts';
import { qualityErrorMessage } from '../src/features/quality/quality-error.ts';

const result = { rowCount: 4, columnCount: 2, totalCellCount: 8, missingCellCount: 3,
    missingCellPercentage: 37.5, duplicateRowCount: 1,
    missingByColumn: [{ columnName: 'Name', missingCellCount: 0 }, { columnName: 'Score', missingCellCount: 3 }] };

test('quality analysis accepts the real backend contract and strips unknown fields', () => {
    assert.deepEqual(decodeQualityAnalysisResponse({ ...result, private: 'PRIVATE' }), result);
});

test('quality decoder supports no missing values, all missing values and rounded percentages', () => {
    for (const [rows, missing, percentage] of [[1, 0, 0], [2, 2, 100], [3, 1, 33.33], [32, 1, 3.13]]) {
        assert.doesNotThrow(() => decodeQualityAnalysisResponse({ rowCount: rows, columnCount: 1, totalCellCount: rows,
            missingCellCount: missing, missingCellPercentage: percentage, duplicateRowCount: 0,
            missingByColumn: [{ columnName: 'A', missingCellCount: missing }] }));
    }
});

const invalidResponses = [
    ['null', null], ['empty', {}], ['zero rows', { ...result, rowCount: 0 }],
    ['fractional count', { ...result, rowCount: 1.5 }], ['unsafe integer', { ...result, totalCellCount: Number.MAX_SAFE_INTEGER + 1 }],
    ['inconsistent total', { ...result, totalCellCount: 9 }], ['negative missing', { ...result, missingCellCount: -1 }],
    ['too many missing', { ...result, missingCellCount: 9 }], ['invalid duplicates', { ...result, duplicateRowCount: 4 }],
    ['negative duplicates', { ...result, duplicateRowCount: -1 }], ['NaN percentage', { ...result, missingCellPercentage: NaN }],
    ['infinite percentage', { ...result, missingCellPercentage: Infinity }], ['inconsistent percentage', { ...result, missingCellPercentage: 50 }],
    ['wrong columns length', { ...result, missingByColumn: [] }],
    ['empty column name', { ...result, missingByColumn: [{ columnName: '', missingCellCount: 0 }, result.missingByColumn[1]] }],
    ['duplicate column name', { ...result, missingByColumn: [result.missingByColumn[1], result.missingByColumn[1]] }],
    ['inconsistent column sum', { ...result, missingByColumn: [{ columnName: 'Name', missingCellCount: 0 }, { columnName: 'Score', missingCellCount: 1 }] }],
    ['column exceeds rows', { ...result, missingByColumn: [{ columnName: 'Name', missingCellCount: 0 }, { columnName: 'Score', missingCellCount: 5 }] }]
] as const;
for (const [label, value] of invalidResponses) test(`quality decoder rejects ${label}`, () => {
    assert.throws(() => decodeQualityAnalysisResponse(value));
});

test('quality request uses multipart file and configured API without setting Content-Type', async () => {
    const form = new FormData();
    form.append('file', new File(['Name,Score\nx,1\n'], 'sample.csv'));
    const fetcher: typeof fetch = async (url, options) => {
        assert.equal(url.toString(), 'https://api.example.test/api/quality/analyze');
        assert.equal(options?.method, 'POST');
        assert.equal(options?.credentials, 'omit');
        assert.equal(options?.body, form);
        assert.equal(new Headers(options?.headers).has('Content-Type'), false);
        assert.equal((form.get('file') as File).name, 'sample.csv');
        return Response.json(result);
    };
    assert.deepEqual(await createApiClient('https://api.example.test', fetcher)
        .postForm('api/quality/analyze', form, decodeQualityAnalysisResponse, { expectedStatus: 200 }), result);
});

for (const [status, pattern] of [[400, /CSV doğrulanamadı/], [413, /5 MB/], [500, /tamamlanamadı/]] as const) {
    test(`quality HTTP ${status} is reported safely in Turkish`, async () => {
        const fetcher: typeof fetch = async () => Response.json({ message: 'PRIVATE' }, { status });
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/quality/analyze', new FormData(), decodeQualityAnalysisResponse),
            (error: unknown) => error instanceof ApiError && pattern.test(qualityErrorMessage(error)) && !qualityErrorMessage(error).includes('PRIVATE'));
    });
}

test('quality network errors, timeouts, cancellation and unexpected responses have safe messages', () => {
    for (const kind of ['network', 'timeout', 'cancelled', 'configuration', 'invalid-response']) {
        const message = qualityErrorMessage(new ApiError(kind as ApiError['kind'], 'PRIVATE'));
        assert.ok(message.length > 10);
        assert.equal(message.includes('PRIVATE'), false);
        assert.equal(message.includes('Kayıt oluşmuş'), false);
    }
});

test('quality rejects unexpected HTTP success codes and unexpected JSON', async () => {
    for (const response of [Response.json(result, { status: 201 }), Response.json({ message: 'PRIVATE' }),
        new Response('<html>PRIVATE</html>', { headers: { 'Content-Type': 'text/html' } })]) {
        const fetcher: typeof fetch = async () => response;
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/quality/analyze', new FormData(), decodeQualityAnalysisResponse, { expectedStatus: 200 }),
            (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response');
    }
});
