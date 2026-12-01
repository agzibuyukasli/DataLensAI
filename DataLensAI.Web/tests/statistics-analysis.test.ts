import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeStatisticalAnalysisResponse } from '../src/api/statistics-response.ts';
import { formatStatistic, statisticsErrorMessage } from '../src/features/statistics/statistics-view.ts';

const stats = { mean: 2, median: 2, minimum: 1, maximum: 3, standardDeviation: 1 };
const numeric = { columnName: 'Score', detectedType: 'numeric', validValueCount: 2, missingValueCount: 1,
    nonNumericValueCount: 0, statistics: stats, reason: null };
const text = { columnName: 'Mixed', detectedType: 'text', validValueCount: 1, missingValueCount: 1,
    nonNumericValueCount: 1, statistics: null, reason: 'Bu sütun sayısal değil.' };
const empty = { columnName: 'Empty', detectedType: 'empty', validValueCount: 0, missingValueCount: 3,
    nonNumericValueCount: 0, statistics: null, reason: 'Bütün hücreler eksik.' };
const response = { rowCount: 3, columnCount: 3, columns: [numeric, text, empty] };

test('statistics decoder accepts numeric, mixed text and empty backend columns with reasons', () => {
    assert.deepEqual(decodeStatisticalAnalysisResponse(response), response);
});

test('statistics decoding preserves doubles and drops unknown response properties', () => {
    const precise = 1.2345678912345;
    const column = { ...numeric, private: 'PRIVATE', statistics: { ...stats, mean: precise } };
    const decoded = decodeStatisticalAnalysisResponse({ ...response, private: 'PRIVATE', columns: [column, text, empty] });
    assert.equal(decoded.columns[0].statistics?.mean, precise);
    assert.equal('private' in decoded, false);
    assert.equal('private' in decoded.columns[0], false);
});

const invalid = [
    ['null', null], ['empty response', {}], ['no rows', { ...response, rowCount: 0 }],
    ['fractional rows', { ...response, rowCount: 1.5 }], ['wrong column count', { ...response, columnCount: 2 }],
    ['unknown type', { ...numeric, detectedType: 'date' }], ['missing name', { ...numeric, columnName: '' }],
    ['negative count', { ...numeric, missingValueCount: -1 }], ['fractional count', { ...numeric, validValueCount: 1.5 }],
    ['inconsistent counts', { ...numeric, validValueCount: 3 }], ['numeric with text values', { ...numeric, validValueCount: 1, nonNumericValueCount: 1 }],
    ['missing numeric statistics', { ...numeric, statistics: null }], ['numeric with reason', { ...numeric, reason: 'invalid' }],
    ['text with statistics', { ...text, statistics: stats }], ['text with no reason', { ...text, reason: null }],
    ['text without text values', { ...text, validValueCount: 2, nonNumericValueCount: 0 }],
    ['empty with numeric values', { ...empty, validValueCount: 1, missingValueCount: 2 }],
    ['NaN', { ...numeric, statistics: { ...stats, mean: NaN } }],
    ['infinity', { ...numeric, statistics: { ...stats, standardDeviation: Infinity } }],
    ['negative standard deviation', { ...numeric, statistics: { ...stats, standardDeviation: -1 } }],
    ['reversed range', { ...numeric, statistics: { ...stats, minimum: 4 } }],
    ['mean outside range', { ...numeric, statistics: { ...stats, mean: 4 } }],
    ['median outside range', { ...numeric, statistics: { ...stats, median: -4 } }]
] as const;
for (const [label, value] of invalid) test(`statistics decoder rejects ${label}`, () => {
    const payload = value !== null && 'detectedType' in value ? { rowCount: 3, columnCount: 1, columns: [value] } : value;
    assert.throws(() => decodeStatisticalAnalysisResponse(payload));
});

test('statistics decoder rejects duplicated column names', () => {
    assert.throws(() => decodeStatisticalAnalysisResponse({ rowCount: 3, columnCount: 2, columns: [numeric, numeric] }));
});

