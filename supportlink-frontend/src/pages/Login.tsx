import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login, register } from '../api/authApi';
import { getErrorMessage } from '../api/errors';
import { useAuth } from '../auth/useAuth';
import { Logo } from '../components/Logo';

type Mode = 'login' | 'register';

export default function Login() {
    const { session, signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/tickets';

    const [mode, setMode] = useState<Mode>('login');
    const [companyName, setCompanyName] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Zaten giriş yapılmışsa login ekranını gösterme
    if (session) return <Navigate to={redirectTo} replace />;

    const isRegister = mode === 'register';

    const switchMode = () => {
        setMode(isRegister ? 'login' : 'register');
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
            const response = isRegister
                ? await register({ companyName, companyCode, username, password })
                : await login({ companyCode, username, password });

            signIn(response);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, isRegister ? 'Kayıt sırasında hata oluştu.' : 'Giriş başarısız.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                {/* Sol Taraf - Kurumsal Branding */}
                <div className="auth-brand">
                    <Logo size={48} primary="#ffffff" secondary="#93c5fd" />
                    <h1>SupportLink B2B Portalına Hoş Geldiniz</h1>
                    <p>Şirketinizin destek taleplerini tek bir merkezden, hızlı ve güvenli bir şekilde yönetin.</p>
                </div>

                {/* Sağ Taraf - Form */}
                <div className="auth-form-panel">
                    <h2>{isRegister ? 'Yeni Şirket Kaydı' : 'Hesabınıza Giriş Yapın'}</h2>
                    <p className="text-muted">
                        {isRegister
                            ? 'Şirketinizi oluşturun; bu hesap şirketinizin yöneticisi olacak.'
                            : 'Şirket kodunuz, kullanıcı adınız ve şifrenizle giriş yapın.'}
                    </p>

                    {error && <div className="alert alert-error" role="alert">{error}</div>}

                    <form onSubmit={handleSubmit} className="form-stack">
                        {isRegister && (
                            <div>
                                <label className="input-label" htmlFor="companyName">Şirket Adı</label>
                                <input id="companyName" className="input-field" placeholder="Örn: GS Store A.Ş."
                                    value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                                    maxLength={100} required />
                            </div>
                        )}
                        <div>
                            <label className="input-label" htmlFor="companyCode">Şirket Kodu</label>
                            <input id="companyCode" className="input-field" placeholder="Örn: GSSTORE"
                                value={companyCode} onChange={(e) => setCompanyCode(e.target.value)}
                                autoComplete="organization" maxLength={30} required />
                            {isRegister && (
                                <small className="input-hint">Ekibiniz giriş yaparken bu kodu kullanacak. Harf, rakam ve '-' içerebilir.</small>
                            )}
                        </div>
                        <div>
                            <label className="input-label" htmlFor="username">Kullanıcı Adı</label>
                            <input id="username" className="input-field" placeholder="Kullanıcı adınız"
                                value={username} onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username" maxLength={50} required />
                        </div>
                        <div>
                            <label className="input-label" htmlFor="password">Şifre</label>
                            <input id="password" type="password" className="input-field" placeholder="••••••••"
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                autoComplete={isRegister ? 'new-password' : 'current-password'} required />
                            {isRegister && <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>}
                        </div>
                        {isRegister && (
                            <div>
                                <label className="input-label" htmlFor="passwordConfirm">Şifre (Tekrar)</label>
                                <input id="passwordConfirm" type="password" className="input-field" placeholder="••••••••"
                                    value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)}
                                    autoComplete="new-password" required />
                            </div>
                        )}

                        <button type="submit" className="btn-primary btn-lg" disabled={submitting}>
                            {submitting ? 'Lütfen bekleyin...' : isRegister ? 'Şirketi Oluştur' : 'Sisteme Giriş Yap'}
                        </button>
                    </form>

                    <div className="auth-switch">
                        {isRegister ? 'Zaten hesabınız var mı? ' : 'Şirketiniz kayıtlı değil mi? '}
                        <button type="button" className="btn-link" onClick={switchMode}>
                            {isRegister ? 'Giriş Yapın' : 'Hemen Kayıt Olun'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
