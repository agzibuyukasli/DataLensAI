export type ApiErrorKind = 'configuration' | 'http' | 'network' | 'timeout' | 'cancelled' | 'invalid-response';

export class ApiError extends Error {
    readonly kind: ApiErrorKind;
    readonly status?: number;
    readonly code?: string;

    constructor(kind: ApiErrorKind, message: string, status?: number, code?: string) {
        super(message);
        this.name = 'ApiError';
        this.kind = kind;
        this.status = status;
        this.code = code;
    }
}

export interface ApiRequestOptions {
    signal?: AbortSignal;
    timeoutMs?: number;
    expectedStatus?: number;
    decodeErrorCode?: (value: unknown, status: number) => string | undefined;
}

export function createApiClient(baseUrl: string | undefined, fetcher: typeof fetch = globalThis.fetch) {
    async function request<T>(method: 'GET' | 'POST', path: string, body: FormData | undefined,
        decode: (value: unknown) => T, options: ApiRequestOptions = {}): Promise<T> {
            let url: URL;
            try {
                if (!baseUrl?.trim()) throw new Error();
                const base = new URL(baseUrl.trim());
                if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash)
                    throw new Error();
                if (path.startsWith('//') || /^[a-z][a-z\d+.-]*:/i.test(path)) throw new Error();
                base.pathname = base.pathname.replace(/\/$/, '') + '/';
                url = new URL(path.replace(/^\//, ''), base);
                if (url.origin !== base.origin) throw new Error();
            } catch {
                throw new ApiError('configuration', 'API bağlantı adresi yapılandırılmamış veya geçersiz.');
            }

            const controller = new AbortController();
            const cancel = () => controller.abort();
            if (options.signal?.aborted) cancel();
            else options.signal?.addEventListener('abort', cancel, { once: true });
            let timedOut = false;
            const timer = setTimeout(() => { timedOut = true; controller.abort(); }, options.timeoutMs ?? 8000);

            try {
                const response = await fetcher(url, {
                    method,
                    body,
                    headers: { Accept: 'application/json' },
                    credentials: 'omit',
                    cache: 'no-store',
                    signal: controller.signal
                });
                if (!response.ok) {
                    let code: string | undefined;
                    if (options.decodeErrorCode && /\bapplication\/(?:[\w.-]+\+)?json\b/i.test(response.headers.get('content-type') ?? '')) {
                        try { code = options.decodeErrorCode(await response.json(), response.status); }
                        catch (error) { if (controller.signal.aborted) throw error; }
                    }
                    // Optional decoders return safe codes, never raw error bodies/messages.
                    throw new ApiError('http', `API isteği başarısız oldu (HTTP ${response.status}).`, response.status, code);
                }
                if (options.expectedStatus !== undefined && response.status !== options.expectedStatus)
                    throw new ApiError('invalid-response', 'API beklenen HTTP durumunu döndürmedi.', response.status);
                if (!/\bapplication\/(?:[\w.-]+\+)?json\b/i.test(response.headers.get('content-type') ?? ''))
                    throw new ApiError('invalid-response', 'API beklenen JSON yanıtını döndürmedi.');
                let payload: unknown;
                try { payload = await response.json(); }
                catch (error) {
                    if (controller.signal.aborted) throw error;
                    throw new ApiError('invalid-response', 'API yanıtı okunamadı.');
                }
                try { return decode(payload); }
                catch { throw new ApiError('invalid-response', 'API yanıtı beklenen biçimde değil.'); }
            } catch (error) {
                if (error instanceof ApiError) throw error;
                if (options.signal?.aborted)
                    throw new ApiError('cancelled', 'İstek iptal edildi.');
                if (timedOut)
                    throw new ApiError('timeout', 'API yanıtı zaman aşımına uğradı. Lütfen yeniden deneyin.');
                throw new ApiError('network', 'API’ye ulaşılamadı. API’nin çalıştığını ve bağlantı ayarlarını kontrol edin.');
            } finally {
                clearTimeout(timer);
                options.signal?.removeEventListener('abort', cancel);
            }
    }

    return {
        get<T>(path: string, decode: (value: unknown) => T, options: ApiRequestOptions = {}) {
            return request('GET', path, undefined, decode, options);
        },
        postForm<T>(path: string, body: FormData, decode: (value: unknown) => T, options: ApiRequestOptions = {}) {
            // Do not set Content-Type: the browser supplies the multipart boundary.
            return request('POST', path, body, decode, options);
        }
    };
}
