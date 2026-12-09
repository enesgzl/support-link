using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Common;

// Admin'in kullanıcı yönetimi komutlarında ortak yükleme ve korumalar
internal static class ManagedUsers
{
    // Hedef kullanıcıyı admin'in kendi şirketinden yükler (global filtre); başka şirketin kullanıcısı 404 olur.
    public static async Task<User> LoadAsync(
        IAppDbContext context, ICurrentUser currentUser, Guid userId, CancellationToken cancellationToken)
    {
        if (!currentUser.IsAdmin)
            throw new ForbiddenException();

        return await context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
               ?? throw new NotFoundException(nameof(User), userId);
    }

    public static void EnsureNotSelf(ICurrentUser currentUser, User user, string message)
    {
        if (user.Id == currentUser.UserId)
            throw new ConflictException(message);
    }

    // Şirketin yönetimsiz kalmaması için son aktif admin pasif yapılamaz veya rolü düşürülemez
    public static async Task EnsureNotLastActiveAdminAsync(
        IAppDbContext context, User user, CancellationToken cancellationToken)
    {
        if (user.Role != UserRole.Admin || !user.IsActive)
            return;

        var otherActiveAdmins = await context.Users.AnyAsync(
            u => u.Id != user.Id && u.Role == UserRole.Admin && u.IsActive, cancellationToken);
        if (!otherActiveAdmins)
            throw new ConflictException("Şirketin son aktif yöneticisi pasif yapılamaz veya rolü değiştirilemez.");
    }
}
