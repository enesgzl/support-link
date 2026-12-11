import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { assignTicket, getTickets, updateTicketStatus } from '../api/ticketsApi';
import {
    priorities, priorityLabels, statuses, statusLabels, ticketLimits, ticketRef,
    type AssigneeDto, type PagedResult, type StaffTicketSummaryDto, type TicketDto, type TicketGroup,
    type TicketStatus, type TicketView,
} from '../api/types';
import { getAssignees } from '../api/usersApi';
import { NewTicketDialog } from '../components/NewTicketDialog';
import { SkeletonRows } from '../components/Skeleton';
import { SlaStatus } from '../components/SlaStatus';
import { usePanelContext } from '../hooks/usePanelContext';
import { useToast } from '../hooks/useToast';
import { paths } from '../routes';
import { formatDateTime, formatRelative } from '../utils/format';

const PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;

// Özet kartları (?kart=atanmamis)
interface Card {
    key: string;
    label: string;
    view: TicketView;
    count: (s: StaffTicketSummaryDto) => number;
    empty: string;
}

const cards: Card[] = [
    { key: 'atanmamis', label: 'Atanmamış', view: 'Unassigned', count: (s) => s.unassigned, empty: 'Devam eden her talebin bir sorumlusu var.' },
    { key: 'sla', label: 'SLA’sı aşan', view: 'Breached', count: (s) => s.breached, empty: 'SLA süresini aşan talep yok.' },
    { key: 'bana', label: 'Bana atanan', view: 'Mine', count: (s) => s.mine, empty: 'Size atanmış devam eden talep yok.' },
    { key: 'yanit', label: 'Yanıt bekleyen', view: 'AwaitingStaff', count: (s) => s.awaitingStaff, empty: 'Yanıtınızı bekleyen talep yok.' },
];

// Durum çipleri (?durum=biten); varsayılan "Devam eden"
const chips: { key: string; label: string; group?: TicketGroup; empty: string }[] = [
    { key: 'devam', label: 'Devam eden', group: 'Active', empty: 'Devam eden talep yok.' },
    { key: 'biten', label: 'Biten', group: 'Done', empty: 'Henüz biten talep yok.' },
    { key: 'tumu', label: 'Tümü', empty: 'Henüz talep yok. Müşterileriniz destek sayfanızdan talep açtığında burada görünür.' },
];

type ListResult = { key: string; error?: string };

