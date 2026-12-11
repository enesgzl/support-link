import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { assignTicket, deleteTicket, updateTicketStatus } from '../api/ticketsApi';
import { priorityLabels, statuses, statusLabels, ticketRef, type TicketDto, type TicketStatus } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { AssigneeSelect } from '../components/AssigneeSelect';
import { Dialog } from '../components/Dialog';
import { SkeletonBlock } from '../components/Skeleton';
import { SlaStatus } from '../components/SlaStatus';
import { TicketConversation } from '../components/TicketConversation';
import { StatusPill } from '../components/portal/StatusPill';
import { useAssignees } from '../hooks/useAssignees';
import { usePanelContext } from '../hooks/usePanelContext';
import { useTicketWithComments } from '../hooks/useTicketWithComments';
import { useToast } from '../hooks/useToast';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

// Panel: talep detayı. Solda yazışma, sağda durum/atama işlemleri.
export default function TicketDetail() {
    const { id = '' } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useToast();
    const { session, isAdmin, isStaff } = useAuth();
    const { refreshSummary } = usePanelContext();
    const { ticket, comments, loading, notFound, reload } = useTicketWithComments(id);
    const assignees = useAssignees();

    const [busy, setBusy] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    // Listeden gelindiyse aynı filtrelerle geri dönülür (Tickets.tsx bu bilgiyi linke ekler)
    const listSearch = (location.state as { listSearch?: string } | null)?.listSearch ?? '';
    const backTo = paths.panelTickets + listSearch;

    const refresh = async () => {
        refreshSummary();
        await reload();
    };

    const runAction = async (action: () => Promise<unknown>, message: string) => {
        setBusy(true);
        try {
            await action();
            toast.show(message);
            await refresh();
        } catch (err) {
            toast.show(getErrorMessage(err, 'İşlem başarısız oldu.'), 'error');
        } finally {
            setBusy(false);
        }
    };

    const handleStatus = (status: TicketStatus) =>
        void runAction(() => updateTicketStatus(id, status), `Durum "${statusLabels[status]}" oldu.`);

    const handleAssign = (userId: string) => {
        const name = assignees.find((a) => a.id === userId)?.username ?? '';
        void runAction(() => assignTicket(id, userId || null),
            userId ? `Talep ${name} kullanıcısına atandı.` : 'Atama kaldırıldı.');
    };

    const handleDeleted = () => {
        toast.show('Talep silindi.');
        navigate(backTo, { replace: true });
    };

    const backLink = <Link to={backTo} className="back-link">← Taleplere dön</Link>;

    if (loading) {
        return (
            <div aria-busy="true">
                {backLink}
                <span className="sr-only">Talep yükleniyor...</span>
                <SkeletonBlock height={56} />
                <div className="detail-grid">
                    <SkeletonBlock height={360} />
                    <SkeletonBlock height={260} />
                </div>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="card empty-state">
                <h1 className="card-title">{notFound ? 'Talep bulunamadı' : 'Talep yüklenemedi'}</h1>
                <p className="text-muted">
                    {notFound
                        ? 'Talep silinmiş olabilir ya da görüntüleme yetkiniz olmayabilir.'
                        : 'Bağlantınızı kontrol edip sayfayı yenileyin.'}
                </p>
                <Link to={backTo} className="btn-secondary btn-inline">← Taleplere dön</Link>
            </div>
        );
    }

    return (
        <>
            {backLink}

            <div className="page-header">
                <h1 className="page-title"><span className="ticket-ref">{ticketRef(ticket.number)}</span>{ticket.title}</h1>
                <div className="page-meta">
                    <StatusPill status={ticket.status} />
                    <span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span>
                    {ticket.isSlaBreached && <SlaStatus ticket={ticket} />}
                </div>
            </div>

            <div className="detail-grid">
                <TicketConversation key={ticket.id} ticket={ticket} comments={comments} currentUserId={session?.userId}
                    isStaff={isStaff} onCommentAdded={refresh} />

                <aside className="detail-side" aria-label="Talep işlemleri">
                    <div className="card detail-controls">
                        <div>
                            <span className="input-label">Durum</span>
                            <select className="select-field select-sm" aria-label="Durum" value={ticket.status} disabled={busy}
                                onChange={(e) => handleStatus(e.target.value as TicketStatus)}>
                                {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                            </select>
                        </div>
                        <div>
                            <span className="input-label">Sorumlu</span>
                            <AssigneeSelect ticket={ticket} assignees={assignees} disabled={busy} label="Sorumlu"
                                onChange={handleAssign} />
                        </div>
                    </div>

                    <div className="card detail-info">
                        <dl className="detail-list">
                            <dt>SLA</dt>
                            <dd><SlaStatus ticket={ticket} /></dd>
                            <dt>Açan</dt>
                            <dd>{ticket.createdByUserId === session?.userId ? 'Siz' : ticket.createdByUsername ?? '—'}</dd>
                            <dt>Oluşturulma</dt>
                            <dd>{formatDateTime(ticket.createdAt)}</dd>
                            <dt>Son hareket</dt>
                            <dd>{formatDateTime(ticket.lastActivityAt)}</dd>
                        </dl>

                        {isAdmin && (
                            <button type="button" className="btn-danger btn-sm detail-delete" onClick={() => setDeleteOpen(true)}>
                                Talebi sil
                            </button>
                        )}
                    </div>
                </aside>
            </div>

            <Dialog open={deleteOpen} title={`${ticketRef(ticket.number)} silinsin mi?`} onClose={() => setDeleteOpen(false)}>
                <DeleteTicketBody ticket={ticket} onDeleted={handleDeleted} onClose={() => setDeleteOpen(false)} />
            </Dialog>
        </>
    );
}

function DeleteTicketBody({ ticket, onDeleted, onClose }: {
    ticket: TicketDto;
    onDeleted: () => void;
    onClose: () => void;
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const handleDelete = async () => {
        setError('');
        setBusy(true);
        try {
            await deleteTicket(ticket.id);
            onDeleted();
        } catch (err) {
            setError(getErrorMessage(err, 'Talep silinemedi.'));
            setBusy(false);
        }
    };

    return (
        <>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <p className="dialog-text">
                “{ticket.title}” talebi ve yazışması silinir; talebi açan kişi de artık göremez. Bu işlem panelden geri alınamaz.
            </p>
            <div className="dialog-actions">
                <button type="button" className="btn-secondary btn-auto" onClick={onClose}>Vazgeç</button>
                <button type="button" className="btn-danger btn-auto" disabled={busy} onClick={handleDelete}>
                    {busy ? 'Siliniyor...' : 'Talebi sil'}
                </button>
            </div>
        </>
    );
}
