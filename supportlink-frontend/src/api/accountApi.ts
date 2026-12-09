import api from './axiosInstance';
import type { AuthResponse, ChangePasswordRequest } from './types';

// Giriş yapmış kullanıcının kendi şifresini değiştirmesi; diğer oturumlar kapanır, yeni token döner
export async function changePassword(request: ChangePasswordRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/account/change-password', request);
    return data;
}
