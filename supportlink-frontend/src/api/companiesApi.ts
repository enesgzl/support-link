import api from './axiosInstance';
import type { PublicCompanyDto } from './types';

// Giriş gerektirmez: portal sayfasının başlığı için şirket adı
export async function getPublicCompany(code: string): Promise<PublicCompanyDto> {
    const { data } = await api.get<PublicCompanyDto>(`/companies/${encodeURIComponent(code)}`);
    return data;
}

// Giriş gerektirmez: ana sayfadaki şirket araması (ada ya da koda göre, en fazla 8 sonuç)
export async function searchCompanies(search: string, signal?: AbortSignal): Promise<PublicCompanyDto[]> {
    const { data } = await api.get<PublicCompanyDto[]>('/companies', { params: { search }, signal });
    return data;
}
