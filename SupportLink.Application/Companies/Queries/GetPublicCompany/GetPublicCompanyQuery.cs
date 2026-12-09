using MediatR;

namespace SupportLink.Application.Companies.Queries.GetPublicCompany;

// Destek portalının giriş yapmadan gösterebileceği şirket bilgisi.
// Yalnızca kod ve ad döner; ApiKey gibi alanlar asla dışarı çıkmaz.
public sealed record GetPublicCompanyQuery(string Code) : IRequest<PublicCompanyDto>;

public sealed record PublicCompanyDto(string Code, string Name);
