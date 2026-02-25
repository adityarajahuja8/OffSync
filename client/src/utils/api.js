import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add JWT token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('offsync_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle response errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const url = error.config?.url || '';
            // Don't redirect for login/register — let the page handle the error toast
            if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
                localStorage.removeItem('offsync_token');
                localStorage.removeItem('offsync_user');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
