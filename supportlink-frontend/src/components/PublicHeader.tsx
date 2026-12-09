import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { Logo } from './Logo';

interface PublicHeaderProps {
    // home: müşteri ana sayfası, business: işletmeler sayfası, portal: müşteri portalı (ek link yok)
    page?: 'home' | 'business' | 'portal';
    // Sağ taraftaki butonlar yerine gösterilecek içerik (müşteri portalı kendi içeriğini verir)
    actions?: ReactNode;
}

// Giriş gerektirmeyen sayfaların üst menüsü (tanıtım sayfası, müşteri portalı)
export function PublicHeader({ page = 'portal', actions }: PublicHeaderProps) {
    const { session } = useAuth();

    return (
        <header className="lp-header">
            <div className="lp-container lp-header-inner">
                <Link to={paths.home} className="lp-brand">
                    <Logo size={26} />
                    SupportLink
                </Link>

                {page === 'home' && (
                    <nav className="lp-nav" aria-label="Ana menü">
                        <a href="#nasil-destek-alirim">Nasıl destek alırım</a>
                        <Link to={paths.business}>İşletmeler için</Link>
                    </nav>
                )}
                {page === 'business' && (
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
                    ) : page === 'business' ? (
                        <>
                            <Link to={paths.panelLogin} className="lp-btn lp-btn-quiet">Şirket girişi</Link>
                            <Link to={paths.panelRegister} className="lp-btn lp-btn-primary">Ücretsiz başlayın</Link>
                        </>
                    ) : (
                        // Müşteri ana sayfasında şirket girişi geri planda kalır
                        <Link to={paths.panelLogin} className="lp-btn lp-btn-outline">Şirket girişi</Link>
                    )}
                </div>
            </div>
        </header>
    );
}
