import api from './api';

export const getGastos = async () => {
    const response = await api.get('/gastos');
    return response.data;
};

export const getGastoById = async (id) => {
    const response = await api.get(`/gastos/${id}`);
    return response.data;
};

export const createGasto = async (gasto) => {
    const formData = new FormData();
    Object.keys(gasto).forEach(key => {
        if (key === 'comprobante' && gasto[key]) {
            formData.append('comprobante', gasto[key]);
        } else {
            formData.append(key, gasto[key]);
        }
    });
    
    const response = await api.post('/gastos', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const updateGasto = async (id, gasto) => {
    const formData = new FormData();
    Object.keys(gasto).forEach(key => {
        if (key === 'comprobante' && gasto[key]) {
            formData.append('comprobante', gasto[key]);
        } else {
            formData.append(key, gasto[key]);
        }
    });
    
    const response = await api.put(`/gastos/${id}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const deleteGasto = async (id) => {
    const response = await api.delete(`/gastos/${id}`);
    return response.data;
};

export const getCategoriasGastos = async () => {
    const response = await api.get('/gastos/categorias');
    return response.data;
};