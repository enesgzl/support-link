import { useEffect, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { roleLabels, roles, type UserDto, type UserRole } from '../api/types';
import { createUser, getUsers } from '../api/usersApi';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { formatDateTime } from '../utils/format';

// Yalnızca Admin (ProtectedRoute requireAdmin ile korunur)
export default function Users() {
    const { session } = useAuth();

    const [users, setUsers] = useState<UserDto[] | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('Agent');
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        let cancelled = false;
        getUsers()
            .then((result) => { if (!cancelled) setUsers(result); })
            .catch((err) => { if (!cancelled) setError(getErrorMessage(err, 'Kullanıcılar yüklenemedi.')); });
        return () => { cancelled = true; };
    }, [reloadKey]);

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setError(''); setSuccess('');
        setSubmitting(true);
        try {
            await createUser({ username, password, role });
            setSuccess(`"${username.trim().toLowerCase()}" kullanıcısı eklendi. Şirket kodu: ${session?.companyCode}`);
            setUsername(''); setPassword(''); setRole('Agent');
            setReloadKey((k) => k + 1);
        } catch (err) {
            setError(getErrorMessage(err, 'Kullanıcı eklenemedi.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {success && <div className="alert alert-success" role="status">{success}</div>}

            <div className="dashboard-grid">
                <div className="stack">
                {session && <PortalLinkCard companyCode={session.companyCode} />}

                <div className="card card-muted">
                    <h3 className="card-title">Yeni Kullanıcı Ekle</h3>
                    <p className="card-subtitle">
                        Kullanıcı, <strong>{session?.companyCode}</strong> şirket koduyla giriş yapacak.
                    </p>

                    <form onSubmit={handleCreate} className="form-stack">
                        <div>
                            <label className="input-label" htmlFor="newUsername">Kullanıcı Adı</label>
                            <input id="newUsername" className="input-field" placeholder="örn: ayse.yilmaz"
                                value={username} onChange={(e) => setUsername(e.target.value)}
                                autoComplete="off" maxLength={50} required />
                        </div>
                        <div>
                            <label className="input-label" htmlFor="newPassword">Geçici Şifre</label>
                            <input id="newPassword" type="password" className="input-field"
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password" required />
                            <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>
                        </div>
                        <div>
                            <label className="input-label" htmlFor="newRole">Rol</label>
                            <select id="newRole" className="select-field" value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}>
                                {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" disabled={submitting}>
                            {submitting ? 'Ekleniyor...' : 'Kullanıcıyı Ekle'}
                        </button>
                    </form>
                </div>
                </div>

                <div className="card card-flush">
                    <div className="table-toolbar">
                        <h3 className="card-title">Şirket Kullanıcıları</h3>
                        {users && <span className="text-muted">{users.length} kullanıcı</span>}
                    </div>
                    <div className="table-scroll">
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Kullanıcı</th>
                                    <th>Rol</th>
                                    <th>Durum</th>
                                    <th>Son Giriş</th>
                                    <th>Eklenme</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users === null ? (
                                    <tr><td colSpan={5} className="table-empty">Yükleniyor...</td></tr>
                                ) : (
                                    users.map((u) => (
                                        <tr key={u.id}>
                                            <td className="cell-title">
                                                {u.username}
                                                {u.id === session?.userId && <span className="cell-meta"> (siz)</span>}
                                            </td>
                                            <td><span className={`badge role-${u.role}`}>{roleLabels[u.role]}</span></td>
                                            <td>{u.isActive ? <span className="text-success">Aktif</span> : <span className="text-muted">Pasif</span>}</td>
                                            <td>{formatDateTime(u.lastLoginAt)}</td>
                                            <td>{formatDateTime(u.createdAt)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

// Müşterilerin kendi kendine kayıt olup talep açacağı portal adresi (müşterilere paylaşılır)
function PortalLinkCard({ companyCode }: { companyCode: string }) {
    const url = `${window.location.origin}${paths.portal(companyCode)}`;
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // Pano erişimi yoksa kullanıcı linki elle seçip kopyalayabilir
        }
    };

    return (
        <div className="card">
            <h3 className="card-title">Müşteri portalı linkiniz</h3>
            <p className="card-subtitle">
                Bu linki müşterilerinize verin. Müşteriler kendi hesaplarını açar ve taleplerini buradan iletir.
            </p>
            <div className="copy-row">
                <input className="input-field" value={url} readOnly aria-label="Müşteri portalı linki"
                    onFocus={(e) => e.target.select()} />
                <button type="button" className="btn-secondary" onClick={handleCopy}>
                    {copied ? 'Kopyalandı' : 'Kopyala'}
                </button>
            </div>
        </div>
    );
}
