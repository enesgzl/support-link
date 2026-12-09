import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { paths } from '../routes';
import { Logo } from './Logo';

interface PublicHeaderProps {
    // home: ana sayfa (bölüm linkleri ve şirket butonları), portal: müşteri portalı (ek link yok)
    page?: 'home' | 'portal';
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
                        <a href="#iki-ekran">Nasıl görünür</a>
                        <a href="#nasil-calisir">Nasıl çalışır</a>
                        <a href="#ozellikler">Özellikler</a>
                        <Link to={paths.business} onClick={() => window.scrollTo({ top: 0 })}>İşletmeler için</Link>
                    </nav>
                )}

                <div className="lp-header-actions">
                    {actions !== undefined ? actions : session?.role === 'Customer' ? (
                        <Link to={paths.portal(session.companyCode)} className="lp-btn lp-btn-primary">Destek sayfama git</Link>
                    ) : session ? (
                        <Link to={paths.panelTickets} className="lp-btn lp-btn-primary">Panele git</Link>
                    ) : page === 'home' ? (
                        <>
                            <Link to={paths.panelLogin} className="lp-btn lp-btn-quiet">Şirket girişi</Link>
                            <Link to={paths.panelRegister} className="lp-btn lp-btn-primary">Ücretsiz başlayın</Link>
                        </>
                    ) : (
                        <Link to={paths.panelLogin} className="lp-btn lp-btn-outline">Şirket girişi</Link>
                    )}
                </div>
            </div>
        </header>
    );
}
