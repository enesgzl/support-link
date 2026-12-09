import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { PublicHeader } from '../components/PublicHeader';
import { paths } from '../routes';

const roles = [
    {
        title: 'Müşterileriniz',
        items: [
            'Şirketinize özel destek portalından kendi hesabını açar.',
            'Talep oluşturur, sorunun ne kadar acil olduğunu seçer.',
            'Yalnızca kendi taleplerini ve ekibinizin yanıtlarını görür.',
        ],
    },
    {
        title: 'Destek ekibiniz',
        items: [
            'Şirketin bütün taleplerini tek listede görür ve filtreler.',
            'Talebi üstlenir, durumunu günceller.',
            'Müşteriye yanıt yazar ya da ekip içi not bırakır.',
        ],
    },
    {
        title: 'Yönetici olarak siz',
        items: [
            'Destek ekibinizin ve müşterilerinizin hesaplarını yönetirsiniz.',
            'Talepleri doğru kişiye atar, gerektiğinde silersiniz.',
            'Kimin neyi ne zaman değiştirdiğini kayıtlardan izlersiniz.',
        ],
    },
];

const guarantees = [
    {
        term: 'Veriniz yalnızca sizin',
        detail: 'Her şirketin talepleri, kullanıcıları ve yazışmaları ayrı tutulur. Başka bir şirket bunlara erişemez.',
    },
    {
        term: 'Gecikmeler gözden kaçmaz',
        detail: 'Her talebin önceliğine göre bir son tarihi olur: Kritik 4, Yüksek 24, Normal 48, Düşük 72 saat. Süresi geçen talep otomatik olarak Kritik’e yükselir.',
    },
    {
        term: 'İç notlar içeride kalır',
        detail: 'Ekibinizin birbirine yazdığı notlar müşteriye hiçbir zaman gösterilmez.',
    },
    {
        term: 'Her değişiklik kayıtlı',
        detail: 'Talep ve kullanıcılardaki her ekleme, güncelleme ve silme; kim yaptı ve ne değişti bilgisiyle saklanır.',
    },
];

const steps = [
    { title: 'Şirketinizi kaydedin', text: 'Şirket adınızı ve kısa bir şirket kodu belirleyin. İlk yönetici hesabınız aynı anda oluşur.' },
    { title: 'Ekibinizi ekleyin', text: 'Panelden destek uzmanlarınız için hesap açın.' },
    { title: 'Müşterilerinize linkinizi verin', text: 'Müşterileriniz şirket kodunuzla kayıt olur ve taleplerini doğrudan ekibinize iletir.' },
];

const COMPANY_CODE_PATTERN = /^[a-zA-Z0-9-]{3,30}$/;

