namespace SupportLink.Application.Common.Search;

// SQL LIKE kalıpları: kullanıcının yazdığı %, _ ve \ düz karakter olarak aranır.
// Kalıpla birlikte EF.Functions.Like(..., pattern, LikePattern.Escape) kullanılmalı.
public static class LikePattern
{
    public const string Escape = @"\";

    public static string Contains(string term) => $"%{EscapeTerm(term)}%";

    public static string StartsWith(string term) => $"{EscapeTerm(term)}%";

    private static string EscapeTerm(string term) =>
        term.Replace(@"\", @"\\").Replace("%", @"\%").Replace("_", @"\_");
}
