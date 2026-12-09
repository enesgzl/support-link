# SupportLink

Çok kiracılı (multi-tenant) B2B destek bileti yönetim sistemi. Her şirket kendi verisini izole biçimde görür; şirket içinde **Yönetici (Admin)**, **Destek Uzmanı (Agent)** ve **Müşteri (Customer)** rolleri vardır.

## Özellikler

- **Şirket kaydı:** Kayıt olan kişi yeni bir şirket oluşturur ve o şirketin ilk Admin'i olur. Destek ekibini (Agent) Admin ekler.
- **Müşteri kaydı:** Müşteriler şirket koduyla kendi kendine hesap açar (rol her zaman Customer).
- **Tek ana sayfa, iki kapı:** Ziyaretçi en başta "Destek almak istiyorum" ya da "Destek vermek istiyorum" seçer; sayfa ona göre değişir ve seçim adreste tutulur (`/?taraf=isletme`, eski `/isletmeler` adresi buraya yönlenir).
- **Şirket araması:** Müşteri tarafında şirketin adı (ya da kodu) yazılır, önerilerden seçilip o şirketin destek sayfasına geçilir. Arama Türkçe karakterlere duyarsızdır ("isik" → "IŞIK Elektrik"); yalnızca aktif şirketlerin adı ve kodu, en fazla 8 sonuç döner.
- **Müşteri portalı:** Her şirketin `/destek/{kod}` adresinde bir destek sayfası vardır. Müşteri burada hesap açar ya da giriş yapar, talep oluşturur, taleplerini listeler ve destek ekibiyle yazışır. Admin bu linki Kullanıcılar sayfasından kopyalayıp müşterilerine verir; müşteri tanıtım sayfasına şirket kodunu yazarak da ulaşabilir. Müşteri hesabıyla panele girilmeye çalışılırsa portala yönlendirilir.
  - **Taleplerim:** Sayılarla özet (Devam eden, Destek yanıtladı, Çözülen) aynı zamanda filtredir; konu ya da talep numarasıyla arama yapılır. Son hareketi en yeni olan talep üstte görünür, destek ekibinin yanıtladığı talepler "Destek yanıtladı" olarak işaretlenir.
  - **Yeni talep:** Ayrı bir sayfada konu, açıklama ve açıklamalı aciliyet seçimi; gönderince talep numarası gösterilir.
  - **Talep detayı:** Aşama çubuğu (Açık → İşlemde → Çözüldü → Kapalı), sohbet görünümünde yazışma ve "Sorunum çözüldü" düğmesi.
