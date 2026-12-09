using FluentValidation;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Companies.Queries.GetPublicCompany;

public sealed class GetPublicCompanyQueryValidator : AbstractValidator<GetPublicCompanyQuery>
{
    public GetPublicCompanyQueryValidator()
    {
        RuleFor(x => x.Code).ValidCompanyCode();
    }
}
