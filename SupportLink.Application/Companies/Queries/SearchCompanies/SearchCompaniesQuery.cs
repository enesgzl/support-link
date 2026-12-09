using MediatR;
using SupportLink.Application.Companies.Queries.GetPublicCompany;

namespace SupportLink.Application.Companies.Queries.SearchCompanies;

// Ana sayfada müşterinin destek almak istediği şirketi adıyla ya da koduyla bulması.
// Yalnızca aktif şirketlerin kodu ve adı döner, en fazla MaxResults kayıt.
public sealed record SearchCompaniesQuery(string Search) : IRequest<IReadOnlyList<PublicCompanyDto>>
{
    public const int MinLength = 2;
    public const int MaxLength = 50;
    public const int MaxResults = 8;
}
