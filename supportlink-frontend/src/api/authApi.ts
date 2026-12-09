import api from './axiosInstance';
import type { AuthResponse, LoginRequest, RegisterCustomerRequest, RegisterRequest } from './types';

export async function login(request: LoginRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', request);
    return data;
}

export async function register(request: RegisterRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', request);
    return data;
}

// Müşteri portalı: şirket koduyla müşteri hesabı açar
export async function registerCustomer(request: RegisterCustomerRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register-customer', request);
    return data;
}
