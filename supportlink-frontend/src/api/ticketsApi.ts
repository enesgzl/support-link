import api from './axiosInstance';
import type { CreateTicketRequest, PagedResult, TicketDto, TicketQuery, TicketStatus } from './types';

export async function getTickets(query: TicketQuery = {}): Promise<PagedResult<TicketDto>> {
    const { data } = await api.get<PagedResult<TicketDto>>('/tickets', { params: query });
    return data;
}

export async function createTicket(request: CreateTicketRequest): Promise<string> {
    const { data } = await api.post<{ id: string }>('/tickets', request);
    return data.id;
}

// --- Yalnızca Admin ---

export async function updateTicketStatus(id: string, status: TicketStatus): Promise<TicketDto> {
    const { data } = await api.patch<TicketDto>(`/tickets/${id}/status`, { status });
    return data;
}

export async function assignTicket(id: string, assigneeUserId: string | null): Promise<TicketDto> {
    const { data } = await api.patch<TicketDto>(`/tickets/${id}/assign`, { assigneeUserId });
    return data;
}

export async function deleteTicket(id: string): Promise<void> {
    await api.delete(`/tickets/${id}`);
}
