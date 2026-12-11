import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { roleLabels } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { Logo } from './Logo';

// index.css'teki kenar çubuğu kırılımıyla aynı olmalı
const DESKTOP_QUERY = '(min-width: 901px)';

interface SidebarProps {
    // Devam eden talep sayısı; henüz bilinmiyorsa null
    activeTicketCount: number | null;
}

// Panelin gezinmesi. Geniş ekranda sabit kenar çubuğu; dar ekranda üst şerit + çekmece.
export function Sidebar({ activeTicketCount }: SidebarProps) {
    const { session, isAdmin, signOut } = useAuth();
    const navigate = useNavigate();
    const drawerRef = useRef<HTMLDialogElement>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);

    // Yerel <dialog>: odak çekmecede kalır, Esc ile kapanır, arkadaki sayfa etkisizleşir
    useEffect(() => {
        const drawer = drawerRef.current;
        if (!drawer) return;
        if (drawerOpen && !drawer.open) drawer.showModal();
        if (!drawerOpen && drawer.open) drawer.close();
    }, [drawerOpen]);

    // Açıkken ekran genişlerse (ör. telefon yan çevrilirse) çekmece kapanır
    useEffect(() => {
        const media = window.matchMedia(DESKTOP_QUERY);
        const close = () => { if (media.matches) setDrawerOpen(false); };
        media.addEventListener('change', close);
        return () => media.removeEventListener('change', close);
    }, []);

    if (!session) return null;

    const closeDrawer = () => setDrawerOpen(false);

    const handleLogout = () => {
        signOut();
        navigate(paths.panelLogin, { replace: true });
    };

    const openPassword = () => {
        closeDrawer();
        setPasswordOpen(true);
    };

    const linkClass = ({ isActive }: { isActive: boolean }) => `sb-link${isActive ? ' active' : ''}`;

    const content = (
        <>
            <div className="sb-head">
                <Link to={paths.home} className="sb-brand" title="Ana sayfa">
                    <Logo size={26} primary="#93b4f5" secondary="#ffffff" />
                    SupportLink
                </Link>
                <span className="sb-company">{session.companyName}</span>
            </div>

            <nav className="sb-nav" aria-label="Panel menüsü">
                <NavLink to={paths.panelTickets} className={linkClass} onClick={closeDrawer}>
                    Talepler
                    {activeTicketCount !== null && (
                        <span className="sb-count">
                            {activeTicketCount}<span className="sr-only"> devam eden</span>
                        </span>
                    )}
                </NavLink>
                {isAdmin && (
                    <NavLink to={paths.panelUsers} className={linkClass} onClick={closeDrawer}>Kullanıcılar</NavLink>
                )}
            </nav>

            <div className="sb-user">
                <span className="sb-user-name">{session.username}</span>
                <span className="sb-user-role">{roleLabels[session.role]}</span>
                <div className="sb-user-actions">
                    <button type="button" className="sb-action" onClick={openPassword}>Şifremi değiştir</button>
                    <button type="button" className="sb-action" onClick={handleLogout}>Çıkış yap</button>
                </div>
            </div>
        </>
    );

    return (
        <>
            <aside className="sidebar">{content}</aside>

            <header className="mobile-bar">
                <button type="button" className="mobile-menu" aria-label="Menüyü aç" aria-haspopup="dialog"
                    aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
                    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                        <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </button>
                <span className="mobile-title">{session.companyName}</span>
            </header>

            <dialog ref={drawerRef} className="drawer" aria-label="Menü" onClose={closeDrawer}
                onClick={(e) => { if (e.target === e.currentTarget) closeDrawer(); }}>
                {drawerOpen && (
                    <div className="drawer-body">
                        <button type="button" className="drawer-close" aria-label="Menüyü kapat" onClick={closeDrawer}>×</button>
                        {content}
                    </div>
                )}
            </dialog>

            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </>
    );
}
