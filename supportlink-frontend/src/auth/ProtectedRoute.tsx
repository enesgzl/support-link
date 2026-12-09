import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '../routes';
import { useAuth } from './useAuth';

interface ProtectedRouteProps {
    requireAdmin?: boolean;
}

// Giriş yapılmamışsa giriş sayfasına, Admin gereken sayfada yetki yoksa bilet listesine yönlendirir.
export function ProtectedRoute({ requireAdmin = false }: ProtectedRouteProps) {
    const { session, isAdmin } = useAuth();
    const location = useLocation();

    if (!session) {
        return <Navigate to={paths.panelLogin} replace state={{ from: location.pathname }} />;
    }

    if (requireAdmin && !isAdmin) {
        return <Navigate to={paths.panelTickets} replace />;
    }

    return <Outlet />;
}
