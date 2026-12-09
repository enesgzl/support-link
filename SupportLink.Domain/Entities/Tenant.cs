using SupportLink.Domain.Common;

namespace SupportLink.Domain.Entities;

public class Tenant : BaseEntity
{
    private string _name = string.Empty;

    public string Name
    {
        get => _name;
        set
        {
            _name = value;
            SearchName = SearchText.Normalize(value);
        }
    }

    // Ana sayfadaki şirket araması için sadeleştirilmiş ad (Name değişince otomatik güncellenir)
    public string SearchName { get; private set; } = string.Empty;

    // Login ekranında girilen benzersiz şirket kodu (örn: "GSStore")
    public string Code { get; set; } = string.Empty;

    public string ApiKey { get; set; } = Guid.NewGuid().ToString();
    public bool IsActive { get; set; } = true;
}
