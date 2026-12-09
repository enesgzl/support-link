// Uygulamadaki tüm adresler tek yerde (adres değişirse yalnızca burası güncellenir)
export const paths = {
    home: '/',
    business: '/isletmeler',
    panelLogin: '/panel/login',
    panelRegister: '/panel/register',
    panelTickets: '/panel/tickets',
    panelUsers: '/panel/users',
    ticketDetail: (id: string) => `/panel/tickets/${id}`,

    // Müşteri portalı (müşteriye görünen adresler Türkçe)
    portal: (companyCode: string) => `/destek/${encodeURIComponent(companyCode)}`,
    portalTicket: (companyCode: string, id: string) => `/destek/${encodeURIComponent(companyCode)}/talep/${id}`,
} as const;
