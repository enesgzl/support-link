using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Companies.Queries.GetPublicCompany;

public sealed class GetPublicCompanyQueryHandler : IRequestHandler<GetPublicCompanyQuery, PublicCompanyDto>
{
    private readonly IAppDbContext _context;

    public GetPublicCompanyQueryHandler(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<PublicCompanyDto> Handle(GetPublicCompanyQuery request, CancellationToken cancellationToken)
    {
        var code = Normalize.CompanyCode(request.Code);

        return await _context.Tenants
            .AsNoTracking()
            .Where(t => t.Code == code && t.IsActive)
            .Select(t => new PublicCompanyDto(t.Code, t.Name))
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException("Şirket", code);
    }
}
