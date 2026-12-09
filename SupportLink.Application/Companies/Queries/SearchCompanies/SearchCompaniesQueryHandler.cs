using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Companies.Queries.GetPublicCompany;
using SupportLink.Domain.Common;

namespace SupportLink.Application.Companies.Queries.SearchCompanies;

public sealed class SearchCompaniesQueryHandler : IRequestHandler<SearchCompaniesQuery, IReadOnlyList<PublicCompanyDto>>
{
    private readonly IAppDbContext _context;

    public SearchCompaniesQueryHandler(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<PublicCompanyDto>> Handle(SearchCompaniesQuery request, CancellationToken cancellationToken)
    {
        var term = SearchText.Normalize(request.Search);
        var codeTerm = request.Search.Trim().ToUpperInvariant();

        // LIKE joker karakterleri (%, _) kullanıcının yazdığı metinde düz karakter olarak aranır
        var escaped = term.Replace(@"\", @"\\").Replace("%", @"\%").Replace("_", @"\_");
        var contains = $"%{escaped}%";
        var startsWith = $"{escaped}%";

        return await _context.Tenants
            .AsNoTracking()
            .Where(t => t.IsActive
                && (EF.Functions.Like(t.SearchName, contains, @"\") || t.Code == codeTerm))
            // Önce kodu birebir tutan, sonra adı aramayla başlayan şirketler
            .OrderByDescending(t => t.Code == codeTerm)
            .ThenByDescending(t => EF.Functions.Like(t.SearchName, startsWith, @"\"))
            .ThenBy(t => t.Name)
            .Take(SearchCompaniesQuery.MaxResults)
            .Select(t => new PublicCompanyDto(t.Code, t.Name))
            .ToListAsync(cancellationToken);
    }
}
