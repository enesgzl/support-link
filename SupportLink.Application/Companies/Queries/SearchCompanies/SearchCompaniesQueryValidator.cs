using FluentValidation;

namespace SupportLink.Application.Companies.Queries.SearchCompanies;

public sealed class SearchCompaniesQueryValidator : AbstractValidator<SearchCompaniesQuery>
{
    public SearchCompaniesQueryValidator()
    {
        RuleFor(x => (x.Search ?? string.Empty).Trim())
            .MinimumLength(SearchCompaniesQuery.MinLength)
                .WithMessage($"Arama için en az {SearchCompaniesQuery.MinLength} karakter yazın.")
            .MaximumLength(SearchCompaniesQuery.MaxLength)
                .WithMessage($"Arama en fazla {SearchCompaniesQuery.MaxLength} karakter olabilir.")
            .OverridePropertyName(nameof(SearchCompaniesQuery.Search));
    }
}
