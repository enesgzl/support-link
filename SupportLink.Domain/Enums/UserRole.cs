namespace SupportLink.Domain.Enums;

public enum UserRole
{
    // Şirketin müşterisi: bilet açar, yalnızca kendi biletlerini görür
    Customer = 1,

    // Şirket yöneticisi: her şey + kullanıcı yönetimi + bilet silme
    Admin = 2,

    // Destek çalışanı: şirketin tüm biletlerini görür, durum günceller, atama yapar
    Agent = 3
}
