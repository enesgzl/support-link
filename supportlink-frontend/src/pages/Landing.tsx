import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { CompanySearch } from '../components/CompanySearch';
import { PublicFooter } from '../components/PublicFooter';
import { PublicHeader } from '../components/PublicHeader';
import { AudienceSwitch, type Audience } from '../components/landing/AudienceSwitch';
import { FeatureGrid } from '../components/landing/FeatureGrid';
import { HeroTicket } from '../components/landing/HeroTicket';
import { StepsTrack } from '../components/landing/StepsTrack';
import { TwoScreensDemo } from '../components/landing/TwoScreensDemo';
import { paths } from '../routes';

const businessPoints = [
    'Müşterileriniz size özel destek sayfasından talep açar.',
    'Ekibiniz talepleri tek panelden üstlenir, yanıtlar, iç not bırakır.',
    'Her talebin önceliğine göre bir son tarihi olur; geciken gözden kaçmaz.',
];

const customerSteps = [
    { title: 'Şirketi bulun', text: 'Hizmet aldığınız şirketin adını arama kutusuna yazın ve listeden seçin.' },
    { title: 'Hesabınızı açın', text: 'Bir kullanıcı adı ve şifre belirlemeniz yeterli. Hesabınız o şirketin destek sayfasında geçerlidir.' },
    { title: 'Talebinizi takip edin', text: 'Talebinizin hangi aşamada olduğunu ve destek ekibinin yanıtlarını aynı sayfada görürsünüz.' },
];

const businessSteps = [
    { title: 'Şirketinizi kaydedin', text: 'Şirket adınızı ve kısa bir şirket kodu belirleyin. İlk yönetici hesabınız aynı anda oluşur.' },
    { title: 'Ekibinizi ekleyin', text: 'Panelden destek uzmanlarınız için hesap açın; kimin neyi yapabileceği rolüne göre belirlenir.' },
    { title: 'Linkinizi paylaşın', text: 'Destek sayfanızın linkini müşterilerinize verin; talepler doğrudan ekibinize düşer.' },
];

// Tek ana sayfa, iki kapı: ziyaretçi en başta destek mi alacağını yoksa destek ekibi mi
// yöneteceğini seçer. Seçim adreste tutulur (/?taraf=isletme), böylece doğrudan paylaşılabilir.
export default function Landing() {
    const { session } = useAuth();
    const [params, setParams] = useSearchParams();
    const audience: Audience = params.get('taraf') === 'isletme' ? 'business' : 'customer';

    const setAudience = (next: Audience) => {
        setParams(next === 'business' ? { taraf: 'isletme' } : {}, { replace: true, preventScrollReset: true });
    };

    return (
        <div className="lp">
            <PublicHeader page="home" />

            <main>
                <section className="hero2">
                    <div className="lp-container hero2-grid">
                        <div className="hero2-copy">
                            <h1>Destek talepleri, iki taraf için de tek yerde.</h1>
                            <p className="hero2-lead">
                                Müşteriler talebini açıp nerede olduğunu takip eder; destek ekipleri her talebi
                                zamanında, doğru kişiyle yanıtlar.
                            </p>

                            <AudienceSwitch value={audience} onChange={setAudience} />

                            <div className="hero2-panel" key={audience} id="hero-panel" role="tabpanel"
                                aria-labelledby={`audience-${audience}`}>
                                {audience === 'customer' ? (
                                    <>
                                        {session?.role === 'Customer' && (
                                            <div className="hero2-welcome" role="status">
                                                <span><strong>{session.username}</strong> olarak giriş yaptınız.</span>
                                                <Link to={paths.portal(session.companyCode)} className="lp-btn lp-btn-light">Destek sayfama git</Link>
                                            </div>
                                        )}
                                        <CompanySearch />
                                    </>
                                ) : (
                                    <>
                                        <ul className="hero2-points">
                                            {businessPoints.map((p) => <li key={p}>{p}</li>)}
                                        </ul>
                                        <div className="hero2-actions">
                                            {session && session.role !== 'Customer' ? (
                                                <Link to={paths.panelTickets} className="lp-btn lp-btn-primary lp-btn-lg">Panele git</Link>
                                            ) : (
                                                <>
                                                    <Link to={paths.panelRegister} className="lp-btn lp-btn-primary lp-btn-lg">Şirketinizi kaydedin</Link>
                                                    <Link to={paths.panelLogin} className="lp-btn lp-btn-ghost-light lp-btn-lg">Şirket girişi</Link>
                                                </>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <HeroTicket audience={audience} />
                    </div>
                </section>

                <section id="iki-ekran" className="lp-section">
                    <div className="lp-container">
                        <h2 className="lp-h2">Aynı talep, iki ekran</h2>
                        <p className="lp-section-lead">
                            Müşterinin yazdığı anında destek ekibine düşer; ekibin yanıtı müşteriye geçer.
                            Ekip içi notlar ise yalnızca panelde kalır.
                        </p>
                        <TwoScreensDemo />
                    </div>
                </section>

                <section id="nasil-calisir" className="lp-section lp-section-alt">
                    <div className="lp-container">
                        <div className="steps-head">
                            <h2 className="lp-h2">
                                {audience === 'customer' ? 'Üç adımda destek alın' : 'Üç adımda kullanmaya başlayın'}
                            </h2>
                            <button type="button" className="steps-swap"
                                onClick={() => setAudience(audience === 'customer' ? 'business' : 'customer')}>
                                {audience === 'customer' ? 'İşletme tarafının adımları' : 'Müşteri tarafının adımları'}
                            </button>
                        </div>
                        <StepsTrack key={audience} steps={audience === 'customer' ? customerSteps : businessSteps} />
                    </div>
                </section>

                <section id="ozellikler" className="lp-section">
                    <div className="lp-container">
                        <h2 className="lp-h2">Destek ekibinin ihtiyacı olan her şey, fazlası değil</h2>
                        <FeatureGrid />
                    </div>
                </section>

                <section className="cta2">
                    <div className="lp-container cta2-grid">
                        <div className="cta2-col">
                            <h2>Destek mi almak istiyorsunuz?</h2>
                            <p>Hizmet aldığınız şirketi bulun, talebinizi birkaç dakikada açın.</p>
                            <a href="#top" className="lp-btn lp-btn-light lp-btn-lg"
                                onClick={(e) => { e.preventDefault(); setAudience('customer'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                                Şirketi bulun
                            </a>
                        </div>
                        <div className="cta2-col">
                            <h2>Destek ekibinizi mi yönetiyorsunuz?</h2>
                            <p>Şirketinizi kaydedin, ekibinizi ekleyin, linkinizi müşterilerinize verin.</p>
                            <Link to={paths.panelRegister} className="lp-btn lp-btn-primary lp-btn-lg">Şirketinizi kaydedin</Link>
                        </div>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
