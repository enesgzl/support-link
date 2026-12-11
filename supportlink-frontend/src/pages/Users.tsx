import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { roleLabels, roles, type UserDto, type UserRole } from '../api/types';
import { changeUserRole, createUser, getUsers, resetUserPassword, setUserActive } from '../api/usersApi';
import { useAuth } from '../auth/useAuth';
import { Dialog } from '../components/Dialog';
import { SkeletonRows } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';
import { paths } from '../routes';
import { formatDateTime, formatRelative } from '../utils/format';
import { generateTemporaryPassword } from '../utils/password';

type Tab = 'ekip' | 'musteriler';

// Onay penceresi gerektiren işlemler (aktif yapmak doğrudan uygulanır)
type PendingAction =
    | { kind: 'deactivate'; user: UserDto }
    | { kind: 'role'; user: UserDto; role: 'Agent' | 'Admin' }
    | { kind: 'reset'; user: UserDto };

// Yalnızca Admin (ProtectedRoute requireAdmin ile korunur)
export default function Users() {
    const { session } = useAuth();
    const toast = useToast();
    const [params, setParams] = useSearchParams();
    const tab: Tab = params.get('sekme') === 'musteriler' ? 'musteriler' : 'ekip';

    const [users, setUsers] = useState<UserDto[] | null>(null);
    const [loadError, setLoadError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    const [pending, setPending] = useState<PendingAction | null>(null);
    const [createOpen, setCreateOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getUsers()
            .then((result) => { if (!cancelled) { setUsers(result); setLoadError(''); } })
            .catch((err) => { if (!cancelled) setLoadError(getErrorMessage(err, 'Kullanıcılar yüklenemedi.')); });
        return () => { cancelled = true; };
    }, [reloadKey]);

    const reload = () => setReloadKey((k) => k + 1);

    const team = users?.filter((u) => u.role !== 'Customer') ?? [];
    const customers = users?.filter((u) => u.role === 'Customer') ?? [];
    const activeAdminCount = team.filter((u) => u.role === 'Admin' && u.isActive).length;

    // Kendi hesabı ve son aktif yönetici için kısıtlamanın nedeni (düğmelerin yerine gösterilir)
    const lockReason = (u: UserDto): string | null => {
        if (u.id === session?.userId) return 'Kendi hesabınız';
        if (u.role === 'Admin' && u.isActive && activeAdminCount === 1) return 'Son aktif yönetici';
        return null;
    };

    const selectTab = (next: Tab) => {
        setParams(next === 'ekip' ? {} : { sekme: next }, { replace: true });
    };

    const activate = async (u: UserDto) => {
        try {
            await setUserActive(u.id, true);
            toast.show(`${u.username} yeniden aktif. Giriş yapabilir.`);
            reload();
        } catch (err) {
            toast.show(getErrorMessage(err, 'Kullanıcı aktif yapılamadı.'), 'error');
        }
    };

    const actionsFor = (u: UserDto) => {
        const locked = lockReason(u);
        const isSelf = u.id === session?.userId;
        return (
            <div className="row-actions">
                {u.role !== 'Customer' && !locked && (
                    <button type="button" className="btn-secondary btn-sm"
                        onClick={() => setPending({ kind: 'role', user: u, role: u.role === 'Admin' ? 'Agent' : 'Admin' })}>
                        {u.role === 'Admin' ? 'Destek uzmanı yap' : 'Yönetici yap'}
                    </button>
                )}
                {u.isActive
                    ? !locked && (
                        <button type="button" className="btn-secondary btn-sm"
                            onClick={() => setPending({ kind: 'deactivate', user: u })}>
                            Pasif yap
                        </button>
                    )
                    : (
                        <button type="button" className="btn-secondary btn-sm" onClick={() => activate(u)}>
                            Aktif yap
                        </button>
                    )}
                {!isSelf && (
                    <button type="button" className="btn-secondary btn-sm"
                        onClick={() => setPending({ kind: 'reset', user: u })}>
                        Geçici şifre ver
                    </button>
                )}
                {locked && <span className="row-lock">{locked}</span>}
            </div>
        );
    };

    return (
        <>
            <div className="panel-head">
                <h1 className="panel-title">Kullanıcılar</h1>
                <button type="button" className="btn-primary btn-auto" onClick={() => setCreateOpen(true)}>Kullanıcı ekle</button>
            </div>

            {session && <PortalLinkCard companyCode={session.companyCode} />}

            <div className="card card-flush">
                <div className="tabs" role="tablist" aria-label="Kullanıcı grupları">
                    <button type="button" role="tab" id="tab-ekip" aria-controls="panel-users"
                        aria-selected={tab === 'ekip'} className="tab" onClick={() => selectTab('ekip')}>
                        Destek ekibi {users && <span className="tab-count">{team.length}</span>}
                    </button>
                    <button type="button" role="tab" id="tab-musteriler" aria-controls="panel-users"
                        aria-selected={tab === 'musteriler'} className="tab" onClick={() => selectTab('musteriler')}>
                        Müşteriler {users && <span className="tab-count">{customers.length}</span>}
                    </button>
                </div>

                <div id="panel-users" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                    {loadError && <div className="alert alert-error users-alert" role="alert">{loadError}</div>}

                    {users === null ? (
                        !loadError && <div className="users-loading"><SkeletonRows rows={4} label="Kullanıcılar yükleniyor" /></div>
                    ) : tab === 'ekip' ? (
                        <div className="table-scroll">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Kullanıcı</th>
                                        <th>Rol</th>
                                        <th>Durum</th>
                                        <th title="Üzerine atanmış açık ve devam eden talepler">Açık talep</th>
                                        <th>Son giriş</th>
                                        <th className="cell-actions"><span className="sr-only">İşlemler</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {team.map((u) => (
                                        <tr key={u.id} className={u.isActive ? undefined : 'row-inactive'}>
                                            <td className="cell-title">
                                                {u.username}
                                                {u.id === session?.userId && <span className="cell-meta">siz</span>}
                                            </td>
                                            <td><span className={`badge role-${u.role}`}>{roleLabels[u.role]}</span></td>
                                            <td><ActiveState active={u.isActive} /></td>
                                            <td className="cell-number">{u.openTicketCount}</td>
                                            <td><LastLogin at={u.lastLoginAt} /></td>
                                            <td className="cell-actions">{actionsFor(u)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : customers.length === 0 ? (
                        <div className="users-empty">
                            <p className="cell-title">Henüz müşteri yok</p>
                            <p className="text-muted">
                                Portal linkini paylaştığınızda müşteriler kendi hesaplarını açar ve burada listelenir.
                            </p>
                        </div>
                    ) : (
                        <div className="table-scroll">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Müşteri</th>
                                        <th>Durum</th>
                                        <th title="Açtığı açık ve devam eden talepler">Açık talep</th>
                                        <th>Son giriş</th>
                                        <th>Kayıt</th>
                                        <th className="cell-actions"><span className="sr-only">İşlemler</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers.map((u) => (
                                        <tr key={u.id} className={u.isActive ? undefined : 'row-inactive'}>
                                            <td className="cell-title">{u.username}</td>
                                            <td><ActiveState active={u.isActive} /></td>
                                            <td className="cell-number">{u.openTicketCount}</td>
                                            <td><LastLogin at={u.lastLoginAt} /></td>
                                            <td>{formatDateTime(u.createdAt)}</td>
                                            <td className="cell-actions">{actionsFor(u)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Dışarı tıklamak kapatmaz: yazılanlar ya da gösterilen şifre kaybolmasın */}
            <Dialog open={createOpen} title="Kullanıcı ekle" onClose={() => setCreateOpen(false)} closeOnBackdrop={false}>
                <CreateUserBody companyCode={session?.companyCode ?? ''} initialRole={tab === 'ekip' ? 'Agent' : 'Customer'}
                    onCreated={(role) => { selectTab(role === 'Customer' ? 'musteriler' : 'ekip'); reload(); }}
                    onClose={() => setCreateOpen(false)} />
            </Dialog>

            <Dialog open={pending !== null} title={dialogTitle(pending)} onClose={() => setPending(null)}>
                {pending && (
                    <PendingActionBody action={pending} onChanged={reload} onClose={() => setPending(null)} />
                )}
            </Dialog>
        </>
    );
}

function dialogTitle(action: PendingAction | null): string {
    if (!action) return '';
    switch (action.kind) {
        case 'deactivate': return `${action.user.username} pasif yapılsın mı?`;
        case 'role': return action.role === 'Admin'
            ? `${action.user.username} yönetici yapılsın mı?`
            : `${action.user.username} destek uzmanı yapılsın mı?`;
        case 'reset': return `${action.user.username} için geçici şifre`;
    }
}

function PendingActionBody({ action, onChanged, onClose }: {
    action: PendingAction;
    onChanged: () => void;
    onClose: () => void;
}) {
    const toast = useToast();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [password, setPassword] = useState(() => generateTemporaryPassword());
    const [issued, setIssued] = useState<string | null>(null);

    // İşlemi uygular; başarılıysa listeyi yeniler
    const run = async (task: () => Promise<void>): Promise<boolean> => {
        setBusy(true);
        setError('');
        try {
            await task();
            onChanged();
            return true;
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem tamamlanamadı.'));
            return false;
        } finally {
            setBusy(false);
        }
    };

    const finish = async (task: () => Promise<void>, message: string) => {
        if (await run(task)) {
            toast.show(message);
            onClose();
        }
    };

    const { user } = action;
    const errorBox = error && <div className="alert alert-error" role="alert">{error}</div>;

    if (action.kind === 'deactivate') {
        return (
            <>
                {errorBox}
                <p className="dialog-text">
                    {user.username} hemen oturumdan çıkarılır ve tekrar aktif yapılana kadar giriş yapamaz.
                </p>
                {user.role !== 'Customer' && user.openTicketCount > 0 && (
                    <p className="dialog-text">
                        Üzerindeki {user.openTicketCount} açık talep boşa çıkar ve “Atanmamış” listesine düşer.
                    </p>
                )}
                <div className="dialog-actions">
                    <button type="button" className="btn-secondary btn-auto" onClick={onClose}>Vazgeç</button>
                    <button type="button" className="btn-danger btn-auto" disabled={busy}
                        onClick={() => finish(() => setUserActive(user.id, false), `${user.username} pasif yapıldı.`)}>
                        {busy ? 'Uygulanıyor...' : 'Pasif yap'}
                    </button>
                </div>
            </>
        );
    }

    if (action.kind === 'role') {
        const toAdmin = action.role === 'Admin';
        return (
            <>
                {errorBox}
                <p className="dialog-text">
                    {toAdmin
                        ? 'Yönetici; kullanıcı ekleyebilir, rolleri ve şifreleri yönetebilir, talep silebilir.'
                        : 'Destek uzmanı talepleri yönetir; kullanıcıları yönetemez ve talep silemez.'}
                </p>
                <p className="dialog-text">{user.username} oturumdan çıkarılır ve yeni rolüyle tekrar giriş yapar.</p>
                <div className="dialog-actions">
                    <button type="button" className="btn-secondary btn-auto" onClick={onClose}>Vazgeç</button>
                    <button type="button" className="btn-primary btn-auto" disabled={busy}
                        onClick={() => finish(
                            () => changeUserRole(user.id, action.role),
                            `${user.username} artık ${toAdmin ? 'yönetici' : 'destek uzmanı'}.`,
                        )}>
                        {busy ? 'Uygulanıyor...' : toAdmin ? 'Yönetici yap' : 'Destek uzmanı yap'}
                    </button>
                </div>
            </>
        );
    }

    // Geçici şifre: önce öneri, verildikten sonra yalnızca bir kez gösterim
    if (issued) {
        return (
            <>
                <p className="dialog-text">
                    Şifre değişti ve {user.username} oturumdan çıkarıldı. Bu şifreyi kendisine iletin;
                    pencereyi kapattıktan sonra tekrar gösterilmez.
                </p>
                <CopyField value={issued} label="Geçici şifre" />
                <p className="dialog-text text-muted">
                    Giriş yaptıktan sonra “Şifremi değiştir” ile kendi şifresini belirleyebilir.
                </p>
                <div className="dialog-actions">
                    <button type="button" className="btn-primary btn-auto" onClick={onClose}>Tamam</button>
                </div>
            </>
        );
    }

    const handleReset = async (e: FormEvent) => {
        e.preventDefault();
        if (await run(() => resetUserPassword(user.id, password))) setIssued(password);
    };

    return (
        <form onSubmit={handleReset} className="form-stack">
            {errorBox}
            <p className="dialog-text">Mevcut şifresi geçersiz olur ve açık oturumları kapanır.</p>
            <div>
                <label className="input-label" htmlFor="tempPassword">Geçici şifre</label>
                <div className="copy-row">
                    <input id="tempPassword" className="input-field input-mono" value={password}
                        onChange={(e) => setPassword(e.target.value)} autoComplete="off" spellCheck={false}
                        minLength={8} maxLength={128} required />
                    <button type="button" className="btn-secondary" onClick={() => setPassword(generateTemporaryPassword())}>
                        Yeni öner
                    </button>
                </div>
                <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>
            </div>
            <div className="dialog-actions">
                <button type="button" className="btn-secondary btn-auto" onClick={onClose}>Vazgeç</button>
                <button type="submit" className="btn-primary btn-auto" disabled={busy}>
                    {busy ? 'Uygulanıyor...' : 'Şifreyi ver'}
                </button>
            </div>
        </form>
    );
}

function ActiveState({ active }: { active: boolean }) {
    return (
        <span className={`pill ${active ? 'pill-active' : 'pill-inactive'}`}>
            <span className="pill-dot" aria-hidden="true" />
            {active ? 'Aktif' : 'Pasif'}
        </span>
    );
}

function LastLogin({ at }: { at: string | null }) {
    if (!at) return <span className="text-muted">Hiç giriş yapmadı</span>;
    return <time dateTime={at} title={formatDateTime(at)}>{formatRelative(at)}</time>;
}

function CreateUserBody({ companyCode, initialRole, onCreated, onClose }: {
    companyCode: string;
    initialRole: UserRole;
    onCreated: (role: UserRole) => void;
    onClose: () => void;
}) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState(() => generateTemporaryPassword());
    // Rol, pencere açıldığındaki sekmeye göre seçili gelir
    const [role, setRole] = useState<UserRole>(initialRole);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [created, setCreated] = useState<string | null>(null);

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await createUser({ username, password, role });
            setCreated(username.trim().toLowerCase());
            onCreated(role);
        } catch (err) {
            setError(getErrorMessage(err, 'Kullanıcı eklenemedi.'));
        } finally {
            setSubmitting(false);
        }
    };

    if (created) {
        return (
            <>
                <p className="dialog-text" role="status">
                    <strong>{created}</strong> eklendi. Giriş bilgilerini kendisine iletin;
                    şifre, pencereyi kapattıktan sonra tekrar gösterilmez.
                </p>
                <div>
                    <span className="input-label">Geçici şifre</span>
                    <CopyField value={password} label="Geçici şifre" />
                </div>
                <p className="dialog-text text-muted">Şirket kodu: <strong>{companyCode}</strong></p>
                <div className="dialog-actions">
                    <button type="button" className="btn-primary btn-auto" autoFocus onClick={onClose}>Tamam</button>
                </div>
            </>
        );
    }

    return (
        <form onSubmit={handleCreate} className="form-stack">
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <div>
                <label className="input-label" htmlFor="newUsername">Kullanıcı adı</label>
                <input id="newUsername" className="input-field" placeholder="örn: ayse.yilmaz" autoFocus
                    value={username} onChange={(e) => setUsername(e.target.value)}
                    autoComplete="off" maxLength={50} required />
            </div>
            <div>
                <label className="input-label" htmlFor="newRole">Rol</label>
                <select id="newRole" className="select-field" value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}>
                    {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
                </select>
            </div>
            <div>
                <label className="input-label" htmlFor="newPassword">Geçici şifre</label>
                <div className="copy-row">
                    <input id="newPassword" className="input-field input-mono"
                        value={password} onChange={(e) => setPassword(e.target.value)}
                        autoComplete="off" spellCheck={false} minLength={8} maxLength={128} required />
                    <button type="button" className="btn-secondary" onClick={() => setPassword(generateTemporaryPassword())}>
                        Yeni öner
                    </button>
                </div>
                <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>
            </div>
            <div className="dialog-actions">
                <button type="button" className="btn-secondary btn-auto" onClick={onClose}>Vazgeç</button>
                <button type="submit" className="btn-primary btn-auto" disabled={submitting}>
                    {submitting ? 'Ekleniyor...' : 'Kullanıcıyı ekle'}
                </button>
            </div>
        </form>
    );
}

function CopyField({ value, label }: { value: string; label: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // Pano erişimi yoksa metin elle seçilip kopyalanabilir
        }
    };

    return (
        <div className="copy-row">
            <input className="input-field input-mono" value={value} readOnly aria-label={label}
                onFocus={(e) => e.target.select()} />
            <button type="button" className="btn-secondary" onClick={handleCopy}>
                {copied ? 'Kopyalandı' : 'Kopyala'}
            </button>
        </div>
    );
}

// Müşterilerin kendi kendine kayıt olup talep açacağı portal adresi (müşterilere paylaşılır)
function PortalLinkCard({ companyCode }: { companyCode: string }) {
    const url = `${window.location.origin}${paths.portal(companyCode)}`;

    return (
        <section className="card portal-link" aria-labelledby="portalLinkTitle">
            <div>
                <h2 id="portalLinkTitle" className="card-title">Müşteri portalı linkiniz</h2>
                <p className="text-muted">Müşterileriniz bu linkten hesap açar ve talep iletir.</p>
            </div>
            <CopyField value={url} label="Müşteri portalı linki" />
        </section>
    );
}
