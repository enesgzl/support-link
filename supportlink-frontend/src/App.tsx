import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import Login from './pages/Login';
import TicketDetail from './pages/TicketDetail';
import Tickets from './pages/Tickets';
import Users from './pages/Users';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    {/* Giriş yapılmış kullanıcılar */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<AppLayout />}>
                            <Route path="/tickets" element={<Tickets />} />
                            <Route path="/tickets/:id" element={<TicketDetail />} />

                            {/* Yalnızca Admin */}
                            <Route element={<ProtectedRoute requireAdmin />}>
                                <Route path="/users" element={<Users />} />
                            </Route>
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/tickets" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
