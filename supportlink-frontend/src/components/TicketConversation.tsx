import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { addComment } from '../api/ticketsApi';
import { ticketLimits, type TicketCommentDto, type TicketDto } from '../api/types';
import { useToast } from '../hooks/useToast';
import { formatDateTime, formatRelative } from '../utils/format';

interface TicketConversationProps {
    ticket: TicketDto;
    comments: TicketCommentDto[];
    currentUserId: string | undefined;
    // Destek ekibi iç not ekleyebilir; müşteri bu seçeneği hiç görmez
    isStaff: boolean;
    // Yorum eklendikten sonra bilet ve yazışma yeniden yüklenir (durum da değişebilir)
    onCommentAdded: () => Promise<void>;
    // thread: panelin kart listesi, chat: portalın sohbet görünümü (müşteri sağda, destek solda)
    variant?: 'thread' | 'chat';
}

// Bilet yazışması: liste + yorum formu (panel ve müşteri portalı ortak kullanır)
export function TicketConversation({
    ticket, comments, currentUserId, isStaff, onCommentAdded, variant = 'thread',
}: TicketConversationProps) {
    const toast = useToast();
    const [body, setBody] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState('');

    const isClosed = ticket.status === 'Closed';
    const internal = isStaff && isInternal;
    const isChat = variant === 'chat';

    const send = async () => {
        if (!body.trim() || posting) return;
        setError('');
        setPosting(true);
        try {
            await addComment(ticket.id, { body, isInternal: internal });
            setBody('');
            setIsInternal(false);
            toast.show(internal ? 'İç not eklendi.' : 'Mesajınız gönderildi.');
            await onCommentAdded();
        } catch (err) {
            setError(getErrorMessage(err, 'Mesaj gönderilemedi.'));
        } finally {
            setPosting(false);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        void send();
    };

    // Ctrl/Cmd + Enter ile gönder
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            void send();
        }
    };

    const reopenHint = !isStaff && ticket.status === 'Resolved'
        ? 'Bu talep çözüldü olarak işaretlendi. Sorun sürüyorsa yazmanız yeterli; talep yeniden işleme alınır.'
        : null;

    const form = isClosed ? (
        <div className="alert alert-info">Bu talep kapatıldı; yeni mesaj eklenemez.</div>
    ) : (
        <form onSubmit={handleSubmit} className={isChat ? 'chat-composer' : 'comment-form'}>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {reopenHint && <p className="chat-hint">{reopenHint}</p>}
            <label className={isChat ? 'sr-only' : 'input-label'} htmlFor="commentBody">
                {internal ? 'İç not' : isChat ? 'Mesajınız' : 'Yanıtınız'}
            </label>
            <textarea id="commentBody" className={`textarea-field${internal ? ' textarea-internal' : ''}`}
                rows={isChat ? 3 : 4} maxLength={ticketLimits.commentMax} value={body}
                placeholder={internal ? 'Yalnızca destek ekibinin göreceği not...' : 'Mesajınızı yazın...'}
                onChange={(e) => setBody(e.target.value)} onKeyDown={handleKeyDown} required />
            <div className="comment-form-actions">
                {isStaff ? (
                    <label className="checkbox-row">
                        <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                        İç not olarak ekle (müşteri göremez)
                    </label>
                ) : (
                    <span className="chat-count" aria-live="off">
                        {body.length > ticketLimits.commentMax * 0.8 && `${body.length} / ${ticketLimits.commentMax}`}
                        <span className="chat-shortcut">Ctrl + Enter ile gönderebilirsiniz</span>
                    </span>
                )}
                <button type="submit" className="btn-primary btn-auto" disabled={posting || !body.trim()}>
                    {posting ? 'Gönderiliyor...' : internal ? 'Not ekle' : 'Gönder'}
                </button>
            </div>
        </form>
    );

    if (isChat) {
        return (
            <section className="chat" aria-labelledby="chatTitle">
                <h3 id="chatTitle" className="chat-title">Yazışma</h3>
                <ol className="chat-list">
                    {/* Talebin açıklaması sohbetin ilk mesajıdır */}
                    <ChatMessage own author="Siz" createdAt={ticket.createdAt} body={ticket.description} />
                    {comments.map((c) => {
                        const own = c.authorUserId === currentUserId;
                        return (
                            <ChatMessage key={c.id} own={own} createdAt={c.createdAt} body={c.body}
                                author={own ? 'Siz' : c.authorUsername} fromStaff={c.authorRole !== 'Customer'} />
                        );
                    })}
                </ol>
                {comments.length === 0 && !isClosed && (
                    <p className="chat-waiting">Destek ekibi talebinizi inceleyip buradan yanıt verecek.</p>
                )}
                {form}
            </section>
        );
    }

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

            {form}
        </div>
    );
}

interface ChatMessageProps {
    own: boolean;
    author: string;
    createdAt: string;
    body: string;
    fromStaff?: boolean;
}

function ChatMessage({ own, author, createdAt, body, fromStaff = false }: ChatMessageProps) {
    return (
        <li className={`chat-msg${own ? ' chat-own' : ''}${fromStaff ? ' chat-staff' : ''}`}>
            <div className="chat-meta">
                <span className="chat-author">{author}</span>
                {fromStaff && <span className="chat-role">Destek ekibi</span>}
                <time dateTime={createdAt} title={formatDateTime(createdAt)}>{formatRelative(createdAt)}</time>
            </div>
            <p className="chat-bubble">{body}</p>
        </li>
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
