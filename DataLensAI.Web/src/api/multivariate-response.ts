export interface ExcludedPcaColumn { columnName: string; reason: string }
export type MultivariateAnomalyRecord = { rowNumber: number } & (
    { score: number; isAnomaly: boolean; reason: null } |
    { score: null; isAnomaly: null; reason: string }
);
export interface MultivariateAnomalyResponse {
    method: 'ML.NET Randomized PCA';
    packageVersion: string;
    analysisMode: 'exploratory-in-sample';
    usedColumns: string[];
    excludedColumns: ExcludedPcaColumn[];
    rank: number;
    seed: number;
    rowCount: number;
    analyzedRecordCount: number;
    excludedRecordCount: number;
    unscoredRecordCount: number;
    minimumRequiredRecords: number;
    anomalyCount: number;
    threshold: number;
    warnings: string[];
    records: MultivariateAnomalyRecord[];
}

export function decodeMultivariateResponse(value: unknown): MultivariateAnomalyResponse {
    const fail = (): never => { throw new Error('Invalid multivariate response'); };
    const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
    const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
    const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
    const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (!object(value) || value.method !== 'ML.NET Randomized PCA' || value.analysisMode !== 'exploratory-in-sample' ||
        !text(value.packageVersion) || !Array.isArray(value.usedColumns) || value.usedColumns.length < 2 || !value.usedColumns.every(text) ||
        !Array.isArray(value.excludedColumns) || !Array.isArray(value.warnings) || !value.warnings.every(text) ||
        !count(value.rank) || value.rank < 1 || value.rank >= value.usedColumns.length || !Number.isSafeInteger(value.seed) ||
        !count(value.rowCount) || !count(value.analyzedRecordCount) || !count(value.excludedRecordCount) || !count(value.unscoredRecordCount) ||
        !count(value.minimumRequiredRecords) || value.minimumRequiredRecords < 1 || value.analyzedRecordCount < value.minimumRequiredRecords ||
        value.analyzedRecordCount + value.excludedRecordCount !== value.rowCount || value.unscoredRecordCount >= value.analyzedRecordCount ||
        !count(value.anomalyCount) || value.anomalyCount > value.analyzedRecordCount - value.unscoredRecordCount ||
        !finite(value.threshold) || value.threshold < 0 || value.threshold > 1 ||
        !Array.isArray(value.records) || value.records.length !== value.analyzedRecordCount) return fail();
    const names = new Set<string>();
    for (const name of value.usedColumns) {
        const key = name.trim().toLowerCase(); if (names.has(key)) return fail(); names.add(key);
    }
    const excludedColumns = value.excludedColumns.map((column: unknown): ExcludedPcaColumn => {
        if (!object(column) || !text(column.columnName) || !text(column.reason)) return fail();
        const key = column.columnName.trim().toLowerCase(); if (names.has(key)) return fail(); names.add(key);
        return { columnName: column.columnName, reason: column.reason };
    });
    const rowCount = value.rowCount;
    let previousRow = 1;
    const records = value.records.map((record: unknown): MultivariateAnomalyRecord => {
        if (!object(record) || !count(record.rowNumber) || record.rowNumber <= previousRow || record.rowNumber > rowCount + 1) return fail();
        previousRow = record.rowNumber;
        if (record.score === null) {
            if (record.isAnomaly !== null || !text(record.reason)) return fail();
            return { rowNumber: record.rowNumber, score: null, isAnomaly: null, reason: record.reason };
        }
        // Backend scores must be finite/nonnegative; do not assume/clamp them to <= 1.
        if (!finite(record.score) || record.score < 0 || typeof record.isAnomaly !== 'boolean' || record.reason !== null) return fail();
        return { rowNumber: record.rowNumber, score: record.score, isAnomaly: record.isAnomaly, reason: null };
    });
    if (records.filter(r => r.score === null).length !== value.unscoredRecordCount ||
        records.filter(r => r.isAnomaly === true).length !== value.anomalyCount) return fail();
    return { method: 'ML.NET Randomized PCA', packageVersion: value.packageVersion, analysisMode: 'exploratory-in-sample',
        usedColumns: [...value.usedColumns], excludedColumns, rank: value.rank, seed: value.seed as number,
        rowCount, analyzedRecordCount: value.analyzedRecordCount, excludedRecordCount: value.excludedRecordCount,
        unscoredRecordCount: value.unscoredRecordCount, minimumRequiredRecords: value.minimumRequiredRecords,
        anomalyCount: value.anomalyCount, threshold: value.threshold, warnings: [...value.warnings], records };
}

export function decodeMultivariateErrorCode(value: unknown, status: number): string | undefined {
    if (status !== 400 || typeof value !== 'object' || value === null) return;
    const body = value as { message?: unknown; errors?: Record<string, unknown> };
    const messages: unknown[] = [body.message];
    if (typeof body.errors === 'object' && body.errors !== null)
        for (const list of Object.values(body.errors)) if (Array.isArray(list)) messages.push(...list);
    for (const message of messages) {
        if (typeof message !== 'string') continue;
        if (message === 'Seçilen sütunlardan biri CSV başlıklarında bulunamadı.') return 'column-not-found';
        if (message === 'En az iki farklı, boş olmayan sütun adı seçin.' || message === 'En az iki farklı sayısal sütun seçin.') return 'selection';
        if (message === 'Eşik sonlu bir sayı olmalı ve 0 ile 1 arasında bulunmalıdır.' || message === 'Eşik 0 ile 1 arasında olmalıdır.') return 'threshold';
        if (message === 'Sabit sütunlar çıkarılınca en az iki değişken sayısal sütun kalmalıdır.') return 'constant-columns';
        if (message === 'Seçilen sütunların tamamı dolu olan kayıt bulunamadı; eksik değerler otomatik doldurulmaz.') return 'no-complete-records';
        if (/^Bu analiz için en az \d+ eksiksiz kayıt gerekir; dosyada \d+ kayıt var\. Bu sınır projenin veri yeterliliği politikasıdır\.$/.test(message)) return 'insufficient-records';
        if (/^Seçilen sütunlarda \d+\. CSV kaydı geçerli sonlu sayı içermiyor\. Ondalık ayırıcı olarak nokta kullanın\.$/.test(message)) return 'non-numeric';
        if ([
            'PCA modeli bu veriyle sayısal olarak güvenilir biçimde kurulamadı. Seçilen sütunların değişkenliğini ve bağımlılığını kontrol edin.',
            'ML.NET hiçbir kayıt için sonlu skor üretemedi; bu veriyle güvenilir değerlendirme yapılamıyor.',
            'Bir sütun sayısal hassasiyet sınırları nedeniyle standartlaştırılamadı.',
            'Standartlaştırılmış değer ML.NET sayısal gösterim sınırını aştı.',
            'Bir sütunun değişkenliği ML.NET hassasiyetinde kayboldu; analiz güvenilir değil.'
        ].includes(message)) return 'precision';
    }
}
