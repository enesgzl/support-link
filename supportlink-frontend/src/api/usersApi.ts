import api from './axiosInstance';
import type { AssigneeDto, CreateUserRequest, UserDto } from './types';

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
