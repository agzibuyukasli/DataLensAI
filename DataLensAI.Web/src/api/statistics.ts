import { createApiClient } from './client';
import { decodeStatisticalAnalysisResponse } from './statistics-response';

const api = createApiClient(import.meta.env.VITE_API_BASE_URL);

export function analyzeStatistics(file: File, signal?: AbortSignal) {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.postForm('api/statistics/analyze', form, decodeStatisticalAnalysisResponse,
        { signal, timeoutMs: 60000, expectedStatus: 200 });
}
