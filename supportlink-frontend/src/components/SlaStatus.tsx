import type { TicketDto } from '../api/types';
import { formatDateTime } from '../utils/format';

// Biletin SLA durumu: tamamlandı / aşıldı / son tarih
export function SlaStatus({ ticket }: { ticket: TicketDto }) {
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
        return <span className="text-success">Tamamlandı<span className="cell-meta">{formatDateTime(ticket.resolvedAt)}</span></span>;
    }
    if (ticket.isSlaBreached) {
        return <span className="badge sla-breached">SLA aşıldı</span>;
    }
    return <span className="cell-meta">Son: {formatDateTime(ticket.slaDeadline)}</span>;
}
