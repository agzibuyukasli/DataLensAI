import { createApiClient } from './client';
import { decodeQualityAnalysisResponse } from './quality-response';

const api = createApiClient(import.meta.env.VITE_API_BASE_URL);

export function analyzeQuality(file: File, signal?: AbortSignal) {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.postForm('api/quality/analyze', form, decodeQualityAnalysisResponse,
        { signal, timeoutMs: 60000, expectedStatus: 200 });
}
