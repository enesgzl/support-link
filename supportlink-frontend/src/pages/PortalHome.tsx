import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { createTicket, getTickets } from '../api/ticketsApi';
import {
    priorities, priorityHints, priorityLabels, statusLabels,
    type PagedResult, type TicketDto, type TicketPriority,
} from '../api/types';
import { usePortalCompany } from '../hooks/usePortalCompany';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

const PAGE_SIZE = 10;

// Müşteri portalı ana sayfası: yeni talep formu + "Taleplerim"
export default function PortalHome() {
    const company = usePortalCompany();

    const [data, setData] = useState<PagedResult<TicketDto> | null>(null);
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [listError, setListError] = useState('');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TicketPriority>('Normal');
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [success, setSuccess] = useState('');

    // API müşteriye yalnızca kendi taleplerini döndürür
    useEffect(() => {
        let cancelled = false;
        getTickets({ page, pageSize: PAGE_SIZE })
            .then((result) => { if (!cancelled) { setData(result); setListError(''); } })
            .catch((err) => { if (!cancelled) setListError(getErrorMessage(err, 'Talepleriniz yüklenemedi.')); });
        return () => { cancelled = true; };
    }, [page, reloadKey]);

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(''); setSuccess('');
        setSubmitting(true);
        try {
            await createTicket({ title, description, priority });
            setTitle(''); setDescription(''); setPriority('Normal');
            setSuccess('Talebiniz iletildi. Destek ekibi yanıt verdiğinde burada göreceksiniz.');
            setPage(1);
            setReloadKey((k) => k + 1);
        } catch (err) {
            setFormError(getErrorMessage(err, 'Talep oluşturulamadı.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="portal-grid">
            <section className="card card-muted" aria-labelledby="newTicketTitle">
                <h2 id="newTicketTitle" className="card-title">Yeni talep</h2>
                <p className="card-subtitle">Sorununuzu olabildiğince ayrıntılı anlatın.</p>

                {formError && <div className="alert alert-error" role="alert">{formError}</div>}
                {success && <div className="alert alert-success" role="status">{success}</div>}

                <form onSubmit={handleCreate} className="form-stack">
                    <div>
                        <label className="input-label" htmlFor="portalTitle">Konu</label>
                        <input id="portalTitle" className="input-field" placeholder="Kısa bir özet yazın"
                            value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
                    </div>
                    <div>
                        <label className="input-label" htmlFor="portalDescription">Açıklama</label>
                        <textarea id="portalDescription" className="textarea-field" rows={5}
                            placeholder="Ne oldu, ne zaman oldu, sipariş ya da hesap numarası gibi bilgiler..."
                            value={description} onChange={(e) => setDescription(e.target.value)} required />
                    </div>
                    <div>
                        <label className="input-label" htmlFor="portalPriority">Ne kadar acil?</label>
                        <select id="portalPriority" className="select-field" value={priority}
                            onChange={(e) => setPriority(e.target.value as TicketPriority)}>
                            {priorities.map((p) => (
                                <option key={p} value={p}>{priorityLabels[p]} ({priorityHints[p]})</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Gönderiliyor...' : 'Talebi gönder'}
                    </button>
                </form>
            </section>

            <section className="card card-flush" aria-labelledby="myTicketsTitle">
                <div className="table-toolbar">
                    <h2 id="myTicketsTitle" className="card-title">Taleplerim</h2>
                    {data && <span className="text-muted">{data.totalCount} talep</span>}
                </div>

                {listError && <div className="alert alert-error portal-list-alert" role="alert">{listError}</div>}

                {!data && !listError && <p className="text-muted portal-list-empty">Yükleniyor...</p>}

                {data && data.items.length === 0 && (
                    <p className="text-muted portal-list-empty">
                        Henüz talebiniz yok. İlk talebinizi yandaki formdan oluşturabilirsiniz.
                    </p>
                )}

                {data && data.items.length > 0 && (
                    <ul className="portal-list">
                        {data.items.map((t) => (
                            <li key={t.id}>
                                <Link to={paths.portalTicket(company.code, t.id)} className="portal-list-item">
                                    <div className="portal-list-main">
                                        <span className="portal-list-title">{t.title}</span>
                                        <span className="cell-meta">
                                            Açıldı: {formatDateTime(t.createdAt)}
                                            {t.updatedAt && <>, son güncelleme: {formatDateTime(t.updatedAt)}</>}
                                        </span>
                                    </div>
                                    <div className="portal-list-badges">
                                        <span className={`badge priority-${t.priority}`}>{priorityLabels[t.priority]}</span>
                                        <span className={`badge status-${t.status}`}>{statusLabels[t.status]}</span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {data && data.totalPages > 1 && (
                    <div className="pagination">
                        <span className="text-muted">Sayfa {data.page} / {data.totalPages}</span>
                        <div className="pagination-buttons">
                            <button type="button" className="btn-secondary btn-sm" disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}>Önceki</button>
                            <button type="button" className="btn-secondary btn-sm" disabled={page >= data.totalPages}
                                onClick={() => setPage((p) => p + 1)}>Sonraki</button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
