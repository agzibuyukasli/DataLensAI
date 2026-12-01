import { createApiClient } from './client';
import { decodeDatasetResponse } from './dataset-response';

const api = createApiClient(import.meta.env.VITE_API_BASE_URL);

export function uploadDataset(file: File, signal?: AbortSignal) {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.postForm('api/datasets/upload', form, decodeDatasetResponse,
        { signal, timeoutMs: 60000, expectedStatus: 201 });
}
