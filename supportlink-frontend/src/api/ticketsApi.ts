import api from './axiosInstance';
import type {
    AddCommentRequest, CreateTicketRequest, PagedResult, TicketCommentDto, TicketDto, TicketQuery, TicketStatus,
    TicketSummaryDto,
} from './types';

export async function getTickets(query: TicketQuery = {}): Promise<PagedResult<TicketDto>> {
    const { data } = await api.get<PagedResult<TicketDto>>('/tickets', { params: query });
    return data;
}

// Durumlara göre sayılar (müşteri için yalnızca kendi talepleri)
export async function getTicketSummary(): Promise<TicketSummaryDto> {
    const { data } = await api.get<TicketSummaryDto>('/tickets/summary');
    return data;
}

// Talebi açan kişi açık/işlemdeki talebini çözüldü olarak işaretler
export async function resolveTicket(id: string): Promise<TicketDto> {
    const { data } = await api.post<TicketDto>(`/tickets/${id}/resolve`);
    return data;
}

export async function createTicket(request: CreateTicketRequest): Promise<string> {
    const { data } = await api.post<{ id: string }>('/tickets', request);
    return data.id;
}

export async function getTicket(id: string): Promise<TicketDto> {
    const { data } = await api.get<TicketDto>(`/tickets/${id}`);
    return data;
}

// --- Yazışma (Customer iç notları göremez; iç not ekleme yalnızca destek ekibi) ---

export async function getComments(id: string): Promise<TicketCommentDto[]> {
    const { data } = await api.get<TicketCommentDto[]>(`/tickets/${id}/comments`);
    return data;
}

export async function addComment(id: string, request: AddCommentRequest): Promise<TicketCommentDto> {
    const { data } = await api.post<TicketCommentDto>(`/tickets/${id}/comments`, request);
    return data;
}

// --- Destek ekibi (Admin/Agent); silme yalnızca Admin ---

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
