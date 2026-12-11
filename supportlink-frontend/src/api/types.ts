// Backend (SupportLink.Api) ile birebir uyumlu tipler.
// Enum'lar API'de metin olarak gelir (JsonStringEnumConverter).

export type TicketPriority = 'Low' | 'Normal' | 'High' | 'Critical';
export type TicketStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';
export type UserRole = 'Customer' | 'Agent' | 'Admin';

export const priorityLabels: Record<TicketPriority, string> = {
    Low: 'Düşük',
    Normal: 'Normal',
    High: 'Yüksek',
    Critical: 'Kritik',
};

export const priorityHints: Record<TicketPriority, string> = {
    Low: 'Acil değil',
    Normal: 'Standart talep',
    High: 'İşi engelliyor',
    Critical: 'Sistem durdu',
};

export const statusLabels: Record<TicketStatus, string> = {
    Open: 'Açık',
    InProgress: 'İşlemde',
    Resolved: 'Çözüldü',
    Closed: 'Kapalı',
};

export const roleLabels: Record<UserRole, string> = {
    Customer: 'Müşteri',
    Agent: 'Destek Uzmanı',
    Admin: 'Yönetici',
};

export const priorities = Object.keys(priorityLabels) as TicketPriority[];
export const statuses = Object.keys(statusLabels) as TicketStatus[];
export const roles = Object.keys(roleLabels) as UserRole[];

export interface AuthResponse {
    token: string;
    expiresAt: string;
    userId: string;
    username: string;
    role: UserRole;
    companyCode: string;
    companyName: string;
}

export interface LoginRequest {
    companyCode: string;
    username: string;
    password: string;
}

export interface RegisterRequest extends LoginRequest {
    companyName: string;
}

// Müşterinin şirket portalından kendi kaydı (rol her zaman Customer)
export type RegisterCustomerRequest = LoginRequest;

// Portalın giriş yapmadan gösterdiği şirket bilgisi
export interface PublicCompanyDto {
    code: string;
    name: string;
}

export interface TicketDto {
    id: string;
    // Şirket içinde sıralı talep numarası (#1001...)
    number: number;
    title: string;
    description: string;
    priority: TicketPriority;
    status: TicketStatus;
    createdAt: string;
    updatedAt: string | null;
    slaDeadline: string | null;
    resolvedAt: string | null;
    isSlaBreached: boolean;
    createdByUserId: string;
    createdByUsername: string | null;
    assignedToUserId: string | null;
    assignedToUsername: string | null;
    // Müşterinin de görebildiği son hareket (iç notlar hariç)
    lastActivityAt: string;
    // Son açık mesaj destek ekibinden mi ("Destek yanıtladı")
    lastPublicReplyByStaff: boolean;
}

// Active: Açık + İşlemde, Replied: devam eden ve destek yanıtlamış, Done: Çözüldü + Kapalı
export type TicketGroup = 'Active' | 'Replied' | 'Done';
// Panelin özet kartları (yalnızca destek ekibi): hepsi devam eden talepleri kapsar
export type TicketView = 'Unassigned' | 'Breached' | 'Mine' | 'AwaitingStaff';
export type TicketSort = 'Created' | 'Activity';

export interface TicketSummaryDto {
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
    // Devam eden ve son açık mesajı destek ekibinden gelen talepler
    awaitingCustomer: number;
    // Panelin kart sayıları; müşteride null
    staff: StaffTicketSummaryDto | null;
}

export interface StaffTicketSummaryDto {
    unassigned: number;
    breached: number;
    mine: number;
    awaitingStaff: number;
}

export const ticketLimits = {
    titleMax: 100,
    descriptionMax: 4000,
    commentMax: 4000,
} as const;

// Talep numarasının ekrandaki hali
export const ticketRef = (number: number) => `#${number}`;

export interface CreateTicketRequest {
    title: string;
    description: string;
    priority: TicketPriority;
}

export interface TicketQuery {
    status?: TicketStatus;
    priority?: TicketPriority;
    group?: TicketGroup;
    view?: TicketView;
    search?: string;
    sort?: TicketSort;
    page?: number;
    pageSize?: number;
}

export interface PagedResult<T> {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
}

export interface UserDto {
    id: string;
    username: string;
    role: UserRole;
    isActive: boolean;
    createdAt: string;
    lastLoginAt: string | null;
    // Personel: üzerine atanmış açık talepler. Müşteri: açtığı açık talepler.
    openTicketCount: number;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

// Bilet yazışması. Customer'a iç notlar (isInternal) hiç gönderilmez.
export interface TicketCommentDto {
    id: string;
    ticketId: string;
    authorUserId: string;
    authorUsername: string;
    authorRole: UserRole;
    body: string;
    isInternal: boolean;
    createdAt: string;
}

export interface AddCommentRequest {
    body: string;
    isInternal: boolean;
}

// Bilet atanabilecek destek ekibi (Admin + Agent)
export interface AssigneeDto {
    id: string;
    username: string;
    role: UserRole;
    isActive: boolean;
}

export interface CreateUserRequest {
    username: string;
    password: string;
    role: UserRole;
}

// GlobalExceptionHandler'ın döndürdüğü hata modeli (RFC 7807 ProblemDetails)
export interface ProblemDetails {
    title?: string;
    detail?: string;
    status?: number;
    traceId?: string;
    // Bizim handler: [{ propertyName, errorMessage }]; ASP.NET model binding: { alan: [mesajlar] }
    errors?: { propertyName: string; errorMessage: string }[] | Record<string, string[]>;
}
