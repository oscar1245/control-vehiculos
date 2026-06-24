import api from './api';

export const getCargas = async () => {
    const response = await api.get('/combustible');
    return response.data;
};

export const getCargasByVehiculo = async (vehiculo_id) => {
    const response = await api.get(`/combustible/vehiculo/${vehiculo_id}`);
    return response.data;
};

export const getEstadisticas = async () => {
    const response = await api.get('/combustible/estadisticas');
    return response.data;
};

export const createCarga = async (carga) => {
    const formData = new FormData();
    Object.keys(carga).forEach(key => {
        if (carga[key] !== null && carga[key] !== undefined && carga[key] !== '') {
            if (key === 'factura' && carga[key]) {
                formData.append('factura', carga[key]);
            } else {
                formData.append(key, carga[key]);
            }
        }
    });
    const response = await api.post('/combustible', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const updateCarga = async (id, carga) => {
    const formData = new FormData();
    Object.keys(carga).forEach(key => {
        if (carga[key] !== null && carga[key] !== undefined && carga[key] !== '') {
            if (key === 'factura' && carga[key]) {
                formData.append('factura', carga[key]);
            } else {
                formData.append(key, carga[key]);
            }
        }
    });
    const response = await api.put(`/combustible/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const deleteCarga = async (id) => {
    const response = await api.delete(`/combustible/${id}`);
    return response.data;
};