// Panel ana sayfası: özet kartları + talep listesi
export default function Tickets() {
    const toast = useToast();
    const { summary, refreshSummary } = usePanelContext();
    const [params, setParams] = useSearchParams();

    // Bütün seçimler adreste tutulur; sayfa yenilenince ya da link paylaşılınca kaybolmaz
    const card = cards.find((c) => c.key === params.get('kart'));
    const chip = chips.find((c) => c.key === params.get('durum')) ?? chips[0];
    const priority = priorities.find((p) => p === params.get('oncelik'));
    const search = (params.get('ara') ?? '').slice(0, ticketLimits.titleMax);
    const page = Math.max(1, Math.trunc(Number(params.get('sayfa'))) || 1);

    // Kartlar yalnızca devam eden talepleri kapsar; kart seçiliyken çip de "Devam eden"dir
    const view = card?.view;
    const group = card ? undefined : chip.group;
    const activeChip = card ? 'devam' : chip.key;

    // Arama kutusu anında güncellenir; adres (ve istek) kısa bir beklemeden sonra
    const [searchText, setSearchText] = useState(search);
    const [seenSearch, setSeenSearch] = useState(search);
    const [writtenSearch, setWrittenSearch] = useState(search);
    if (search !== seenSearch) {
        setSeenSearch(search);
        // Adres başka yerden değiştiyse (ör. menüden "Talepler") kutu da ona uyar
        if (search !== writtenSearch) {
            setSearchText(search);
            setWrittenSearch(search);
        }
    }

    const [result, setResult] = useState<ListResult | null>(null);
    const [lastData, setLastData] = useState<PagedResult<TicketDto> | null>(null);
    const [version, setVersion] = useState(0);
    const [assignees, setAssignees] = useState<AssigneeDto[]>([]);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [newOpen, setNewOpen] = useState(false);

    const queryKey = [view, group, priority, search, page, version].join('|');
    const loading = result?.key !== queryKey;
    const error = loading ? '' : result?.error ?? '';
    // Yeni sayfa yüklenirken önceki liste soluk olarak görünmeye devam eder
    const shown = error ? null : lastData;

    const updateParams = (changes: Record<string, string | null>) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            for (const [k, v] of Object.entries(changes)) {
                if (v) next.set(k, v); else next.delete(k);
            }
            return next;
        }, { replace: true, preventScrollReset: true });
    };

    const reload = () => {
        setVersion((v) => v + 1);
        refreshSummary();
    };

    useEffect(() => {
        let cancelled = false;
        getTickets({ view, group, priority, search: search || undefined, sort: 'Activity', page, pageSize: PAGE_SIZE })
            .then((data) => {
                if (cancelled) return;
                // Son sayfadaki son talep listeden çıktıysa var olan son sayfaya dön
                if (data.items.length === 0 && page > 1) {
                    setParams((prev) => {
                        const next = new URLSearchParams(prev);
                        if (data.totalPages > 1) next.set('sayfa', String(data.totalPages)); else next.delete('sayfa');
                        return next;
                    }, { replace: true });
                    return;
                }
                setResult({ key: queryKey });
                setLastData(data);
            })
            .catch((err) => {
                if (!cancelled) setResult({ key: queryKey, error: getErrorMessage(err, 'Talepler yüklenemedi.') });
            });
        return () => { cancelled = true; };
    }, [view, group, priority, search, page, queryKey, setParams]);

    // Yazmayı bırakınca aramayı adrese yaz (sayfa başa döner)
    useEffect(() => {
        const term = searchText.trim();
        if (term === search) return;
        const timer = window.setTimeout(() => {
            setWrittenSearch(term);
            setParams((prev) => {
                const next = new URLSearchParams(prev);
                if (term) next.set('ara', term); else next.delete('ara');
                next.delete('sayfa');
                return next;
            }, { replace: true, preventScrollReset: true });
        }, SEARCH_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [searchText, search, setParams]);

    useEffect(() => {
        let cancelled = false;
        getAssignees()
            .then((list) => { if (!cancelled) setAssignees(list); })
            .catch(() => { /* Atama listesi yalnızca mevcut sorumluyu gösterir */ });
        return () => { cancelled = true; };
    }, []);

    const clearFilters = () => {
        setSearchText('');
        setWrittenSearch('');
        setParams({}, { replace: true });
    };

    const runAction = async (ticketId: string, action: () => Promise<unknown>, message: string) => {
        setBusyId(ticketId);
        try {
            await action();
            toast.show(message);
            reload();
        } catch (err) {
            toast.show(getErrorMessage(err, 'İşlem başarısız oldu.'), 'error');
        } finally {
            setBusyId(null);
        }
    };

    const handleStatus = (t: TicketDto, status: TicketStatus) =>
        void runAction(t.id, () => updateTicketStatus(t.id, status),
            `${ticketRef(t.number)} durumu "${statusLabels[status]}" oldu.`);

    const handleAssign = (t: TicketDto, userId: string) => {
        const name = assignees.find((a) => a.id === userId)?.username ?? '';
        void runAction(t.id, () => assignTicket(t.id, userId || null),
            userId ? `${ticketRef(t.number)} ${name} kullanıcısına atandı.` : `${ticketRef(t.number)} ataması kaldırıldı.`);
    };

    const handleCreated = () => {
        setNewOpen(false);
        toast.show('Talep oluşturuldu.');
        // Yeni talep listenin başında görünsün
        clearFilters();
        reload();
    };

    const staff = summary?.staff ?? null;
    const canClear = !!card || !!priority || !!search || chip !== chips[0];
    const emptyText = search || priority
        ? 'Aramanıza ve filtrelerinize uyan talep yok.'
        : (card ?? chip).empty;

    return (
        <>
            <div className="panel-head">
                <h1 className="panel-title">Talepler</h1>
                <button type="button" className="btn-primary btn-auto" onClick={() => setNewOpen(true)}>Yeni talep</button>
            </div>

            <div className="ph-filters" role="group" aria-label="Özet kartları">
                {cards.map((c) => {
                    const count = staff ? c.count(staff) : null;
                    const selected = card?.key === c.key;
                    return (
                        <button key={c.key} type="button" aria-pressed={selected}
                            className={`ph-filter${selected ? ' active' : ''}${c.view === 'Breached' && count ? ' needs-attention' : ''}`}
                            // Seçili karta yeniden tıklamak filtreyi kaldırır
                            onClick={() => updateParams({ kart: selected ? null : c.key, durum: null, sayfa: null })}>
                            <span className="ph-filter-label">{c.label}</span>
                            <span className="ph-filter-count">{count ?? '–'}</span>
                        </button>
                    );
                })}
            </div>

            <section className="card card-flush" aria-label="Talep listesi">
                <div className="tl-toolbar">
                    <div className="chips" role="group" aria-label="Durum">
                        {chips.map((c) => (
                            <button key={c.key} type="button" className="chip" aria-pressed={activeChip === c.key}
                                onClick={() => updateParams({ kart: null, durum: c === chips[0] ? null : c.key, sayfa: null })}>
                                {c.label}
                            </button>
                        ))}
                    </div>
                    <div className="ph-search">
                        <svg className="ph-search-icon" viewBox="0 0 20 20" aria-hidden="true">
                            <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
                            <path d="m14 14 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <label htmlFor="panelSearch" className="sr-only">Taleplerde ara</label>
                        <input id="panelSearch" type="search" className="ph-search-input" placeholder="Konu ya da talep numarası"
                            maxLength={ticketLimits.titleMax} value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                    </div>
                    <select className="select-field select-sm" aria-label="Öncelik filtresi" value={priority ?? ''}
                        onChange={(e) => updateParams({ oncelik: e.target.value || null, sayfa: null })}>
                        <option value="">Tüm öncelikler</option>
                        {priorities.map((p) => <option key={p} value={p}>{priorityLabels[p]}</option>)}
                    </select>
                </div>

                {error && (
                    <div className="alert alert-error ph-alert" role="alert">
                        {error}{' '}
                        <button type="button" className="link-button" onClick={reload}>Tekrar dene</button>
                    </div>
                )}

                {!shown && loading && <SkeletonRows rows={6} label="Talepler yükleniyor" />}

                {shown && shown.items.length === 0 && !loading && (
                    <div className="ph-empty">
                        <p>{emptyText}</p>
                        {canClear && (
                            <button type="button" className="btn-secondary" onClick={clearFilters}>Devam eden taleplere dön</button>
                        )}
                    </div>
                )}

                {shown && shown.items.length > 0 && (
                    <ul className={`ph-rows${loading ? ' is-loading' : ''}`} aria-busy={loading}>
                        {shown.items.map((t) => (
                            <TicketRow key={t.id} ticket={t} assignees={assignees} busy={busyId === t.id}
                                onStatus={(s) => handleStatus(t, s)} onAssign={(id) => handleAssign(t, id)} />
                        ))}
                    </ul>
                )}

                {shown && shown.totalPages > 1 && (
                    <div className="pagination">
                        <span className="text-muted">{shown.totalCount} talep, sayfa {shown.page} / {shown.totalPages}</span>
                        <div className="pagination-buttons">
                            <button type="button" className="btn-secondary btn-sm" disabled={page <= 1}
                                onClick={() => updateParams({ sayfa: page > 2 ? String(page - 1) : null })}>Önceki</button>
                            <button type="button" className="btn-secondary btn-sm" disabled={page >= shown.totalPages}
                                onClick={() => updateParams({ sayfa: String(page + 1) })}>Sonraki</button>
                        </div>
                    </div>
                )}
            </section>

            <NewTicketDialog open={newOpen} onClose={() => setNewOpen(false)} onCreated={handleCreated} />
        </>
    );
}

interface TicketRowProps {
    ticket: TicketDto;
    assignees: AssigneeDto[];
    busy: boolean;
    onStatus: (status: TicketStatus) => void;
    onAssign: (userId: string) => void;
}

function TicketRow({ ticket: t, assignees, busy, onStatus, onAssign }: TicketRowProps) {
    const isActive = t.status === 'Open' || t.status === 'InProgress';
    const options = assignees.filter((u) => u.isActive || u.id === t.assignedToUserId);
    // Mevcut sorumlu listede yoksa (ör. liste yüklenemedi) yine de adıyla görünsün
    const missing = t.assignedToUserId && !options.some((u) => u.id === t.assignedToUserId);
    const ref = ticketRef(t.number);

    return (
        <li className={`tl-row${t.isSlaBreached ? ' is-breached' : ''}${busy ? ' is-busy' : ''}`}>
            <div className="tl-main">
                <Link to={paths.ticketDetail(t.id)} className="tl-title">
                    <span className="ticket-ref">{ref}</span>{t.title}
                </Link>
                <div className="tl-meta">
                    {t.createdByUsername && <span>{t.createdByUsername}</span>}
                    <time dateTime={t.lastActivityAt} title={formatDateTime(t.lastActivityAt)}>{formatRelative(t.lastActivityAt)}</time>
                    {isActive && !t.lastPublicReplyByStaff && <span className="tl-awaiting">Yanıt bekliyor</span>}
                </div>
            </div>
            <div><span className={`badge priority-${t.priority}`}>{priorityLabels[t.priority]}</span></div>
            <div className="tl-sla"><SlaStatus ticket={t} /></div>
            <select className="select-field select-sm" aria-label={`${ref} durumu`} value={t.status} disabled={busy}
                onChange={(e) => onStatus(e.target.value as TicketStatus)}>
                {statuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
            </select>
            <select className="select-field select-sm" aria-label={`${ref} sorumlusu`} value={t.assignedToUserId ?? ''} disabled={busy}
                onChange={(e) => onAssign(e.target.value)}>
                <option value="">Atanmamış</option>
                {missing && <option value={t.assignedToUserId ?? ''}>{t.assignedToUsername ?? 'Atanmış'}</option>}
                {options.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
            </select>
        </li>
    );
}
