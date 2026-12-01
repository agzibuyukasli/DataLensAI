export interface NumericStatistics {
    mean: number;
    median: number;
    minimum: number;
    maximum: number;
    standardDeviation: number;
}

interface ColumnCounts {
    columnName: string;
    validValueCount: number;
    missingValueCount: number;
    nonNumericValueCount: number;
}

export type ColumnStatistics = ColumnCounts & (
    { detectedType: 'numeric'; statistics: NumericStatistics; reason: null } |
    { detectedType: 'text' | 'empty'; statistics: null; reason: string }
);

export interface StatisticalAnalysisResponse {
    rowCount: number;
    columnCount: number;
    columns: ColumnStatistics[];
}

export function decodeStatisticalAnalysisResponse(value: unknown): StatisticalAnalysisResponse {
    const fail = (): never => { throw new Error('Invalid statistical analysis response'); };
    const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
    const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
    const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (!record(value) || !count(value.rowCount) || value.rowCount < 1 || !count(value.columnCount) || value.columnCount < 1 ||
        !Array.isArray(value.columns) || value.columns.length !== value.columnCount) return fail();
    const rowCount = value.rowCount;
    const names = new Set<string>();
    const columns = value.columns.map((column: unknown): ColumnStatistics => {
        if (!record(column) || typeof column.columnName !== 'string' || !column.columnName.trim() || names.has(column.columnName) ||
            !count(column.validValueCount) || !count(column.missingValueCount) || !count(column.nonNumericValueCount) ||
            column.validValueCount + column.missingValueCount + column.nonNumericValueCount !== rowCount) return fail();
        names.add(column.columnName);
        const counts: ColumnCounts = { columnName: column.columnName, validValueCount: column.validValueCount,
            missingValueCount: column.missingValueCount, nonNumericValueCount: column.nonNumericValueCount };
        if (column.detectedType === 'numeric') {
            const stats = column.statistics;
            if (column.validValueCount < 1 || column.nonNumericValueCount !== 0 || column.reason !== null || !record(stats) ||
                !finite(stats.mean) || !finite(stats.median) || !finite(stats.minimum) || !finite(stats.maximum) ||
                !finite(stats.standardDeviation) || stats.standardDeviation < 0 || stats.minimum > stats.maximum ||
                stats.mean < stats.minimum || stats.mean > stats.maximum || stats.median < stats.minimum || stats.median > stats.maximum)
                return fail();
            return { ...counts, detectedType: 'numeric', reason: null, statistics: {
                mean: stats.mean, median: stats.median, minimum: stats.minimum, maximum: stats.maximum, standardDeviation: stats.standardDeviation } };
        }
        if ((column.detectedType !== 'text' && column.detectedType !== 'empty') || column.statistics !== null ||
            typeof column.reason !== 'string' || !column.reason.trim() ||
            (column.detectedType === 'text' && column.nonNumericValueCount < 1) ||
            (column.detectedType === 'empty' && (column.validValueCount !== 0 || column.nonNumericValueCount !== 0))) return fail();
        return { ...counts, detectedType: column.detectedType, statistics: null, reason: column.reason };
    });
    return { rowCount, columnCount: value.columnCount, columns };
}
