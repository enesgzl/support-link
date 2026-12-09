import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { getTicketSummary, getTickets } from '../api/ticketsApi';
import {
    ticketLimits, ticketRef, type PagedResult, type TicketDto, type TicketGroup, type TicketSummaryDto,
} from '../api/types';
import { useAuth } from '../auth/useAuth';
import { SkeletonRows } from '../components/Skeleton';
import { StatusPill } from '../components/portal/StatusPill';
import { usePortalCompany } from '../hooks/usePortalCompany';
import { paths } from '../routes';
import { formatDateTime, formatRelative } from '../utils/format';

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

// Adresteki filtre adları (müşteriye görünen adresler Türkçe)
type FilterKey = 'tumu' | 'devam' | 'yanit' | 'cozulen';

const filters: { key: FilterKey; label: string; group?: TicketGroup }[] = [
    { key: 'tumu', label: 'Tümü' },
    { key: 'devam', label: 'Devam eden', group: 'Active' },
    { key: 'yanit', label: 'Destek yanıtladı', group: 'Replied' },
    { key: 'cozulen', label: 'Çözülen', group: 'Done' },
];

function countFor(key: FilterKey, s: TicketSummaryDto): number {
    switch (key) {
        case 'devam': return s.open + s.inProgress;
        case 'yanit': return s.awaitingCustomer;
        case 'cozulen': return s.resolved + s.closed;
        default: return s.open + s.inProgress + s.resolved + s.closed;
    }
}

type ListResult = { key: string; data: PagedResult<TicketDto> } | { key: string; error: string };

