import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

export function usePathname() { return useLocation().pathname; }

export function useSearchParams() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}
