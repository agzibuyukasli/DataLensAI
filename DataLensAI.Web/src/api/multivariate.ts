import { createApiClient } from './client';
import { decodeMultivariateErrorCode, decodeMultivariateResponse } from './multivariate-response';
import { createPcaForm } from '../features/multivariate/multivariate-view';
const api = createApiClient(import.meta.env.VITE_API_BASE_URL);
export function detectMultivariate(file: File, columns: string[], threshold: number, signal?: AbortSignal) {
    return api.postForm('api/anomalies/multivariate', createPcaForm(file, columns, threshold), decodeMultivariateResponse,
        { signal, timeoutMs: 120000, expectedStatus: 200, decodeErrorCode: decodeMultivariateErrorCode });
}
