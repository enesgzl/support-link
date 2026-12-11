import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { getTicketSummary } from '../api/ticketsApi';
import type { TicketSummaryDto } from '../api/types';
import type { PanelContext } from '../hooks/usePanelContext';
import { Sidebar } from './Sidebar';

// Yönetim panelinin ortak iskeleti: kenar çubuğu + sayfa
export function AppLayout() {
    const { pathname } = useLocation();
    const [summary, setSummary] = useState<TicketSummaryDto | null>(null);
    const [version, setVersion] = useState(0);

    const refreshSummary = useCallback(() => setVersion((v) => v + 1), []);

    // Sayfa değişince ve listede bir işlem yapılınca sayılar tazelenir
    useEffect(() => {
        let cancelled = false;
        getTicketSummary()
            .then((s) => { if (!cancelled) setSummary(s); })
            .catch(() => { /* Sayılar gösterilmez; sayfalar kendi hatasını gösterir */ });
        return () => { cancelled = true; };
    }, [pathname, version]);

    const context: PanelContext = { summary, refreshSummary };

    return (
        <div className="panel">
            <Sidebar activeTicketCount={summary ? summary.open + summary.inProgress : null} />
            <main className="panel-main">
                <div className="dashboard-container">
                    <Outlet context={context} />
                </div>
            </main>
        </div>
    );
}
