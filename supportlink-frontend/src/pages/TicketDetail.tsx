import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { assignTicket, deleteTicket, updateTicketStatus } from '../api/ticketsApi';
import {
    priorityLabels, roleLabels, statuses, statusLabels,
    type AssigneeDto, type TicketStatus,
    ticketRef,
} from '../api/types';
import { getAssignees } from '../api/usersApi';
import { useAuth } from '../auth/useAuth';
import { SlaStatus } from '../components/SlaStatus';
import { TicketConversation } from '../components/TicketConversation';
import { useTicketWithComments } from '../hooks/useTicketWithComments';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

// Panel: bilet detayı (destek ekibi için durum/atama kontrolleriyle)
export default function TicketDetail() {
    const { id = '' } = useParams();
    const navigate = useNavigate();
    const { session, isAdmin, isStaff } = useAuth();
    const { ticket, comments, loading, notFound, loadError, reload } = useTicketWithComments(id);

    const [assignees, setAssignees] = useState<AssigneeDto[]>([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [busy, setBusy] = useState(false);

    // Destek ekibi: atama listesi
    useEffect(() => {
        if (!isStaff) return;
        let cancelled = false;
        getAssignees()
            .then((result) => { if (!cancelled) setAssignees(result); })
            .catch(() => { /* Atama listesi boş kalır */ });
        return () => { cancelled = true; };
    }, [isStaff]);

    const runAction = async (action: () => Promise<unknown>, successMessage: string) => {
        setError(''); setSuccess('');
        setBusy(true);
        try {
            await action();
            setSuccess(successMessage);
            await reload();
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem başarısız oldu.'));
        } finally {
            setBusy(false);
        }
    };

    const handleStatusChange = (status: TicketStatus) =>
        runAction(() => updateTicketStatus(id, status), `Durum "${statusLabels[status]}" olarak güncellendi.`);

    const handleAssign = (userId: string) => {
        const name = assignees.find((a) => a.id === userId)?.username ?? '';
        void runAction(() => assignTicket(id, userId || null), userId ? `Talep ${name} kullanıcısına atandı.` : 'Atama kaldırıldı.');
    };

    const handleDelete = async () => {
        if (!ticket || !window.confirm(`"${ticket.title}" talebi silinsin mi?`)) return;
        setError(''); setBusy(true);
        try {
            await deleteTicket(id);
            navigate(paths.panelTickets, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, 'Talep silinemedi.'));
            setBusy(false);
        }
    };

    if (loading) {
        return <p className="text-muted">Yükleniyor...</p>;
    }

    if (notFound || !ticket) {
        return (
            <div className="card empty-state">
                <h3 className="card-title">Talep bulunamadı</h3>
                <p className="text-muted">Talep silinmiş olabilir ya da görüntüleme yetkiniz olmayabilir.</p>
                {loadError && <div className="alert alert-error" role="alert">{loadError}</div>}
                <Link to={paths.panelTickets} className="btn-secondary btn-inline">← Taleplere dön</Link>
            </div>
        );
    }

    const isOwnTicket = ticket.createdByUserId === session?.userId;

    return (
        <>
            <Link to={paths.panelTickets} className="back-link">← Taleplere dön</Link>

            <div className="page-header">
                <div>
                    <h2 className="page-title"><span className="ticket-ref">{ticketRef(ticket.number)}</span>{ticket.title}</h2>
                    <div className="page-meta">
                        <span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span>
                        <span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span>
                        <span className="text-muted">
                            {isOwnTicket ? 'Sizin talebiniz' : `${ticket.createdByUsername ?? 'Müşteri'} açtı`}, {formatDateTime(ticket.createdAt)}
                        </span>
                    </div>
                </div>
            </div>

            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {success && <div className="alert alert-success" role="status">{success}</div>}

            <div className="detail-grid">
                {/* SOL: açıklama + yazışma */}
                <div className="detail-main">
                    <div className="card">
                        <h3 className="card-title">Açıklama</h3>
                        <p className="ticket-description">{ticket.description}</p>
                    </div>

                    <TicketConversation ticket={ticket} comments={comments} currentUserId={session?.userId}
                        isStaff={isStaff} onCommentAdded={reload} />
                </div>

                {/* SAĞ: talep bilgileri ve işlemler */}
                <div className="card detail-side">
                    <h3 className="card-title">Talep Bilgileri</h3>
                    <dl className="detail-list">
                        <dt>Durum</dt>
                        <dd>
                            {isStaff ? (
                                <select className="select-field select-sm" aria-label="Durumu değiştir"
                                    value={ticket.status} disabled={busy}
                                    onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}>
                                    {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                                </select>
                            ) : (
                                <span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span>
                            )}
                        </dd>

                        <dt>Öncelik</dt>
                        <dd><span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span></dd>

                        <dt>Talebi açan</dt>
                        <dd>{ticket.createdByUsername ?? '—'}</dd>

                        <dt>SLA</dt>
                        <dd><SlaStatus ticket={ticket} /></dd>

                        <dt>Oluşturulma</dt>
                        <dd>{formatDateTime(ticket.createdAt)}</dd>

                        <dt>Son güncelleme</dt>
                        <dd>{formatDateTime(ticket.updatedAt)}</dd>

                        <dt>Atanan</dt>
                        <dd>
                            {isStaff ? (
                                <select className="select-field select-sm" aria-label="Talebi ata"
                                    value={ticket.assignedToUserId ?? ''} disabled={busy}
                                    onChange={(e) => handleAssign(e.target.value)}>
                                    <option value="">— Atanmamış —</option>
                                    {assignees.filter((u) => u.isActive || u.id === ticket.assignedToUserId).map((u) => (
                                        <option key={u.id} value={u.id}>{u.username} ({roleLabels[u.role]})</option>
                                    ))}
                                </select>
                            ) : (
                                <span>{ticket.assignedToUsername ?? 'Henüz atanmadı'}</span>
                            )}
                        </dd>
                    </dl>

                    {isAdmin && (
                        <button type="button" className="btn-danger btn-block" disabled={busy} onClick={handleDelete}>
                            Talebi Sil
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}
