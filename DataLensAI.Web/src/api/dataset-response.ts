export interface DatasetResponse {
    id: number;
    fileName: string;
    rowCount: number;
    columnCount: number;
    uploadedAt: string;
    status: 'Uploaded';
}

export function decodeDatasetResponse(value: unknown): DatasetResponse {
    if (typeof value !== 'object' || value === null) throw new Error('Invalid dataset metadata');
    const data = value as Record<string, unknown>;
    const positiveInteger = (number: unknown): number is number =>
        typeof number === 'number' && Number.isSafeInteger(number) && number > 0;
    if (!positiveInteger(data.id) || !positiveInteger(data.rowCount) || !positiveInteger(data.columnCount) ||
        typeof data.fileName !== 'string' || !data.fileName.trim() || data.fileName.length > 255 ||
        typeof data.uploadedAt !== 'string' || !data.uploadedAt.endsWith('Z') ||
        !Number.isFinite(Date.parse(data.uploadedAt)) || data.status !== 'Uploaded')
        throw new Error('Invalid dataset metadata');
    return { id: data.id, fileName: data.fileName, rowCount: data.rowCount,
        columnCount: data.columnCount, uploadedAt: data.uploadedAt, status: 'Uploaded' };
}
