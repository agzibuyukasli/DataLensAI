import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeAnomalyDetectionResponse, decodeAnomalyErrorCode } from '../src/api/anomaly-response.ts';
import { anomalyErrorMessage, buildAnomalySeries, validateColumnName } from '../src/features/anomalies/anomaly-view.ts';

const records = [...Array.from({ length: 9 }, (_, i) => i + 1), 100].map((value, i) => ({
    rowNumber: i === 9 ? 12 : i + 2, value, isAnomaly: i === 9, score: 0.6745 * Math.abs(value - 5.5) / 2.5
}));
const response = { method: 'median-mad', decisionRule: 'modified-z-score', columnName: 'Score', rowCount: 11,
    analyzedRecordCount: 10, missingValueCount: 1, anomalyCount: 1, minimumRequiredRecords: 10,
    median: 5.5, mad: 2.5, threshold: 3.5, warning: null, records };
const zeroMad = { ...response, decisionRule: 'zero-mad-median-deviation', median: 7, mad: 0, threshold: null,
    warning: 'MAD sıfır; skor tanımsızdır.', records: records.map((r, i) => ({ ...r, value: i === 9 ? 100 : 7, score: null })) };

test('anomaly decoder preserves actual counts, row gaps, full precision and threshold', () => {
    assert.deepEqual(decodeAnomalyDetectionResponse(response), response);
    assert.deepEqual(decodeAnomalyDetectionResponse({ ...response, private: 'PRIVATE' }), response);
});

test('zero MAD keeps null threshold/scores and warning; minority deviations remain candidates', () => {
    const decoded = decodeAnomalyDetectionResponse(zeroMad);
    assert.equal(decoded.threshold, null); assert.equal(decoded.mad, 0);
    assert.ok(decoded.warning); assert.equal(decoded.anomalyCount, 1);
    assert.ok(decoded.records.every(r => r.score === null));
});

test('constant data is supported without inventing a score or threshold', () => {
    const constant = { ...zeroMad, decisionRule: 'constant-values', anomalyCount: 0,
        records: zeroMad.records.map(r => ({ ...r, value: 7, isAnomaly: false })) };
    assert.deepEqual(decodeAnomalyDetectionResponse(constant), constant);
});

test('positive MAD supports score overflow only with warning and anomaly flag', () => {
    const overflow = { ...response, warning: 'Bazı skorlar sayısal gösterim sınırını aştı.',
        records: records.map((r, i) => i === 9 ? { ...r, value: 1e308, score: null } : r) };
    assert.equal(decodeAnomalyDetectionResponse(overflow).records[9].score, null);
});

const invalid = [
    ['null', null], ['missing fields', {}], ['different method', { ...response, method: 'ml' }],
    ['unknown rule', { ...response, decisionRule: 'unknown' }], ['missing column', { ...response, columnName: ' ' }],
    ['inconsistent counts', { ...response, rowCount: 12 }], ['too few records', { ...response, minimumRequiredRecords: 11 }],
    ['negative missing', { ...response, missingValueCount: -1 }], ['fractional count', { ...response, analyzedRecordCount: 10.1 }],
    ['unsafe row count', { ...response, rowCount: Number.MAX_SAFE_INTEGER + 1 }], ['wrong anomaly count', { ...response, anomalyCount: 0 }],
    ['missing record', { ...response, records: records.slice(1) }], ['negative MAD', { ...response, mad: -1 }],
    ['infinite median', { ...response, median: Infinity }], ['NaN MAD', { ...response, mad: NaN }],
    ['null positive-MAD threshold', { ...response, threshold: null }], ['zero positive-MAD threshold', { ...response, threshold: 0 }],
    ['nonfinite threshold', { ...response, threshold: Infinity }], ['zero MAD with numeric threshold', { ...zeroMad, threshold: 0 }],
    ['zero MAD without warning', { ...zeroMad, warning: null }], ['zero MAD with numeric scores', { ...zeroMad, records }],
    ['duplicate CSV row', { ...response, records: records.map((r, i) => i === 1 ? { ...r, rowNumber: 2 } : r) }],
    ['header record', { ...response, records: records.map((r, i) => i === 0 ? { ...r, rowNumber: 1 } : r) }],
    ['out-of-range row', { ...response, records: records.map((r, i) => i === 9 ? { ...r, rowNumber: 99 } : r) }],
    ['nonfinite value', { ...response, records: records.map((r, i) => i === 0 ? { ...r, value: Infinity } : r) }],
    ['negative score', { ...response, records: records.map((r, i) => i === 0 ? { ...r, score: -1 } : r) }],
    ['NaN score', { ...response, records: records.map((r, i) => i === 0 ? { ...r, score: NaN } : r) }],
    ['null score without warning', { ...response, records: records.map((r, i) => i === 9 ? { ...r, score: null } : r) }],
    ['non-boolean flag', { ...response, records: records.map((r, i) => i === 9 ? { ...r, isAnomaly: 'true' } : r) }]
] as const;
for (const [label, value] of invalid) test(`anomaly decoder rejects ${label}`, () => {
    assert.throws(() => decodeAnomalyDetectionResponse(value));
});

test('column name is required without implementing a competing CSV parser', () => {
    for (const value of ['', ' ', '\t']) assert.ok(validateColumnName(value));
    for (const value of ['Score', ' Score ', 'Sayısal Sütun']) assert.equal(validateColumnName(value), null);
});

