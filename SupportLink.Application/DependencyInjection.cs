using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using SupportLink.Application.Common.Behaviors;

namespace SupportLink.Application;

public static class DependencyInjection
{
    // Program.cs içinde: builder.Services.AddApplication();  (Faz 4'te bağlanacak)
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddValidatorsFromAssembly(assembly);

        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(assembly);
            cfg.AddBehavior(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
        });

        return services;
    }
}
