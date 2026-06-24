import api from './api';

export const getConductores = async () => {
    const response = await api.get('/conductores');
    return response.data;
};

export const getConductorById = async (id) => {
    const response = await api.get(`/conductores/${id}`);
    return response.data;
};

export const createConductor = async (conductor) => {
    const response = await api.post('/conductores', conductor);
    return response.data;
};

export const updateConductor = async (id, conductor) => {
    const response = await api.put(`/conductores/${id}`, conductor);
    return response.data;
};

export const deleteConductor = async (id) => {
    const response = await api.delete(`/conductores/${id}`);
    return response.data;
};

export const uploadCedula = async (id, foto) => {
    const formData = new FormData();
    formData.append('foto', foto);
    
    const response = await api.post(`/conductores/${id}/cedula`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const uploadLicencia = async (id, foto) => {
    const formData = new FormData();
    formData.append('foto', foto);
    
    const response = await api.post(`/conductores/${id}/licencia`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const asignarVehiculo = async (conductor_id, vehiculo_id) => {
    const response = await api.post('/conductores/asignar', { conductor_id, vehiculo_id });
    return response.data;
};

export const getVehiculosDisponibles = async () => {
    const response = await api.get('/conductores/disponibles/vehiculos');
    return response.data;
};