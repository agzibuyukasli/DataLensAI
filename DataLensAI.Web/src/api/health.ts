import { createApiClient } from './client';
import { decodeHealthResponse, type HealthResponse } from './health-response';

const api = createApiClient(import.meta.env.VITE_API_BASE_URL);

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    return api.get('api/health', decodeHealthResponse, { signal });
}
