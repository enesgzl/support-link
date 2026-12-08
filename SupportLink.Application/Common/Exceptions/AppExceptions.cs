namespace SupportLink.Application.Common.Exceptions;

// Faz 4'te GlobalExceptionHandler bu tipleri HTTP durum kodlarına eşleyecek.

// 404
public sealed class NotFoundException : Exception
{
    public NotFoundException(string entityName, object key)
        : base($"'{entityName}' ({key}) bulunamadı.") { }
}

// 403
public sealed class ForbiddenException : Exception
{
    public ForbiddenException(string message = "Bu işlem için yetkiniz yok.")
        : base(message) { }
}

// 409
public sealed class ConflictException : Exception
{
    public ConflictException(string message) : base(message) { }
}

// 401
public sealed class UnauthorizedException : Exception
{
    public UnauthorizedException(string message) : base(message) { }
}
