import { Link } from 'react-router-dom';
import { paths } from '../routes';

// Ana sayfa ve işletmeler sayfasının ortak alt bilgisi
export function PublicFooter() {
    return (
        <footer className="lp-footer">
            <div className="lp-container lp-footer-inner">
                <span>© {new Date().getFullYear()} SupportLink</span>
                <nav aria-label="Alt menü">
                    <Link to={paths.home}>Şirket bul</Link>
                    <Link to={paths.business}>İşletmeler için</Link>
                    <Link to={paths.panelLogin}>Şirket girişi</Link>
                </nav>
            </div>
        </footer>
    );
}
