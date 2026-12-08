using MediatR;
using SupportLink.Application.Tickets.Commands.CheckSla;

namespace SupportLink.Api.Services;

public class SlaMonitorJob
{
    private readonly ISender _mediator;

    public SlaMonitorJob(ISender mediator)
    {
        _mediator = mediator;
    }

    public async Task Execute()
    {
        // Robot her çalıştığında bu MediatR komutunu tetikleyecek
        await _mediator.Send(new CheckSlaCommand());
    }
}