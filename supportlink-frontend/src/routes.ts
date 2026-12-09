// Uygulamadaki tüm adresler tek yerde (adres değişirse yalnızca burası güncellenir)
export const paths = {
    home: '/',
    // Ana sayfanın işletme tarafı (eski /isletmeler adresi buraya yönlenir)
    business: '/?taraf=isletme',
    panelLogin: '/panel/login',
    panelRegister: '/panel/register',
    panelTickets: '/panel/tickets',
    panelUsers: '/panel/users',
    ticketDetail: (id: string) => `/panel/tickets/${id}`,

    // Müşteri portalı (müşteriye görünen adresler Türkçe)
    portal: (companyCode: string) => `/destek/${encodeURIComponent(companyCode)}`,
    portalTicket: (companyCode: string, id: string) => `/destek/${encodeURIComponent(companyCode)}/talep/${id}`,
    portalNewTicket: (companyCode: string) => `/destek/${encodeURIComponent(companyCode)}/yeni-talep`,
} as const;
