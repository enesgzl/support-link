import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '../routes';
import { useAuth } from './useAuth';

interface ProtectedRouteProps {
    // Yönetim paneli: yalnızca destek ekibi (Admin/Agent); müşteri kendi şirketinin portalına gider
    requireStaff?: boolean;
    requireAdmin?: boolean;
}

// Giriş yapılmamışsa giriş sayfasına; müşteri panele girerse portala;
// Admin gereken sayfada yetki yoksa bilet listesine yönlendirir.
export function ProtectedRoute({ requireStaff = false, requireAdmin = false }: ProtectedRouteProps) {
    const { session, isAdmin, isStaff } = useAuth();
    const location = useLocation();

    if (!session) {
        return <Navigate to={paths.panelLogin} replace state={{ from: location.pathname }} />;
    }

    if (requireStaff && !isStaff) {
        return <Navigate to={paths.portal(session.companyCode)} replace />;
    }

    if (requireAdmin && !isAdmin) {
        return <Navigate to={paths.panelTickets} replace />;
    }

    return <Outlet />;
}
