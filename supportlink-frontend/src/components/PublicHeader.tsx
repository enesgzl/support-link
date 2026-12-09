import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { Logo } from './Logo';

interface PublicHeaderProps {
    // Tanıtım sayfasındaki bölümlere kaydıran linkler (portal sayfasında gösterilmez)
    showSectionLinks?: boolean;
    // Sağ taraftaki butonlar yerine gösterilecek içerik (müşteri portalı kendi içeriğini verir)
    actions?: ReactNode;
}

// Giriş gerektirmeyen sayfaların üst menüsü (tanıtım sayfası, müşteri portalı)
export function PublicHeader({ showSectionLinks = false, actions }: PublicHeaderProps) {
    const { session } = useAuth();

    return (
        <header className="lp-header">
            <div className="lp-container lp-header-inner">
                <Link to={paths.home} className="lp-brand">
                    <Logo size={26} />
                    SupportLink
                </Link>

                {showSectionLinks && (
                    <nav className="lp-nav" aria-label="Sayfa bölümleri">
                        <a href="#roller">Kimler ne yapar</a>
                        <a href="#nasil-calisir">Nasıl çalışır</a>
                    </nav>
                )}

                <div className="lp-header-actions">
                    {actions !== undefined ? actions : session?.role === 'Customer' ? (
                        <Link to={paths.portal(session.companyCode)} className="lp-btn lp-btn-primary">Destek sayfama git</Link>
                    ) : session ? (
                        <Link to={paths.panelTickets} className="lp-btn lp-btn-primary">Panele git</Link>
                    ) : (
                        <>
                            <Link to={paths.panelLogin} className="lp-btn lp-btn-quiet">Şirket girişi</Link>
                            <Link to={paths.panelRegister} className="lp-btn lp-btn-primary">Ücretsiz başlayın</Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
