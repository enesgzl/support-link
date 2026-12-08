import { Outlet } from 'react-router-dom';
import { Topbar } from './Topbar';

// Giriş yapılmış sayfaların ortak iskeleti
export function AppLayout() {
    return (
        <>
            <Topbar />
            <main className="dashboard-container">
                <Outlet />
            </main>
        </>
    );
}