test('scatter series separate normal/candidate records and preserve CSV row numbers and values', () => {
    const decoded = decodeAnomalyDetectionResponse(response);
    const series = buildAnomalySeries(decoded.records);
    assert.equal(series.normal.length, 9); assert.equal(series.anomalies.length, 1);
    assert.deepEqual(series.anomalies[0], { x: 12, y: 100, originalValue: 100 });
    assert.equal(series.scale, 1); assert.deepEqual(decoded.records, records);
});

test('chart-only scaling keeps extreme finite numbers safe and original values unchanged', () => {
    for (const magnitude of [Number.MAX_VALUE, Number.MIN_VALUE]) {
        const points = [{ rowNumber: 2, value: -magnitude, isAnomaly: false, score: null },
            { rowNumber: 3, value: magnitude, isAnomaly: true, score: null }];
        const series = buildAnomalySeries(points);
        assert.equal(series.scale, magnitude); assert.equal(series.normal[0].y, -1); assert.equal(series.anomalies[0].y, 1);
        assert.equal(series.anomalies[0].originalValue, magnitude); assert.equal(points[1].value, magnitude);
    }
});

test('anomaly POST sends file and columnName with browser-generated multipart boundary', async () => {
    const form = new FormData(); form.append('file', new File(['Score\n1\n'], 'synthetic.csv')); form.append('columnName', 'Score');
    const fetcher: typeof fetch = async (url, options) => {
        assert.equal(url.toString(), 'https://api.example.test/api/anomalies/detect'); assert.equal(options?.method, 'POST');
        assert.equal(new Headers(options?.headers).has('Content-Type'), false); assert.equal(options?.credentials, 'omit');
        const body = await new Request(url, options).formData();
        assert.deepEqual([...body.keys()], ['file', 'columnName']); assert.equal(body.get('columnName'), 'Score');
        return Response.json(response);
    };
    assert.deepEqual(await createApiClient('https://api.example.test', fetcher)
        .postForm('api/anomalies/detect', form, decodeAnomalyDetectionResponse, { expectedStatus: 200 }), response);
});

const validationErrors = [
    ['Belirtilen sütun CSV başlıklarında bulunamadı.', 'column-not-found', /bulunamadı/],
    ['Anomali analizi için eksik hücreler hariç en az 10 geçerli sayısal kayıt gerekir; dosyada 9 kayıt var.', 'insufficient-records', /Yeterli sayısal kayıt yok/],
    ['Seçilen sütunda 12. CSV kaydı geçerli sonlu sayı içermiyor. Ondalık ayırıcı olarak nokta kullanın.', 'non-numeric-column', /sonlu sayı olmayan/]
] as const;
for (const [message, code, pattern] of validationErrors) test(`backend validation maps to safe ${code} code and explanation`, async () => {
    assert.equal(decodeAnomalyErrorCode({ message }, 400), code);
    const fetcher: typeof fetch = async () => Response.json({ message }, { status: 400 });
    await assert.rejects(createApiClient('https://api.example.test', fetcher)
        .postForm('api/anomalies/detect', new FormData(), decodeAnomalyDetectionResponse, { decodeErrorCode: decodeAnomalyErrorCode }),
        (error: unknown) => error instanceof ApiError && error.code === code && pattern.test(anomalyErrorMessage(error)));
});

test('unknown HTTP bodies and decoder exceptions never reach UI; default callers keep prior behavior', async () => {
    for (const decoder of [decodeAnomalyErrorCode, () => { throw new Error('PRIVATE'); }]) {
        const fetcher: typeof fetch = async () => Response.json({ message: 'PRIVATE' }, { status: 400 });
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/anomalies/detect', new FormData(), decodeAnomalyDetectionResponse, { decodeErrorCode: decoder }),
            (error: unknown) => error instanceof ApiError && error.code === undefined && !anomalyErrorMessage(error).includes('PRIVATE'));
    }
    assert.equal(decodeAnomalyErrorCode({ message: validationErrors[0][0] }, 500), undefined);
});

test('non-JSON and malformed error responses keep safe HTTP fallback', async () => {
    for (const response of [new Response('PRIVATE', { status: 400 }),
        new Response('PRIVATE', { status: 400, headers: { 'Content-Type': 'application/json' } })]) {
        const fetcher: typeof fetch = async () => response;
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/anomalies/detect', new FormData(), decodeAnomalyDetectionResponse, { decodeErrorCode: decodeAnomalyErrorCode }),
            (error: unknown) => error instanceof ApiError && error.kind === 'http' && error.code === undefined);
    }
});

test('anomaly errors handle 413, network, timeout and unexpected responses without private details', () => {
    assert.match(anomalyErrorMessage({ status: 413 }), /5 MB/);
    for (const kind of ['network', 'timeout', 'cancelled', 'configuration', 'invalid-response']) {
        const message = anomalyErrorMessage(new ApiError(kind as ApiError['kind'], 'PRIVATE'));
        assert.ok(message.length > 10); assert.equal(message.includes('PRIVATE'), false);
    }
    assert.equal(anomalyErrorMessage({ status: 500, message: 'PRIVATE' }).includes('PRIVATE'), false);
});

test('anomaly request rejects wrong success status and malformed response', async () => {
    for (const bad of [Response.json(response, { status: 201 }), Response.json({ message: 'PRIVATE' })]) {
        const fetcher: typeof fetch = async () => bad;
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/anomalies/detect', new FormData(), decodeAnomalyDetectionResponse, { expectedStatus: 200 }),
            (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response');
    }
});