test('statistics decoder accepts a single valid numeric value with zero population SD', () => {
    assert.doesNotThrow(() => decodeStatisticalAnalysisResponse({ rowCount: 1, columnCount: 1, columns: [{ ...numeric,
        validValueCount: 1, missingValueCount: 0, statistics: { mean: 7, median: 7, minimum: 7, maximum: 7, standardDeviation: 0 } }] }));
});

test('statistics supports large, small and negative finite values without changing precision', () => {
    for (const value of [Number.MAX_VALUE, Number.MIN_VALUE, -1e308]) {
        const decoded = decodeStatisticalAnalysisResponse({ rowCount: 3, columnCount: 1, columns: [{ ...numeric,
            statistics: { mean: value, median: value, minimum: value, maximum: value, standardDeviation: 0 } }] });
        assert.equal(decoded.columns[0].statistics?.mean, value);
    }
});

test('display formatting rounds only the visible number and uses Turkish separators', () => {
    const value = 1234.567891;
    assert.equal(formatStatistic(value), '1.234,5679');
    assert.equal(value, 1234.567891);
    assert.equal(formatStatistic(-0), '0');
    assert.equal(formatStatistic(null), '—');
    assert.equal(formatStatistic(undefined), '—');
});

test('very small and large statistics use scientific notation and never display as zero or Infinity', () => {
    for (const value of [1e-12, Number.MIN_VALUE, 1e15, Number.MAX_VALUE, -1e-12]) {
        assert.match(formatStatistic(value), /E/);
        assert.notEqual(formatStatistic(value), '0');
    }
    for (const value of [NaN, Infinity, -Infinity]) assert.equal(formatStatistic(value), '—');
});

test('statistics POST uses configured API and multipart file without manual Content-Type', async () => {
    const form = new FormData(); form.append('file', new File(['A\n1\n'], 'synthetic.csv'));
    const fetcher: typeof fetch = async (url, options) => {
        assert.equal(url.toString(), 'https://api.example.test/api/statistics/analyze');
        assert.equal(options?.method, 'POST'); assert.equal(options?.body, form);
        assert.equal(options?.credentials, 'omit');
        assert.equal(new Headers(options?.headers).has('Content-Type'), false);
        assert.equal((form.get('file') as File).name, 'synthetic.csv');
        return Response.json(response);
    };
    assert.deepEqual(await createApiClient('https://api.example.test', fetcher)
        .postForm('api/statistics/analyze', form, decodeStatisticalAnalysisResponse, { expectedStatus: 200 }), response);
});

for (const [status, pattern] of [[400, /CSV doğrulanamadı/], [413, /5 MB/], [500, /tamamlanamadı/]] as const) {
    test(`statistics HTTP ${status} has a safe Turkish message`, async () => {
        const fetcher: typeof fetch = async () => Response.json({ message: 'PRIVATE' }, { status });
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/statistics/analyze', new FormData(), decodeStatisticalAnalysisResponse),
            (error: unknown) => error instanceof ApiError && pattern.test(statisticsErrorMessage(error)) && !statisticsErrorMessage(error).includes('PRIVATE'));
    });
}

test('statistics rejects unexpected success codes, HTML and malformed JSON contracts', async () => {
    for (const bad of [Response.json(response, { status: 201 }), Response.json({ message: 'PRIVATE' }),
        new Response('<html>PRIVATE</html>', { headers: { 'Content-Type': 'text/html' } })]) {
        const fetcher: typeof fetch = async () => bad;
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/statistics/analyze', new FormData(), decodeStatisticalAnalysisResponse, { expectedStatus: 200 }),
            (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response');
    }
});

test('statistics network, timeout, cancellation and unexpected errors never echo private details', () => {
    for (const kind of ['network', 'timeout', 'cancelled', 'configuration', 'invalid-response']) {
        const message = statisticsErrorMessage(new ApiError(kind as ApiError['kind'], 'PRIVATE'));
        assert.ok(message.length > 10); assert.equal(message.includes('PRIVATE'), false);
    }
    assert.equal(statisticsErrorMessage(new Error('PRIVATE')).includes('PRIVATE'), false);
});
