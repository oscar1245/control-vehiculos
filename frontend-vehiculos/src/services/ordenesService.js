import api from './api';

export const getOrdenes = async () => {
    const response = await api.get('/ordenes');
    return response.data;
};

export const getOrdenById = async (id) => {
    const response = await api.get(`/ordenes/${id}`);
    return response.data;
};

export const createOrden = async (orden) => {
    const response = await api.post('/ordenes', orden);
    return response.data;
};

export const deleteOrden = async (id) => {
    const response = await api.delete(`/ordenes/${id}`);
    return response.data;
};