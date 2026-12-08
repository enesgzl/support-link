namespace SupportLink.Domain.Common;

// Bu arayüzü uygulayan varlıklar veritabanından fiziksel olarak silinmez,
// yalnızca silinmiş olarak işaretlenir (Faz 3'te global filtre eklenecek).
public interface ISoftDelete
{
    bool IsDeleted { get; set; }
    DateTime? DeletedAt { get; set; }
}
