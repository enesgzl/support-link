import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { login, registerCustomer } from '../api/authApi';
import { getPublicCompany } from '../api/companiesApi';
import { getErrorMessage } from '../api/errors';
import type { PublicCompanyDto } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { ChangePasswordDialog } from '../components/ChangePasswordDialog';
import { PublicHeader } from '../components/PublicHeader';
import { SkeletonRows } from '../components/Skeleton';
import { paths } from '../routes';

type LoadState =
    | { status: 'loading' }
    | { status: 'notFound' }
    | { status: 'error'; message: string }
    | { status: 'ready'; company: PublicCompanyDto };

// Müşteri portalı düzeni: /destek/:code
// Şirketi yükler, oturuma göre giriş formu / uyarı / portal sayfasını (Outlet) gösterir.
export default function Portal() {
    const { code = '' } = useParams();
    const { session, signOut } = useAuth();
    // Yükleme sonucu hangi kod için (kod değişince yeniden "yükleniyor" olur)
    const [result, setResult] = useState<{ code: string; state: LoadState } | null>(null);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const state: LoadState = result?.code === code ? result.state : { status: 'loading' };

    useEffect(() => {
        let cancelled = false;
        getPublicCompany(code)
            .then((company) => { if (!cancelled) setResult({ code, state: { status: 'ready', company } }); })
            .catch((err) => {
                if (cancelled) return;
                const status = axios.isAxiosError(err) ? err.response?.status : undefined;
                setResult({
                    code,
                    state: status === 404 || status === 400
                        ? { status: 'notFound' }
                        : { status: 'error', message: getErrorMessage(err, 'Destek sayfası yüklenemedi.') },
                });
            });
        return () => { cancelled = true; };
    }, [code]);

    const company = state.status === 'ready' ? state.company : null;
    const isCustomerHere = !!session && !!company && session.role === 'Customer' && session.companyCode === company.code;

    const headerActions = isCustomerHere ? (
        <>
            <span className="lp-header-user">{session.username}</span>
            <button type="button" className="lp-btn lp-btn-quiet" onClick={() => setPasswordOpen(true)}>Şifremi değiştir</button>
            <button type="button" className="lp-btn lp-btn-quiet" onClick={signOut}>Çıkış yap</button>
            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </>
    ) : null;

    return (
        <div className="lp portal">
            <PublicHeader actions={headerActions} />

            {state.status === 'loading' && (
                <main className="lp-container portal-main"><SkeletonRows rows={3} label="Destek sayfası yükleniyor" /></main>
            )}

            {state.status === 'notFound' && (
                <main className="lp-container portal-main">
                    <div className="portal-notice">
                        <h1 className="portal-title">Şirket bulunamadı</h1>
                        <p>"{code}" koduyla kayıtlı bir şirket yok. Hizmet aldığınız şirketin size verdiği linki kontrol edin.</p>
                        <Link to={paths.home} className="lp-btn lp-btn-outline">Ana sayfaya dön</Link>
                    </div>
                </main>
            )}

            {state.status === 'error' && (
                <main className="lp-container portal-main">
                    <div className="alert alert-error" role="alert">{state.message}</div>
                </main>
            )}

            {company && (
                <>
                    <div className={`portal-band${isCustomerHere ? ' is-compact' : ''}`}>
                        <div className="lp-container portal-band-inner">
                            <div>
                                <h1 className="portal-title">{company.name} destek merkezi</h1>
                                {!isCustomerHere && (
                                    <p className="portal-subtitle">Taleplerinizi buradan iletin ve yanıtları takip edin.</p>
                                )}
                            </div>
                            {isCustomerHere && (
                                <nav className="portal-nav" aria-label="Destek merkezi">
                                    <NavLink to={paths.portal(company.code)} end
                                        className={({ isActive }) => `portal-nav-link${isActive ? ' active' : ''}`}>
                                        Taleplerim
                                    </NavLink>
                                    <NavLink to={paths.portalNewTicket(company.code)}
                                        className={({ isActive }) => `portal-nav-link portal-nav-new${isActive ? ' active' : ''}`}>
                                        Yeni talep
                                    </NavLink>
                                </nav>
                            )}
                        </div>
                    </div>

                    <main className="lp-container portal-main">
                        {!session ? (
                            <PortalAuth company={company} />
                        ) : session.role !== 'Customer' ? (
                            <div className="portal-notice">
                                <h2 className="lp-h3">Bu sayfa müşteriler içindir</h2>
                                <p>Destek ekibi hesabıyla giriş yaptınız. Talepleri yönetim panelinden yanıtlayabilirsiniz.</p>
                                <Link to={paths.panelTickets} className="lp-btn lp-btn-primary">Panele git</Link>
                            </div>
                        ) : !isCustomerHere ? (
                            <div className="portal-notice">
                                <h2 className="lp-h3">Farklı bir şirketin hesabıyla giriş yaptınız</h2>
                                <p>
                                    Şu an {session.companyName} müşterisi olarak oturumunuz açık. {company.name} için
                                    talep açmak istiyorsanız çıkış yapıp bu şirketteki hesabınızla giriş yapın.
                                </p>
                                <div className="portal-notice-actions">
                                    <button type="button" className="lp-btn lp-btn-primary" onClick={signOut}>Çıkış yap</button>
                                    <Link to={paths.portal(session.companyCode)} className="lp-btn lp-btn-outline">
                                        {session.companyName} destek sayfasına git
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <Outlet context={company} />
                        )}
                    </main>
                </>
            )}
        </div>
    );
}