export default function Landing() {
    const { session } = useAuth();
    // Giriş yapmış kullanıcının gideceği yer: müşteri kendi portalına, destek ekibi panele
    const homeLink = session?.role === 'Customer'
        ? { to: paths.portal(session.companyCode), label: 'Destek sayfama git' }
        : { to: paths.panelTickets, label: 'Panele git' };

    return (
        <div className="lp">
            <PublicHeader showSectionLinks />

            <main>
                <section className="lp-hero">
                    <div className="lp-container lp-hero-grid">
                        <div className="lp-hero-copy">
                            <h1>Müşterilerinizin destek taleplerini tek yerden yönetin.</h1>
                            <p className="lp-lead">
                                SupportLink her şirkete kendi destek portalını verir. Müşterileriniz talep açar,
                                ekibiniz yanıtlar; hangi talebin kimde olduğu ve hangisinin geciktiği her an görünür.
                            </p>
                            <div className="lp-hero-actions">
                                {session ? (
                                    <Link to={homeLink.to} className="lp-btn lp-btn-primary lp-btn-lg">{homeLink.label}</Link>
                                ) : (
                                    <>
                                        <Link to={paths.panelRegister} className="lp-btn lp-btn-primary lp-btn-lg">Şirketinizi kaydedin</Link>
                                        <Link to={paths.panelLogin} className="lp-btn lp-btn-outline lp-btn-lg">Şirket girişi</Link>
                                    </>
                                )}
                            </div>
                        </div>

                        <TicketThreadDemo />
                    </div>
                </section>

                <section id="roller" className="lp-section">
                    <div className="lp-container">
                        <h2 className="lp-h2">Herkes yalnızca işine yarayanı görür</h2>
                        <p className="lp-section-lead">Üç rol var; her biri neyi görebileceğini ve neyi değiştirebileceğini bilir.</p>

                        <div className="lp-roles">
                            {roles.map((role) => (
                                <div key={role.title} className="lp-role">
                                    <h3>{role.title}</h3>
                                    <ul>
                                        {role.items.map((item) => <li key={item}>{item}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <dl className="lp-guarantees">
                            {guarantees.map((g) => (
                                <div key={g.term} className="lp-guarantee">
                                    <dt>{g.term}</dt>
                                    <dd>{g.detail}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="nasil-calisir" className="lp-section lp-section-alt">
                    <div className="lp-container">
                        <h2 className="lp-h2">Üç adımda kullanmaya başlayın</h2>
                        <ol className="lp-steps">
                            {steps.map((step) => (
                                <li key={step.title} className="lp-step">
                                    <h3>{step.title}</h3>
                                    <p>{step.text}</p>
                                </li>
                            ))}
                        </ol>
                        {!session && (
                            <Link to={paths.panelRegister} className="lp-btn lp-btn-primary lp-btn-lg">Şirketinizi kaydedin</Link>
                        )}
                    </div>
                </section>

                <section className="lp-section">
                    <div className="lp-container lp-customer-note">
                        <h2 className="lp-h3">Destek talebi mi açacaksınız?</h2>
                        <p>
                            Hizmet aldığınız şirketin size verdiği destek linkini kullanın ya da şirket kodunu yazın.
                            Talebiniz doğrudan o şirketin destek ekibine iletilir.
                        </p>
                        <CompanyCodeForm />
                    </div>
                </section>
            </main>

            <footer className="lp-footer">
                <div className="lp-container lp-footer-inner">
                    <span>© {new Date().getFullYear()} SupportLink</span>
                    <nav aria-label="Alt menü">
                        <Link to={paths.panelLogin}>Şirket girişi</Link>
                        <Link to={paths.panelRegister}>Şirket kaydı</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

// Müşterinin şirket koduyla o şirketin destek sayfasına (portal) gitmesi
function CompanyCodeForm() {
    const navigate = useNavigate();
    const [code, setCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = code.trim();
        if (!COMPANY_CODE_PATTERN.test(trimmed)) {
            setError('Şirket kodu 3-30 karakter olmalı; yalnızca harf, rakam ve "-" içerebilir.');
            return;
        }
        navigate(paths.portal(trimmed.toUpperCase()));
    };

    return (
        <form className="lp-code-form" onSubmit={handleSubmit} noValidate>
            <label className="input-label" htmlFor="companyCodeInput">Şirket kodu</label>
            <div className="lp-code-row">
                <input id="companyCodeInput" className="input-field" placeholder="Örn: ACME" value={code}
                    onChange={(e) => { setCode(e.target.value); setError(''); }}
                    aria-invalid={!!error} aria-describedby={error ? 'companyCodeError' : undefined}
                    autoComplete="off" maxLength={30} />
                <button type="submit" className="lp-btn lp-btn-primary">Destek sayfasına git</button>
            </div>
            {error && <span id="companyCodeError" className="lp-field-error" role="alert">{error}</span>}
        </form>
    );
}

// Hero'daki örnek yazışma: bir talebin açılıştan çözüme kadar akışı (tek seferlik giriş animasyonu)
function TicketThreadDemo() {
    return (
        <figure className="lp-demo" aria-label="Örnek bir destek talebinin yazışması">
            <div className="lp-demo-head">
                <div>
                    <div className="lp-demo-title">Siparişim hasarlı geldi</div>
                    <div className="lp-demo-meta">Yüksek öncelik, 24 saat içinde yanıtlanmalı</div>
                </div>
                <div className="lp-demo-status" aria-hidden="true">
                    <span className="badge status-Open">Açık</span>
                    <span className="badge status-InProgress">İşlemde</span>
                    <span className="badge status-Resolved">Çözüldü</span>
                </div>
            </div>

            <ol className="lp-demo-thread">
                <li className="lp-msg lp-msg-customer">
                    <div className="lp-msg-author">Ayşe K. <span>müşteri</span></div>
                    <p>Kutu ezik geldi, ürünün ekranı çatlak. Değişim yapabilir misiniz?</p>
                </li>
                <li className="lp-msg lp-msg-note">
                    <div className="lp-msg-author">Mert <span>iç not, müşteri görmez</span></div>
                    <p>Depodan yeni ürün ayrıldı, kargo yarın sabah çıkıyor.</p>
                </li>
                <li className="lp-msg lp-msg-staff">
                    <div className="lp-msg-author">Mert <span>destek ekibi</span></div>
                    <p>Yeni ürününüz yarın kargoda. Hasarlı ürünü kurye kapınızdan alacak.</p>
                </li>
            </ol>
        </figure>
    );
}
