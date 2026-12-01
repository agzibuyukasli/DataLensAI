import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { ApiError } from '@/api/client';
import { getHealth } from '@/api/health';

type ConnectionState =
    | { status: 'loading' }
    | { status: 'connected' }
    | { status: 'error'; message: string };

export default function ApiConnectionStatus() {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<ConnectionState>({ status: 'loading' });

    useEffect(() => {
        const controller = new AbortController();
        let active = true;
        setState({ status: 'loading' });
        getHealth(controller.signal).then(
            () => { if (active) setState({ status: 'connected' }); },
            error => {
                if (active) setState({ status: 'error', message: error instanceof ApiError
                    ? error.message : 'API bağlantısı kontrol edilemedi. Lütfen yeniden deneyin.' });
            }
        );
        return () => { active = false; controller.abort(); };
    }, [attempt]);

    const loading = state.status === 'loading';
    const connected = state.status === 'connected';
    return (
        <section className="card mb-0" aria-labelledby="api-connection-heading" data-testid="api-connection-status">
            <div className="flex flex-column sm:flex-row sm:align-items-center justify-content-between gap-3">
                <div aria-live="polite" aria-busy={loading}>
                    <h5 id="api-connection-heading" className="mb-2">API bağlantısı</h5>
                    <div className="flex align-items-center gap-2">
                        <Tag severity={loading ? 'info' : connected ? 'success' : 'danger'}
                            icon={loading ? 'pi pi-spin pi-spinner' : connected ? 'pi pi-check-circle' : 'pi pi-exclamation-circle'}
                            value={loading ? 'Kontrol ediliyor' : connected ? 'Bağlı' : 'Bağlantı hatası'} />
                        {connected && <span className="text-600">DataLens AI API bağlantısı başarılı.</span>}
                    </div>
                    {state.status === 'error' && <p className="mb-0 text-600" role="alert">{state.message}</p>}
                </div>
                <Button label={state.status === 'error' ? 'Yeniden dene' : 'Bağlantıyı kontrol et'}
                    icon="pi pi-refresh" outlined loading={loading} disabled={loading}
                    onClick={() => setAttempt(value => value + 1)} />
            </div>
        </section>
    );
}
