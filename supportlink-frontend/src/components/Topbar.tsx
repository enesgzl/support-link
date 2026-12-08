import { NavLink, useNavigate } from 'react-router-dom';
import { roleLabels } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Logo } from './Logo';

export function Topbar() {
    const { session, isAdmin, signOut } = useAuth();
    const navigate = useNavigate();

    if (!session) return null;

    const handleLogout = () => {
        signOut();
        navigate('/login', { replace: true });
    };

    const navClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

    return (
        <header className="topbar">
            <div className="topbar-left">
                <div className="brand">
                    <Logo />
                    SupportLink
                    <span className="brand-tag">{session.companyName}</span>
                </div>
                <nav className="nav">
                    <NavLink to="/tickets" className={navClass}>Biletler</NavLink>
                    {isAdmin && <NavLink to="/users" className={navClass}>Kullanıcılar</NavLink>}
                </nav>
            </div>

            <div className="topbar-right">
                <div className="user-info">
                    <span className="user-name">{session.username}</span>
                    <span className={`badge role-${session.role}`}>{roleLabels[session.role]}</span>
                </div>
                <button type="button" className="btn-link-danger" onClick={handleLogout}>
                    Oturumu Kapat
                </button>
            </div>
        </header>
    );
}
