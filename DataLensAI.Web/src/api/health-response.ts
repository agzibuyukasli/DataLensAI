export interface HealthResponse {
    status: 'ok';
    application: 'DataLens AI';
}

export function decodeHealthResponse(value: unknown): HealthResponse {
    if (typeof value !== 'object' || value === null ||
        !('status' in value) || value.status !== 'ok' ||
        !('application' in value) || value.application !== 'DataLens AI')
        throw new Error('Unexpected health response');
    return { status: 'ok', application: 'DataLens AI' };
}
