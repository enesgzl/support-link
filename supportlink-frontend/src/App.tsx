import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { ToastProvider } from './components/toast/ToastProvider';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Portal from './pages/Portal';
import PortalHome from './pages/PortalHome';
import PortalNewTicket from './pages/PortalNewTicket';
import PortalTicket from './pages/PortalTicket';
import TicketDetail from './pages/TicketDetail';
import Tickets from './pages/Tickets';
import Users from './pages/Users';
import { paths } from './routes';

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <BrowserRouter>
                    <Routes>
                        {/* Herkese açık */}
                        <Route path={paths.home} element={<Landing />} />
                        <Route path="/isletmeler" element={<Navigate to={paths.business} replace />} />
                        {/* key: giriş ↔ kayıt arasında geçince form durumu sıfırlansın */}
                        <Route path={paths.panelLogin} element={<Login key="login" mode="login" />} />
                        <Route path={paths.panelRegister} element={<Login key="register" mode="register" />} />

                        {/* Müşteri portalı: giriş/kayıt formunu ve oturum kontrollerini Portal düzeni yönetir */}
                        <Route path="/destek/:code" element={<Portal />}>
                            <Route index element={<PortalHome />} />
                            <Route path="yeni-talep" element={<PortalNewTicket />} />
                            <Route path="talep/:id" element={<PortalTicket />} />
                        </Route>

                        {/* Yönetim paneli: destek ekibi (müşteriler kendi portalına yönlendirilir) */}
                        <Route element={<ProtectedRoute requireStaff />}>
                            <Route element={<AppLayout />}>
                                <Route path={paths.panelTickets} element={<Tickets />} />
                                <Route path="/panel/tickets/:id" element={<TicketDetail />} />

                                {/* Yalnızca Admin */}
                                <Route element={<ProtectedRoute requireAdmin />}>
                                    <Route path={paths.panelUsers} element={<Users />} />
                                </Route>
                            </Route>
                        </Route>
                        <Route path="/panel" element={<Navigate to={paths.panelTickets} replace />} />

                        {/* Eski adresler (kaydedilmiş linkler bozulmasın) */}
                        <Route path="/login" element={<Navigate to={paths.panelLogin} replace />} />
                        <Route path="/tickets" element={<Navigate to={paths.panelTickets} replace />} />
                        <Route path="/tickets/:id" element={<LegacyTicketRedirect />} />
                        <Route path="/users" element={<Navigate to={paths.panelUsers} replace />} />

                        <Route path="*" element={<Navigate to={paths.home} replace />} />
                    </Routes>
                </BrowserRouter>
            </ToastProvider>
        </AuthProvider>
    );
}

function LegacyTicketRedirect() {
    const { id = '' } = useParams();
    return <Navigate to={paths.ticketDetail(id)} replace />;
}

export default App;
