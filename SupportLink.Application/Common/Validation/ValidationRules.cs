using FluentValidation;

namespace SupportLink.Application.Common.Validation;

// Birden fazla validator'da tekrar eden kurallar
public static class ValidationRules
{
    public static IRuleBuilderOptions<T, string> ValidUsername<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Kullanıcı adı boş bırakılamaz.")
            .Length(3, 50).WithMessage("Kullanıcı adı 3-50 karakter olmalıdır.")
            .Matches("^[a-zA-Z0-9._-]+$").WithMessage("Kullanıcı adı yalnızca harf, rakam, '.', '_' ve '-' içerebilir.");

    public static IRuleBuilderOptions<T, string> StrongPassword<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Şifre boş bırakılamaz.")
            .MinimumLength(8).WithMessage("Şifre en az 8 karakter olmalıdır.")
            .MaximumLength(128).WithMessage("Şifre en fazla 128 karakter olabilir.")
            .Matches("[A-Za-z]").WithMessage("Şifre en az bir harf içermelidir.")
            .Matches("[0-9]").WithMessage("Şifre en az bir rakam içermelidir.");

    public static IRuleBuilderOptions<T, string> ValidCompanyCode<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Şirket kodu boş bırakılamaz.")
            .Length(3, 30).WithMessage("Şirket kodu 3-30 karakter olmalıdır.")
            .Matches("^[a-zA-Z0-9-]+$").WithMessage("Şirket kodu yalnızca harf, rakam ve '-' içerebilir.");
}

// Şirket kodu ve kullanıcı adının veritabanında tek tip saklanması için
public static class Normalize
{
    public static string CompanyCode(string code) => code.Trim().ToUpperInvariant();
    public static string Username(string username) => username.Trim().ToLowerInvariant();
}
