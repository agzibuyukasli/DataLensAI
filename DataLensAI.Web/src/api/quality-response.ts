export interface ColumnMissingValues {
    columnName: string;
    missingCellCount: number;
}

export interface QualityAnalysisResponse {
    rowCount: number;
    columnCount: number;
    totalCellCount: number;
    missingCellCount: number;
    missingCellPercentage: number;
    duplicateRowCount: number;
    missingByColumn: ColumnMissingValues[];
}

export function decodeQualityAnalysisResponse(value: unknown): QualityAnalysisResponse {
    const fail = (): never => { throw new Error('Invalid quality analysis response'); };
    if (typeof value !== 'object' || value === null) return fail();
    const data = value as Record<string, unknown>;
    const count = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
    if (!count(data.rowCount) || data.rowCount < 1 || !count(data.columnCount) || data.columnCount < 1 ||
        !count(data.totalCellCount) || data.totalCellCount !== data.rowCount * data.columnCount ||
        !count(data.missingCellCount) || data.missingCellCount > data.totalCellCount ||
        !count(data.duplicateRowCount) || data.duplicateRowCount >= data.rowCount ||
        typeof data.missingCellPercentage !== 'number' || !Number.isFinite(data.missingCellPercentage) ||
        data.missingCellPercentage < 0 || data.missingCellPercentage > 100 ||
        Math.abs(data.missingCellPercentage * 100 - Math.round(data.missingCellPercentage * 100)) > 1e-6 ||
        Math.abs(data.missingCellPercentage - 100 * data.missingCellCount / data.totalCellCount) > 0.005001 ||
        !Array.isArray(data.missingByColumn) || data.missingByColumn.length !== data.columnCount) return fail();
    const rowCount = data.rowCount;
    const names = new Set<string>();
    const missingByColumn = data.missingByColumn.map((item: unknown): ColumnMissingValues => {
        if (typeof item !== 'object' || item === null) return fail();
        const column = item as Record<string, unknown>;
        if (typeof column.columnName !== 'string' || !column.columnName.trim() || names.has(column.columnName) ||
            !count(column.missingCellCount) || column.missingCellCount > rowCount) return fail();
        names.add(column.columnName);
        return { columnName: column.columnName, missingCellCount: column.missingCellCount };
    });
    if (missingByColumn.reduce((sum, column) => sum + column.missingCellCount, 0) !== data.missingCellCount) return fail();
    return { rowCount: data.rowCount, columnCount: data.columnCount, totalCellCount: data.totalCellCount,
        missingCellCount: data.missingCellCount, missingCellPercentage: data.missingCellPercentage,
        duplicateRowCount: data.duplicateRowCount, missingByColumn };
}
