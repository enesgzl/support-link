import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

interface ProtectedRouteProps {
    requireAdmin?: boolean;
}

// Giriş yapılmamışsa /login'e, Admin gereken sayfada yetki yoksa /tickets'a yönlendirir.
export function ProtectedRoute({ requireAdmin = false }: ProtectedRouteProps) {
    const { session, isAdmin } = useAuth();
    const location = useLocation();

    if (!session) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (requireAdmin && !isAdmin) {
        return <Navigate to="/tickets" replace />;
    }

    return <Outlet />;
}
