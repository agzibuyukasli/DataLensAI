import { createApiClient } from './client';
import { decodeAnomalyDetectionResponse, decodeAnomalyErrorCode } from './anomaly-response';

const api = createApiClient(import.meta.env.VITE_API_BASE_URL);

export function detectAnomalies(file: File, columnName: string, signal?: AbortSignal) {
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('columnName', columnName.trim());
    return api.postForm('api/anomalies/detect', form, decodeAnomalyDetectionResponse,
        { signal, timeoutMs: 60000, expectedStatus: 200, decodeErrorCode: decodeAnomalyErrorCode });
}
