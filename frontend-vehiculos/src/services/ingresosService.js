import api from './api';

export const getIngresos = async () => {
    const response = await api.get('/ingresos');
    return response.data;
};

export const getIngresoById = async (id) => {
    const response = await api.get(`/ingresos/${id}`);
    return response.data;
};

export const createIngreso = async (ingreso) => {
    const response = await api.post('/ingresos', ingreso);
    return response.data;
};

export const updateIngreso = async (id, ingreso) => {
    const response = await api.put(`/ingresos/${id}`, ingreso);
    return response.data;
};

export const deleteIngreso = async (id) => {
    const response = await api.delete(`/ingresos/${id}`);
    return response.data;
};

export const getResumenIngresos = async (periodo = 'mes') => {
    const response = await api.get(`/ingresos/resumen?periodo=${periodo}`);
    return response.data;
};