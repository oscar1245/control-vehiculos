import api from './api';

export const getVehiculos = async () => {
    const response = await api.get('/vehiculos');
    return response.data;
};

export const getVehiculoById = async (id) => {
    const response = await api.get(`/vehiculos/${id}`);
    return response.data;
};

export const createVehiculo = async (vehiculo) => {
    const response = await api.post('/vehiculos', vehiculo);
    return response.data;
};

export const updateVehiculo = async (id, vehiculo) => {
    const response = await api.put(`/vehiculos/${id}`, vehiculo);
    return response.data;
};

export const deleteVehiculo = async (id) => {
    const response = await api.delete(`/vehiculos/${id}`);
    return response.data;
};

export const uploadFoto = async (id, foto) => {
    const formData = new FormData();
    formData.append('foto', foto);
    
    const response = await api.post(`/vehiculos/${id}/foto`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const updateKilometraje = async (id, kilometraje) => {
    const response = await api.put(`/vehiculos/${id}`, { kilometraje_actual: kilometraje });
    return response.data;
};