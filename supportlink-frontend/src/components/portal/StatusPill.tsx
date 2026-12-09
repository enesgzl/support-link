import { statusLabels, type TicketStatus } from '../../api/types';

// Renkli nokta + durum adı (rozetten daha sakin; listede ve başlıkta kullanılır)
export function StatusPill({ status }: { status: TicketStatus }) {
    return (
        <span className={`pill pill-${status}`}>
            <span className="pill-dot" aria-hidden="true" />
            {statusLabels[status]}
        </span>
    );
}