- **Talep numaraları:** Her talep şirket içinde sıralı bir numara alır (#1001, #1002...). Numara silinen talepler için de tekrar kullanılmaz; adreslerde yine Id kullanılır.
- **Tenant izolasyonu:** EF Core global query filter ile her sorgu yalnızca token'daki şirketin verisini döndürür.
- **Rol bazlı erişim (RBAC)**

  | İşlem | Customer | Agent | Admin |
  |---|:-:|:-:|:-:|
  | Bilet açma, kendi biletlerini görme | ✅ | ✅ | ✅ |
  | Şirketin tüm biletlerini görme | ❌ | ✅ | ✅ |
  | Kendi talebini "çözüldü" olarak işaretleme | ✅ | ✅ | ✅ |
  | Durum güncelleme, atama | ❌ | ✅ | ✅ |
  | Bilet silme (soft delete) | ❌ | ❌ | ✅ |
  | Kullanıcı yönetimi | ❌ | ❌ | ✅ |

  Biletler yalnızca destek ekibine (Admin/Agent) atanabilir.
- **Ekip yönetimi:** Admin, Kullanıcılar sayfasında destek ekibini ve müşterileri ayrı sekmelerde görür; her kişinin açık talep sayısını izler. Kullanıcıyı pasif/aktif yapabilir, destek ekibinde rolü Agent ↔ Admin değiştirebilir, geçici şifre verebilir. Admin kendini pasif yapamaz, kendi rolünü düşüremez; şirketin son aktif admini korunur. Pasif yapılan Agent'ın açık talepleri boşa çıkar ve "Atanmamış" listesine düşer.
- **Oturumun anında kapanması:** Her kullanıcının bir oturum damgası (SecurityStamp) vardır ve token'a yazılır. API her istekte kullanıcının aktif olduğunu ve damganın güncel olduğunu kontrol eder. Pasif yapma, rol değişikliği, geçici şifre ve şifre değişikliği damgayı yeniler; eski token'lar süresi dolmadan geçersiz olur.
- **Şifremi değiştir:** Panelde ve müşteri portalında herkes kendi şifresini değiştirebilir; diğer cihazlardaki oturumlar kapanır.
- **Yazışma ve iç notlar:** Müşteri ile destek ekibi bilet üzerinden yazışır. Destek ekibi müşterinin göremeyeceği iç notlar ekleyebilir. Yorumlar düzenlenemez/silinemez; kapalı bilete yorum eklenemez, müşteri çözülmüş bilete yazarsa bilet yeniden "İşlemde" olur.
- **SLA takibi:** Önceliğe göre son tarih (Kritik 4 sa, Yüksek 24 sa, Normal 48 sa, Düşük 72 sa). Hangfire job'u süresi aşan biletleri her dakika Kritik'e yükseltir.
- **Audit log:** Her ekleme/güncelleme/silme; kim, hangi kayıt, eski/yeni değerler ile loglanır (şifre hash'i ve oturum damgası maskelenir).
- **Güvenlik:** PBKDF2 şifre hash'i, JWT, login/register ve şifre değiştirme için IP başına dakikada 5, herkese açık şirket bilgisi için dakikada 30, şirket araması için dakikada 60 istek sınırı.

## Mimari

```
SupportLink.Domain          Entity'ler, enum'lar (bağımlılığı yok)
SupportLink.Application     CQRS (MediatR) komut/sorguları, FluentValidation, arayüzler
SupportLink.Infrastructure  EF Core (SQLite), JWT üretimi, şifre hash'i, audit interceptor, migration'lar
SupportLink.Api             ASP.NET Core Web API, controller'lar, hata yönetimi, Hangfire
supportlink-frontend        React + TypeScript + Vite
```

Bağımlılık yönü: `Api → Infrastructure → Application → Domain`

Arayüz yazı tipleri (Bricolage Grotesque başlıklar, Figtree metin) npm paketi olarak projeye dahildir (`@fontsource-variable/*`); çalışırken dış bir yazı tipi sunucusuna istek gitmez.

## Gereksinimler

- .NET 10 SDK
- Node.js 20+
- EF Core CLI 10 (yalnızca migration için): `dotnet tool install --global dotnet-ef --version 10.*`

## İlk Kurulum

**1. JWT secret'ı ayarlayın (zorunlu).** Secret depoda tutulmaz; ayarlanmazsa API açılmaz. En az 32 karakterlik rastgele bir değer verin:

```powershell
dotnet user-secrets set "JwtSettings:Secret" "<en-az-32-karakterlik-rastgele-deger>" --project SupportLink.Api
```

**2. Frontend bağımlılıklarını kurun:**

```powershell
npm --prefix supportlink-frontend install
```

Veritabanı (`SupportLink.Api/supportlink.db`) Development ortamında API ilk açıldığında migration'larla otomatik oluşturulur.

## Çalıştırma

İki ayrı terminalde:

```powershell
dotnet run --project SupportLink.Api --launch-profile http
```

```powershell
npm --prefix supportlink-frontend run dev
```

- Ana sayfa (müşteri şirket araması): http://localhost:5173
- İşletme tarafı: http://localhost:5173/?taraf=isletme → **"Şirketinizi kaydedin"** ile ilk şirketinizi oluşturun.
- Yönetim paneli: http://localhost:5173/panel/login
- Müşteri portalı: http://localhost:5173/destek/{ŞİRKET_KODU}
- Swagger: http://localhost:5088/swagger
- Hangfire paneli (yalnızca Development): http://localhost:5088/hangfire

## Frontend Adresleri

| Adres | Sayfa |
|---|---|
| `/` | Ana sayfa, müşteri tarafı: şirket araması |
| `/?taraf=isletme` | Ana sayfa, işletme tarafı: şirket kaydı ve girişi (`/isletmeler` buraya yönlenir) |
| `/panel/login`, `/panel/register` | Şirket girişi, yeni şirket kaydı |
| `/panel/tickets`, `/panel/tickets/{id}` | Bilet listesi, bilet detayı ve yazışma |
| `/panel/users` | Destek ekibi ve müşteriler (`?sekme=musteriler`), kullanıcı yönetimi ve müşteri portalı linki (Admin) |
| `/destek/{kod}` | Müşteri portalı: giriş/kayıt, taleplerim (filtre ve arama adreste: `?durum=yanit&ara=fatura`) |
| `/destek/{kod}/yeni-talep` | Müşterinin yeni talep sayfası |
| `/destek/{kod}/talep/{id}` | Müşterinin talep detayı ve yazışma |

Eski adresler (`/login`, `/tickets`, `/users`) yeni adreslere yönlendirilir. Tüm adresler `supportlink-frontend/src/routes.ts` dosyasında tanımlıdır.

## API Uç Noktaları

| Metot | Yol | Yetki | Açıklama |
|---|---|---|---|
| POST | `/api/auth/register` | Anonim | Yeni şirket + ilk Admin |
| POST | `/api/auth/register-customer` | Anonim | Şirket koduyla müşteri kaydı (Customer) |
| POST | `/api/auth/login` | Anonim | Şirket kodu, kullanıcı adı, şifre ile giriş |
| POST | `/api/account/change-password` | Giriş | Kendi şifresini değiştirir; yeni token döner, diğer oturumlar kapanır |
| GET | `/api/companies?search={metin}` | Anonim | Şirket araması: ada ya da koda göre en fazla 8 aktif şirket (kod, ad) |
| GET | `/api/companies/{code}` | Anonim | Şirketin herkese açık bilgisi (kod, ad) |
| GET | `/api/tickets?status=&priority=&group=&search=&sort=&page=&pageSize=` | Giriş | Bilet listesi (Customer: kendi biletleri). `group`: Active, Replied, Done; `search`: başlık ya da numara; `sort`: Created, Activity |
| GET | `/api/tickets/summary` | Giriş | Durumlara göre sayılar ve destek yanıtı bekleyenler (Customer: kendi biletleri) |
| GET | `/api/tickets/{id}` | Giriş | Bilet detayı |
| POST | `/api/tickets` | Giriş | Bilet oluştur |
| GET | `/api/tickets/{id}/comments` | Giriş | Yazışmalar (Customer: iç notlar hariç) |
| POST | `/api/tickets/{id}/comments` | Giriş | Yorum ekle (`isInternal` yalnızca Admin, Agent) |
| POST | `/api/tickets/{id}/resolve` | Giriş | Talebi açan kişi açık/işlemdeki talebini çözüldü yapar |
| PATCH | `/api/tickets/{id}/status` | Admin, Agent | Durum güncelle |
| PATCH | `/api/tickets/{id}/assign` | Admin, Agent | Destek ekibinden birine ata / atamayı kaldır |
| DELETE | `/api/tickets/{id}` | Admin | Soft delete |
| GET | `/api/users` | Admin | Şirket kullanıcıları (müşteriler dahil) ve açık talep sayıları |
| GET | `/api/users/assignees` | Admin, Agent | Bilet atanabilecek destek ekibi |
| POST | `/api/users` | Admin | Kullanıcı ekle |
| PATCH | `/api/users/{id}/status` | Admin | Aktif/pasif yap; pasif kullanıcının oturumu hemen kapanır |
| PATCH | `/api/users/{id}/role` | Admin | Destek ekibinde rol değiştir (Agent, Admin) |
| POST | `/api/users/{id}/reset-password` | Admin | Geçici şifre ver; kullanıcının oturumları kapanır |

Örnek istekler: [SupportLink.Api/SupportLink.Api.http](SupportLink.Api/SupportLink.Api.http)

## Geliştirme

**Yeni migration:**

```powershell
dotnet ef migrations add <MigrationAdi> --project SupportLink.Infrastructure --startup-project SupportLink.Infrastructure
```

**Frontend kontrolleri:**

```powershell
npm --prefix supportlink-frontend run build
```

```powershell
npm --prefix supportlink-frontend run lint
```

## Yapılandırma

| Ayar | Yer | Not |
|---|---|---|
| `JwtSettings:Secret` | user-secrets / ortam değişkeni | Depoda **tutulmaz** |
| `JwtSettings:Issuer`, `Audience`, `ExpiryMinutes` | `appsettings.json` | Token süresi varsayılan 120 dk |
| `Cors:AllowedOrigins` | `appsettings.json` | Frontend adresi |
| `ConnectionStrings:DefaultConnection` | `appsettings.json` | SQLite dosyası |
| `VITE_API_URL` | `supportlink-frontend/.env.development` | API adresi |
