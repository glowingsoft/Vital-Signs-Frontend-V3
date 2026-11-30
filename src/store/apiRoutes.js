export const API_ROUTES = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        VERIFY: '/auth/verify-otp',
        UPDATEPROFILE: "/auth/profile",
        DOCTORUPDATEPROFILE: "/doctor",
        CHANAGEPASSWORD: "/auth/change-password",
        ADMIN_LOGIN: '/admin/login',
        FORGOT_PASSWORD: '/auth/send-otp',
        RESET_PASSWORD: '/auth/reset-password',
    },

    WALLETS: '/wallets',
    WALLETS_BY_ID: (id) => `/wallets/${id}`,

    TRANSACTIONS: '/transactions',
    TRANSACTIONS_BY_ID: (id) => `/transactions/${id}`,

    USERS: '/users',
    USERS_BY_ID: (id) => `/users/${id}`,

    CATEGORIES: '/categories',
    CATEGORIES_BY_ID: (id) => `/categories/${id}`,
};