type AuthMode = 'login' | 'register';

// Giriş yapılmamışken portaldaki giriş / kayıt formu (şirket kodu adresten gelir)
function PortalAuth({ company }: { company: PublicCompanyDto }) {
    const { signIn } = useAuth();
    const [mode, setMode] = useState<AuthMode>('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isRegister = mode === 'register';

    const switchMode = (next: AuthMode) => {
        setMode(next);
        setError('');
        setPassword('');
        setPasswordConfirm('');
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (isRegister && password !== passwordConfirm) {
            setError('Şifreler birbiriyle eşleşmiyor.');
            return;
        }
        setSubmitting(true);
        try {
            const request = { companyCode: company.code, username, password };
            const response = isRegister ? await registerCustomer(request) : await login(request);
            // Oturum açılınca Portal düzeni bulunduğu sayfayı (liste ya da talep) gösterir
            signIn(response);
        } catch (err) {
            setError(getErrorMessage(err, isRegister ? 'Hesap oluşturulamadı.' : 'Giriş başarısız.'));
            setSubmitting(false);
        }
    };

    return (
        <div className="portal-auth card">
            <div className="portal-tabs" role="tablist" aria-label="Giriş veya kayıt">
                <button type="button" role="tab" aria-selected={!isRegister}
                    className={`portal-tab${!isRegister ? ' active' : ''}`} onClick={() => switchMode('login')}>
                    Giriş yap
                </button>
                <button type="button" role="tab" aria-selected={isRegister}
                    className={`portal-tab${isRegister ? ' active' : ''}`} onClick={() => switchMode('register')}>
                    Hesap oluştur
                </button>
            </div>

            <p className="text-muted portal-auth-hint">
                {isRegister
                    ? `${company.name} destek sayfası için bir hesap oluşturun. Taleplerinizi bu hesapla takip edeceksiniz.`
                    : 'Daha önce oluşturduğunuz hesapla giriş yapın.'}
            </p>

            {error && <div className="alert alert-error" role="alert">{error}</div>}

            <form onSubmit={handleSubmit} className="form-stack">
                <div>
                    <label className="input-label" htmlFor="portalUsername">Kullanıcı adı</label>
                    <input id="portalUsername" className="input-field" value={username}
                        onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={50} required />
                    {isRegister && <small className="input-hint">3-50 karakter; harf, rakam, '.', '_' veya '-'.</small>}
                </div>
                <div>
                    <label className="input-label" htmlFor="portalPassword">Şifre</label>
                    <input id="portalPassword" type="password" className="input-field" value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={isRegister ? 'new-password' : 'current-password'} required />
                    {isRegister && <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>}
                </div>
                {isRegister && (
                    <div>
                        <label className="input-label" htmlFor="portalPasswordConfirm">Şifre (tekrar)</label>
                        <input id="portalPasswordConfirm" type="password" className="input-field" value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)} autoComplete="new-password" required />
                    </div>
                )}
                <button type="submit" className="btn-primary btn-lg" disabled={submitting}>
                    {submitting ? 'Lütfen bekleyin...' : isRegister ? 'Hesap oluştur' : 'Giriş yap'}
                </button>
            </form>
        </div>
    );
}
