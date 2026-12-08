using SupportLink.Domain.Common;

namespace SupportLink.Domain.Entities;

public class Tenant : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    // Login ekranında girilen benzersiz şirket kodu (örn: "GSStore")
    public string Code { get; set; } = string.Empty;

    public string ApiKey { get; set; } = Guid.NewGuid().ToString();
    public bool IsActive { get; set; } = true;
}
