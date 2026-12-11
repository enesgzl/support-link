import { useOutletContext } from 'react-router-dom';
import type { TicketSummaryDto } from '../api/types';

export interface PanelContext {
    // Kart ve kenar çubuğu sayıları; henüz yüklenmediyse null
    summary: TicketSummaryDto | null;
    refreshSummary: () => void;
}

// Panel sayfaları sayıları AppLayout'tan alır; kenar çubuğu ile kartlar aynı veriyi gösterir
export function usePanelContext(): PanelContext {
    return useOutletContext<PanelContext>();
}
