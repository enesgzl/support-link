import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { roleLabels } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { Logo } from './Logo';

export function Topbar() {
    const { session, isAdmin, signOut } = useAuth();
    const navigate = useNavigate();
    const [passwordOpen, setPasswordOpen] = useState(false);

    if (!session) return null;

    const handleLogout = () => {
        signOut();
        navigate(paths.panelLogin, { replace: true });
    };

    const navClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

    return (
        <header className="topbar">
            <div className="topbar-left">
                <div className="brand">
                    <Link to={paths.home} className="brand-link" title="Ana sayfa">
                        <Logo />
                        SupportLink
                    </Link>
                    <span className="brand-tag">{session.companyName}</span>
                </div>
                <nav className="nav">
                    <NavLink to={paths.panelTickets} className={navClass}>Biletler</NavLink>
                    {isAdmin && <NavLink to={paths.panelUsers} className={navClass}>Kullanıcılar</NavLink>}
                </nav>
            </div>

            <div className="topbar-right">
                <div className="user-info">
                    <span className="user-name">{session.username}</span>
                    <span className={`badge role-${session.role}`}>{roleLabels[session.role]}</span>
                </div>
                <button type="button" className="btn-link" onClick={() => setPasswordOpen(true)}>
                    Şifremi değiştir
                </button>
                <button type="button" className="btn-link-danger" onClick={handleLogout}>
                    Oturumu Kapat
                </button>
            </div>
            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </header>
    );
}
