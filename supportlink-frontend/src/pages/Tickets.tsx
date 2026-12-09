import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { assignTicket, createTicket, deleteTicket, getTickets, updateTicketStatus } from '../api/ticketsApi';
import {
    priorities, priorityHints, priorityLabels, statuses, statusLabels,
    type AssigneeDto, type PagedResult, type TicketDto, type TicketPriority, type TicketStatus,
} from '../api/types';
import { getAssignees } from '../api/usersApi';
import { useAuth } from '../auth/useAuth';
import { formatDateTime } from '../utils/format';

const PAGE_SIZE = 10;

interface Stats {
    total: number;
    open: number;
    inProgress: number;
    critical: number;
}

export default function Tickets() {
    const { isAdmin, isStaff } = useAuth();

    // Liste, filtre ve sayfalama
    const [data, setData] = useState<PagedResult<TicketDto> | null>(null);
    const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
    const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [stats, setStats] = useState<Stats | null>(null);
    const [users, setUsers] = useState<AssigneeDto[]>([]);
    const [busyId, setBusyId] = useState<string | null>(null);

    // Yeni bilet formu
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<TicketPriority>('Normal');
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const reload = () => setReloadKey((k) => k + 1);

    // Bilet listesi
    useEffect(() => {
        let cancelled = false;
        getTickets({
            status: statusFilter || undefined,
            priority: priorityFilter || undefined,
            page,
            pageSize: PAGE_SIZE,
        })
            .then((result) => { if (!cancelled) setData(result); })
            .catch((err) => { if (!cancelled) setError(getErrorMessage(err, 'Biletler yüklenemedi.')); });
        return () => { cancelled = true; };
    }, [statusFilter, priorityFilter, page, reloadKey]);

    // İstatistikler: sunucudan sayım (sayfadaki kayıtlardan değil)
    useEffect(() => {
        let cancelled = false;
        const count = (query: Parameters<typeof getTickets>[0]) =>
            getTickets({ ...query, page: 1, pageSize: 1 }).then((r) => r.totalCount);

        Promise.all([count({}), count({ status: 'Open' }), count({ status: 'InProgress' }), count({ priority: 'Critical' })])
            .then(([total, open, inProgress, critical]) => {
                if (!cancelled) setStats({ total, open, inProgress, critical });
            })
            .catch(() => { /* İstatistik hatası listeyi engellemesin */ });
        return () => { cancelled = true; };
    }, [reloadKey]);

    // Destek ekibi: atama listesi (yalnızca Admin/Agent; müşteriler listelenmez)
    useEffect(() => {
        if (!isStaff) return;
        let cancelled = false;
        getAssignees()
            .then((result) => { if (!cancelled) setUsers(result); })
            .catch(() => { /* Atama listesi boş kalır */ });
        return () => { cancelled = true; };
    }, [isStaff]);

    const userNames = useMemo(() => new Map(users.map((u) => [u.id, u.username])), [users]);

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setError(''); setSuccess('');
        setSubmitting(true);
        try {
            await createTicket({ title, description, priority });
            setTitle(''); setDescription(''); setPriority('Normal');
            setSuccess('Talebiniz oluşturuldu.');
            setPage(1);
            reload();
        } catch (err) {
            setError(getErrorMessage(err, 'Bilet oluşturulamadı.'));
        } finally {
            setSubmitting(false);
        }
    };

    // Admin işlemleri için ortak sarmalayıcı
    const runAdminAction = async (ticketId: string, action: () => Promise<unknown>, successMessage: string) => {
        setError(''); setSuccess('');
        setBusyId(ticketId);
        try {
            await action();
            setSuccess(successMessage);
            reload();
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem başarısız oldu.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleStatusChange = (ticket: TicketDto, status: TicketStatus) =>
        runAdminAction(ticket.id, () => updateTicketStatus(ticket.id, status), `Durum "${statusLabels[status]}" olarak güncellendi.`);

    const handleAssign = (ticket: TicketDto, userId: string) =>
        runAdminAction(ticket.id, () => assignTicket(ticket.id, userId || null),
            userId ? `Bilet ${userNames.get(userId) ?? ''} kullanıcısına atandı.` : 'Atama kaldırıldı.');

    const handleDelete = (ticket: TicketDto) => {
        if (!window.confirm(`"${ticket.title}" bileti silinsin mi?`)) return;
        void runAdminAction(ticket.id, () => deleteTicket(ticket.id), 'Bilet silindi.');
    };

    const changeFilter = (apply: () => void) => {
        apply();
        setPage(1);
    };

    const columnCount = 4 + (isStaff ? 1 : 0) + (isAdmin ? 1 : 0);

    return (
        <>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {success && <div className="alert alert-success" role="status">{success}</div>}

            <div className="dashboard-grid">
                {/* SOL SÜTUN: Bilet Oluşturma Formu */}
                <div className="card card-muted">
                    <h3 className="card-title">Yeni Talep Oluştur</h3>
                    <p className="card-subtitle">Sorununuzu detaylı bir şekilde açıklayın.</p>

                    <form onSubmit={handleCreate} className="form-stack">
                        <div>
                            <label className="input-label" htmlFor="title">Konu / Başlık</label>
                            <input id="title" className="input-field" placeholder="Kısa bir özet yazın"
                                value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
                        </div>
                        <div>
                            <label className="input-label" htmlFor="description">Detaylı Açıklama</label>
                            <textarea id="description" className="textarea-field" placeholder="Problemi veya talebi detaylandırın..."
                                rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
                        </div>
                        <div>
                            <label className="input-label" htmlFor="priority">Öncelik Durumu</label>
                            <select id="priority" className="select-field" value={priority}
                                onChange={(e) => setPriority(e.target.value as TicketPriority)}>
                                {priorities.map((p) => (
                                    <option key={p} value={p}>{priorityLabels[p]} ({priorityHints[p]})</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" disabled={submitting}>
                            {submitting ? 'Gönderiliyor...' : 'Talebi Gönder'}
                        </button>
                    </form>
                </div>

                {/* SAĞ SÜTUN: İstatistikler ve Tablo */}
                <div>
                    <div className="stats-grid">
                        <StatCard label={isStaff ? 'Toplam Talep' : 'Taleplerim'} value={stats?.total} />
                        <StatCard label="Açık" value={stats?.open} tone="primary" />
                        <StatCard label="İşlemde" value={stats?.inProgress} tone="warning" />
                        <StatCard label="Kritik Seviye" value={stats?.critical} tone="danger" />
                    </div>

                    <div className="card card-flush">
                        <div className="table-toolbar">
                            <h3 className="card-title">{isStaff ? 'Şirket Talepleri' : 'Taleplerim'}</h3>
                            <div className="filters">
                                <select className="select-field select-sm" aria-label="Durum filtresi" value={statusFilter}
                                    onChange={(e) => changeFilter(() => setStatusFilter(e.target.value as TicketStatus | ''))}>
                                    <option value="">Tüm durumlar</option>
                                    {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                                </select>
                                <select className="select-field select-sm" aria-label="Öncelik filtresi" value={priorityFilter}
                                    onChange={(e) => changeFilter(() => setPriorityFilter(e.target.value as TicketPriority | ''))}>
                                    <option value="">Tüm öncelikler</option>
                                    {priorities.map((p) => <option key={p} value={p}>{priorityLabels[p]}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="table-scroll">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Bilet</th>
                                        <th>Öncelik</th>
                                        <th>Durum</th>
                                        <th>SLA</th>
                                        {isStaff && <th>Atanan</th>}
                                        {isAdmin && <th aria-label="İşlemler" />}
                                    </tr>
                                </thead>
                                <tbody>
                                    {data === null ? (
                                        <tr><td colSpan={columnCount} className="table-empty">Yükleniyor...</td></tr>
                                    ) : data.items.length === 0 ? (
                                        <tr><td colSpan={columnCount} className="table-empty">Bu kriterlere uygun bilet bulunmuyor.</td></tr>
                                    ) : (
                                        data.items.map((t) => (
                                            <tr key={t.id} className={busyId === t.id ? 'row-busy' : undefined}>
                                                <td>
                                                    <div className="cell-title">{t.title}</div>
                                                    <div className="cell-description">{t.description}</div>
                                                    <div className="cell-meta">{formatDateTime(t.createdAt)}</div>
                                                </td>
                                                <td><span className={`badge priority-${t.priority}`}>{priorityLabels[t.priority]}</span></td>
                                                <td>
                                                    {isStaff ? (
                                                        <select className="select-field select-sm" aria-label="Durumu değiştir"
                                                            value={t.status} disabled={busyId === t.id}
                                                            onChange={(e) => handleStatusChange(t, e.target.value as TicketStatus)}>
                                                            {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                                                        </select>
                                                    ) : (
                                                        <span className={`badge status-${t.status}`}>{statusLabels[t.status]}</span>
                                                    )}
                                                </td>
                                                <td><SlaCell ticket={t} /></td>
                                                {isStaff && (
                                                    <td>
                                                        <select className="select-field select-sm" aria-label="Bileti ata"
                                                            value={t.assignedToUserId ?? ''} disabled={busyId === t.id}
                                                            onChange={(e) => handleAssign(t, e.target.value)}>
                                                            <option value="">— Atanmamış —</option>
                                                            {users.filter((u) => u.isActive || u.id === t.assignedToUserId).map((u) => (
                                                                <option key={u.id} value={u.id}>{u.username}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                )}
                                                {isAdmin && (
                                                    <td className="cell-actions">
                                                        <button type="button" className="btn-danger btn-sm" disabled={busyId === t.id}
                                                            onClick={() => handleDelete(t)}>
                                                            Sil
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {data && data.totalPages > 1 && (
                            <div className="pagination">
                                <span className="text-muted">
                                    Toplam {data.totalCount} bilet · Sayfa {data.page} / {data.totalPages}
                                </span>
                                <div className="pagination-buttons">
                                    <button type="button" className="btn-secondary btn-sm" disabled={page <= 1}
                                        onClick={() => setPage((p) => p - 1)}>Önceki</button>
                                    <button type="button" className="btn-secondary btn-sm" disabled={page >= data.totalPages}
                                        onClick={() => setPage((p) => p + 1)}>Sonraki</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function StatCard({ label, value, tone }: { label: string; value: number | undefined; tone?: 'primary' | 'warning' | 'danger' }) {
    return (
        <div className={`stat-card${tone ? ` stat-${tone}` : ''}`}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value ?? '—'}</div>
        </div>
    );
}

function SlaCell({ ticket }: { ticket: TicketDto }) {
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
        return <span className="text-success">Tamamlandı<span className="cell-meta">{formatDateTime(ticket.resolvedAt)}</span></span>;
    }
    if (ticket.isSlaBreached) {
        return <span className="badge sla-breached">SLA aşıldı</span>;
    }
    return <span className="cell-meta">Son: {formatDateTime(ticket.slaDeadline)}</span>;
}
