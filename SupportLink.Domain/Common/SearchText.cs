using System.Globalization;
using System.Text;

namespace SupportLink.Domain.Common;

// Arama için metni tek tipe getirir: küçük harf, Türkçe karakterler sadeleşir ("Şirket İ" -> "sirket i").
// Böylece "sirket", "ŞİRKET" ve "Şirket" aynı sonucu bulur.
public static class SearchText
{
    public static string Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return string.Empty;

        var builder = new StringBuilder(value.Length);
        foreach (var ch in value.Trim().Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) == UnicodeCategory.NonSpacingMark)
                continue; // aksan işaretleri (ş, ç, ö, ü, ğ, İ'nin noktası vb.)

            var mapped = ch switch
            {
                'ı' or 'I' => 'i',
                _ => char.ToLowerInvariant(ch),
            };

            // Ardışık boşlukları teke indir
            if (char.IsWhiteSpace(mapped))
            {
                if (builder.Length > 0 && builder[^1] == ' ') continue;
                mapped = ' ';
            }
            builder.Append(mapped);
        }
        return builder.ToString();
    }
}
