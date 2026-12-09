import { Link, useParams } from 'react-router-dom';
import { priorityLabels, statusLabels } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { TicketConversation } from '../components/TicketConversation';
import { usePortalCompany } from '../hooks/usePortalCompany';
import { useTicketWithComments } from '../hooks/useTicketWithComments';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

// Müşteri portalı: talep detayı ve yazışma (müşteri yalnızca okur ve yorum yazar)
export default function PortalTicket() {
    const { id = '' } = useParams();
    const company = usePortalCompany();
    const { session } = useAuth();
    const { ticket, comments, loading, notFound, loadError, reload } = useTicketWithComments(id);
    const backTo = paths.portal(company.code);

    if (loading) {
        return <p className="text-muted">Yükleniyor...</p>;
    }

    if (notFound || !ticket) {
        return (
            <div className="portal-notice">
                <h2 className="lp-h3">Talep bulunamadı</h2>
                <p>Bu talep silinmiş olabilir ya da başka bir hesaba ait olabilir.</p>
                {loadError && <div className="alert alert-error" role="alert">{loadError}</div>}
                <Link to={backTo} className="lp-btn lp-btn-outline">Taleplerime dön</Link>
            </div>
        );
    }

    return (
        <>
            <Link to={backTo} className="back-link">← Taleplerime dön</Link>

            <div className="page-header">
                <h2 className="page-title">{ticket.title}</h2>
                <div className="page-meta">
                    <span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span>
                    <span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span>
                </div>
            </div>

            <div className="detail-grid">
                <div className="detail-main">
                    <div className="card">
                        <h3 className="card-title">Açıklama</h3>
                        <p className="ticket-description">{ticket.description}</p>
                    </div>

                    <TicketConversation ticket={ticket} comments={comments} currentUserId={session?.userId}
                        isStaff={false} onCommentAdded={reload} />
                </div>

                <div className="card detail-side">
                    <h3 className="card-title">Talep bilgileri</h3>
                    <dl className="detail-list">
                        <dt>Durum</dt>
                        <dd><span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span></dd>

                        <dt>Öncelik</dt>
                        <dd><span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span></dd>

                        <dt>İlgilenen</dt>
                        <dd>{ticket.assignedToUsername ?? 'Henüz atanmadı'}</dd>

                        <dt>Açıldı</dt>
                        <dd>{formatDateTime(ticket.createdAt)}</dd>

                        <dt>Son güncelleme</dt>
                        <dd>{formatDateTime(ticket.updatedAt)}</dd>

                        {ticket.resolvedAt && (
                            <>
                                <dt>Çözüldü</dt>
                                <dd>{formatDateTime(ticket.resolvedAt)}</dd>
                            </>
                        )}
                    </dl>
                </div>
            </div>
        </>
    );
}
