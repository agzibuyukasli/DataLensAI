import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { decodeMultivariateErrorCode, decodeMultivariateResponse } from '../src/api/multivariate-response.ts';
import { buildPcaSeries, createPcaForm, multivariateErrorMessage, numericColumnOptions, pcaRecordStatus,
    serializePcaThreshold, validatePcaSelection, validatePcaThreshold } from '../src/features/multivariate/multivariate-view.ts';

const records = Array.from({ length: 50 }, (_, i) => ({ rowNumber: i + 4,
    score: i === 10 ? null : i === 49 ? 0.9 : 0.1, isAnomaly: i === 10 ? null : i === 49,
    reason: i === 10 ? 'ML.NET geçerli skor üretemedi.' : null }));
const response = { method: 'ML.NET Randomized PCA', packageVersion: '5.0.1', analysisMode: 'exploratory-in-sample',
    usedColumns: ['X', 'Y'], excludedColumns: [{ columnName: 'Fixed', reason: 'Sabit sütun.' }], rank: 1, seed: 42,
    rowCount: 52, analyzedRecordCount: 50, excludedRecordCount: 2, unscoredRecordCount: 1,
    minimumRequiredRecords: 50, anomalyCount: 1, threshold: 0.5, warnings: ['Keşifsel analiz.', 'Bir kayıt skorlanamadı.'], records };

test('PCA decoder preserves all backend fields, CSV gaps, exclusions and nullable records', () => {
    assert.deepEqual(decodeMultivariateResponse(response), response);
    assert.deepEqual(decodeMultivariateResponse({ ...response, private: 'PRIVATE' }), response);
});
test('PCA score is not clamped to a probability or to <= 1', () => {
    const payload = { ...response, records: records.map((r, i) => i === 49 ? { ...r, score: 1.00001 } : r) };
    assert.equal(decodeMultivariateResponse(payload).records[49].score, 1.00001);
});
test('PCA threshold supports inclusive 0 and 1 bounds', () => {
    for (const threshold of [0, 1]) assert.doesNotThrow(() => decodeMultivariateResponse({ ...response, threshold }));
});
const invalid = [
    ['null', null], ['missing fields', {}], ['wrong method', { ...response, method: 'MAD' }],
    ['wrong analysis mode', { ...response, analysisMode: 'validated' }], ['missing package version', { ...response, packageVersion: '' }],
    ['one used column', { ...response, usedColumns: ['X'] }], ['duplicate used column', { ...response, usedColumns: ['X', ' x '] }],
    ['empty column', { ...response, usedColumns: ['X', ' '] }], ['excluded column also used', { ...response, excludedColumns: [{ columnName: 'X', reason: 'sabit' }] }],
    ['excluded reason missing', { ...response, excludedColumns: [{ columnName: 'Fixed' }] }], ['invalid warnings', { ...response, warnings: [null] }],
    ['rank without reduction', { ...response, rank: 2 }], ['zero rank', { ...response, rank: 0 }], ['invalid seed', { ...response, seed: NaN }],
    ['wrong row total', { ...response, rowCount: 53 }], ['negative excluded count', { ...response, excludedRecordCount: -1 }],
    ['fractional count', { ...response, analyzedRecordCount: 50.5 }], ['too few records', { ...response, minimumRequiredRecords: 51 }],
    ['wrong unscored count', { ...response, unscoredRecordCount: 0 }], ['all unscored', { ...response, unscoredRecordCount: 50 }],
    ['wrong anomaly count', { ...response, anomalyCount: 0 }], ['threshold below zero', { ...response, threshold: -0.1 }],
    ['threshold above one', { ...response, threshold: 1.1 }], ['NaN threshold', { ...response, threshold: NaN }],
    ['missing record', { ...response, records: records.slice(1) }],
    ['duplicate row', { ...response, records: records.map((r, i) => i === 1 ? { ...r, rowNumber: 4 } : r) }],
    ['out-of-range row', { ...response, records: records.map((r, i) => i === 49 ? { ...r, rowNumber: 99 } : r) }],
    ['negative score', { ...response, records: records.map((r, i) => i === 0 ? { ...r, score: -1 } : r) }],
    ['infinite score', { ...response, records: records.map((r, i) => i === 0 ? { ...r, score: Infinity } : r) }],
    ['NaN score', { ...response, records: records.map((r, i) => i === 0 ? { ...r, score: NaN } : r) }],
    ['unscored marked normal', { ...response, records: records.map((r, i) => i === 10 ? { ...r, isAnomaly: false } : r) }],
    ['unscored marked candidate', { ...response, records: records.map((r, i) => i === 10 ? { ...r, isAnomaly: true } : r) }],
    ['unscored without reason', { ...response, records: records.map((r, i) => i === 10 ? { ...r, reason: null } : r) }],
    ['scored with null status', { ...response, records: records.map((r, i) => i === 0 ? { ...r, isAnomaly: null } : r) }],
    ['scored with reason', { ...response, records: records.map((r, i) => i === 0 ? { ...r, reason: 'bad' } : r) }]
] as const;
for (const [label, value] of invalid) test(`PCA decoder rejects ${label}`, () => assert.throws(() => decodeMultivariateResponse(value)));

