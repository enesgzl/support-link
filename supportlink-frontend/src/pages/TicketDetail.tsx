import { useCallback, useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import {
    addComment, assignTicket, deleteTicket, getComments, getTicket, updateTicketStatus,
} from '../api/ticketsApi';
import {
    priorityLabels, roleLabels, statuses, statusLabels,
    type AssigneeDto, type TicketCommentDto, type TicketDto, type TicketStatus,
} from '../api/types';
import { getAssignees } from '../api/usersApi';
import { useAuth } from '../auth/useAuth';
import { SlaStatus } from '../components/SlaStatus';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

const MAX_COMMENT_LENGTH = 4000;

export default function TicketDetail() {
    const { id = '' } = useParams();
    const navigate = useNavigate();
    const { session, isAdmin, isStaff } = useAuth();

    const [ticket, setTicket] = useState<TicketDto | null>(null);
    const [comments, setComments] = useState<TicketCommentDto[]>([]);
    const [assignees, setAssignees] = useState<AssigneeDto[]>([]);
    // Hangi bilet için yükleme tamamlandı (id değişince yeniden "yükleniyor" olur)
    const [loadedId, setLoadedId] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const loading = loadedId !== id;

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [busy, setBusy] = useState(false);

    const [body, setBody] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [posting, setPosting] = useState(false);

    // Bilet + yazışma birlikte yüklenir (yorum sonrası durum da değişebildiği için)
    const load = useCallback(async () => {
        const [t, c] = await Promise.all([getTicket(id), getComments(id)]);
        setTicket(t);
        setComments(c);
    }, [id]);

    useEffect(() => {
        let cancelled = false;
        Promise.all([getTicket(id), getComments(id)])
            .then(([t, c]) => {
                if (cancelled) return;
                setTicket(t);
                setComments(c);
                setNotFound(false);
                setLoadedId(id);
            })
            .catch((err) => {
                if (cancelled) return;
                if (axios.isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 400)) {
                    setNotFound(true);
                } else {
                    setError(getErrorMessage(err, 'Talep yüklenemedi.'));
                }
                setLoadedId(id);
            });
        return () => { cancelled = true; };
    }, [id]);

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
            await load();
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

    const handleComment = async (e: FormEvent) => {
        e.preventDefault();
        if (!body.trim()) return;
        setError(''); setSuccess('');
        setPosting(true);
        try {
            await addComment(id, { body, isInternal: isStaff && isInternal });
            setBody('');
            setIsInternal(false);
            await load();
        } catch (err) {
            setError(getErrorMessage(err, 'Yorum gönderilemedi.'));
        } finally {
            setPosting(false);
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
                {error && <div className="alert alert-error" role="alert">{error}</div>}
                <Link to={paths.panelTickets} className="btn-secondary btn-inline">← Taleplere dön</Link>
            </div>
        );
    }

    const isClosed = ticket.status === 'Closed';
    const isOwnTicket = ticket.createdByUserId === session?.userId;
    const assigneeName = assignees.find((a) => a.id === ticket.assignedToUserId)?.username;

    return (
        <>
            <Link to={paths.panelTickets} className="back-link">← Taleplere dön</Link>

            <div className="page-header">
                <div>
                    <h2 className="page-title">{ticket.title}</h2>
                    <div className="page-meta">
                        <span className={`badge priority-${ticket.priority}`}>{priorityLabels[ticket.priority]}</span>
                        <span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span>
                        <span className="text-muted">
                            {isOwnTicket ? 'Sizin talebiniz' : 'Müşteri talebi'} · {formatDateTime(ticket.createdAt)}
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

                    <div className="card">
                        <h3 className="card-title">Yazışma</h3>
                        <p className="card-subtitle">
                            {isStaff ? 'İç notları yalnızca destek ekibi görür.' : 'Destek ekibiyle bu talep üzerinden yazışabilirsiniz.'}
                        </p>

                        {comments.length === 0 ? (
                            <p className="text-muted comment-empty">Henüz yazışma yok.</p>
                        ) : (
                            <ul className="comment-list">
                                {comments.map((c) => (
                                    <CommentItem key={c.id} comment={c} isOwn={c.authorUserId === session?.userId} />
                                ))}
                            </ul>
                        )}

                        {isClosed ? (
                            <div className="alert alert-info">Bu talep kapatıldı; yeni yorum eklenemez.</div>
                        ) : (
                            <form onSubmit={handleComment} className="comment-form">
                                <label className="input-label" htmlFor="commentBody">
                                    {isStaff && isInternal ? 'İç not' : 'Yanıtınız'}
                                </label>
                                <textarea id="commentBody" className={`textarea-field${isInternal ? ' textarea-internal' : ''}`}
                                    rows={4} maxLength={MAX_COMMENT_LENGTH} value={body}
                                    placeholder={isInternal ? 'Yalnızca destek ekibinin göreceği not...' : 'Mesajınızı yazın...'}
                                    onChange={(e) => setBody(e.target.value)} required />
                                {!isStaff && ticket.status === 'Resolved' && (
                                    <span className="input-hint">Bu talep çözüldü olarak işaretlendi. Yazarsanız talep yeniden işleme alınır.</span>
                                )}
                                <div className="comment-form-actions">
                                    {isStaff ? (
                                        <label className="checkbox-row">
                                            <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                                            İç not olarak ekle (müşteri göremez)
                                        </label>
                                    ) : <span />}
                                    <button type="submit" className="btn-primary btn-auto" disabled={posting || !body.trim()}>
                                        {posting ? 'Gönderiliyor...' : isInternal ? 'Not Ekle' : 'Gönder'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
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
                                <span>{ticket.assignedToUserId ? (assigneeName ?? 'Destek ekibi') : 'Henüz atanmadı'}</span>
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

function CommentItem({ comment, isOwn }: { comment: TicketCommentDto; isOwn: boolean }) {
    const fromStaff = comment.authorRole !== 'Customer';
    const classes = ['comment', comment.isInternal && 'comment-internal', isOwn && 'comment-own'].filter(Boolean).join(' ');

    return (
        <li className={classes}>
            <div className="comment-head">
                <span className="comment-author">{isOwn ? 'Siz' : comment.authorUsername}</span>
                {fromStaff && <span className="badge role-Agent">Destek Ekibi</span>}
                {comment.isInternal && <span className="badge badge-internal">İç not</span>}
                <span className="comment-date">{formatDateTime(comment.createdAt)}</span>
            </div>
            <p className="comment-body">{comment.body}</p>
        </li>
    );
}
