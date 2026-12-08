# SupportLink

Çok kiracılı (multi-tenant) B2B destek bileti yönetim sistemi. Her şirket kendi verisini izole biçimde görür; şirket içinde **Yönetici (Admin)** ve **Kullanıcı (User)** rolleri vardır.

## Özellikler

- **Şirket kaydı:** Kayıt olan kişi yeni bir şirket oluşturur ve o şirketin ilk Admin'i olur. Diğer kullanıcıları Admin ekler.
- **Tenant izolasyonu:** EF Core global query filter ile her sorgu yalnızca token'daki şirketin verisini döndürür.
- **Rol bazlı erişim (RBAC)**
  - *User:* bilet açar, yalnızca kendi biletlerini görür.
  - *Admin:* şirketin tüm biletlerini görür; durum günceller, atama yapar, siler (soft delete), kullanıcı ekler.
- **SLA takibi:** Önceliğe göre son tarih (Kritik 4 sa, Yüksek 24 sa, Normal 48 sa, Düşük 72 sa). Hangfire job'u süresi aşan biletleri her dakika Kritik'e yükseltir.
- **Audit log:** Her ekleme/güncelleme/silme; kim, hangi kayıt, eski/yeni değerler ile loglanır (şifre hash'i maskelenir).
- **Güvenlik:** PBKDF2 şifre hash'i, JWT, login/register için IP başına dakikada 5 istek sınırı.

## Mimari

```
SupportLink.Domain          Entity'ler, enum'lar (bağımlılığı yok)
SupportLink.Application     CQRS (MediatR) komut/sorguları, FluentValidation, arayüzler
SupportLink.Infrastructure  EF Core (SQLite), JWT üretimi, şifre hash'i, audit interceptor, migration'lar
SupportLink.Api             ASP.NET Core Web API, controller'lar, hata yönetimi, Hangfire
supportlink-frontend        React + TypeScript + Vite
```

Bağımlılık yönü: `Api → Infrastructure → Application → Domain`

## Gereksinimler

- .NET 8 SDK
- Node.js 20+
- EF Core CLI (yalnızca migration için): `dotnet tool install --global dotnet-ef`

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

- Uygulama: http://localhost:5173 → **"Hemen Kayıt Olun"** ile ilk şirketinizi oluşturun.
- Swagger: http://localhost:5088/swagger
- Hangfire paneli (yalnızca Development): http://localhost:5088/hangfire

## API Uç Noktaları

| Metot | Yol | Yetki | Açıklama |
|---|---|---|---|
| POST | `/api/auth/register` | Anonim | Yeni şirket + ilk Admin |
| POST | `/api/auth/login` | Anonim | Şirket kodu, kullanıcı adı, şifre ile giriş |
| GET | `/api/tickets?status=&priority=&page=&pageSize=` | Giriş | Bilet listesi (User: kendi biletleri) |
| GET | `/api/tickets/{id}` | Giriş | Bilet detayı |
| POST | `/api/tickets` | Giriş | Bilet oluştur |
| PATCH | `/api/tickets/{id}/status` | Admin | Durum güncelle |
| PATCH | `/api/tickets/{id}/assign` | Admin | Kullanıcıya ata / atamayı kaldır |
| DELETE | `/api/tickets/{id}` | Admin | Soft delete |
| GET | `/api/users` | Admin | Şirket kullanıcıları |
| POST | `/api/users` | Admin | Kullanıcı ekle |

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
