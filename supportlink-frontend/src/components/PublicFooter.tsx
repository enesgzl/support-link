import { Link } from 'react-router-dom';
import { paths } from '../routes';
import { Logo } from './Logo';

// Herkese açık sayfaların ortak alt bilgisi
export function PublicFooter() {
    return (
        <footer className="foot">
            <div className="lp-container foot-grid">
                <div className="foot-brand">
                    <Link to={paths.home} className="lp-brand"><Logo size={24} />SupportLink</Link>
                    <p>Müşteriler ile destek ekipleri arasındaki talepleri tek yerde toplar.</p>
                </div>
                <nav aria-label="Müşteriler için">
                    <h2>Müşteriler</h2>
                    <Link to={paths.home}>Şirket bul</Link>
                    <a href={`${paths.home}#nasil-calisir`}>Nasıl destek alırım</a>
                </nav>
                <nav aria-label="İşletmeler için">
                    <h2>İşletmeler</h2>
                    <Link to={paths.panelRegister}>Şirket kaydı</Link>
                    <Link to={paths.panelLogin}>Şirket girişi</Link>
                    <a href={`${paths.home}#ozellikler`}>Özellikler</a>
                </nav>
            </div>
            <div className="lp-container foot-bottom">© {new Date().getFullYear()} SupportLink</div>
        </footer>
    );
}
