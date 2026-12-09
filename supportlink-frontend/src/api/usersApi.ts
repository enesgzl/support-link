import api from './axiosInstance';
import type { AssigneeDto, CreateUserRequest, UserDto, UserRole } from './types';

// Destek ekibi (Admin + Agent): bilet atama listesi
export async function getAssignees(): Promise<AssigneeDto[]> {
    const { data } = await api.get<AssigneeDto[]>('/users/assignees');
    return data;
}

// Aşağıdakiler yalnızca Admin

export async function getUsers(): Promise<UserDto[]> {
    const { data } = await api.get<UserDto[]>('/users');
    return data;
}

export async function createUser(request: CreateUserRequest): Promise<string> {
    const { data } = await api.post<{ id: string }>('/users', request);
    return data.id;
}

// Pasif yapılan kullanıcının oturumu hemen kapanır
export async function setUserActive(id: string, isActive: boolean): Promise<void> {
    await api.patch(`/users/${id}/status`, { isActive });
}

// Yalnızca destek ekibi içinde: Agent <-> Admin
export async function changeUserRole(id: string, role: Extract<UserRole, 'Agent' | 'Admin'>): Promise<void> {
    await api.patch(`/users/${id}/role`, { role });
}

export async function resetUserPassword(id: string, newPassword: string): Promise<void> {
    await api.post(`/users/${id}/reset-password`, { newPassword });
}