// Müşteri portalı ana sayfası: özet + filtreler + "Taleplerim"
export default function PortalHome() {
    const company = usePortalCompany();
    const { session } = useAuth();
    const [params, setParams] = useSearchParams();

    const filterKey = (filters.find((f) => f.key === params.get('durum'))?.key ?? 'tumu') as FilterKey;
    const group = filters.find((f) => f.key === filterKey)?.group;
    const search = params.get('ara') ?? '';
    const page = Math.max(1, Number(params.get('sayfa')) || 1);

    // Arama kutusu anında güncellenir; adres (ve istek) kısa bir beklemeden sonra
    const [searchText, setSearchText] = useState(search);

    const [summary, setSummary] = useState<TicketSummaryDto | null>(null);
    const [result, setResult] = useState<ListResult | null>(null);
    const [lastData, setLastData] = useState<PagedResult<TicketDto> | null>(null);
    const [retry, setRetry] = useState(0);

    const queryKey = `${group ?? ''}|${search}|${page}|${retry}`;
    const loading = result?.key !== queryKey;
    const data = result && 'data' in result && !loading ? result.data : null;
    const listError = result && 'error' in result && !loading ? result.error : '';
    // Yeni sayfa yüklenirken önceki liste soluk olarak görünmeye devam eder
    const shown = data ?? (loading ? lastData : null);

    const updateParams = (changes: Record<string, string | null>) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            for (const [k, v] of Object.entries(changes)) {
                if (v) next.set(k, v); else next.delete(k);
            }
            return next;
        }, { replace: true, preventScrollReset: true });
    };

    useEffect(() => {
        let cancelled = false;
        getTicketSummary()
            .then((s) => { if (!cancelled) setSummary(s); })
            .catch(() => { /* özet gösterilmez; liste kendi hatasını gösterir */ });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        let cancelled = false;
        getTickets({ group, search: search || undefined, sort: 'Activity', page, pageSize: PAGE_SIZE })
            .then((d) => {
                if (cancelled) return;
                setResult({ key: queryKey, data: d });
                setLastData(d);
            })
            .catch((err) => {
                if (!cancelled) setResult({ key: queryKey, error: getErrorMessage(err, 'Talepleriniz yüklenemedi.') });
            });
        return () => { cancelled = true; };
    }, [group, search, page, queryKey]);

    // Yazmayı bırakınca aramayı adrese yaz (sayfa başa döner)
    useEffect(() => {
        if (searchText.trim() === search) return;
        const timer = window.setTimeout(() => {
            setParams((prev) => {
                const next = new URLSearchParams(prev);
                const term = searchText.trim();
                if (term) next.set('ara', term); else next.delete('ara');
                next.delete('sayfa');
                return next;
            }, { replace: true, preventScrollReset: true });
        }, SEARCH_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [searchText, search, setParams]);

    const selectFilter = (key: FilterKey) =>
        updateParams({ durum: key === 'tumu' ? null : key, sayfa: null });

    const clearAll = () => {
        setSearchText('');
        updateParams({ durum: null, ara: null, sayfa: null });
    };

    const total = summary ? countFor('tumu', summary) : null;
    const replied = summary?.awaitingCustomer ?? 0;
    const active = summary ? countFor('devam', summary) : 0;
    const isFiltered = filterKey !== 'tumu' || !!search;

    return (
        <div className="ph">
            <div className="ph-head">
                <div>
                    <h2 className="ph-greeting">Merhaba {session?.username}</h2>
                    <p className="ph-lead">
                        {summary === null ? ' '
                            : replied > 0 ? `${replied} talebinize destek ekibi yanıt verdi.`
                            : active > 0 ? `${active} talebiniz üzerinde çalışılıyor.`
                            : 'Şu an devam eden bir talebiniz yok.'}
                    </p>
                </div>
                <Link to={paths.portalNewTicket(company.code)} className="lp-btn lp-btn-primary ph-new">
                    Yeni talep oluştur
                </Link>
            </div>

            {total === 0 ? (
                <div className="ph-empty-first">
                    <h3 className="lp-h3">Henüz talebiniz yok</h3>
                    <p>
                        Bir sorun yaşadığınızda talep oluşturun. Destek ekibinin yanıtları burada görünür;
                        yeni bir yanıt geldiğinde talebiniz öne çıkar.
                    </p>
                    <Link to={paths.portalNewTicket(company.code)} className="lp-btn lp-btn-primary">İlk talebinizi oluşturun</Link>
                </div>
            ) : (
                <>
                    <div className="ph-filters" role="group" aria-label="Talepleri filtrele">
                        {filters.map((f) => (
                            <button key={f.key} type="button" aria-pressed={filterKey === f.key}
                                className={`ph-filter ph-filter-${f.key}${filterKey === f.key ? ' active' : ''}`}
                                onClick={() => selectFilter(f.key)}>
                                <span className="ph-filter-count">{summary ? countFor(f.key, summary) : '–'}</span>
                                <span className="ph-filter-label">{f.label}</span>
                            </button>
                        ))}
                    </div>

                    <section className="ph-list card card-flush" aria-labelledby="myTicketsTitle">
                        <div className="ph-toolbar">
                            <h3 id="myTicketsTitle" className="ph-list-title">Taleplerim</h3>
                            <div className="ph-search">
                                <svg className="ph-search-icon" viewBox="0 0 20 20" aria-hidden="true">
                                    <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
                                    <path d="m14 14 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                <label htmlFor="ticketSearch" className="sr-only">Taleplerde ara</label>
                                <input id="ticketSearch" type="search" className="ph-search-input"
                                    placeholder="Konu ya da talep numarası" maxLength={ticketLimits.titleMax}
                                    value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                            </div>
                        </div>

                        {listError && (
                            <div className="alert alert-error ph-alert" role="alert">
                                {listError}{' '}
                                <button type="button" className="link-button" onClick={() => setRetry((r) => r + 1)}>Tekrar dene</button>
                            </div>
                        )}

                        {!shown && loading && <SkeletonRows rows={4} label="Talepleriniz yükleniyor" />}

                        {shown && shown.items.length === 0 && !loading && (
                            <div className="ph-empty">
                                <p>
                                    {search
                                        ? `"${search}" ile eşleşen talep bulunamadı.`
                                        : filterKey === 'yanit'
                                            ? 'Yanıtınızı bekleyen bir talep yok.'
                                            : 'Bu filtrede talep yok.'}
                                </p>
                                {isFiltered && (
                                    <button type="button" className="lp-btn lp-btn-outline" onClick={clearAll}>Tüm taleplerimi göster</button>
                                )}
                            </div>
                        )}

                        {shown && shown.items.length > 0 && (
                            <ul className={`ph-rows${loading ? ' is-loading' : ''}`} aria-busy={loading}>
                                {shown.items.map((t) => <TicketRow key={t.id} ticket={t} companyCode={company.code} />)}
                            </ul>
                        )}

                        {shown && shown.totalPages > 1 && (
                            <div className="pagination">
                                <span className="text-muted">Sayfa {shown.page} / {shown.totalPages}</span>
                                <div className="pagination-buttons">
                                    <button type="button" className="btn-secondary btn-sm" disabled={page <= 1}
                                        onClick={() => updateParams({ sayfa: page - 1 > 1 ? String(page - 1) : null })}>Önceki</button>
                                    <button type="button" className="btn-secondary btn-sm" disabled={page >= shown.totalPages}
                                        onClick={() => updateParams({ sayfa: String(page + 1) })}>Sonraki</button>
                                </div>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

function TicketRow({ ticket: t, companyCode }: { ticket: TicketDto; companyCode: string }) {
    const isActive = t.status === 'Open' || t.status === 'InProgress';
    const replied = isActive && t.lastPublicReplyByStaff;

    return (
        <li>
            <Link to={paths.portalTicket(companyCode, t.id)} className={`ph-row${replied ? ' is-replied' : ''}`}>
                <span className="ph-row-ref">{ticketRef(t.number)}</span>
                <span className="ph-row-main">
                    <span className="ph-row-title">{t.title}</span>
                    <span className="ph-row-meta">
                        <StatusPill status={t.status} />
                        {replied && <span className="ph-replied">Destek yanıtladı</span>}
                    </span>
                </span>
                <time className="ph-row-time" dateTime={t.lastActivityAt} title={formatDateTime(t.lastActivityAt)}>
                    {formatRelative(t.lastActivityAt)}
                </time>
            </Link>
        </li>
    );
}
