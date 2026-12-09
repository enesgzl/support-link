import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { addComment } from '../api/ticketsApi';
import type { TicketCommentDto, TicketDto } from '../api/types';
import { formatDateTime } from '../utils/format';

const MAX_COMMENT_LENGTH = 4000;

interface TicketConversationProps {
    ticket: TicketDto;
    comments: TicketCommentDto[];
    currentUserId: string | undefined;
    // Destek ekibi iç not ekleyebilir; müşteri bu seçeneği hiç görmez
    isStaff: boolean;
    // Yorum eklendikten sonra bilet ve yazışma yeniden yüklenir (durum da değişebilir)
    onCommentAdded: () => Promise<void>;
}

// Bilet yazışması: liste + yorum formu (panel ve müşteri portalı ortak kullanır)
export function TicketConversation({ ticket, comments, currentUserId, isStaff, onCommentAdded }: TicketConversationProps) {
    const [body, setBody] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState('');

    const isClosed = ticket.status === 'Closed';
    const internal = isStaff && isInternal;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!body.trim()) return;
        setError('');
        setPosting(true);
        try {
            await addComment(ticket.id, { body, isInternal: internal });
            setBody('');
            setIsInternal(false);
            await onCommentAdded();
        } catch (err) {
            setError(getErrorMessage(err, 'Yorum gönderilemedi.'));
        } finally {
            setPosting(false);
        }
    };

    return (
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
                        <CommentItem key={c.id} comment={c} isOwn={c.authorUserId === currentUserId} />
                    ))}
                </ul>
            )}

            {isClosed ? (
                <div className="alert alert-info">Bu talep kapatıldı; yeni yorum eklenemez.</div>
            ) : (
                <form onSubmit={handleSubmit} className="comment-form">
                    {error && <div className="alert alert-error" role="alert">{error}</div>}
                    <label className="input-label" htmlFor="commentBody">{internal ? 'İç not' : 'Yanıtınız'}</label>
                    <textarea id="commentBody" className={`textarea-field${internal ? ' textarea-internal' : ''}`}
                        rows={4} maxLength={MAX_COMMENT_LENGTH} value={body}
                        placeholder={internal ? 'Yalnızca destek ekibinin göreceği not...' : 'Mesajınızı yazın...'}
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
                            {posting ? 'Gönderiliyor...' : internal ? 'Not Ekle' : 'Gönder'}
                        </button>
                    </div>
                </form>
            )}
        </div>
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
