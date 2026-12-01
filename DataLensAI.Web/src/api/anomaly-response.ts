export interface AnomalyRecord {
    rowNumber: number;
    value: number;
    isAnomaly: boolean;
    score: number | null;
}

export interface AnomalyDetectionResponse {
    method: 'median-mad';
    decisionRule: 'modified-z-score' | 'constant-values' | 'zero-mad-median-deviation';
    columnName: string;
    rowCount: number;
    analyzedRecordCount: number;
    missingValueCount: number;
    anomalyCount: number;
    minimumRequiredRecords: number;
    median: number;
    mad: number;
    threshold: number | null;
    warning: string | null;
    records: AnomalyRecord[];
}

export function decodeAnomalyDetectionResponse(value: unknown): AnomalyDetectionResponse {
    const fail = (): never => { throw new Error('Invalid anomaly response'); };
    const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
    const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
    const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (!object(value) || value.method !== 'median-mad' || typeof value.columnName !== 'string' || !value.columnName.trim() ||
        !count(value.rowCount) || !count(value.analyzedRecordCount) || !count(value.missingValueCount) ||
        !count(value.anomalyCount) || !count(value.minimumRequiredRecords) || value.minimumRequiredRecords < 1 ||
        value.analyzedRecordCount < value.minimumRequiredRecords || value.analyzedRecordCount + value.missingValueCount !== value.rowCount ||
        value.anomalyCount > value.analyzedRecordCount || !finite(value.median) || !finite(value.mad) || value.mad < 0 ||
        !(value.warning === null || typeof value.warning === 'string' && value.warning.trim().length > 0) ||
        !Array.isArray(value.records) || value.records.length !== value.analyzedRecordCount) return fail();
    const zeroMad = value.mad === 0;
    if (zeroMad) {
        if (value.threshold !== null || value.warning === null ||
            (value.decisionRule !== 'constant-values' && value.decisionRule !== 'zero-mad-median-deviation')) return fail();
    } else if (value.decisionRule !== 'modified-z-score' || !finite(value.threshold) || value.threshold <= 0) return fail();
    const rowCount = value.rowCount;
    const warning = value.warning;
    let previousRow = 1;
    const records = value.records.map((item: unknown): AnomalyRecord => {
        if (!object(item) || !count(item.rowNumber) || item.rowNumber <= previousRow || item.rowNumber > rowCount + 1 ||
            !finite(item.value) || typeof item.isAnomaly !== 'boolean' ||
            !(item.score === null || finite(item.score) && item.score >= 0) ||
            (zeroMad && item.score !== null) || (!zeroMad && item.score === null && (warning === null || !item.isAnomaly))) return fail();
        previousRow = item.rowNumber;
        return { rowNumber: item.rowNumber, value: item.value, isAnomaly: item.isAnomaly, score: item.score };
    });
    if (records.filter(record => record.isAnomaly).length !== value.anomalyCount) return fail();
    return { method: 'median-mad', decisionRule: value.decisionRule as AnomalyDetectionResponse['decisionRule'],
        columnName: value.columnName, rowCount, analyzedRecordCount: value.analyzedRecordCount,
        missingValueCount: value.missingValueCount, anomalyCount: value.anomalyCount,
        minimumRequiredRecords: value.minimumRequiredRecords, median: value.median, mad: value.mad,
        threshold: value.threshold as number | null, warning, records };
}

export function decodeAnomalyErrorCode(value: unknown, status: number): string | undefined {
    if (status !== 400 || typeof value !== 'object' || value === null) return;
    const message = (value as { message?: unknown }).message;
    if (typeof message !== 'string') return;
    if (message === 'Belirtilen sütun CSV başlıklarında bulunamadı.') return 'column-not-found';
    if (/^Anomali analizi için eksik hücreler hariç en az \d+ geçerli sayısal kayıt gerekir; dosyada \d+ kayıt var\.$/.test(message)) return 'insufficient-records';
    if (/^Seçilen sütunda \d+\. CSV kaydı geçerli sonlu sayı içermiyor\. Ondalık ayırıcı olarak nokta kullanın\.$/.test(message)) return 'non-numeric-column';
}
