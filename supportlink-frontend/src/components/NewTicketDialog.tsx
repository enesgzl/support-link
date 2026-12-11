import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { createTicket } from '../api/ticketsApi';
import { priorities, priorityHints, priorityLabels, ticketLimits, type TicketPriority } from '../api/types';
import { Dialog } from './Dialog';

interface NewTicketDialogProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
}

// Panel: ekip üyesinin kendi adına talep açtığı pencere
export function NewTicketDialog({ open, onClose, onCreated }: NewTicketDialogProps) {
    return (
        // Yazılanlar kaybolmasın diye dışarı tıklamak bu pencereyi kapatmaz (Esc ve Vazgeç kapatır)
        <Dialog open={open} title="Yeni talep" onClose={onClose} closeOnBackdrop={false}>
            <NewTicketForm onCancel={onClose} onCreated={onCreated} />
        </Dialog>
    );
}

function NewTicketForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TicketPriority>('Normal');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await createTicket({ title, description, priority });
            onCreated();
        } catch (err) {
            setError(getErrorMessage(err, 'Talep oluşturulamadı.'));
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="form-stack">
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <div>
                <label className="input-label" htmlFor="ntTitle">Konu</label>
                <input id="ntTitle" className="input-field" placeholder="Kısa bir özet yazın" autoFocus required
                    maxLength={ticketLimits.titleMax} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
                <label className="input-label" htmlFor="ntDescription">Açıklama</label>
                <textarea id="ntDescription" className="textarea-field" rows={5} required
                    placeholder="Sorunu ya da isteği ayrıntılı anlatın" maxLength={ticketLimits.descriptionMax}
                    value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
                <label className="input-label" htmlFor="ntPriority">Öncelik</label>
                <select id="ntPriority" className="select-field" value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}>
                    {priorities.map((p) => (
                        <option key={p} value={p}>{priorityLabels[p]} ({priorityHints[p]})</option>
                    ))}
                </select>
            </div>
            <div className="dialog-actions">
                <button type="button" className="btn-secondary btn-auto" onClick={onCancel}>Vazgeç</button>
                <button type="submit" className="btn-primary btn-auto" disabled={submitting}>
                    {submitting ? 'Oluşturuluyor...' : 'Talebi oluştur'}
                </button>
            </div>
        </form>
    );
}
