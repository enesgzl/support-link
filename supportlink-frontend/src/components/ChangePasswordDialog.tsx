import { useState, type FormEvent } from 'react';
import { changePassword } from '../api/accountApi';
import { getErrorMessage } from '../api/errors';
import { useAuth } from '../auth/useAuth';
import { useToast } from '../hooks/useToast';
import { Dialog } from './Dialog';

// Panel ve müşteri portalı ortak kullanır. Başarılı olunca yeni token ile oturum sürer;
// diğer cihazlardaki oturumlar kapanır.
export function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    return (
        <Dialog open={open} title="Şifremi değiştir" onClose={onClose}>
            <ChangePasswordForm onDone={onClose} />
        </Dialog>
    );
}

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
    const { signIn } = useAuth();
    const toast = useToast();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirm) {
            setError('Yeni şifre ile tekrarı aynı değil.');
            return;
        }
        setSubmitting(true);
        try {
            const session = await changePassword({ currentPassword, newPassword });
            signIn(session);
            toast.show('Şifren değiştirildi. Diğer cihazlardaki oturumların kapandı.');
            onDone();
        } catch (err) {
            setError(getErrorMessage(err, 'Şifre değiştirilemedi.'));
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="form-stack">
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <div>
                <label className="input-label" htmlFor="cpCurrent">Mevcut şifre</label>
                <input id="cpCurrent" type="password" className="input-field" autoComplete="current-password"
                    value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoFocus />
            </div>
            <div>
                <label className="input-label" htmlFor="cpNew">Yeni şifre</label>
                <input id="cpNew" type="password" className="input-field" autoComplete="new-password"
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} maxLength={128} />
                <small className="input-hint">En az 8 karakter; en az bir harf ve bir rakam.</small>
            </div>
            <div>
                <label className="input-label" htmlFor="cpConfirm">Yeni şifre (tekrar)</label>
                <input id="cpConfirm" type="password" className="input-field" autoComplete="new-password"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </div>
            <div className="dialog-actions">
                <button type="button" className="btn-secondary btn-auto" onClick={onDone}>Vazgeç</button>
                <button type="submit" className="btn-primary btn-auto" disabled={submitting}>
                    {submitting ? 'Değiştiriliyor...' : 'Şifreyi değiştir'}
                </button>
            </div>
        </form>
    );
}
