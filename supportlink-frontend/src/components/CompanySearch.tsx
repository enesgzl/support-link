import axios from 'axios';
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCompanies } from '../api/companiesApi';
import type { PublicCompanyDto } from '../api/types';
import { paths } from '../routes';

const MIN_LENGTH = 2;
const DEBOUNCE_MS = 250;
const COMPANY_CODE_PATTERN = /^[a-zA-Z0-9-]{3,30}$/;

type SearchResult =
    | { term: string; attempt: number; items: PublicCompanyDto[] }
    | { term: string; attempt: number; error: 'limited' | 'failed' };

// Şirket adının baş harfinden her şirket için sabit renkli bir rozet
const avatarColors = ['#2563eb', '#0f766e', '#b45309', '#7c3aed', '#be123c', '#0369a1'];
function avatarColor(code: string) {
    let hash = 0;
    for (const ch of code) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return avatarColors[hash % avatarColors.length];
}

// Ana sayfadaki büyük arama kutusu: müşteri şirketin adını (ya da kodunu) yazar, listeden seçip
// o şirketin destek sayfasına gider. Erişilebilir combobox: ok tuşları, Enter, Escape.
export function CompanySearch() {
    const navigate = useNavigate();
    const baseId = useId();
    const listId = `${baseId}-list`;
    const hintId = `${baseId}-hint`;

    const [query, setQuery] = useState('');
    const [result, setResult] = useState<SearchResult | null>(null);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [message, setMessage] = useState('');
    // Hata sonrası aynı metinle yeniden denemek için artırılır
    const [attempt, setAttempt] = useState(0);
    const cache = useRef(new Map<string, PublicCompanyDto[]>());

    const term = query.trim();
    const canSearch = term.length >= MIN_LENGTH;
    // Sonuç yalnızca şu an yazılı olan metne aitse gösterilir (eski istekler ekrana düşmez)
    const current = canSearch && result?.term === term && result.attempt === attempt ? result : null;
    const items = current && 'items' in current ? current.items : [];
    const error = current && 'error' in current ? current.error : null;
    const loading = canSearch && !current;
    const active = activeIndex < items.length ? activeIndex : -1;
    const showPanel = open && canSearch;

    useEffect(() => {
        if (!canSearch) return;
        const cached = cache.current.get(term);
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            if (cached) {
                setResult({ term, attempt, items: cached });
                return;
            }
            searchCompanies(term, controller.signal)
                .then((found) => {
                    cache.current.set(term, found);
                    setResult({ term, attempt, items: found });
                })
                .catch((err) => {
                    if (controller.signal.aborted) return;
                    const limited = axios.isAxiosError(err) && err.response?.status === 429;
                    setResult({ term, attempt, error: limited ? 'limited' : 'failed' });
                });
        }, cached ? 0 : DEBOUNCE_MS);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [canSearch, term, attempt]);

    const goTo = (company: PublicCompanyDto) => navigate(paths.portal(company.code));

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setOpen(true);

        if (!canSearch) {
            setMessage('Aramak için şirketin adından en az 2 harf yazın.');
            return;
        }
        if (error) {
            setAttempt((a) => a + 1);
            return;
        }
        if (active >= 0) return goTo(items[active]);

        const exactCode = items.find((c) => c.code === term.toUpperCase());
        if (exactCode) return goTo(exactCode);
        if (items.length === 1) return goTo(items[0]);
        if (items.length > 1) {
            setMessage('Birden fazla şirket bulundu, listeden seçin.');
            return;
        }
        // Sonuç henüz gelmediyse ve şirket kodu gibi görünüyorsa doğrudan portala geç
        if (loading && COMPANY_CODE_PATTERN.test(term)) {
            navigate(paths.portal(term.toUpperCase()));
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (items.length === 0) return;
            e.preventDefault();
            setOpen(true);
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActiveIndex((i) => {
                const from = i < items.length ? i : -1;
                return (from + step + items.length) % items.length;
            });
        } else if (e.key === 'Escape') {
            setOpen(false);
            setActiveIndex(-1);
        }
    };

    return (
        <form className="cs" role="search" onSubmit={handleSubmit}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
            <label htmlFor={`${baseId}-input`} className="cs-label">Şirket adı</label>
            <div className="cs-box">
                <div className="cs-field">
                    <div className="cs-input-wrap">
                        <svg className="cs-icon" viewBox="0 0 20 20" aria-hidden="true">
                            <circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.8" />
                            <path d="M13 13l4.25 4.25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                        <input
                            id={`${baseId}-input`}
                            className="cs-input"
                            type="text"
                            role="combobox"
                            aria-autocomplete="list"
                            aria-expanded={showPanel}
                            aria-controls={listId}
                            aria-activedescendant={showPanel && active >= 0 ? `${baseId}-opt-${active}` : undefined}
                            aria-describedby={hintId}
                            placeholder="Örn: Acme"
                            value={query}
                            maxLength={50}
                            autoComplete="off"
                            spellCheck={false}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setActiveIndex(-1);
                                setMessage('');
                                setOpen(true);
                            }}
                            onFocus={() => setOpen(true)}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <button type="submit" className="lp-btn lp-btn-primary cs-submit">Destek sayfasına git</button>
                </div>

                {showPanel && (
                    <div className="cs-panel">
                        {loading && (
                            <div className="cs-loading" aria-hidden="true">
                                <span className="cs-skeleton" />
                                <span className="cs-skeleton" />
                            </div>
                        )}
                        {error && (
                            <div className="cs-state">
                                <span>
                                    {error === 'limited'
                                        ? 'Çok hızlı arama yaptınız. Birkaç saniye bekleyip tekrar deneyin.'
                                        : 'Arama şu an yapılamıyor. Bağlantınızı kontrol edip tekrar deneyin.'}
                                </span>
                                <button type="button" className="cs-retry" onClick={() => setAttempt((a) => a + 1)}>Tekrar dene</button>
                            </div>
                        )}
                        {current && !error && items.length === 0 && (
                            <div className="cs-state">
                                <strong>“{term}” ile eşleşen bir şirket bulamadık.</strong>
                                <span>Adı farklı yazmayı deneyin ya da şirketin size verdiği destek linkini kullanın.</span>
                            </div>
                        )}
                        <ul id={listId} role="listbox" aria-label="Bulunan şirketler" className="cs-list" hidden={items.length === 0}>
                            {items.map((company, index) => (
                                <li
                                    key={company.code}
                                    id={`${baseId}-opt-${index}`}
                                    role="option"
                                    aria-selected={index === active}
                                    className={`cs-option${index === active ? ' active' : ''}`}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => goTo(company)}
                                >
                                    <span className="cs-avatar" style={{ background: avatarColor(company.code) }} aria-hidden="true">
                                        {company.name.trim().charAt(0).toLocaleUpperCase('tr')}
                                    </span>
                                    <span className="cs-option-text">
                                        <span className="cs-option-name">{company.name}</span>
                                        <span className="cs-option-code">Şirket kodu: {company.code}</span>
                                    </span>
                                    <span className="cs-option-go" aria-hidden="true">Destek sayfası</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <p id={hintId} className="cs-hint" role={message ? 'alert' : undefined}>
                {message || 'Şirket size bir destek linki ya da şirket kodu verdiyse onu da kullanabilirsiniz.'}
            </p>
            <span className="sr-only" aria-live="polite">
                {current && !error ? `${items.length} şirket bulundu` : ''}
            </span>
        </form>
    );
}
