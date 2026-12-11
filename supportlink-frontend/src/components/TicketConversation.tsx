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
}

// Talep yazışması: sohbet + yanıt formu. Bakan taraf hep sağdadır:
// portalda müşterinin, panelde destek ekibinin mesajları sağda görünür.
export function TicketConversation({
    ticket, comments, currentUserId, isStaff, onCommentAdded,
}: TicketConversationProps) {
    const toast = useToast();
    const [body, setBody] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState('');

    const isClosed = ticket.status === 'Closed';
    const internal = isStaff && isInternal;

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
        <form onSubmit={handleSubmit} className="chat-composer">
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {reopenHint && <p className="chat-hint">{reopenHint}</p>}
            <label className="sr-only" htmlFor="commentBody">
                {internal ? 'İç not' : isStaff ? 'Yanıtınız' : 'Mesajınız'}
            </label>
            <textarea id="commentBody" className={`textarea-field${internal ? ' textarea-internal' : ''}`}
                rows={isStaff ? 4 : 3} maxLength={ticketLimits.commentMax} value={body}
                placeholder={internal ? 'Yalnızca destek ekibinin göreceği not...' : isStaff ? 'Müşteriye yanıt yazın...' : 'Mesajınızı yazın...'}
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

    const openedByMe = ticket.createdByUserId === currentUserId;

    return (
        <section className="chat" aria-labelledby="chatTitle">
            <h2 id="chatTitle" className="chat-title">Yazışma</h2>
            <ol className="chat-list">
                {/* Talebin açıklaması sohbetin ilk mesajıdır */}
                <ChatMessage own={!isStaff} createdAt={ticket.createdAt} body={ticket.description}
                    author={openedByMe ? 'Siz' : ticket.createdByUsername ?? 'Müşteri'} />
                {comments.map((c) => {
                    const byMe = c.authorUserId === currentUserId;
                    const byStaff = c.authorRole !== 'Customer';
                    return (
                        <ChatMessage key={c.id} createdAt={c.createdAt} body={c.body} author={byMe ? 'Siz' : c.authorUsername}
                            own={isStaff ? byStaff : byMe} fromStaff={!isStaff && byStaff} internal={c.isInternal} />
                    );
                })}
            </ol>
            {comments.length === 0 && !isClosed && (
                <p className="chat-waiting">
                    {isStaff ? 'Bu talebe henüz yanıt yazılmadı.' : 'Destek ekibi talebinizi inceleyip buradan yanıt verecek.'}
                </p>
            )}
            {form}
        </section>
    );
}

interface ChatMessageProps {
    own: boolean;
    author: string;
    createdAt: string;
    body: string;
    // Portalda: mesaj destek ekibinden
    fromStaff?: boolean;
    // Yalnızca destek ekibinin gördüğü not
    internal?: boolean;
}

function ChatMessage({ own, author, createdAt, body, fromStaff = false, internal = false }: ChatMessageProps) {
    return (
        <li className={`chat-msg${own ? ' chat-own' : ''}${fromStaff ? ' chat-staff' : ''}${internal ? ' chat-internal' : ''}`}>
            <div className="chat-meta">
                <span className="chat-author">{author}</span>
                {fromStaff && <span className="chat-role">Destek ekibi</span>}
                {internal && <span className="chat-note">İç not</span>}
                <time dateTime={createdAt} title={formatDateTime(createdAt)}>{formatRelative(createdAt)}</time>
            </div>
            <p className="chat-bubble">{body}</p>
        </li>
    );
}
