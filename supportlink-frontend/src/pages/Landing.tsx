import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { CompanySearch } from '../components/CompanySearch';
import { PublicFooter } from '../components/PublicFooter';
import { PublicHeader } from '../components/PublicHeader';
import { useInView } from '../hooks/useInView';
import { paths } from '../routes';

const steps = [
    { title: 'Şirketi bulun', text: 'Yukarıdaki kutuya hizmet aldığınız şirketin adını yazın ve listeden seçin.' },
    { title: 'Hesabınızı açın', text: 'Bir kullanıcı adı ve şifre belirlemeniz yeterli. Hesabınız o şirketin destek sayfasında geçerlidir.' },
    { title: 'Talebinizi takip edin', text: 'Talebinizin hangi aşamada olduğunu ve destek ekibinin yanıtlarını aynı sayfada görürsünüz.' },
];

const promises = [
    {
        term: 'Hangi aşamada olduğunu bilirsiniz',
        detail: 'Talebiniz Açık, İşlemde ya da Çözüldü olarak görünür; talebinizle kimin ilgilendiğini de görürsünüz.',
    },
    {
        term: 'Yazışmanın tamamı tek yerde',
        detail: 'E-posta zincirlerinde kaybolmazsınız. Her yanıt, tarihiyle birlikte talebin altında durur.',
    },
    {
        term: 'Sorun sürüyorsa yazmanız yeter',
        detail: 'Çözüldü olarak işaretlenen talebe yazdığınızda talep yeniden destek ekibinin önüne düşer.',
    },
    {
        term: 'Talepleriniz yalnızca o şirkete görünür',
        detail: 'Yazdıklarınızı sadece destek aldığınız şirketin ekibi görür; başka şirketler erişemez.',
    },
];

// Müşteri odaklı ana sayfa: şirketi bul, destek sayfasına geç
export default function Landing() {
    const { session } = useAuth();
    const isCustomer = session?.role === 'Customer';
    const { ref: stepsRef, inView: stepsVisible } = useInView<HTMLOListElement>();

    return (
        <div className="lp">
            <PublicHeader page="home" />

            <main>
                <section className="lp-hero lp-hero-home">
                    <div className="lp-container lp-hero-grid">
                        <div className="lp-hero-copy">
                            <h1>Destek almak istediğiniz şirketi bulun.</h1>
                            <p className="lp-lead">
                                Şirketin adını yazın ve destek sayfasına geçin. Talebinizi oradan açar, yanıtları ve
                                talebinizin hangi aşamada olduğunu tek yerden takip edersiniz.
                            </p>

                            {isCustomer && (
                                <div className="lp-welcome" role="status">
                                    <span><strong>{session.username}</strong> olarak giriş yaptınız.</span>
                                    <Link to={paths.portal(session.companyCode)} className="lp-btn lp-btn-primary">Destek sayfama git</Link>
                                </div>
                            )}

                            <CompanySearch />
                        </div>

                        <CustomerTicketDemo />
                    </div>
                </section>

                <section id="nasil-destek-alirim" className="lp-section lp-section-alt">
                    <div className="lp-container">
                        <h2 className="lp-h2">Üç adımda destek alın</h2>
                        <ol ref={stepsRef} className={`lp-steps lp-steps-track${stepsVisible ? ' is-visible' : ''}`}>
                            {steps.map((step) => (
                                <li key={step.title} className="lp-step">
                                    <h3>{step.title}</h3>
                                    <p>{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section className="lp-section">
                    <div className="lp-container">
                        <h2 className="lp-h2">Talebiniz gözden kaybolmaz</h2>
                        <dl className="lp-guarantees lp-guarantees-flat">
                            {promises.map((p) => (
                                <div key={p.term} className="lp-guarantee">
                                    <dt>{p.term}</dt>
                                    <dd>{p.detail}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section className="lp-business-band">
                    <div className="lp-container lp-business-inner">
                        <div>
                            <h2 className="lp-h3">Bir işletme misiniz?</h2>
                            <p>Müşterilerinize kendi destek sayfanızı verin; ekibiniz talepleri tek panelden yanıtlasın.</p>
                        </div>
                        <div className="lp-business-actions">
                            <Link to={paths.business} className="lp-btn lp-btn-light">İşletmeler için SupportLink</Link>
                            <Link to={paths.panelLogin} className="lp-btn lp-btn-ghost-light">Şirket girişi</Link>
                        </div>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}

// Hero'daki örnek: bir talebin müşteriye nasıl göründüğü. Aşama çubuğu ve mesajlar sırayla
// bir kez belirir (hareket azaltma tercihinde hepsi baştan görünür).
function CustomerTicketDemo() {
    return (
        <figure className="lp-demo lp-demo-customer" aria-label="Bir destek talebinin müşteriye görünümü">
            <div className="lp-demo-head">
                <div>
                    <div className="lp-demo-title">Siparişim hasarlı geldi</div>
                    <div className="lp-demo-meta">Acme destek merkezi</div>
                </div>
            </div>

            <ol className="lp-track" aria-label="Talebin aşamaları">
                <li className="lp-track-step">Açık</li>
                <li className="lp-track-step">İşlemde</li>
                <li className="lp-track-step">Çözüldü</li>
            </ol>

            <ol className="lp-demo-thread">
                <li className="lp-msg lp-msg-own">
                    <div className="lp-msg-author">Siz</div>
                    <p>Kutu ezik geldi, ürünün ekranı çatlak. Değişim yapabilir misiniz?</p>
                </li>
                <li className="lp-msg lp-msg-support">
                    <div className="lp-msg-author">Mert <span>destek ekibi</span></div>
                    <p>Yeni ürününüz yarın kargoda. Hasarlı ürünü kurye kapınızdan alacak.</p>
                </li>
                <li className="lp-demo-event">Talebiniz çözüldü olarak işaretlendi.</li>
            </ol>
        </figure>
    );
}
