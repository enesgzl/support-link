import api from './axiosInstance';
import type { CreateUserRequest, UserDto } from './types';

// Yalnızca Admin

export async function getUsers(): Promise<UserDto[]> {
    const { data } = await api.get<UserDto[]>('/users');
    return data;
}

export async function createUser(request: CreateUserRequest): Promise<string> {
    const { data } = await api.post<{ id: string }>('/users', request);
    return data.id;
}
