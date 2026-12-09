// Uygulamadaki tüm adresler tek yerde (adres değişirse yalnızca burası güncellenir)
export const paths = {
    home: '/',
    panelLogin: '/panel/login',
    panelRegister: '/panel/register',
    panelTickets: '/panel/tickets',
    panelUsers: '/panel/users',
    ticketDetail: (id: string) => `/panel/tickets/${id}`,
} as const;
