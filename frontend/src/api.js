import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const fetchTickets = async (params) => {
    return await api.get('/tickets/', { params });
};

export const createTicket = async (data) => {
    return await api.post('/tickets/', data);
};

export const updateTicket = async (id, data) => {
    return await api.patch(`/tickets/${id}/`, data);
};

export const classifyTicket = async (description) => {
    return await api.post('/tickets/classify/', { description });
};

export const fetchStats = async () => {
    return await api.get('/tickets/stats/');
};
