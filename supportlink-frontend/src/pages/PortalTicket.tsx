import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { resolveTicket } from '../api/ticketsApi';
import { priorityLabels, ticketRef } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { SkeletonBlock } from '../components/Skeleton';
import { TicketConversation } from '../components/TicketConversation';
import { StatusPill } from '../components/portal/StatusPill';
import { TicketStages } from '../components/portal/TicketStages';
import { usePortalCompany } from '../hooks/usePortalCompany';
import { useTicketWithComments } from '../hooks/useTicketWithComments';
import { useToast } from '../hooks/useToast';
import { paths } from '../routes';
import { formatDateTime, formatRelative } from '../utils/format';

// Müşteri portalı: talep detayı, aşamalar ve sohbet
export default function PortalTicket() {
    const { id = '' } = useParams();
    const company = usePortalCompany();
    const { session } = useAuth();
    const toast = useToast();
    const { ticket, comments, loading, notFound, loadError, reload } = useTicketWithComments(id);
    const [resolving, setResolving] = useState(false);
    const [resolveError, setResolveError] = useState('');
    const backTo = paths.portal(company.code);

    if (loading) {
        return (
            <div className="pt" aria-busy="true">
                <span className="sr-only">Talep yükleniyor...</span>
                <SkeletonBlock height={28} />
                <SkeletonBlock height={64} />
                <SkeletonBlock height={260} />
            </div>
        );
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

    const isActive = ticket.status === 'Open' || ticket.status === 'InProgress';

    const handleResolve = async () => {
        setResolveError('');
        setResolving(true);
        try {
            await resolveTicket(ticket.id);
            toast.show('Talep çözüldü olarak işaretlendi.');
            await reload();
        } catch (err) {
            setResolveError(getErrorMessage(err, 'Talep güncellenemedi.'));
        } finally {
            setResolving(false);
        }
    };

    return (
        <div className="pt">
            <Link to={backTo} className="back-link">← Taleplerime dön</Link>

            <header className="pt-head">
                <span className="pt-ref">{ticketRef(ticket.number)}</span>
                <h2 className="pt-title">{ticket.title}</h2>
                <div className="pt-meta">
                    <StatusPill status={ticket.status} />
                    <span>Açıldı {formatRelative(ticket.createdAt)}</span>
                </div>
            </header>

            <TicketStages status={ticket.status} />

            <div className="pt-grid">
                <TicketConversation ticket={ticket} comments={comments} currentUserId={session?.userId}
                    isStaff={false} onCommentAdded={reload} variant="chat" />

                <aside className="pt-side">
                    <div className="pt-box">
                        {isActive ? (
                            <>
                                <h3 className="pt-box-title">Sorununuz çözüldü mü?</h3>
                                <p className="pt-box-text">Çözüldüyse talebi kapatabilirsiniz. Sonradan yazarsanız talep yeniden açılır.</p>
                                {resolveError && <div className="alert alert-error" role="alert">{resolveError}</div>}
                                <button type="button" className="lp-btn lp-btn-outline pt-resolve" onClick={handleResolve} disabled={resolving}>
                                    {resolving ? 'İşaretleniyor...' : 'Sorunum çözüldü'}
                                </button>
                            </>
                        ) : ticket.status === 'Resolved' ? (
                            <>
                                <h3 className="pt-box-title">Talep çözüldü</h3>
                                <p className="pt-box-text">Destek ekibi talebi kapattığında aşama çubuğunda görünür.</p>
                            </>
                        ) : (
                            <>
                                <h3 className="pt-box-title">Talep kapatıldı</h3>
                                <p className="pt-box-text">Yeni bir sorun için yeni talep oluşturun.</p>
                                <Link to={paths.portalNewTicket(company.code)} className="lp-btn lp-btn-outline pt-resolve">Yeni talep oluştur</Link>
                            </>
                        )}
                    </div>

                    <dl className="pt-facts">
                        <div>
                            <dt>İlgilenen</dt>
                            <dd>{ticket.assignedToUsername ?? 'Henüz atanmadı'}</dd>
                        </div>
                        <div>
                            <dt>Aciliyet</dt>
                            <dd>{priorityLabels[ticket.priority]}</dd>
                        </div>
                        <div>
                            <dt>Açıldı</dt>
                            <dd>{formatDateTime(ticket.createdAt)}</dd>
                        </div>
                        <div>
                            <dt>Son hareket</dt>
                            <dd>{formatDateTime(ticket.lastActivityAt)}</dd>
                        </div>
                        {ticket.resolvedAt && (
                            <div>
                                <dt>Çözüldü</dt>
                                <dd>{formatDateTime(ticket.resolvedAt)}</dd>
                            </div>
                        )}
                    </dl>
                </aside>
            </div>
        </div>
    );
}
