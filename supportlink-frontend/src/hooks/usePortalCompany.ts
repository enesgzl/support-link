import { useOutletContext } from 'react-router-dom';
import type { PublicCompanyDto } from '../api/types';

// Portal sayfaları (PortalHome, PortalTicket) şirket bilgisini Portal düzeninden alır
export function usePortalCompany(): PublicCompanyDto {
    return useOutletContext<PublicCompanyDto>();
}
