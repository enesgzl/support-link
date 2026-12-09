import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { createTicket, getTicket } from '../api/ticketsApi';
import {
    priorityHints, priorityLabels, ticketLimits, ticketRef, type TicketDto, type TicketPriority,
} from '../api/types';
import { usePortalCompany } from '../hooks/usePortalCompany';
import { paths } from '../routes';

// Aciliyet seçenekleri, en sakinden en acile. Süreler backend'deki SlaPolicy ile aynı.
const urgencyOptions: { value: TicketPriority; target: string }[] = [
    { value: 'Low', target: '72 saat' },
    { value: 'Normal', target: '48 saat' },
    { value: 'High', target: '24 saat' },
    { value: 'Critical', target: '4 saat' },
];

// Müşteri portalı: yeni talep oluşturma (yönlendirmeli form + onay ekranı)
export default function PortalNewTicket() {
    const company = usePortalCompany();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TicketPriority>('Normal');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [created, setCreated] = useState<TicketDto | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const id = await createTicket({ title, description, priority });
            // Onay ekranında talep numarası gösterilir
            setCreated(await getTicket(id));
        } catch (err) {
            setError(getErrorMessage(err, 'Talep oluşturulamadı.'));
        } finally {
            setSubmitting(false);
        }
    };

    const startAnother = () => {
        setCreated(null);
        setTitle('');
        setDescription('');
        setPriority('Normal');
    };

    if (created) {
        return (
            <div className="nt-done" role="status">
                <svg className="nt-done-mark" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx="24" cy="24" r="22" />
                    <path d="m14 25 7 7 13-15" />
                </svg>
                <h2 className="nt-done-title">Talebiniz alındı</h2>
                <p className="nt-done-ref">Talep numaranız <strong>{ticketRef(created.number)}</strong></p>
                <p className="nt-done-text">
                    Destek ekibi yanıt verdiğinde talebiniz “Destek yanıtladı” olarak işaretlenir.
                    Bu numarayı destekle konuşurken kullanabilirsiniz.
                </p>
                <div className="nt-done-actions">
                    <Link to={paths.portalTicket(company.code, created.id)} className="lp-btn lp-btn-primary">Talebi görüntüle</Link>
                    <Link to={paths.portal(company.code)} className="lp-btn lp-btn-outline">Taleplerime dön</Link>
                    <button type="button" className="lp-btn lp-btn-quiet" onClick={startAnother}>Bir talep daha oluştur</button>
                </div>
            </div>
        );
    }

    return (
        <div className="nt">
            <Link to={paths.portal(company.code)} className="back-link">← Taleplerime dön</Link>
            <h2 className="nt-title">Yeni talep</h2>
            <p className="nt-lead">Sorununuzu anlatın; destek ekibi buradan size yanıt verecek.</p>

            <form onSubmit={handleSubmit} className="nt-form">
                {error && <div className="alert alert-error" role="alert">{error}</div>}

                <div className="nt-field">
                    <div className="nt-label-row">
                        <label className="input-label" htmlFor="ntTitle">Konu</label>
                        <span className="nt-count" aria-hidden="true">{title.length} / {ticketLimits.titleMax}</span>
                    </div>
                    <input id="ntTitle" className="input-field" placeholder="Örneğin: Faturadaki adres yanlış"
                        value={title} onChange={(e) => setTitle(e.target.value)} maxLength={ticketLimits.titleMax}
                        autoFocus required />
                </div>

                <div className="nt-field">
                    <div className="nt-label-row">
                        <label className="input-label" htmlFor="ntDescription">Ne oldu?</label>
                        <span className="nt-count" aria-hidden="true">{description.length} / {ticketLimits.descriptionMax}</span>
                    </div>
                    <textarea id="ntDescription" className="textarea-field" rows={7} aria-describedby="ntDescriptionHint"
                        placeholder="Ne yapmaya çalışıyordunuz, ne oldu, ne zaman oldu?"
                        value={description} onChange={(e) => setDescription(e.target.value)}
                        maxLength={ticketLimits.descriptionMax} required />
                    <p id="ntDescriptionHint" className="input-hint">
                        Varsa sipariş ya da fatura numarası, gördüğünüz hata mesajı gibi bilgileri ekleyin; yanıt daha hızlı gelir.
                    </p>
                </div>

                <fieldset className="nt-field nt-urgency">
                    <legend className="input-label">Ne kadar acil?</legend>
                    <div className="nt-urgency-grid">
                        {urgencyOptions.map((o) => (
                            <label key={o.value} className={`nt-option nt-option-${o.value}${priority === o.value ? ' selected' : ''}`}>
                                <input type="radio" name="priority" value={o.value} checked={priority === o.value}
                                    onChange={() => setPriority(o.value)} />
                                <span className="nt-option-name">{priorityLabels[o.value]}</span>
                                <span className="nt-option-hint">{priorityHints[o.value]}</span>
                                <span className="nt-option-target">Hedef çözüm süresi: {o.target}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <div className="nt-actions">
                    <button type="submit" className="lp-btn lp-btn-primary" disabled={submitting || !title.trim() || !description.trim()}>
                        {submitting ? 'Gönderiliyor...' : 'Talebi gönder'}
                    </button>
                    <Link to={paths.portal(company.code)} className="lp-btn lp-btn-quiet">Vazgeç</Link>
                </div>
            </form>
        </div>
    );
}
