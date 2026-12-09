import api from './axiosInstance';
import type { PublicCompanyDto } from './types';

// Giriş gerektirmez: portal sayfasının başlığı için şirket adı
export async function getPublicCompany(code: string): Promise<PublicCompanyDto> {
    const { data } = await api.get<PublicCompanyDto>(`/companies/${encodeURIComponent(code)}`);
    return data;
}