test('numeric options reuse backend types and label constants without admitting text or empty columns', () => {
    const numeric = { columnName: 'X', detectedType: 'numeric', statistics: { minimum: 1, maximum: 2 } };
    const options = numericColumnOptions([numeric, { ...numeric, columnName: 'Fixed', statistics: { minimum: 7, maximum: 7 } },
        { columnName: 'Text', detectedType: 'text', statistics: null }, { columnName: 'Empty', detectedType: 'empty', statistics: null }] as never);
    assert.deepEqual(options, [{ value: 'X', label: 'X' }, { value: 'Fixed', label: 'Fixed (sabit)' }]);
});
test('selection validation requires two distinct available columns', () => {
    for (const selection of [[], ['X'], ['X', ' x '], ['X', 'Text']]) assert.ok(validatePcaSelection(selection, ['X', 'Y']));
    assert.equal(validatePcaSelection(['X', 'Y'], ['X', 'Y']), null);
});
test('threshold rejects null, nonfinite and out-of-range values without replacing them with default', () => {
    for (const value of [null, NaN, Infinity, -Infinity, -0.01, 1.01]) assert.ok(validatePcaThreshold(value));
    for (const value of [0, 0.123456789, 0.5, 1]) assert.equal(validatePcaThreshold(value), null);
});
test('multipart form repeats columnNames fields and uses invariant threshold, not JSON or comma-joined names', () => {
    const file = new File(['"A,B",Y\n1,2\n'], 'synthetic.csv');
    const form = createPcaForm(file, ['A,B', 'Y'], 0.125);
    assert.deepEqual(form.getAll('columnNames'), ['A,B', 'Y']);
    assert.equal(form.get('threshold'), '0.125');
    assert.equal((form.get('file') as File).name, file.name);
    assert.equal((form.get('file') as File).size, file.size);
    assert.deepEqual([...form.keys()], ['file', 'columnNames', 'columnNames', 'threshold']);
});
test('scored records separate into two series; null scores are neither zero points nor normal', () => {
    const decoded = decodeMultivariateResponse(response), series = buildPcaSeries(decoded.records);
    assert.equal(series.normal.length, 48); assert.equal(series.anomalies.length, 1);
    assert.ok(!series.normal.some(p => p.x === records[10].rowNumber));
    assert.equal(pcaRecordStatus(decoded.records[10]), 'Değerlendirilmedi');
    assert.equal(pcaRecordStatus(decoded.records[0]), 'Normal');
    assert.equal(pcaRecordStatus(decoded.records[49]), 'Anomali adayı');
    const zero = buildPcaSeries([{ rowNumber: 2, score: 0, isAnomaly: false, reason: null }]);
    assert.deepEqual(zero.normal, [{ x: 2, y: 0 }]);
});
test('PCA POST uses configured API, repeated form fields and browser-provided Content-Type', async () => {
    const form = createPcaForm(new File(['X,Y\n1,2\n'], 'synthetic.csv'), ['X', 'Y'], 0.5);
    const fetcher: typeof fetch = async (url, options) => {
        assert.equal(url.toString(), 'https://api.example.test/api/anomalies/multivariate'); assert.equal(options?.method, 'POST');
        assert.equal(new Headers(options?.headers).has('Content-Type'), false); assert.equal(options?.credentials, 'omit');
        const sent = await new Request(url, options).formData(); assert.deepEqual(sent.getAll('columnNames'), ['X', 'Y']);
        assert.equal(sent.get('threshold'), '0.5'); return Response.json(response);
    };
    assert.deepEqual(await createApiClient('https://api.example.test', fetcher)
        .postForm('api/anomalies/multivariate', form, decodeMultivariateResponse, { expectedStatus: 200 }), response);
});
const validationMessages = [
    ['Seçilen sütunlardan biri CSV başlıklarında bulunamadı.', 'column-not-found'],
    ['En az iki farklı, boş olmayan sütun adı seçin.', 'selection'],
    ['Sabit sütunlar çıkarılınca en az iki değişken sayısal sütun kalmalıdır.', 'constant-columns'],
    ['Eşik sonlu bir sayı olmalı ve 0 ile 1 arasında bulunmalıdır.', 'threshold'],
    ['Seçilen sütunların tamamı dolu olan kayıt bulunamadı; eksik değerler otomatik doldurulmaz.', 'no-complete-records'],
    ['Bu analiz için en az 50 eksiksiz kayıt gerekir; dosyada 49 kayıt var. Bu sınır projenin veri yeterliliği politikasıdır.', 'insufficient-records'],
    ['Seçilen sütunlarda 2. CSV kaydı geçerli sonlu sayı içermiyor. Ondalık ayırıcı olarak nokta kullanın.', 'non-numeric'],
    ['Bir sütun sayısal hassasiyet sınırları nedeniyle standartlaştırılamadı.', 'precision']
] as const;
for (const [message, code] of validationMessages) test(`PCA backend validation maps safely to ${code}`, async () => {
    assert.equal(decodeMultivariateErrorCode({ message }, 400), code);
    const fetcher: typeof fetch = async () => Response.json({ message }, { status: 400 });
    await assert.rejects(createApiClient('https://api.example.test', fetcher)
        .postForm('api/anomalies/multivariate', new FormData(), decodeMultivariateResponse, { decodeErrorCode: decodeMultivariateErrorCode }),
        (error: unknown) => error instanceof ApiError && error.code === code && multivariateErrorMessage(error).length > 10);
});
test('model validation errors and unknown bodies are handled without displaying raw messages', () => {
    assert.equal(decodeMultivariateErrorCode({ errors: { threshold: ['Eşik 0 ile 1 arasında olmalıdır.'] } }, 400), 'threshold');
    assert.equal(decodeMultivariateErrorCode({ errors: { columnNames: ['En az iki farklı sayısal sütun seçin.'] } }, 400), 'selection');
    assert.equal(decodeMultivariateErrorCode({ message: 'PRIVATE' }, 400), undefined);
    assert.equal(decodeMultivariateErrorCode({ message: validationMessages[0][0] }, 500), undefined);
    assert.equal(multivariateErrorMessage({ status: 400, message: 'PRIVATE' }).includes('PRIVATE'), false);
});
test('PCA HTTP and network error messages are safe and discovery errors have distinct context', () => {
    assert.match(multivariateErrorMessage({ status: 413 }), /5 MB/);
    assert.match(multivariateErrorMessage({ kind: 'invalid-response' }, true), /sütun listesini/);
    for (const kind of ['network', 'timeout', 'cancelled', 'configuration', 'invalid-response'])
        assert.equal(multivariateErrorMessage(new ApiError(kind as ApiError['kind'], 'PRIVATE')).includes('PRIVATE'), false);
});
test('unexpected PCA status or response is rejected', async () => {
    for (const bad of [Response.json(response, { status: 201 }), Response.json({ message: 'PRIVATE' })]) {
        const fetcher: typeof fetch = async () => bad;
        await assert.rejects(createApiClient('https://api.example.test', fetcher)
            .postForm('api/anomalies/multivariate', new FormData(), decodeMultivariateResponse, { expectedStatus: 200 }),
            (error: unknown) => error instanceof ApiError && error.kind === 'invalid-response');
    }
});

test('form threshold uses standard dot decimals and round-trips independently of UI locale', () => {
    assert.equal(serializePcaThreshold(0.5), '0.5');
    assert.equal(serializePcaThreshold(0.125), '0.125');
    for (const value of [0, 0.5, 0.125, 0.123456789012345, 1e-10, Number.MIN_VALUE, 1 - Number.EPSILON, 1]) {
        const text = serializePcaThreshold(value);
        assert.equal(Number(text), value);
        assert.equal(text.includes(','), false);
    }
    for (const value of [NaN, Infinity, -0.1, 1.1]) assert.throws(() => serializePcaThreshold(value));
});
